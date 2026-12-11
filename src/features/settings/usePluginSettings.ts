/**
 * Title: Every setting in the plugin — loaded, saved, and kept in step
 *
 * Purpose: This is the one place that owns every setting a person can
 * change anywhere in the plugin — permissions, the Ask model, voice
 * replies, the AI character, timing, and dozens more. It loads them when
 * the plugin opens, hands each one to whichever tab shows it, saves a
 * change back to disk automatically a short moment after it happens, and
 * puts everything back the way it was if Steam throws the plugin's
 * screen away and rebuilds it (which happens every time a popup opens).
 *
 * Used for: The plugin's main screen, which hands each setting and its
 * matching change-function down to the tab that shows it.
 *
 * Solves: Without one owner, two different tabs could each keep their own
 * copy of the same setting and drift apart, or a save from one place
 * could overwrite a save from another. This hook is the only code in the
 * plugin that talks to the backend's load and save calls directly.
 *
 * Does not: Draw any settings screen — see SettingsTab, OllamaTab,
 * PermissionsTab, and DeveloperTab for that. This hook only holds the
 * values and the functions that change them.
 *
 * How it works:
 * 1. Every setting (around fifty of them) lives in one React state object,
 *    `settings`, typed `BonsaiSettingsSnapshotInput`. `SETTINGS_FIELD_BACKEND_KEY`
 *    is the one place that names all fifty — camelCase key on the left, the
 *    name `settings.json` uses on the right — and TypeScript refuses to
 *    compile if a field from the type is missing from that table. Everything
 *    below (the starting values, loading, saving, and the individually named
 *    `setSomething` functions every tab already calls) is generated from that
 *    one table plus `settings` itself, rather than written out by hand again.
 * 2. A few pieces of bookkeeping alongside the settings themselves: a
 *    "settings have loaded" flag, a "saving is currently safe" flag (off
 *    at first, so a failed very first load can never overwrite a good
 *    save file with blank defaults), and a couple of counters used to
 *    know whether a save is in flight or has been superseded.
 * 3. Every time this hook runs, it copies the very latest settings object
 *    into a ref. The automatic save below reads from that ref rather than
 *    from `settings` itself, so it always sends the newest values without
 *    re-subscribing to fifty individual pieces of state.
 * 4. A function called `hydrateFromSettings` is the one place that takes
 *    a settings object — freshly loaded, just saved, or restored from a
 *    snapshot — and writes every field into `settings` in one call.
 *    Everything else in this file that changes settings in bulk funnels
 *    through it.
 * 5. Two more functions, `pauseDebouncedSettingsSave` and
 *    `flushSettingsSnapshotNow`, are for a caller that needs to save
 *    immediately and be sure of the result — such as a settings popup —
 *    rather than waiting for the automatic save below. Pausing first
 *    stops the automatic save from
 *    firing in the middle of an explicit one and racing it.
 * 6. On first open, settings are loaded from the backend. If the plugin
 *    is being rebuilt after a popup closed and has a snapshot waiting to
 *    be restored, that snapshot is used instead of the fresh load — it
 *    holds whatever was being typed or chosen right before the popup
 *    opened. If the load fails outright, every single setting resets to
 *    its default in one `setSettings(defaultSettingsSnapshot())` call,
 *    deliberately and completely, rather than leaving some fields showing
 *    values the plugin just admitted it could not read.
 * 7. Any change to a tracked setting starts a short wait (well under a
 *    second); if nothing else changes before the wait ends, only the
 *    fields that actually changed since the last confirmed disk state are
 *    sent (see `diffBonsaiSettingsPayload` in `settingsPayload.ts`) — not
 *    a full copy of every setting. A change elsewhere that calls the pause
 *    function first cancels a wait already running, so the two paths to
 *    disk cannot both fire for the same change.
 * 7b. A save that fails is not forgotten (plan 104, lane B1). The settings it did not send are noted
 *    outside the hook (`unsentKeys`), a try is made again after 3, 10, 30 and 60 seconds, a first
 *    load that failed is asked again the same way (the person's changes made on the defaults screen
 *    are laid back over the disk's values and then saved), and a screen rebuilt after a popup sends
 *    the noted settings instead of taking its restored copy as "already saved".
 * 8. Everything is handed back together at the end: every setting, every
 *    function that changes one, and the loading/saving controls above —
 *    built by spreading `settings` and the generated setters, not by
 *    naming all fifty again. `settings` itself is also handed back once
 *    more as `settingsSnapshot`, so a caller that needs the whole object
 *    (the session-survival snapshot) can take it as-is instead of copying
 *    every field into its own object by hand.
 *
 * Gotchas:
 * - The list of every setting used to be written out by hand in about six
 *   separate places in this one file: the starting value for each setting,
 *   the snapshot object copied into a ref, the function that writes a
 *   freshly loaded settings object into state, the reset that ran when a
 *   load failed, the automatic save's own list of what to watch for
 *   changes, and the object this hook hands back at the end. Nothing
 *   checked that a setting added to one of those lists was added to all
 *   the others, and the project still built and ran correctly with one
 *   missing from one list. That happened once, quietly, to four settings
 *   (reply language, both model routing orders, and the spoiler
 *   auto-reveal flag): they were left out of the failed-load reset, so a
 *   load that failed right after an earlier successful one left those four
 *   still showing values the plugin had just admitted it could not read,
 *   while every other setting correctly snapped back to its default.
 *   `SETTINGS_FIELD_BACKEND_KEY` below is now the one place a setting's
 *   name is written down in this file; every one of those six spots reads
 *   from it (or from `settings` as a whole) instead of repeating it, and a
 *   field missing from the table fails to compile rather than shipping
 *   with one silently-wrong path — see `usePluginSettings.test.ts` for the
 *   behavioral test that also guards this at runtime.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { callDeckyWithTimeout } from "../../shared/deckyCall";
import { getUiDocument } from "../../shared/dpad/uiDocument";
import {
  acknowledgePluginDataClearHandled,
  getPluginDataClearedGeneration,
  shouldIgnoreRestoredSettingsSnapshot,
  takeRestoredSettingsSnapshot,
} from "../plugin-shell/bonsaiSessionSurvival";
import { type BonsaiSettings, type BonsaiSettingsSnapshotInput } from "./bonsaiSettingsSchema";
import { normalizeSettings } from "./bonsaiSettingsNormalizers";
import { diffBonsaiSettingsPayload, toBonsaiSettingsPayload } from "./settingsPayload";
import { saveTabResumeMode } from "../plugin-shell/pluginStorage";
import { markSettingsLoaded } from "./settingsLoadedSignal";
import { publishDeveloperTabShown } from "./developerTabSignal";
import { publishOpenSectionsAsYouWalk } from "./openSectionsAsYouWalkSignal";
import { publishScreenshotNotice } from "./screenshotNoticeSignal";

/**
 * THE one field list left in this file: every key of `BonsaiSettingsSnapshotInput` (the
 * camelCase shape screen code uses), paired with the key `BonsaiSettings` uses for the same
 * setting on disk (`settingsPayload.ts`'s snake_case shape). `Record<keyof
 * BonsaiSettingsSnapshotInput, keyof BonsaiSettings>` means TypeScript refuses to compile this
 * file if a field is added to the type and forgotten here — the five other lists this hook used
 * to repeat by hand (state, ref snapshot, hydrate, failed-load reset, debounce deps, the returned
 * object) are all generated from this table plus `settings` at runtime, so there is nowhere left
 * for one setting to quietly go missing from just one of them.
 */
const SETTINGS_FIELD_BACKEND_KEY: Record<keyof BonsaiSettingsSnapshotInput, keyof BonsaiSettings> = {
  latencyWarningSeconds: "latency_warning_seconds",
  requestTimeoutSeconds: "request_timeout_seconds",
  latencyTimeoutsCustomEnabled: "latency_timeouts_custom_enabled",
  unifiedInputPersistenceMode: "unified_input_persistence_mode",
  chatTextSize: "chat_text_size",
  spoilerTier: "spoiler_tier",
  screenshotAttachmentPreset: "screenshot_attachment_preset",
  desktopDebugNoteAutoSave: "desktop_debug_note_auto_save",
  desktopAskVerboseLogging: "desktop_ask_verbose_logging",
  desktopAppLogLevel: "desktop_app_log_level",
  presetSingleChip: "preset_single_chip",
  inputSanitizerUserDisabled: "input_sanitizer_user_disabled",
  capabilities: "capabilities",
  aiCharacterEnabled: "ai_character_enabled",
  aiCharacterRandom: "ai_character_random",
  aiCharacterPresetId: "ai_character_preset_id",
  aiCharacterCustomText: "ai_character_custom_text",
  aiCharacterAccentIntensity: "ai_character_accent_intensity",
  askMode: "ask_mode",
  ollamaKeepAlive: "ollama_keep_alive",
  replyVerbosity: "reply_verbosity",
  askThinkEffort: "ask_think_effort",
  replyLanguage: "reply_language",
  showDeveloperTab: "show_developer_tab",
  modelPolicyTier: "model_policy_tier",
  modelPolicyNonFossUnlocked: "model_policy_non_foss_unlocked",
  modelAllowHighVramFallbacks: "model_allow_high_vram_fallbacks",
  textModelRoutingOrder: "text_model_routing_order",
  visionModelRoutingOrder: "vision_model_routing_order",
  ollamaLocalOnDeck: "ollama_local_on_deck",
  ollamaLocalAutostart: "ollama_local_autostart",
  strategySpoilerMaskingEnabled: "strategy_spoiler_masking_enabled",
  strategySpoilerAutoRevealAfterConsent: "strategy_spoiler_auto_reveal_after_consent",
  showOnscreenDebugHud: "show_onscreen_debug_hud",
  devForceSessionRagChips: "dev_force_session_rag_chips",
  devPreloadAskModel: "dev_preload_ask_model",
  devFrozenTestChips: "dev_frozen_test_chips",
  tabResumeMode: "tab_resume_mode",
  sectionsOpenAsYouWalk: "sections_open_as_you_walk",
  screenshotNoticeEnabled: "screenshot_notice_enabled",
  namedOllamaHosts: "named_ollama_hosts",
  voiceSttModel: "voice_stt_model",
  useLocalKnowledgeBase: "use_local_knowledge_base",
  ragHybridRetrievalEnabled: "rag_hybrid_retrieval_enabled",
  ragCorpusPath: "rag_corpus_path",
  ragCorpusVersion: "rag_corpus_version",
};

const SETTINGS_FIELD_KEYS = Object.keys(SETTINGS_FIELD_BACKEND_KEY) as (keyof BonsaiSettingsSnapshotInput)[];

/**
 * In: a normalized settings object, in the backend's own field names
 * (`snake_case`, matching settings.json).
 * Out: the same values, renamed to the `camelCase` shape the rest of the
 * frontend — and the session-survival snapshot in particular — expects.
 * Can go wrong: nothing on its own — it walks every key
 * `SETTINGS_FIELD_BACKEND_KEY` names, and that table cannot itself be
 * missing a field without failing to compile.
 */
function snapshotFromBonsaiSettings(normalized: BonsaiSettings): BonsaiSettingsSnapshotInput {
  const out = {} as Record<string, unknown>;
  for (const key of SETTINGS_FIELD_KEYS) {
    out[key] = normalized[SETTINGS_FIELD_BACKEND_KEY[key]];
  }
  return out as unknown as BonsaiSettingsSnapshotInput;
}

/**
 * In: nothing.
 * Out: what every setting's snapshot value would be if none had ever
 * been saved — every default, run through the same normalizing and
 * renaming as a real settings load.
 * Can go wrong: nothing — always returns the same values.
 */
function defaultSettingsSnapshot(): BonsaiSettingsSnapshotInput {
  return snapshotFromBonsaiSettings(normalizeSettings({}));
}

/**
 * In: what the screen shows now (`live`), the last confirmed disk state before a save response
 * (`oldBaseline`), and the disk state that response brought back (`fresh`).
 * Out: the fields the person has NOT touched since `oldBaseline` (live still equals it) whose value
 * on disk is now different (a popup saved it, or the back end changed it on its own), with the
 * disk's value. A field the person did touch is never in the result, so it still counts as their
 * change and is still sent.
 * Why: without this the baseline moves to the disk's value while the screen keeps the old one, and
 * the next unrelated save reads that gap as a change the person made and writes the old value back
 * (Deck 2026-10-01: the saved try order went back to an older list).
 */
function untouchedFieldsWithNewerDiskValue(
  live: BonsaiSettingsSnapshotInput,
  oldBaseline: BonsaiSettingsSnapshotInput,
  fresh: BonsaiSettingsSnapshotInput,
): Partial<BonsaiSettingsSnapshotInput> {
  const out: Record<string, unknown> = {};
  for (const key of SETTINGS_FIELD_KEYS) {
    const untouched = JSON.stringify(live[key]) === JSON.stringify(oldBaseline[key]);
    if (untouched && JSON.stringify(fresh[key]) !== JSON.stringify(live[key])) out[key] = fresh[key];
  }
  return out as Partial<BonsaiSettingsSnapshotInput>;
}

/**
 * How long to wait before each new try at sending what a failed save did not (milliseconds), and how
 * many tries there are. After the last one the change still waits: the next change on screen, the
 * panel closing, or a rebuilt screen sends it.
 */
const SAVE_RETRY_DELAYS_MS = [3000, 10000, 30000, 60000];

/**
 * The settings (the back end's key names) whose last save failed, so the screen's value is not yet on
 * disk. Kept outside the hook because Steam throws the screen away and rebuilds it whenever a popup
 * opens, and the rebuilt screen would otherwise take its restored value as "already saved".
 */
const unsentKeys = new Set<string>();

/** For a save made outside this hook that failed: the rebuilt screen sends these keys again. */
export function rememberUnsavedSettings(keys: string[]): void {
  for (const k of keys) unsentKeys.add(k);
}

/** Test only: forget which settings a failed save left unsent. */
export function clearUnsavedSettingsForTests(): void {
  unsentKeys.clear();
}

/** One setter per field, named the way every tab already calls it (`setLatencyWarningSeconds`, …). */
type SettingsFieldSetters = {
  [K in keyof BonsaiSettingsSnapshotInput as `set${Capitalize<string & K>}`]: Dispatch<
    SetStateAction<BonsaiSettingsSnapshotInput[K]>
  >;
};

function capitalize(key: string): string {
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * In: nothing — this hook loads its own data from the backend as soon
 * as it mounts.
 * Out: every setting's current value, every function that changes one,
 * and the loading/saving controls described in the file header above.
 * Can go wrong: `SETTINGS_FIELD_BACKEND_KEY` above is the one place a
 * setting's two names are written down; everything in this function reads
 * from it or from `settings` as a whole, so there is no second hand-written
 * list here left to drift from it.
 */
export function usePluginSettings() {
  const [settings, setSettings] = useState<BonsaiSettingsSnapshotInput>(defaultSettingsSnapshot);
  const [settingsLoaded, setSettingsLoaded] = useState(false);
  /**
   * Whether the back end started with no settings file (a wiped or brand-new Deck): null until it
   * has answered, then true or false. It is set in the same step that sets `settingsLoaded`, so
   * nothing that waits for loaded settings can run before this is known.
   */
  const [settingsFirstRun, setSettingsFirstRun] = useState<boolean | null>(null);
  /** When false, debounced ``save_settings`` is skipped so a failed initial load cannot wipe disk with UI defaults. */
  const [settingsPersistEnabled, setSettingsPersistEnabled] = useState(false);

  const settingsSnapshotForDebouncedSaveRef = useRef<BonsaiSettingsSnapshotInput>(settings);
  /**
   * What the plugin last confirmed is on disk -- set on every load and every save response.
   * The automatic background save below diffs the live snapshot against this rather than
   * sending the whole thing, so a field this ref doesn't know changed (a QA batch hand-written
   * to settings.json, a background corpus download, ...) is left out of the payload and survives
   * the backend's merge instead of being overwritten by a stale belief about it.
   */
  const settingsBaselineRef = useRef<BonsaiSettingsSnapshotInput>(settings);
  const settingsPersistEpochRef = useRef(0);
  const settingsSaveInFlightRef = useRef(0);
  const pluginDataClearSeenAtMountRef = useRef(getPluginDataClearedGeneration());
  /** Where the tries at a failed save stand: how many have been made, the one waiting, and whether this screen is gone. */
  const retryAttemptRef = useRef(0);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const unmountedRef = useRef(false);
  const healSettingsRef = useRef<() => Promise<void>>(async () => {});

  settingsSnapshotForDebouncedSaveRef.current = settings;
  /** Read by the panel-close save below, which must not run while the first load has not succeeded. */
  const settingsPersistEnabledRef = useRef(false);
  settingsPersistEnabledRef.current = settingsPersistEnabled;

  /**
   * One generic setter that every per-field `setSomething` below delegates to. Supports a plain
   * value or a React-style functional update (`setSomething(prev => ...)`, which a few callers —
   * `PermissionsTab`'s capability toggles, `OllamaWhereAiRunsSection`'s named-host list — rely on),
   * because it stands in for what used to be forty-eight independent `useState` setters.
   */
  const setSettingsField = useCallback(
    <K extends keyof BonsaiSettingsSnapshotInput>(
      key: K,
      value: BonsaiSettingsSnapshotInput[K] | ((prev: BonsaiSettingsSnapshotInput[K]) => BonsaiSettingsSnapshotInput[K])
    ) => {
      setSettings((prev) => {
        const nextValue =
          typeof value === "function"
            ? (value as (prev: BonsaiSettingsSnapshotInput[K]) => BonsaiSettingsSnapshotInput[K])(prev[key])
            : value;
        if (Object.is(nextValue, prev[key])) return prev;
        return { ...prev, [key]: nextValue };
      });
    },
    []
  );

  /** `{ setLatencyWarningSeconds, setAskMode, ... }` -- one per field, built off `SETTINGS_FIELD_KEYS`. */
  const fieldSetters = useMemo<SettingsFieldSetters>(() => {
    const out: Record<string, (value: unknown) => void> = {};
    for (const key of SETTINGS_FIELD_KEYS) {
      out[`set${capitalize(key)}`] = (value: unknown) =>
        setSettingsField(key, value as BonsaiSettingsSnapshotInput[typeof key]);
    }
    return out as unknown as SettingsFieldSetters;
  }, [setSettingsField]);

  /**
   * Mirror the mode into localStorage so the shell can read it **synchronously** at mount.
   * `resolveInitialTab` decides the opening tab on the first render, and settings only arrive a
   * `load_settings` round trip later — reading it from state there would always be one open
   * behind, or would flash the wrong tab. `settings.json` stays the source of truth; this is a
   * read cache, `bonsai:`-prefixed so *Clear all plugin data* wipes it with everything else.
   */
  useEffect(() => {
    saveTabResumeMode(settings.tabResumeMode);
  }, [settings.tabResumeMode]);

  // For controls that are Developer-tab only but sit where no prop reaches (developerTabSignal.ts).
  useEffect(() => {
    publishDeveloperTabShown(settings.showDeveloperTab);
  }, [settings.showDeveloperTab]);

  // The folded tabs' landing rule and the Developer switch read this, with its setter (openSectionsAsYouWalkSignal.ts).
  useEffect(() => {
    publishOpenSectionsAsYouWalk(settings.sectionsOpenAsYouWalk, fieldSetters.setSectionsOpenAsYouWalk);
  }, [settings.sectionsOpenAsYouWalk, fieldSetters]);

  // The Settings switch for the notice after a Steam screenshot, with the permission it needs (screenshotNoticeSignal.ts).
  useEffect(() => {
    publishScreenshotNotice(settings.screenshotNoticeEnabled, settings.capabilities.media_library_access, fieldSetters.setScreenshotNoticeEnabled);
  }, [settings.screenshotNoticeEnabled, settings.capabilities.media_library_access, fieldSetters]);

  /**
   * What a save's response does: the response is the whole file as it is now, so it becomes the
   * last confirmed disk state, and every field the person has not touched since the last confirmed
   * state takes the disk's value on screen too. The baseline and the screen then never disagree
   * about a field the person did not change, which is what keeps the next save from sending it.
   * A field the person changed meanwhile keeps their value and stays pending.
   */
  const confirmSavedSettings = useCallback((saved: BonsaiSettings) => {
    const fresh = snapshotFromBonsaiSettings(normalizeSettings(saved));
    const oldBaseline = settingsBaselineRef.current;
    const adopted = untouchedFieldsWithNewerDiskValue(settingsSnapshotForDebouncedSaveRef.current, oldBaseline, fresh);
    settingsBaselineRef.current = fresh;
    const keys = Object.keys(adopted) as (keyof BonsaiSettingsSnapshotInput)[];
    if (keys.length === 0) return;
    settingsSnapshotForDebouncedSaveRef.current = { ...settingsSnapshotForDebouncedSaveRef.current, ...adopted };
    setSettings((prev) => {
      const next = { ...prev } as Record<string, unknown>;
      let changed = false;
      for (const key of keys) {
        if (JSON.stringify(prev[key]) === JSON.stringify(oldBaseline[key])) {
          next[key] = adopted[key];
          changed = true;
        }
      }
      return changed ? (next as BonsaiSettingsSnapshotInput) : prev;
    });
  }, []);

  /** A save (or the first load) failed: remember which settings did not arrive and try again after a wait. */
  const noteSaveFailed = useCallback((keys: string[]) => {
    rememberUnsavedSettings(keys);
    if (unmountedRef.current || retryTimerRef.current !== undefined) return;
    const delay = SAVE_RETRY_DELAYS_MS[retryAttemptRef.current];
    if (delay === undefined) return;
    retryAttemptRef.current += 1;
    retryTimerRef.current = setTimeout(() => {
      retryTimerRef.current = undefined;
      void healSettingsRef.current();
    }, delay);
  }, []);

  /** A save (or a load) got through: these keys are on disk again. */
  const noteSaveWorked = useCallback((keys: string[] | "all") => {
    if (keys === "all") unsentKeys.clear();
    else for (const k of keys) unsentKeys.delete(k);
    retryAttemptRef.current = 0;
  }, []);

  const hydrateFromSettings = useCallback((saved: BonsaiSettings) => {
    const normalized = normalizeSettings(saved);
    const snapshot = snapshotFromBonsaiSettings(normalized);
    setSettings(snapshot);
    settingsSnapshotForDebouncedSaveRef.current = snapshot;
    settingsBaselineRef.current = { ...snapshot };
    setSettingsPersistEnabled(true);
  }, []);

  const pauseDebouncedSettingsSave = useCallback(async () => {
    settingsPersistEpochRef.current += 1;
    const deadline = Date.now() + 3000;
    while (settingsSaveInFlightRef.current > 0 && Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  }, []);

  /**
   * The payload for a save a popup makes itself (the AI models screen's Done, the try order, the
   * AI character): what changed on screen since the last confirmed disk state, plus the
   * popup's own patch. Same rule as the automatic save below, for the same reason — a full copy
   * writes this screen's stale belief about fields the back end changed on its own. Measured on
   * the Deck (workshop:test-evidence/plan64-ROUTING-MERGE-01-top.json): Done on the AI models screen
   * wrote the knowledge base location back to the folder a download had just replaced, and the
   * tab offered to download the library again.
   */
  const buildChangedSettingsPayload = useCallback(
    (patch?: Partial<BonsaiSettings>): Partial<BonsaiSettings> => {
      const changed = diffBonsaiSettingsPayload(
        toBonsaiSettingsPayload(settingsBaselineRef.current),
        toBonsaiSettingsPayload(settingsSnapshotForDebouncedSaveRef.current),
      );
      return patch ? { ...changed, ...patch } : changed;
    },
    [],
  );

  const flushSettingsSnapshotNow = useCallback(async () => {
    await pauseDebouncedSettingsSave();
    settingsSaveInFlightRef.current += 1;
    try {
      const saved = await callDeckyWithTimeout<[BonsaiSettings], BonsaiSettings>("save_settings", [
        toBonsaiSettingsPayload(settingsSnapshotForDebouncedSaveRef.current),
      ]);
      hydrateFromSettings(saved);
      noteSaveWorked("all");
      return saved;
    } finally {
      settingsSaveInFlightRef.current -= 1;
    }
  }, [hydrateFromSettings, noteSaveWorked, pauseDebouncedSettingsSave]);

  /**
   * Saves what changed on screen since the last confirmed disk state, right now, instead of
   * waiting for the 400 ms automatic save. For a moment when the panel is about to close under the
   * change (a notice box that closes Quick Access): a close cancels the waiting timer, and a
   * session restore treats the on-screen value as already saved, so nothing would ever write it.
   * Same changed-fields-only rule as the automatic save, so a field this screen does not know
   * changed is left alone. Does nothing when nothing changed.
   */
  const persistChangedSettingsNow = useCallback(async () => {
    await pauseDebouncedSettingsSave();
    const patch = diffBonsaiSettingsPayload(
      toBonsaiSettingsPayload(settingsBaselineRef.current),
      toBonsaiSettingsPayload(settingsSnapshotForDebouncedSaveRef.current)
    );
    if (Object.keys(patch).length === 0) {
      noteSaveWorked("all");
      return;
    }
    settingsSaveInFlightRef.current += 1;
    try {
      const saved = await callDeckyWithTimeout<[Partial<BonsaiSettings>], BonsaiSettings>("save_settings", [patch]);
      confirmSavedSettings(saved);
      noteSaveWorked(Object.keys(patch));
    } catch (err) {
      console.error("save_settings failed (persist now)", err);
      noteSaveFailed(Object.keys(patch));
    } finally {
      settingsSaveInFlightRef.current -= 1;
    }
  }, [pauseDebouncedSettingsSave, confirmSavedSettings, noteSaveFailed, noteSaveWorked]);

  /**
   * A first load failed, so the screen shows defaults and saving is off. Ask again. When the back end
   * answers, the disk's values are shown, and the few settings the person changed on the defaults screen
   * meanwhile are laid back on top, so the next automatic save sends exactly those (and nothing the
   * person did not touch, which could be older than the disk).
   */
  const loadAgainAfterFailedLoad = useCallback(async () => {
    try {
      const saved = await callDeckyWithTimeout<[], BonsaiSettings>("load_settings", []);
      const defaults = defaultSettingsSnapshot();
      const live = settingsSnapshotForDebouncedSaveRef.current;
      const touched: Record<string, unknown> = {};
      for (const key of SETTINGS_FIELD_KEYS) {
        if (JSON.stringify(live[key]) !== JSON.stringify(defaults[key])) touched[key] = live[key];
      }
      hydrateFromSettings(saved);
      noteSaveWorked([]);
      if (Object.keys(touched).length > 0) {
        const merged = { ...settingsSnapshotForDebouncedSaveRef.current, ...touched } as BonsaiSettingsSnapshotInput;
        settingsSnapshotForDebouncedSaveRef.current = merged;
        setSettings(merged);
      }
    } catch (err) {
      console.error("load_settings failed (try again)", err);
      noteSaveFailed([]);
    }
  }, [hydrateFromSettings, noteSaveFailed, noteSaveWorked]);

  /** What the wait after a failure runs: load again when the first load failed, otherwise send what is unsent. */
  healSettingsRef.current = async () => {
    if (settingsPersistEnabledRef.current) await persistChangedSettingsNow();
    else await loadAgainAfterFailedLoad();
  };

  /**
   * A screen that is thrown away leaves no waiting try behind (a rebuilt screen picks the unsent keys up
   * on its own load). One that never got a good load also leaves its changes noted: the rebuilt screen
   * would take them from the restored copy as already saved.
   */
  useEffect(() => {
    unmountedRef.current = false;
    return () => {
      unmountedRef.current = true;
      clearTimeout(retryTimerRef.current);
      retryTimerRef.current = undefined;
      if (settingsPersistEnabledRef.current) return;
      const defaults = defaultSettingsSnapshot();
      const live = settingsSnapshotForDebouncedSaveRef.current;
      rememberUnsavedSettings(
        SETTINGS_FIELD_KEYS.filter((k) => JSON.stringify(live[k]) !== JSON.stringify(defaults[k])).map(
          (k) => SETTINGS_FIELD_BACKEND_KEY[k],
        ),
      );
    };
  }, []);

  /*
   * Plan 78 (entry C): a setting changed less than 400 ms before Quick Access closes was lost,
   * because closing cancels the waiting timer above. So whatever is waiting is saved at once when
   * the panel's page is hidden or when this screen unmounts (Decky removes it for a popup).
   *
   * Which signal fires on the Deck: the panel's own page (`getUiDocument`, not SharedJSContext's)
   * is shown and hidden by Quick Access, and `useAskBarInitialRingClaim` already trusts its
   * `visibilitychange` for the same open/close. An unmount is the proven path for a popup (see
   * bonsaiSessionSurvival.ts). Both are wired because neither alone is measured for every close.
   *
   * It reuses `persistChangedSettingsNow`: changed fields only (never a whole copy), nothing sent
   * when nothing changed, and a second trigger (hide, then unmount) waits for the first save to
   * land and then finds nothing left to send. The call goes out through Decky from SharedJSContext,
   * which outlives the panel's page, so the page going away does not cancel it.
   */
  useEffect(() => {
    const doc = getUiDocument();
    const saveWhatIsWaiting = () => {
      if (settingsPersistEnabledRef.current) void persistChangedSettingsNow();
    };
    const onVisibilityChange = () => {
      if (doc.visibilityState !== "visible") saveWhatIsWaiting();
    };
    doc.addEventListener("visibilitychange", onVisibilityChange);
    return () => {
      doc.removeEventListener("visibilitychange", onVisibilityChange);
      saveWhatIsWaiting();
    };
  }, [persistChangedSettingsNow]);

  const syncSettingsFromDisk = useCallback(async () => {
    await pauseDebouncedSettingsSave();
    const saved = await callDeckyWithTimeout<[], BonsaiSettings>("load_settings", []);
    hydrateFromSettings(saved);
    return saved;
  }, [hydrateFromSettings, pauseDebouncedSettingsSave]);

  useEffect(() => {
    let cancelled = false;
    // Asked at the same time as the load. A failed or odd answer counts as "not a first run", so a
    // broken call can never make the screen wipe a person's remembered flags.
    const firstRunAnswer = callDeckyWithTimeout<[], { first_run?: unknown }>("get_settings_first_run", [])
      .then((answer) => answer?.first_run === true)
      .catch(() => false);
    callDeckyWithTimeout<[], BonsaiSettings>("load_settings", [])
      .then((saved) => {
        if (cancelled) return;
        const ignoreRestored = shouldIgnoreRestoredSettingsSnapshot(pluginDataClearSeenAtMountRef.current);
        const restored = ignoreRestored ? null : takeRestoredSettingsSnapshot();
        if (restored) {
          hydrateFromSettings(normalizeSettings(toBonsaiSettingsPayload(restored)));
          if (unsentKeys.size > 0) {
            // A save before the rebuild failed: for those settings the disk's value is the last confirmed
            // one, not the restored copy's, so the difference is sent now.
            const disk = snapshotFromBonsaiSettings(normalizeSettings(saved));
            const baseline = { ...settingsBaselineRef.current } as Record<string, unknown>;
            for (const key of SETTINGS_FIELD_KEYS) {
              if (unsentKeys.has(SETTINGS_FIELD_BACKEND_KEY[key])) baseline[key] = disk[key];
            }
            settingsBaselineRef.current = baseline as unknown as BonsaiSettingsSnapshotInput;
            void persistChangedSettingsNow();
          }
        } else {
          hydrateFromSettings(saved);
          if (ignoreRestored) {
            acknowledgePluginDataClearHandled();
          }
        }
      })
      .catch(() => {
        /*
         * A failed read shows defaults — all of them, no exceptions (D18, option A, locked
         * 2026-08-27).
         *
         * Four fields used to be missing from this reset with nothing saying why: reply
         * language, both model routing orders, and the spoiler auto-reveal flag. They kept
         * whatever was already in state, which is invisible on a first open (state is already at
         * its defaults) but wrong after a read fails *following* a good one — a backend restart
         * with the menu open. Everything else snapped back to defaults while those four kept
         * showing values the plugin had just admitted it could not read, which is the worst of
         * both: a screen telling two stories, and the four still showing user-set values are the
         * ones a user would least suspect.
         *
         * They fell out because this used to be a sixth hand-maintained copy of the field list in
         * this file. It is not anymore: this reset and the successful-load path both call
         * `setSettings` with a complete `BonsaiSettingsSnapshotInput` built from
         * `SETTINGS_FIELD_BACKEND_KEY`, so a field missing from one and not the other is no
         * longer an available mistake to make.
         */
        if (cancelled) return;
        setSettingsPersistEnabled(false);
        setSettings(defaultSettingsSnapshot());
        noteSaveFailed([]);
      })
      .finally(() => {
        void firstRunAnswer.then((firstRun) => {
          if (!cancelled) {
            setSettingsFirstRun(firstRun);
            setSettingsLoaded(true);
          }
          markSettingsLoaded();
        });
      });
    return () => {
      cancelled = true;
    };
  }, [hydrateFromSettings, persistChangedSettingsNow, noteSaveFailed]);

  useEffect(() => {
    if (!settingsPersistEnabled) return;
    const epochAtSchedule = settingsPersistEpochRef.current;
    const timer = setTimeout(() => {
      if (settingsPersistEpochRef.current !== epochAtSchedule) return;
      const nextPayload = toBonsaiSettingsPayload(settingsSnapshotForDebouncedSaveRef.current);
      const baselinePayload = toBonsaiSettingsPayload(settingsBaselineRef.current);
      const patch = diffBonsaiSettingsPayload(baselinePayload, nextPayload);
      // Nothing actually changed since the last confirmed disk state -- do not send an empty
      // save, and do not let it reset the baseline to a possibly-stale round trip.
      if (Object.keys(patch).length === 0) return;
      settingsSaveInFlightRef.current += 1;
      callDeckyWithTimeout<[Partial<BonsaiSettings>], BonsaiSettings>("save_settings", [patch])
        .then((saved) => {
          confirmSavedSettings(saved);
          noteSaveWorked(Object.keys(patch));
        })
        .catch((err) => {
          console.error("save_settings failed", err);
          noteSaveFailed(Object.keys(patch));
        })
        .finally(() => {
          settingsSaveInFlightRef.current -= 1;
        });
    }, 400);
    return () => clearTimeout(timer);
  }, [settings, settingsPersistEnabled, confirmSavedSettings, noteSaveFailed, noteSaveWorked]);

  return {
    ...settings,
    ...fieldSetters,
    settingsLoaded,
    hydrateFromSettings,
    pauseDebouncedSettingsSave,
    buildChangedSettingsPayload,
    flushSettingsSnapshotNow,
    persistChangedSettingsNow,
    syncSettingsFromDisk,
    /**
     * The same object already spread onto this return value above, handed back once more under
     * its own name so a caller that needs every setting as one `BonsaiSettingsSnapshotInput` (the
     * session-survival snapshot) can take it directly instead of rebuilding it field by field.
     */
    settingsSnapshot: settings,
    /** null until the back end answers, then whether it found no settings file (see the state above). */
    settingsFirstRun,
  };
}

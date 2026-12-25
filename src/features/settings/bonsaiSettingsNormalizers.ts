/**
 * Title: Making sense of a settings file that might say anything
 *
 * Purpose: A saved settings file can hold almost anything — an old value
 * from a version of the plugin that worked differently, a value someone
 * edited by hand, or nothing at all for a setting that did not exist yet
 * when the file was written. This file is where every one of those cases
 * gets turned into a safe, known value the rest of the plugin can trust
 * without checking again. Most settings are simple — a toggle, or a
 * choice from a short list — and share one of a handful of common rules
 * defined once near the bottom of the file. A few need their own
 * function: a legacy name to read as well as the current one, two
 * settings that have to agree with each other, or a value built from
 * more than one saved field.
 *
 * Used for: Every time settings are loaded — when the plugin opens, after
 * a save round-trip, and when restoring a snapshot taken before a popup
 * closed the plugin's screen.
 *
 * Solves: Puts every one of these safety rules in one place, so a
 * question like "what happens if this setting is missing" or "what
 * happens if someone typed something odd into the settings file by hand"
 * has exactly one answer instead of a different guess in every place
 * that reads a setting.
 *
 * Does not: Decide what a setting's default should be, or what type it
 * is — see bonsaiSettingsSchema for the list of settings and their
 * starting values. This file only cleans up whatever value already
 * arrived.
 *
 * How it works: Most settings are declared as one row in the `SIMPLE_FIELDS` table near the
 * bottom, built from one of a handful of shared field-kind functions near the top of the file
 * (`boolDefaultFalse`, `enumOf`, and the rest) — mirroring
 * `_SIMPLE_FIELDS` in settings_service.py. The plain on/off switches are not written here: their
 * names and starting values are in plainSwitches.ts, which a script writes from
 * scripts/settings_list.json, and `plainSwitchRows()` turns each into a row. `normalizeSettings()`
 * runs every row through its coercer, then layers the handful of settings that need something a
 * table row cannot express — a legacy key, another field's value, or a nested structure — on top
 * by calling their own named function directly. A choice that took over from an older setting is
 * read in bonsaiSettingsOldChoices.ts.
 */
import {
  AI_CHARACTER_ACCENT_INTENSITY_IDS,
  DEFAULT_AI_CHARACTER_ACCENT_INTENSITY,
  type AiCharacterAccentIntensityId,
} from "../characters/aiCharacterAccentIntensity";
import { ASK_MODE_CHOICES, type AskModeChoice } from "../ask/bar/askMode";
import {
  ASK_THINK_EFFORT_IDS,
  DEFAULT_ASK_THINK_EFFORT,
  type AskThinkEffortId,
} from "./askThinkEffort";
import {
  DEFAULT_REPLY_VERBOSITY,
  isReplyVerbosityId,
  type ReplyVerbosityId,
} from "./replyVerbosity";
import { normalizeReplyLanguage } from "../../shared/i18n/replyLanguage";
import {
  DEFAULT_OLLAMA_KEEP_ALIVE,
  isOllamaKeepAliveDuration,
  type OllamaKeepAliveDuration,
} from "../ai-connection/ollamaKeepAlive";
import { AI_CHARACTER_CUSTOM_TEXT_MAX, isValidPresetId } from "../characters/characterCatalog";
import {
  normalizeModelPolicyNonFossUnlocked,
  normalizeModelPolicyTier,
  type ModelPolicyTierId,
} from "../models/modelPolicy";
import {
  DEFAULT_AI_CHARACTER_CUSTOM_TEXT,
  DEFAULT_AI_CHARACTER_PRESET_ID,
  DEFAULT_ASK_MODE,
  DEFAULT_DESKTOP_APP_LOG_LEVEL,
  DEFAULT_LATENCY_WARNING_SECONDS,
  DEFAULT_REQUEST_TIMEOUT_SECONDS,
  DEFAULT_SCREENSHOT_ATTACHMENT_PRESET,
  DEFAULT_UNIFIED_INPUT_PERSISTENCE_MODE,
  DEFAULT_CHAT_TEXT_SIZE,
  CHAT_TEXT_SIZE_OPTIONS,
  DEFAULT_SPOILER_TIER,
  SPOILER_TIER_OPTIONS,
  DEFAULT_VOICE_STT_MODEL,
  LATENCY_WARNING_STEP_SECONDS,
  MAX_LATENCY_WARNING_SECONDS,
  MAX_NAMED_OLLAMA_HOSTS,
  MAX_FROZEN_TEST_CHIPS,
  FROZEN_TEST_CHIP_MAX_LEN,
  MAX_REQUEST_TIMEOUT_SECONDS,
  MIN_LATENCY_WARNING_SECONDS,
  MIN_REQUEST_TIMEOUT_SECONDS,
  REQUEST_TIMEOUT_STEP_SECONDS,
  TAB_RESUME_MODE_OPTIONS,
  DEFAULT_TAB_RESUME_MODE,
  VOICE_STT_MODEL_OPTIONS,
  TUNE_MODE_OPTIONS,
  TUNE_LENGTH_OPTIONS,
  TUNE_THINKING_OPTIONS,
  type TuneMode,
  type TuneLength,
  type TuneThinking,
  type BonsaiCapabilities,
  type BonsaiSettings,
  type DesktopAppLogLevel,
  type NamedOllamaHost,
  type ScreenshotAttachmentPreset,
  type TabResumeMode,
  type UnifiedInputPersistenceMode,
  type ChatTextSize,
  type SpoilerTier,
  type VoiceSttModelId,
} from "./bonsaiSettingsSchema";
import { PLAIN_SWITCHES } from "./plainSwitches";
import {
  readAnswerControl,
  readCavemanCharacter,
  readLogQuestionOff,
  readSuggestionChips,
} from "./bonsaiSettingsOldChoices";

/** Tier ``non_foss`` without explicit unlock collapses to ``open_weight`` so we never persist an illegal pair. */
function reconcileModelPolicySettings(
  tierRaw: unknown,
  unlockRaw: unknown,
): { model_policy_tier: ModelPolicyTierId; model_policy_non_foss_unlocked: boolean } {
  const tier = normalizeModelPolicyTier(tierRaw);
  const unlock = normalizeModelPolicyNonFossUnlocked(unlockRaw);
  if (tier !== "non_foss") {
    return { model_policy_tier: tier, model_policy_non_foss_unlocked: false };
  }
  if (!unlock) {
    return { model_policy_tier: "open_weight", model_policy_non_foss_unlocked: false };
  }
  return { model_policy_tier: "non_foss", model_policy_non_foss_unlocked: true };
}

function clampNumber(value: unknown, fallback: number, minimum: number, maximum: number): number {
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  const rounded = Math.round(parsed);
  return Math.max(minimum, Math.min(maximum, rounded));
}

function snapToStep(value: number, minimum: number, maximum: number, step: number): number {
  const clamped = Math.max(minimum, Math.min(maximum, value));
  const offset = clamped - minimum;
  const snapped = minimum + Math.round(offset / step) * step;
  return Math.max(minimum, Math.min(maximum, snapped));
}

export function normalizeLatencyWarningSeconds(
  value: unknown,
  fallback: number = DEFAULT_LATENCY_WARNING_SECONDS,
): number {
  const clamped = clampNumber(value, fallback, MIN_LATENCY_WARNING_SECONDS, MAX_LATENCY_WARNING_SECONDS);
  return snapToStep(clamped, MIN_LATENCY_WARNING_SECONDS, MAX_LATENCY_WARNING_SECONDS, LATENCY_WARNING_STEP_SECONDS);
}

export function normalizeRequestTimeoutSeconds(
  value: unknown,
  fallback: number = DEFAULT_REQUEST_TIMEOUT_SECONDS,
): number {
  const clamped = clampNumber(value, fallback, MIN_REQUEST_TIMEOUT_SECONDS, MAX_REQUEST_TIMEOUT_SECONDS);
  return snapToStep(clamped, MIN_REQUEST_TIMEOUT_SECONDS, MAX_REQUEST_TIMEOUT_SECONDS, REQUEST_TIMEOUT_STEP_SECONDS);
}

/**
 * Normalize warning + timeout independently, then enforce strict ordering (warning &lt; timeout).
 * Prefers raising the timeout on conflicts; if that hits max, lowers the warning instead.
 */
export function reconcileLatencyWarningAndTimeout(
  warningRaw: unknown,
  timeoutRaw: unknown,
): { latency_warning_seconds: number; request_timeout_seconds: number } {
  let warning = normalizeLatencyWarningSeconds(warningRaw, DEFAULT_LATENCY_WARNING_SECONDS);
  let timeout = normalizeRequestTimeoutSeconds(timeoutRaw, DEFAULT_REQUEST_TIMEOUT_SECONDS);

  if (warning < timeout) {
    return { latency_warning_seconds: warning, request_timeout_seconds: timeout };
  }

  let t = timeout;
  while (warning >= t && t < MAX_REQUEST_TIMEOUT_SECONDS) {
    t += REQUEST_TIMEOUT_STEP_SECONDS;
  }
  t = Math.min(t, MAX_REQUEST_TIMEOUT_SECONDS);
  t = normalizeRequestTimeoutSeconds(t, timeout);
  if (warning < t) {
    return { latency_warning_seconds: warning, request_timeout_seconds: t };
  }

  let w = warning;
  while (w >= t && w > MIN_LATENCY_WARNING_SECONDS) {
    w -= LATENCY_WARNING_STEP_SECONDS;
  }
  w = normalizeLatencyWarningSeconds(w, warning);
  if (w >= t) {
    w = Math.max(
      MIN_LATENCY_WARNING_SECONDS,
      Math.min(MAX_LATENCY_WARNING_SECONDS, t - LATENCY_WARNING_STEP_SECONDS),
    );
    w = snapToStep(w, MIN_LATENCY_WARNING_SECONDS, MAX_LATENCY_WARNING_SECONDS, LATENCY_WARNING_STEP_SECONDS);
  }
  return { latency_warning_seconds: w, request_timeout_seconds: t };
}

function normalizeScreenshotAttachmentPreset(
  data: Record<string, unknown> | null | undefined,
): ScreenshotAttachmentPreset {
  if (!data) {
    return DEFAULT_SCREENSHOT_ATTACHMENT_PRESET;
  }
  const direct = data.screenshot_attachment_preset;
  if (direct === "low" || direct === "mid" || direct === "max") {
    return direct;
  }
  const leg = data.screenshot_max_dimension;
  if (leg === 1920 || leg === "1920") return "mid";
  if (leg === 3160 || leg === "3160") return "max";
  return DEFAULT_SCREENSHOT_ATTACHMENT_PRESET;
}

// --- field kinds -------------------------------------------------------------
// Mirrors the `_SIMPLE_FIELDS` table in py_modules/backend/settings/settings_service.py.
// Most settings are one of a handful of plain shapes; declaring them keeps "add a setting" to
// one row per language instead of a hand-written function each. Settings needing a legacy key,
// another field's value, or a nested structure stay as functions below, on purpose.
//
// The predicates are not interchangeable. `=== true` and `!== false` differ for every
// non-boolean value, and the two string kinds differ for non-strings. See
// tests/contracts/settings-hostile-inputs.json, which pins both languages to the same answers.

/** Off unless the value is exactly `true` — any other type stays off. */
function boolDefaultFalse(value: unknown): boolean {
  return value === true;
}

/** On unless the user explicitly saved `false` — a missing key stays on. */
function boolDefaultTrue(value: unknown): boolean {
  return value !== false;
}

/**
 * One table row for each plain on/off switch in plainSwitches.ts: a switch that starts on stays on unless
 * saved as exactly `false`, and one that starts off stays off unless saved as exactly `true`. A name that
 * `BonsaiSettings` does not have is a type error on that name (its type here is `never`).
 */
function plainSwitchRows<S extends Record<string, boolean>>(
  switches: S & { [N in Exclude<keyof S, keyof BonsaiSettings>]: never },
): { [N in keyof S]: (value: unknown) => boolean } {
  const rows = {} as { [N in keyof S]: (value: unknown) => boolean };
  for (const name of Object.keys(switches) as (keyof S)[]) {
    rows[name] = switches[name] ? boolDefaultTrue : boolDefaultFalse;
  }
  return rows;
}

/** Membership in `options` or the default. `trim` normalizes first; matching stays case-sensitive. */
function enumOf<T extends string>(
  options: readonly T[],
  fallback: T,
  { trim = false }: { trim?: boolean } = {},
): (value: unknown) => T {
  const allowed = new Set<string>(options);
  return (value: unknown): T => {
    if (typeof value !== "string") return fallback;
    const candidate = trim ? value.trim() : value;
    return allowed.has(candidate) ? (candidate as T) : fallback;
  };
}

/** The retired "Search only" name, still read from an older settings file. */
const RETIRED_SEARCH_ONLY = "persist_search_only";
const readUnifiedInputPersistenceMode = enumOf<UnifiedInputPersistenceMode | typeof RETIRED_SEARCH_ONLY>(
  ["persist_all", RETIRED_SEARCH_ONLY, "no_persist"],
  DEFAULT_UNIFIED_INPUT_PERSISTENCE_MODE,
);

/** Mirrors Python's `sanitize_unified_input_persistence_mode`: a saved "Search" loads as off. */
function normalizeUnifiedInputPersistenceMode(value: unknown): UnifiedInputPersistenceMode {
  const mode = readUnifiedInputPersistenceMode(value);
  return mode === RETIRED_SEARCH_ONLY ? "no_persist" : mode;
}

/**
 * QA-only: exact questions pinned into the preset carousel, in order. Mirrors Python's
 * `sanitize_frozen_test_chips`. Free text by design — resolving
 * entries against the built-in preset list would leave it unable to hold a real QA question.
 */
function normalizeFrozenTestChips(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (out.length >= MAX_FROZEN_TEST_CHIPS) break;
    if (typeof item !== "string") continue;
    const text = item.trim().slice(0, FROZEN_TEST_CHIP_MAX_LEN);
    if (!text || seen.has(text)) continue;
    seen.add(text);
    out.push(text);
  }
  return out;
}

function normalizeNamedOllamaHosts(value: unknown): NamedOllamaHost[] {
  if (!Array.isArray(value)) return [];
  const out: NamedOllamaHost[] = [];
  for (const item of value) {
    if (out.length >= MAX_NAMED_OLLAMA_HOSTS) break;
    if (!item || typeof item !== "object") continue;
    const rec = item as { label?: unknown; host?: unknown };
    if (typeof rec.label !== "string" || typeof rec.host !== "string") continue;
    const label = rec.label.trim().slice(0, 32);
    const host = rec.host.trim().slice(0, 128);
    if (!label || !host) continue;
    out.push({ label, host });
  }
  return out;
}

/**
 * Mirror of Python's `str(value or "").strip()` for the value types that realistically reach
 * settings.json. Exact for strings and numbers, which is what matters: a version or path
 * written unquoted must read the same on both sides.
 *
 * Not exact for booleans, objects and arrays — Python would stringify those to `"True"` or a
 * container repr. Those are garbage-in cases with no sensible reading, so both sides discard
 * them here rather than pretending at parity.
 */
function coerceScalarToTrimmedString(value: unknown): string {
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" && Number.isFinite(value) && value !== 0) return String(value).trim();
  return "";
}

/** Matches Python, which rejects traversal outright rather than storing it. */
function normalizeRagCorpusPath(value: unknown): string {
  const raw = coerceScalarToTrimmedString(value);
  if (!raw) return "";
  if (raw.replace(/\\/g, "/").includes("..")) return "";
  return raw.slice(0, 512);
}

function normalizeShowDeveloperTab(value: unknown, legacyShowDebugTab?: unknown): boolean {
  if (value === true) return true;
  if (legacyShowDebugTab === true) return true;
  return false;
}

const _askModeSet = new Set<string>(ASK_MODE_CHOICES);

function normalizeAskMode(value: unknown): AskModeChoice {
  if (value === "deep") {
    return "expert";
  }
  if (typeof value === "string" && _askModeSet.has(value)) {
    return value as AskModeChoice;
  }
  return DEFAULT_ASK_MODE;
}

function normalizeOllamaKeepAlive(value: unknown): OllamaKeepAliveDuration {
  if (typeof value === "string" && isOllamaKeepAliveDuration(value)) {
    return value;
  }
  return DEFAULT_OLLAMA_KEEP_ALIVE;
}

function normalizeReplyVerbosity(value: unknown): ReplyVerbosityId {
  if (typeof value === "string") {
    // The older name "Short" reads as caveman.
    const raw = value.trim().toLowerCase() === "short" ? "caveman" : value;
    if (isReplyVerbosityId(raw)) {
      return raw;
    }
  }
  return DEFAULT_REPLY_VERBOSITY;
}

/** Mirrors Python's `sanitize_ai_character_random`: on unless `false` or a word that means off. */
function normalizeAiCharacterRandom(value: unknown): boolean {
  if (value === false) return false;
  return typeof value !== "string" || !["false", "0", "no", "off", ""].includes(value.trim().toLowerCase());
}

export function normalizeAiCharacterPresetId(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_AI_CHARACTER_PRESET_ID;
  const t = value.trim();
  if (!t || !isValidPresetId(t)) return DEFAULT_AI_CHARACTER_PRESET_ID;
  return t;
}

export function normalizeAiCharacterCustomText(value: unknown): string {
  if (typeof value !== "string") return DEFAULT_AI_CHARACTER_CUSTOM_TEXT;
  let s = value.replace(/\r\n/g, "\n").replace(/\r/g, "\n").trim();
  if (!s) return DEFAULT_AI_CHARACTER_CUSTOM_TEXT;
  if (s.length > AI_CHARACTER_CUSTOM_TEXT_MAX) s = s.slice(0, AI_CHARACTER_CUSTOM_TEXT_MAX);
  return s;
}


function normalizeCapabilities(value: unknown): BonsaiCapabilities {
  const raw =
    typeof value === "object" && value !== null ? (value as Partial<BonsaiCapabilities>) : {};
  return {
    filesystem_write: raw.filesystem_write === true,
    media_library_access: raw.media_library_access === true,
    steam_logs_read: raw.steam_logs_read === true,
    microphone_access: raw.microphone_access === true,
    internet_downloads: raw.internet_downloads === true,
  };
}

function normalizeModelRoutingOrder(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const t = item.trim();
    if (!t || t.length > 96 || seen.has(t)) continue;
    if (!/^[a-z0-9][a-z0-9._-]{0,63}(:[a-z0-9._-]{1,32})?$/i.test(t)) continue;
    seen.add(t);
    out.push(t);
    if (out.length >= 16) break;
  }
  return out;
}

// --- the field table ---------------------------------------------------------
// One row per setting whose rule is a plain shape, mirroring `_SIMPLE_FIELDS` in
// settings_service.py. The plain on/off switches are not written here: their names and starting
// values are in plainSwitches.ts, written by scripts/settings_list.py from scripts/settings_list.json,
// and `plainSwitchRows` turns each into a row. Every other row is written by hand, here and there;
// tests/contracts/settings-defaults.json and settings-hostile-inputs.json fail if the two
// disagree. Anything needing a legacy key, another field's value, or a nested structure is
// deliberately absent — see the functions above and `normalizeSettings` below. A name must not be in
// both the list and the special rules below: those are laid over the table afterwards, so its row
// would do nothing. `scripts/settings_list.py --check` finds the usual shapes (a name at the start of
// a line from this table onward); `plainSwitches.test.ts` sends every listed name through
// `normalizeSettings` and finds any other shape.
//
// A few rows delegate to a named function rather than a kind, because the rule's option list
// lives in that field's own module.
const SIMPLE_FIELDS = {
  ...plainSwitchRows(PLAIN_SWITCHES),
  // Trimmed before matching so a hand-edited `" verbose "` reads the same as in Python.
  desktop_app_log_level: enumOf<DesktopAppLogLevel>(
    ["off", "default", "verbose"],
    DEFAULT_DESKTOP_APP_LOG_LEVEL,
    { trim: true },
  ),
  // Defaults to `resume` rather than off, because resuming the tab you left is the intended behavior and
  // this control exists to compare the alternatives, not to gate the feature.
  tab_resume_mode: enumOf<TabResumeMode>(TAB_RESUME_MODE_OPTIONS, DEFAULT_TAB_RESUME_MODE, {
    trim: true,
  }),
  // One on/off switch: `persist_all` is on, everything else is off. The old "Search" name is
  // still read from an older settings file, but it loads as off.
  unified_input_persistence_mode: normalizeUnifiedInputPersistenceMode,
  // Normal unless the person picks another; an old settings file with no value reads as Normal.
  chat_text_size: enumOf<ChatTextSize>(CHAT_TEXT_SIZE_OPTIONS, DEFAULT_CHAT_TEXT_SIZE, { trim: true }),
  // Default unless the person picks another; an old settings file with no value, or an unknown one, reads as Default.
  spoiler_tier: enumOf<SpoilerTier>(SPOILER_TIER_OPTIONS, DEFAULT_SPOILER_TIER, { trim: true }),
  // Trimmed before matching, case-sensitive, and an unknown value falls back to `off` —
  // an unrecognised effort must not silently turn thinking on.
  ask_think_effort: enumOf<AskThinkEffortId>(
    ASK_THINK_EFFORT_IDS,
    DEFAULT_ASK_THINK_EFFORT,
    { trim: true },
  ),
  // The Developer tab's tuning rows. Never read from an older setting: `auto` leaves the choice alone.
  tune_mode: enumOf<TuneMode>(TUNE_MODE_OPTIONS, "auto", { trim: true }),
  tune_length: enumOf<TuneLength>(TUNE_LENGTH_OPTIONS, "auto", { trim: true }),
  tune_thinking: enumOf<TuneThinking>(TUNE_THINKING_OPTIONS, "auto", { trim: true }),
  reply_language: normalizeReplyLanguage,
  ollama_keep_alive: normalizeOllamaKeepAlive,
  // Character.
  ai_character_enabled: boolDefaultFalse,
  ai_character_random: normalizeAiCharacterRandom,
  ai_character_preset_id: normalizeAiCharacterPresetId,
  ai_character_custom_text: normalizeAiCharacterCustomText,
  ai_character_accent_intensity: enumOf<AiCharacterAccentIntensityId>(
    AI_CHARACTER_ACCENT_INTENSITY_IDS,
    DEFAULT_AI_CHARACTER_ACCENT_INTENSITY,
    { trim: true },
  ),
  rag_corpus_version: (value: unknown) => coerceScalarToTrimmedString(value).slice(0, 64),
  // Voice and credentials.
  voice_stt_model: enumOf<VoiceSttModelId>(VOICE_STT_MODEL_OPTIONS, DEFAULT_VOICE_STT_MODEL, {
    trim: true,
  }),
} as const satisfies { [K in keyof BonsaiSettings]?: (value: unknown) => BonsaiSettings[K] };

type SimpleFieldKey = keyof typeof SIMPLE_FIELDS;

export function normalizeSettings(data: unknown): BonsaiSettings {
  const raw = typeof data === "object" && data !== null ? (data as Partial<BonsaiSettings>) : {};
  const rawRecord =
    typeof data === "object" && data !== null ? (data as Record<string, unknown>) : undefined;

  const simple = {} as { [K in SimpleFieldKey]: BonsaiSettings[K] };
  for (const key of Object.keys(SIMPLE_FIELDS) as SimpleFieldKey[]) {
    const coerce = SIMPLE_FIELDS[key] as (value: unknown) => BonsaiSettings[SimpleFieldKey];
    simple[key] = coerce(raw[key]) as never;
  }

  // Everything below needs something a table row cannot express: another field's value, a
  // legacy key, a nested structure, or a pairwise reconciliation.
  const latencyTimeout = reconcileLatencyWarningAndTimeout(
    raw.latency_warning_seconds ?? DEFAULT_LATENCY_WARNING_SECONDS,
    raw.request_timeout_seconds ?? DEFAULT_REQUEST_TIMEOUT_SECONDS,
  );
  const modelPolicy = reconcileModelPolicySettings(raw.model_policy_tier, raw.model_policy_non_foss_unlocked);
  const showDeveloperTab = normalizeShowDeveloperTab(raw.show_developer_tab, rawRecord?.show_debug_tab);
  const capabilities = normalizeCapabilities(raw.capabilities);
  const askMode = normalizeAskMode(raw.ask_mode);
  // An older file's Terse switch (`terse_mode`) is read once: a saved true is the slider's
  // Terse stop, whatever style was saved; anything else leaves the slider where it was. The key
  // itself is not in the result, so the next save does not write it again.
  const replyVerbosity = rawRecord?.terse_mode === true ? "terse" : normalizeReplyVerbosity(raw.reply_verbosity);

  return {
    ...simple,
    // Clamped as a pair — the warning must land below the timeout.
    latency_warning_seconds: latencyTimeout.latency_warning_seconds,
    request_timeout_seconds: latencyTimeout.request_timeout_seconds,
    // Reconciled as a pair — tier 3 requires the non-FOSS acknowledgment.
    model_policy_tier: modelPolicy.model_policy_tier,
    model_policy_non_foss_unlocked: modelPolicy.model_policy_non_foss_unlocked,
    // Read a legacy key as well as their own.
    screenshot_attachment_preset: normalizeScreenshotAttachmentPreset(rawRecord),
    ask_mode: askMode,
    reply_verbosity: replyVerbosity,
    // Choices that took over from older settings, which stay in the file.
    answer_control: readAnswerControl(raw.answer_control, askMode, replyVerbosity, simple.ask_think_effort),
    suggestion_chips: readSuggestionChips(raw.suggestion_chips, raw.preset_single_chip),
    log_question_off: readLogQuestionOff(raw.log_question_off, capabilities),
    ...readCavemanCharacter(raw.answer_control, replyVerbosity, raw.ai_character_enabled),
    show_developer_tab: showDeveloperTab,
    // Structured or list-valued.
    capabilities,
    named_ollama_hosts: normalizeNamedOllamaHosts(raw.named_ollama_hosts),
    dev_frozen_test_chips: normalizeFrozenTestChips(raw.dev_frozen_test_chips),
    text_model_routing_order: normalizeModelRoutingOrder(raw.text_model_routing_order),
    vision_model_routing_order: normalizeModelRoutingOrder(raw.vision_model_routing_order),
    // Path validation beyond a length cap (traversal rejection).
    rag_corpus_path: normalizeRagCorpusPath(raw.rag_corpus_path),
  };
}

/**
 * Title: Suggested prompt chips
 * Purpose: Own the three question chips above the Ask box — what they say and when they change.
 * Used for: The Ask hook calls this; the Main tab draws whatever comes out of it.
 * Solves: Choosing chips is its own job. It mixes three sampled prompts with chips drawn from
 *         what the knowledge base knows about the running game, and it re-rolls on five
 *         different triggers. None of that has anything to do with asking a question.
 * Does not: Ask anything, or know a reply has arrived.
 * Caution: Taken out of useBonsaiAskOrchestration with the order of its own
 *          hooks unchanged, because React only tolerates a fixed order. It is called from
 *          exactly the position the block holds there. Keep it there.
 */
import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { Router } from "@decky/ui";

import {
  composePresetSeedsWithSessionRag,
  setSessionRagCarouselCandidates,
} from "./composePresetSeedsWithSessionRag";
import type { SessionRagChipCandidate } from "./sessionRagComposer";
import {
  getContextualPresets,
  getRandomPresets,
  LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT,
  type PresetPrompt,
} from "./presets";
import { fetchSessionRagChipCandidates } from "./sessionRagChipCandidates";
import { takeChipTurn, useChipReaskTriggers } from "./useChipReaskTriggers";
import type { BonsaiSessionSurvivalSnapshot } from "../plugin-shell/bonsaiSessionSurvival";
import type { AppliedResult } from "../../types/bonsaiUi";

export type UseSuggestedPromptChipsArgs = {
  /** What the plugin kept from before it was closed, if anything. */
  survivalPeek: BonsaiSessionSurvivalSnapshot | null;
  /** The running game, tracked by the checklist hook, so both agree on which game it is. */
  trackedRunningAppId: string;
  useLocalKnowledgeBase?: boolean;
  settingsLoaded?: boolean;
  devForceSessionRagChips?: boolean;
  /** Everything the spoiler settings say, as one text. A new text asks for the game's chips again. */
  spoilerSetting?: string;
  /** Saves a changed setting right away: the back end reads it from disk when it picks the chips. */
  saveSettingsNow?: () => Promise<void>;
};

export interface SuggestedPromptChips {
  lastApplied: AppliedResult | null;
  setLastApplied: Dispatch<SetStateAction<AppliedResult | null>>;
  suggestedPrompts: PresetPrompt[];
  setSuggestedPrompts: Dispatch<SetStateAction<PresetPrompt[]>>;
  reseedSuggestedPrompts: (
    mode: "random" | "contextual",
    category?: string,
    forceRefresh?: boolean,
  ) => Promise<void>;
}

/**
 * Own the three chips and re-roll them when something makes them stale.
 *
 * Seven things cause a re-roll, and they are not interchangeable: the first open once
 * settings have loaded, the running game changing, a spoiler setting changing, the developer override being flipped,
 * the game notes being switched back on or another chat being opened (both in useChipReaskTriggers.ts),
 * and the Ask code asking for a contextual set after a reply. Each has its own guard,
 * because overlapping guards would keep chips drawn from the
 * knowledge base from ever appearing.
 *
 * Every hook below must keep its position. React matches hooks by the order they run in.
 */
export function useSuggestedPromptChips(
  a: UseSuggestedPromptChipsArgs,
): SuggestedPromptChips {
  const { survivalPeek, trackedRunningAppId } = a;

  const [lastApplied, setLastApplied] = useState<AppliedResult | null>(
    () => survivalPeek?.lastApplied ?? null
  );
  const [suggestedPrompts, setSuggestedPrompts] = useState<PresetPrompt[]>(
    () => survivalPeek?.suggestedPrompts ?? getRandomPresets(3, { useLocalKnowledgeBase: a.useLocalKnowledgeBase }),
  );
  const ragCandidatesCacheRef = useRef<{
    appId: string;
    candidates: SessionRagChipCandidate[];
    /** True while the carousel's published list still carries the closest marks of the last answer. */
    closestPublished?: boolean;
  }>({
    appId: "",
    candidates: [],
  });
  const prevAppIdForPresetReseedRef = useRef<string | undefined>(undefined);
  // Always reseed on mount, so reopening the QAM draws fresh chips. Starting it as
  // `!!survivalPeek?.suggestedPrompts?.length` would make a restored session skip the
  // reseed entirely and keep the same three chips for the rest of the Steam session — the
  // session RAG roll would never re-run, so RAG chips could never appear after the first seeding.
  // The ref still guards against re-running when `reseedSuggestedPrompts` changes identity.
  //
  // Restored prompts stay on screen until the reseed's RPC resolves, so there is no empty
  // carousel frame; the survival snapshot is what makes that hand-off seamless.
  const coldMountPresetReseedDoneRef = useRef(false);

  const loadSessionRagCandidates = useCallback(
    async (
      appId: string,
      appName: string,
      forceRefresh = false,
      isNewest: () => boolean = () => true,
    ): Promise<SessionRagChipCandidate[]> => {
      if (!a.useLocalKnowledgeBase) {
        ragCandidatesCacheRef.current = { appId, candidates: [] };
        setSessionRagCarouselCandidates([]);
        return [];
      }
      if (
        !forceRefresh &&
        ragCandidatesCacheRef.current.appId === appId &&
        ragCandidatesCacheRef.current.candidates.length > 0
      ) {
        // The closest-to-the-last-question marks belong to the answer they were fetched after; a
        // reseed of the cached list is not that answer, so it leads with nothing in particular. The
        // cache never holds the marks; the list the carousel draws from loses them here too.
        const cached = ragCandidatesCacheRef.current.candidates;
        if (ragCandidatesCacheRef.current.closestPublished) {
          ragCandidatesCacheRef.current.closestPublished = false;
          setSessionRagCarouselCandidates(cached, {
            ...(a.devForceSessionRagChips ? { ragProbability: 1 } : {}),
          });
        }
        return cached;
      }
      const candidates = await fetchSessionRagChipCandidates({
        appId,
        appName,
      });
      if (!isNewest()) {
        return candidates; // overtaken (another chat or game): neither kept nor published
      }
      ragCandidatesCacheRef.current = {
        appId,
        candidates: candidates.map(({ closest: _spent, ...rest }) => rest),
        closestPublished: candidates.some((c) => c.closest === true),
      };
      // The carousel tick draws from these too, or the corpus chip seeded below is carried out of
      // the window within about four ticks and never returns. The QA override rides along so it
      // forces the whole carousel rather than only the seeded slots.
      setSessionRagCarouselCandidates(candidates, {
        ...(a.devForceSessionRagChips ? { ragProbability: 1 } : {}),
      });
      return candidates;
    },
    [a.useLocalKnowledgeBase, a.devForceSessionRagChips],
  );

  const applyComposedSuggestedPrompts = useCallback(
    (staticSeeds: PresetPrompt[], candidates: SessionRagChipCandidate[]) => {
      setSuggestedPrompts(
        composePresetSeedsWithSessionRag({
          staticSeeds,
          ragCandidates: candidates,
          // QA override: every eligible slot takes a RAG chip instead of rolling 0.3, so
          // a check of those chips does not depend on luck. Developer tab only, default off.
          ...(a.devForceSessionRagChips ? { ragProbability: 1 } : {}),
        }),
      );
    },
    [a.devForceSessionRagChips],
  );

  const reseedNow = useCallback(
    async (mode: "random" | "contextual", category?: string, forceRefresh = false) => {
      const appId = Router.MainRunningApp?.appid?.toString() ?? "";
      const appName = Router.MainRunningApp?.display_name ?? "";
      const samplerOptions = { useLocalKnowledgeBase: a.useLocalKnowledgeBase };
      const staticSeeds =
        mode === "contextual" && category
          ? getContextualPresets(category, 3, { ...samplerOptions, gameRunning: appId !== "" })
          : getRandomPresets(3, samplerOptions);
      const isNewest = takeChipTurn();
      if (!a.useLocalKnowledgeBase) {
        // Empties the kept and published note buttons, so another game's cannot come back with the notes.
        void loadSessionRagCandidates(appId, appName);
        setSuggestedPrompts(staticSeeds);
        return;
      }
      const candidates = await loadSessionRagCandidates(appId, appName, forceRefresh, isNewest);
      if (isNewest()) {
        applyComposedSuggestedPrompts(staticSeeds, candidates);
      }
    },
    [a.useLocalKnowledgeBase, applyComposedSuggestedPrompts, loadSessionRagCandidates],
  );
  /*
   * One identity for the life of the hook, always running the newest reseedNow. The Ask hook calls
   * this after every answer from applyBackgroundStatusToUi, a useCallback that does not list it as
   * a dependency, so it would keep the copy from its first render -- when the knowledge-base setting still
   * read its UI default (off) because settings had not loaded. Every after-answer reseed would then draw
   * from the pool that holds the "Turn on the knowledge base" chip, with the knowledge base on,
   * and never mix in the game's own note chips.
   */
  const reseedNowRef = useRef(reseedNow);
  reseedNowRef.current = reseedNow;
  const reseedSuggestedPrompts = useCallback(
    (mode: "random" | "contextual", category?: string, forceRefresh = false) =>
      reseedNowRef.current(mode, category, forceRefresh),
    [],
  );
  /*
   * And whatever reaches the row -- chips kept from before the panel closed, or drawn on the first
   * render before settings loaded -- never offers to turn on a knowledge base that is already on.
   * The row's own rotation fills a gap from the filtered pool (normalizeThreeSeeds).
   */
  const shownPrompts = useMemo(
    () =>
      a.useLocalKnowledgeBase
        ? suggestedPrompts.filter((p) => p.text !== LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT)
        : suggestedPrompts,
    [suggestedPrompts, a.useLocalKnowledgeBase],
  );

  useEffect(() => {
    // Wait for load_settings before spending the one-shot reseed. useLocalKnowledgeBase
    // starts at its UI default of false, so reseeding first takes reseedSuggestedPrompts'
    // static-only early return AND marks the mount reseed done. The re-run that follows
    // hydration is then swallowed by the guard below, which is why session RAG chips could
    // not appear on any open -- reopening only re-ran the same losing race.
    if (a.settingsLoaded === false) {
      return;
    }
    if (coldMountPresetReseedDoneRef.current) {
      return;
    }
    coldMountPresetReseedDoneRef.current = true;
    void reseedSuggestedPrompts("random");
  }, [a.settingsLoaded, reseedSuggestedPrompts]);

  const prevDevForceRagRef = useRef(a.devForceSessionRagChips);
  useEffect(() => {
    if (prevDevForceRagRef.current === a.devForceSessionRagChips) {
      return;
    }
    prevDevForceRagRef.current = a.devForceSessionRagChips;
    // Bypass both the cold-mount guard and the appId guard: the survival snapshot would
    // otherwise keep the previously composed chips for the rest of the session.
    void reseedSuggestedPrompts("random", undefined, true);
  }, [a.devForceSessionRagChips, reseedSuggestedPrompts]);

  useEffect(() => {
    const prev = prevAppIdForPresetReseedRef.current;
    prevAppIdForPresetReseedRef.current = trackedRunningAppId;
    if (prev === undefined) {
      return;
    }
    if (prev === trackedRunningAppId) {
      return;
    }
    void reseedSuggestedPrompts("random");
  }, [reseedSuggestedPrompts, trackedRunningAppId]);

  // Turning spoiler covers on must take the bosses' names off the row at once, not after the next answer.
  const prevSpoilerSettingRef = useRef(a.spoilerSetting);
  const { spoilerSetting, saveSettingsNow, settingsLoaded } = a;
  useEffect(() => {
    if (prevSpoilerSettingRef.current === spoilerSetting) {
      return;
    }
    prevSpoilerSettingRef.current = spoilerSetting;
    if (settingsLoaded === false) {
      return; // the settings arriving, not a change: the first open draws the row
    }
    void Promise.resolve(saveSettingsNow?.()).then(() => reseedSuggestedPrompts("random", undefined, true));
  }, [spoilerSetting, saveSettingsNow, settingsLoaded, reseedSuggestedPrompts]);

  useChipReaskTriggers({
    notesOn: a.useLocalKnowledgeBase === true,
    settingsLoaded,
    saveSettingsNow,
    reask: () => void reseedSuggestedPrompts("random", undefined, true),
  });

  return {
    lastApplied,
    setLastApplied,
    suggestedPrompts: shownPrompts,
    setSuggestedPrompts,
    reseedSuggestedPrompts,
  };
}

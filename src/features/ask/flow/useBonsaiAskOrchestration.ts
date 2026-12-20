/**
 * Title: The Ask flow
 *
 * Purpose: Runs the whole life of one question, from the moment Ask is
 * pressed to the moment an answer — or a refusal — is on screen. It also
 * owns everything else about the chat around that question: the history of
 * older turns, Strategy Guide's branch picker and checklist, the
 * reply-feedback chips, and picking a half-finished question back up after
 * the plugin panel was closed and reopened while it was still running.
 *
 *     onAskOllama(question)
 *          │
 *          ▼
 *     start_background_game_ai  ───────►  usually: "pending" — the answer
 *          │                               is now being worked on
 *          │                                    │
 *          │                                    ▼
 *          │                          startBackgroundStatusPolling() asks
 *          │                          get_background_game_ai_status roughly
 *          │                          once a second
 *          │                                    │
 *          │                                    ▼
 *          │                          applyBackgroundStatusToUi() turns each
 *          │                          reply into what the screen shows: the
 *          │                          thinking line, the text streaming in
 *          │                          so far, or, once the status turns
 *          │                          "completed", "failed" or "cancelled",
 *          │                          the finished answer
 *          │
 *          └── sometimes instead: "completed" right away (a local command
 *               bonsAI answers itself, never touching the AI), "busy"
 *               (another question is already running), or "invalid" /
 *               "blocked" (refused before it ever reached the AI)
 *
 * Used for: index.tsx builds one of these per mount and hands its whole
 * returned bundle of state and callbacks down through MainTab into the
 * transcript and the Ask bar.
 *
 * Solves: One place that owns everything about asking a question, so the
 * screen files that actually draw the chat only ever show state — they never
 * decide it themselves.
 *
 * Does not: Run the AI, or decide what a question is allowed to say — that
 * happens on the PC or Deck side, in main.py and the services beside it.
 * Does not draw any of the chat itself — see MainTabChatTranscript.
 *
 * How it works:
 * 1. onAskOllama() is the whole submit path: it validates the question, asks
 *    the backend to start work with start_background_game_ai(), and reads
 *    what came back — an immediate answer, a refusal, "busy", or the normal
 *    case, where it hands off to polling.
 * 2. useBackgroundGameAi() is the actual polling engine underneath this
 *    hook; startBackgroundStatusPolling() and startNextRequest() are how
 *    this file drives it, and applyBackgroundStatusToUi() is the one
 *    function every poll result passes through on its way to becoming what
 *    the screen shows.
 * 3. onCancelAsk() stops a question without throwing away whatever text has
 *    already streamed in — it waits, with a bounded grace period, for the
 *    backend's own confirmation of what was kept.
 * 4. A mount-time effect resumes a question that was still running when the
 *    plugin last closed, by asking get_background_game_ai_status once and
 *    resuming polling if it is still pending.
 * 5. Everything else here — the archived-turn history, the strategy branch
 *    and checklist state, the reply-feedback chips (lifted into
 *    useReplyFeedbackChips), and session restore — is state this hook keeps
 *    so the screen files can stay simple.
 *
 * This file's own argument type lives beside its return type, in
 * ../types/askOrchestrationArgs.ts and ../types/askOrchestration.ts. The Ask box's game tag's
 * own running-game poll is useOllamaGameContextSync, and the Show-details refresh is
 * useInputTransparencyRefresh. The mount-time restore effect itself (point 4 below) is
 * useAskMountRestore, and the Strategy Guide branch-pick and checklist-toggle callbacks are
 * useStrategyBranchActions.
 *
 * Gotchas:
 * - The mount-time restore effect runs exactly once (an empty dependency
 *   list) on purpose. The callbacks it needs change identity on every
 *   render, and depending on them directly re-ran the whole restore on every
 *   render — a status check to the back end, re-apply, a state change,
 *   another render — a loop this file's own comments say was measured
 *   directly.
 * - Reordering the hooks in this file risks a poll callback that is stale by
 *   the time it fires, if that reordering changes which render's closures a
 *   callback captures.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import { toaster } from "@decky/api";
import { Router } from "@decky/ui";

import type { AskAttachment } from "../../../types/bonsaiUi";
import type { BonsaiAskOrchestration } from "./askOrchestration";
import type { UseBonsaiAskOrchestrationArgs } from "./askOrchestrationArgs";
import { type AskModeChoice, type AskModeId } from "../../settings/bonsaiSettingsSchema";
import { ASK_MODE_IDS } from "../bar/askMode";
import { buildResponseText } from "../../power/appliedTuningText";
import { detectPromptCategory } from "../../preset-carousel/presets";
import { shouldResetChecklist, shouldSendChecklistState } from "../auto/effectiveAskMode";
import { normalizeStrategyGuideBranches } from "../../strategy/strategyGuideBranches";
import { paintAnswerChecklist } from "../../strategy/strategyChecklistAnswer";
import {
  normalizeStrategyChecklist,
  strategyChecklistToAskPayload,
} from "../../strategy/strategyChecklist";
import { clearStrategyChecklistSession } from "../../strategy/strategyChecklistPersistence";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../../shared/deckyCall";
import { stripSoftContinueCue } from "./stripSoftContinueCue";
import { uiActiveElement } from "../../../shared/dpad/uiDocument";
import { BACKGROUND_STREAM_POLL_MS, useBackgroundGameAi } from "./useBackgroundGameAi";
import type {
  AppendDesktopChatEventPayload,
  AppendDesktopNoteResult,
  AskAttachmentSnapshot,
  BackgroundRequestStatus,
  BackgroundStartResponse,
  LastExchangeSnapshot,
  LiveReasoningSnapshot,
  PendingArchiveTurn,
  PresetCarouselInjectPayload,
  ReplyFollowUpPending,
} from "../../../types/backgroundAsk";
import type { ModelPolicyDisclosurePayload } from "../../models/modelPolicy";
import type {
  OllamaContextUi,
  StrategyGuideBranchesPayload,
  AskThreadCollapsedTurn,
  AskThreadExpandedTurnKey,
} from "../../../types/bonsaiUi";
import { hasResponseAutosaved } from "../../user-notes/desktopChatAutosave";
import { saveReplyToDesktopNote } from "../../developer/saveReplyToDesktopNote";
import { questionBypassesOllamaPcIpRequirement } from "./localOnlyAskCommands";
import { normalizePresetCarouselInject } from "../../preset-carousel/presetCarouselInject";
import type { KbAttachedNote, TransparencySnapshot } from "../../../types/inputTransparency";
import { keepIfUnchanged } from "./keepIfUnchanged";
import { THINKING_BLURB_PLACEHOLDER, sanitizeThinkingSummary } from "./thinkingSummaryText";
import { reasoningFromFinishedStatus } from "../../answer/reasoning/reasoningDisplay";
import { normalizeLowMemory } from "../../answer/transcript/lowMemoryMarker";
import { normalizeRestMissing } from "../../answer/transcript/restMissingLine";
import { isPendingPlaceholderResponse, isStopNoticeResponse } from "./askThinkingPhases";
import { useSmoothStreamReveal } from "../../answer/stream/useSmoothStreamReveal";
import { peekBonsaiSessionPendingRestore } from "../../plugin-shell/bonsaiSessionSurvival";
import {
  initialExpandedTurnKeyFromSurvival,
  resolveInitialOllamaContext,
  gameFieldsFromStatus,
} from "./askOrchestrationRestore";
import { type ReplyMicroActionId } from "../../answer/reply-actions/replyMicroActions";
import { startAskCompletionWatch, stopAskCompletionWatch } from "./bonsaiAskCompletionWatch";
import { gameIsRunning, smoothRevealFor, streamPollMsFor } from "../../answer/stream/lighterWhileGameRuns";
import { useStrategyChecklistSession } from "../../strategy/useStrategyChecklistSession";
import { useSuggestedPromptChips } from "../../preset-carousel/useSuggestedPromptChips";
import { useReplyFeedbackChips } from "../../answer/reply-actions/useReplyFeedbackChips";
import { useOllamaGameContextSync } from "./useOllamaGameContextSync";
import { useInputTransparencyRefresh } from "../../answer/details/useInputTransparencyRefresh";
import { useAskMountRestore } from "./useAskMountRestore";
import { useStrategyBranchActions } from "../../strategy/useStrategyBranchActions";
import { useAskSessionSnapshotActions } from "./useAskSessionSnapshotActions";
import { receiveStatusOffer } from "../../user-notes/userNotesStore";

export type { AskThreadExpandedTurnKey } from "../../../types/bonsaiUi";

/**
 * How long Stop keeps polling for the `cancelled` status that carries the kept draft, before
 * giving up and tearing the poll down. Generous next to the 150ms/1200ms cadences — this is the
 * "abort never landed" path, not the normal one.
 */
const STOP_STATUS_GRACE_MS = 4000;

// Both moved to ../utils/askOrchestrationRestore.ts — pure functions, testable with no React.
// Re-exported so the existing import in this hook's own test file keeps working unchanged.
export { resolveInitialOllamaContext } from "./askOrchestrationRestore";

// UseBonsaiAskOrchestrationArgs now lives in ../types/askOrchestrationArgs, beside the
// return-type it pairs with. Re-exported so the existing import in this hook's own test
// file keeps working unchanged.
export type { UseBonsaiAskOrchestrationArgs } from "./askOrchestrationArgs";

/*
 * In: UseBonsaiAskOrchestrationArgs — the current settings this needs to ask
 * correctly (which AI mode, spoiler masking, the Ollama PC address, whether
 * a local knowledge base is on), the question box's own state and setter,
 * and a long list of smaller callbacks for saving settings, persisting the
 * search text, and reporting failures.
 * Out: BonsaiAskOrchestration — every piece of Ask-related state the screen
 * needs to draw (the current answer, the turn history, whether a question is
 * running, the strategy panels) and every callback that changes it
 * (onAskOllama, onCancelAsk, clearUnifiedInput, and the rest returned at the
 * bottom of this function).
 * What can go wrong: a question that never gets a reply at all (backend
 * unreachable, or the plugin panel closed before start_background_game_ai
 * answered) is caught by the try/catch inside the submit path and shown as
 * plain error text rather than left spinning forever. A poll that keeps
 * returning "pending" past the plugin's own patience shows the slow-answer
 * warning rather than doing anything to the request itself.
 *
 * 1. Pull apart the args and set up every piece of local Ask state — the
 *    current answer text, the turn history, which turn is expanded, the
 *    strategy panels, and a handful of refs used to survive a re-render or a
 *    remount without losing track of an in-flight question.
 * 2. Build applyBackgroundStatusToUi, the function every poll result passes
 *    through: it reads a status object's `status` field and writes the
 *    matching React state for pending, cancelled, completed or failed.
 * 3. Wire up useBackgroundGameAi, the polling engine, feeding it
 *    applyBackgroundStatusToUi as the callback it drives.
 * 4. On mount, try once to resume a question that was already running
 *    before this component existed, and start polling again if it still is.
 * 5. Build clearUnifiedInput and onCancelAsk, the two ways a question in
 *    flight can be stopped from the screen.
 * 6. Build onAskOllama, the submit path: validate, archive the previous
 *    turn if one is waiting to be, call start_background_game_ai, and branch
 *    on what came back.
 * 7. Build the smaller pieces — strategy branch and checklist handling,
 *    session restore, and the reset used when a chat slot is cleared.
 * 8. Return the whole bundle described in Out above.
 */
export function useBonsaiAskOrchestration(
  args: UseBonsaiAskOrchestrationArgs,
): BonsaiAskOrchestration {
  const survivalPeek = peekBonsaiSessionPendingRestore();

  // --- Strategy checklist session (per-game disk sync) ---
  const {
    strategyChecklist,
    setStrategyChecklist,
    strategyChecklistRef,
    hydrateStrategyChecklistFromDisk,
    trackedRunningAppId,
  } = useStrategyChecklistSession(args.askMode);

  // --- Presentation state (survival restore on mount) ---
  const [ollamaResponse, setOllamaResponse] = useState(() => survivalPeek?.ollamaResponse ?? "");
  const [ollamaContext, setOllamaContext] = useState<OllamaContextUi>(() =>
    resolveInitialOllamaContext(
      trackedRunningAppId || (Router.MainRunningApp?.appid?.toString() ?? ""),
      survivalPeek?.ollamaContext,
    ),
  );
  const [lastExchange, setLastExchange] = useState<LastExchangeSnapshot | null>(
    () => survivalPeek?.lastExchange ?? null
  );
  const [strategyGuideBranches, setStrategyGuideBranches] = useState<StrategyGuideBranchesPayload | null>(
    () => survivalPeek?.strategyGuideBranches ?? null
  );
  /*
   * Which chat slot's Ask produced the current `strategyGuideBranches` payload. A background
   * poll answers a specific slot's question no matter which slot is on screen when it lands, so
   * the branch block belongs to whichever slot asked it — not to whichever slot happens to be
   * active when the payload is exposed below. Nothing needs to touch this on every one of the
   * clear-to-null sites: a null payload has no owner worth checking.
   */
  const strategyGuideBranchesOwnerSlotIdRef = useRef<string | null>(
    survivalPeek?.strategyGuideBranches ? survivalPeek?.activeSlotId ?? null : null,
  );

  const [modelPolicyDisclosure, setModelPolicyDisclosure] = useState<ModelPolicyDisclosurePayload | null>(
    () => survivalPeek?.modelPolicyDisclosure ?? null
  );
  const [presetCarouselInject, setPresetCarouselInject] = useState<PresetCarouselInjectPayload | null>(
    () => survivalPeek?.presetCarouselInject ?? null
  );
  const [shortcutSetupVariant, setShortcutSetupVariant] = useState<NonNullable<
    BackgroundRequestStatus["shortcut_setup"]
  > | null>(() => survivalPeek?.shortcutSetupVariant ?? null);
  /*
   * Blanks the three things that hang off a finished answer: the Strategy Guide branch picker,
   * the model-policy notice and the preset-carousel injection. Several places blank exactly
   * these three, in this order. The shortcut-setup notice is not part of it: only some of those
   * places also blank it, so they do that on the next line. It is a plain function, not a hook,
   * so it adds nothing to the hook order.
   */
  const clearAnswerExtras = () => {
    setStrategyGuideBranches(null);
    setModelPolicyDisclosure(null);
    setPresetCarouselInject(null);
  };
  const lastStrategyAskQuestionRef = useRef<string>("");
  const pendingReplyFollowUpRef = useRef<ReplyFollowUpPending | null>(null);
  /*
   * What THIS open of the panel pressed Ask with. Both stay null until Ask is pressed here: on a
   * fresh open (Quick Access closed and reopened) nothing in this hook knows what the question on
   * screen was asked with, and a made-up "Speed, no screenshots" there is worse than "unknown" --
   * it dropped the Strategy checklist and sent refine chips out in the wrong mode (plan 78).
   */
  const lastAskContextRef = useRef<{
    attachments: AskAttachmentSnapshot[] | null;
    askMode: AskModeId | null;
    rawQuestion: string;
  }>({ attachments: null, askMode: null, rawQuestion: "" });

  // --- Ask thread archive refs ---
  // The shape moved to PendingArchiveTurn in ../types/backgroundAsk.ts, so it can be shared
  // with useStrategyBranchActions below without a second, drifting copy of it.
  const pendingArchiveTurnRef = useRef<PendingArchiveTurn | null>(null);
  const pendingThreadQuestionDisplayRef = useRef<string | null>(null);
  /** Last request_id whose completion already re-seeded suggested prompts (reseed is randomized). */
  const promptsReseededForRequestRef = useRef<number | null>(null);
  /*
   * Models already warned about for unsupported thinking. Keyed by model tag so a user with
   * one thinking and one non-thinking model hears about each once, and deduped because the
   * same terminal status can be applied more than once (restore + poll) — see the reseed
   * guard below for the same hazard.
   */
  const thinkingUnsupportedWarnedRef = useRef<Set<string>>(new Set());
  const lastFlushedExchangeQuestionRef = useRef<string>("");
  const [askThreadCollapsed, setAskThreadCollapsed] = useState<AskThreadCollapsedTurn[]>(
    () => survivalPeek?.askThreadCollapsed ?? []
  );
  const askThreadCollapsedRef = useRef(askThreadCollapsed);
  useEffect(() => {
    askThreadCollapsedRef.current = askThreadCollapsed;
  }, [askThreadCollapsed]);
  const [expandedTurnKey, setExpandedTurnKey] = useState<AskThreadExpandedTurnKey>(
    () => initialExpandedTurnKeyFromSurvival()
  );
  const [askThreadDisplayQuestion, setAskThreadDisplayQuestion] = useState(
    () => survivalPeek?.askThreadDisplayQuestion ?? ""
  );
  const [isAsking, setIsAsking] = useState(false);
  /** Stop was pressed: show a small notice beside the kept answer instead of replacing it. */
  const [askStopped, setAskStopped] = useState(false);
  /*
   * A pending poll belongs to a slot the user is no longer looking at. The ask bar still has to
   * know the backend is busy (`isAsking` stays true), but the transcript must not draw a live
   * turn for it — otherwise the slot the user IS looking at grows an empty live header and the
   * empty-slot preview can never render.
   */
  const [isForeignPendingAsk, setIsForeignPendingAsk] = useState(false);
  /** Set on Stop until the `cancelled` status lands, so a late terminal result cannot overwrite it. */
  const stopRequestedRef = useRef(false);

  // Read inside onCancelAsk without making the callback churn on every keystroke.
  const ollamaResponseRef = useRef(ollamaResponse);
  ollamaResponseRef.current = ollamaResponse;
  const askThreadDisplayQuestionRef = useRef(askThreadDisplayQuestion);
  askThreadDisplayQuestionRef.current = askThreadDisplayQuestion;

  // --- Running game context (Ollama app_id chip) ---
  // Lifted into useOllamaGameContextSync. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const syncOllamaContextFromRunningApp = useOllamaGameContextSync({
    trackedRunningAppId,
    isAsking,
    setOllamaContext,
  });

  // --- Preset carousel + session RAG chips ---
  // Lifted into useSuggestedPromptChips. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const {
    lastApplied,
    setLastApplied,
    suggestedPrompts,
    setSuggestedPrompts,
    reseedSuggestedPrompts,
  } = useSuggestedPromptChips({
    survivalPeek,
    trackedRunningAppId,
    useLocalKnowledgeBase: args.useLocalKnowledgeBase,
    settingsLoaded: args.settingsLoaded,
    devForceSessionRagChips: args.devForceSessionRagChips,
  });

  // --- Stream reveal + slow-warning timers ---
  const [showSlowWarning, setShowSlowWarning] = useState(() => survivalPeek?.showSlowWarning ?? false);
  const [elapsedSeconds, setElapsedSeconds] = useState<number | null>(
    () => survivalPeek?.elapsedSeconds ?? null
  );
  const [lastTransparency, setLastTransparency] = useState<TransparencySnapshot | null>(
    () => survivalPeek?.lastTransparency ?? null
  );
  const [thinkingSummary, setThinkingSummary] = useState<string | null>(
    () => survivalPeek?.thinkingSummary ?? null
  );
  const [lastRequestId, setLastRequestId] = useState<number | null>(
    () => survivalPeek?.lastRequestId ?? null
  );
  /*
   * The thinking of the question running right now.
   *
   * Restored from the note the panel leaves behind when it closes, so a panel closed mid-think and
   * reopened still shows the lines rather than dropping back to the stock waiting phrase. It is
   * written on EVERY poll, not only when the answer finishes: a per-turn fact that only reaches the
   * screen at the end shows up on screen as a flicker at the end — plan 54 needed a whole extra
   * commit for exactly that on the live answer bubble.
   */
  const [liveReasoning, setLiveReasoning] = useState<LiveReasoningSnapshot | null>(
    () => survivalPeek?.liveReasoning ?? null
  );
  /**
   * Plan 58 phase 1: the "From the notes" block's own material for the live turn, read off
   * every "pending" poll the same reason `liveReasoning` above is -- a per-turn fact that only
   * reaches the screen once the reply finishes shows up as a flicker at the end (plan 54's own
   * lesson). Not carried in the session-survival snapshot: a panel closed mid-stream and
   * reopened falls back to the stock waiting phrase the same as `thinkingSummary` does, not to a
   * stale note list.
   */
  const [kbAttachedNotes, setKbAttachedNotes] = useState<KbAttachedNote[] | null>(null);
  const [isStreamingPreview, setIsStreamingPreview] = useState(false);
  const [isStreamSettling, setIsStreamSettling] = useState(false);

  const streamRevealActive = isStreamingPreview || isStreamSettling;
  const streamPreviewActiveRef = useRef(false);
  useEffect(() => {
    streamPreviewActiveRef.current = streamRevealActive;
  }, [streamRevealActive]);

  useEffect(() => {
    if (!isStreamSettling) return;
    const id = requestAnimationFrame(() => {
      setIsStreamSettling(false);
      setIsStreamingPreview(false);
      setThinkingSummary(null);
    });
    return () => cancelAnimationFrame(id);
  }, [isStreamSettling]);

  const streamDisplayText = useSmoothStreamReveal({
    targetText: ollamaResponse,
    // While a game runs each status check's text shows as it lands, unsmoothed (plan 70).
    enabled: streamRevealActive && smoothRevealFor(gameIsRunning(ollamaContext)),
    done: !isAsking && !isStreamSettling,
  });

  /*
   * `waiting` is a finished reply painted while the two switches are still at their first-render
   * defaults (the panel reopened and the reply was already done). Whether to save it is not known
   * yet, so it waits here and is settled the moment the settings arrive (plan 78, finding 6). It
   * lives in this ref, not a ref of its own, so the Ask hook's recorded hook order stays as it was.
   */
  const desktopAutoSavePrefsRef = useRef<{
    autoSave: boolean;
    fsWrite: boolean;
    settingsLoaded: boolean | undefined;
    waiting: { rid: number; answer: string; question: string; checklist: ReturnType<typeof normalizeStrategyChecklist> } | null;
  }>({
    autoSave: args.desktopDebugNoteAutoSave,
    fsWrite: args.filesystemWrite,
    settingsLoaded: args.settingsLoaded,
    waiting: null,
  });
  useEffect(() => {
    const { waiting } = desktopAutoSavePrefsRef.current;
    const settled = args.settingsLoaded !== false;
    desktopAutoSavePrefsRef.current = {
      autoSave: args.desktopDebugNoteAutoSave,
      fsWrite: args.filesystemWrite,
      settingsLoaded: args.settingsLoaded,
      waiting: settled ? null : waiting,
    };
    if (waiting && settled && args.desktopDebugNoteAutoSave && args.filesystemWrite) {
      saveReplyToDesktopNote(waiting.rid, waiting.answer, waiting.question, waiting.checklist);
    }
  }, [args.desktopDebugNoteAutoSave, args.filesystemWrite, args.settingsLoaded]);

  useEffect(() => {
    if (!lastExchange?.question?.trim()) return;
    const qn = lastExchange.question.trim();
    if (lastFlushedExchangeQuestionRef.current === qn) return;
    /*
     * Stamp the AppID here, at completion, not at flush time. The flush runs inside the *next*
     * Ask, by which point the running game may already be a different title — and "named bosses
     * are not spoilers" is a per-game rule the display-time unwrap reads back off this turn.
     */
    pendingArchiveTurnRef.current = {
      question: lastExchange.question,
      answer: lastExchange.answer,
      appId: ollamaContext?.app_id || undefined,
      appName: lastExchange.appName || undefined,
      askedEntity: lastExchange.askedEntity || undefined,
      spoilerConsentEffective: lastExchange.spoilerConsentEffective === true,
      slotId: args.activeSlotIdRef?.current ?? null,
    };
  }, [lastExchange, ollamaContext?.app_id, args.activeSlotIdRef]);

  // --- Input transparency (Show details chip) ---
  // Lifted into useInputTransparencyRefresh. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const refreshInputTransparency = useInputTransparencyRefresh({
    setLastTransparency,
    pendingArchiveTurnRef,
  });

  // --- Poll bridge: map get_background_game_ai_status → UI state ---
  const applyBackgroundStatusToUi = useCallback(
    (status: BackgroundRequestStatus, fallbackQuestion: string = "", fromMountRead: boolean = false) => {
      /* Plan 68: the Sum up button's own job has no question and no answer to paint (useChatSumUpJob). */
      if (status.kind === "sum_up") return;
      const appId = status.app_id ?? "";
      const appContext = status.app_context === "active" ? "active" : "none";
      // The line's game: this status's, unless it names none while Steam has one running (PLAN76-L6).
      const statusGame = gameFieldsFromStatus(
        appId,
        appContext,
        status.app_name ?? "",
        fromMountRead && status.status !== "pending",
      );

      /*
       * After Stop, only `cancelled` may still touch this turn. The poll is left running on purpose
       * so the kept draft can arrive, but a `completed`/`failed` result that was already in flight
       * must not resurrect the answer the user just stopped — and a `pending` one must not put the
       * spinner back. The loop re-arms only while pending, so terminal statuses end it either way.
       */
      if (stopRequestedRef.current && status.status !== "cancelled") {
        return;
      }

      /*
       * Which slot these tokens belong to. Until the backend started sending `chat_slot_id`
       * the frontend could not tell, so cycling slots mid-stream painted slot A's answer into
       * slot B. When it is foreign we actively write the quiet values rather than merely
       * skipping the paint: nothing else clears A's paint after a switch — `selectSlot` /
       * `applySlotTranscript` reset the archived thread but not the live paint.
       */
      const payloadSlotId = typeof status.chat_slot_id === "string" ? status.chat_slot_id : null;
      const activeSlotIdNow = args.activeSlotIdRef?.current ?? null;
      /*
       * With no chat open at all, an answer that names a chat is nobody's on screen: the chat it came
       * from was deleted or is not the one remembered. The panel is rebuilt as the Delete chat box
       * closes and this read runs on every start, so the answer the back end still held came back
       * under a blank question, drawn as "..." (the last chat deleted, plan 93 lane B8). The safer
       * rule is to refuse it, finished or pending: a chat to put the answer in always exists before a
       * question is sent (`ensureActiveSlotForAsk`), and an answer asked with no chat carries no
       * `chat_slot_id`, so it is not refused. Only when the hook was given the chat pointer at all.
       */
      if (payloadSlotId && args.activeSlotIdRef && !activeSlotIdNow) return;
      const paintsForeignSlot = Boolean(
        payloadSlotId && activeSlotIdNow && payloadSlotId !== activeSlotIdNow,
      );

      if (status.status === "pending") {
        // keepIfUnchanged: this arrives as a new object on every 150 ms poll; the same one must
        // not re-render the whole plugin (keepIfUnchanged.ts has the Deck measurement).
        setOllamaContext((prev) => keepIfUnchanged(prev, {
          // Plan 54 gap 1/2: the pending poll is the only source of these while the answer is
          // still streaming — lastExchange stays empty until completion.
          ...statusGame,
          asked_entity: status.strategy_spoiler_asked_entity ?? "",
          // The same fact the finished status carries, known from the first poll so the live
          // bubble never covers a hidden block the person said they were fine seeing.
          spoiler_consent: status.strategy_spoiler_consent_effective === true,
        }));
        setIsAsking(true);
        setIsForeignPendingAsk(paintsForeignSlot);
        args.onGeneratingSlotChange?.(payloadSlotId);
        if (paintsForeignSlot) {
          // Returning to the origin slot flips this back to false and the next poll repaints
          // question, partial and caret on its own — that is the restore-on-return behavior.
          setOllamaResponse("");
          setThinkingSummary(null);
          setLiveReasoning(null);
          setIsStreamingPreview(false);
          setIsStreamSettling(false);
          setLastApplied(null);
          setElapsedSeconds(null);
          clearAnswerExtras();
          return;
        }
        /*
         * Refill the live header only when it is blank. A remount mid-Ask (QAM close/reopen
         * while still thinking) starts askThreadDisplayQuestion over at "" — the in-memory ref
         * that would normally hold it does not survive the remount — so this poll is the only
         * source left. Guarding on "currently blank" means a normal in-session poll, which
         * already has the right value (set synchronously at submit), is never overwritten with
         * a plainer caption than the one the app substituted for some presets.
         */
        const polledQuestion = typeof status.question === "string" ? status.question.trim() : "";
        if (polledQuestion) {
          setAskThreadDisplayQuestion((prev) => prev || polledQuestion);
        }
        /*
         * Python is the only writer. When a poll carries no summary — a remount mid-Ask, or a
         * status read before the opener was published — keep whatever is on screen rather than
         * composing a replacement, and fall back to the placeholder only if nothing is there.
         * Recomposing here is what let the client disagree with the backend about both the
         * template and the intent pool (06-thinking-blurbs-review.md § 2.1, § 2.2).
         */
        const polledThinking = sanitizeThinkingSummary(
          typeof status.thinking_summary === "string" ? status.thinking_summary : "",
        );
        if (polledThinking) {
          setThinkingSummary(polledThinking);
        } else {
          setThinkingSummary((prev) => prev || THINKING_BLURB_PLACEHOLDER);
        }
        /*
         * The model's own newest thinking, read on every poll beside the partial answer.
         *
         * A poll that carries nothing leaves what is already on screen alone. Two reasons: the
         * computer side stops republishing the slice once the answer starts, and a poll can land
         * before the first piece of thinking has been written. Blanking here would make the lines
         * flash away and the fold row's seconds disappear the moment the answer began.
         */
        const polledReasoning =
          typeof status.reasoning_partial === "string" ? status.reasoning_partial : "";
        const polledReasoningSeconds =
          typeof status.reasoning_seconds === "number" && Number.isFinite(status.reasoning_seconds)
            ? status.reasoning_seconds
            : null;
        if (polledReasoning.trim() || polledReasoningSeconds !== null) {
          setLiveReasoning((prev) => keepIfUnchanged(prev, {
            partial: polledReasoning.trim() ? polledReasoning : prev?.partial ?? "",
            seconds: polledReasoningSeconds ?? prev?.seconds ?? null,
          }));
        }
        /*
         * Plan 58 phase 1: the "From the notes" block's own material, read on every poll the
         * same way the reasoning slice above is. Unlike that slice this is not "keep the old
         * value when a poll carries nothing new" -- retrieval decides this once per turn and the
         * published value is stable for the rest of it, so an empty array here is itself the
         * correct, current fact ("nothing attached this turn"), not a gap to paper over.
         */
        if (Array.isArray(status.kb_attached_notes)) {
          setKbAttachedNotes((prev) => keepIfUnchanged(prev, status.kb_attached_notes ?? []));
        }
        const partialRaw =
          typeof status.partial_response === "string" ? status.partial_response : "";
        const streamingActive = status.streaming === true;
        if (streamingActive || partialRaw.trim()) {
          setOllamaResponse(partialRaw);
          setIsStreamingPreview(streamingActive);
          setIsStreamSettling(false);
        } else {
          const raw = status.response?.trim() ? status.response : "";
          setOllamaResponse(isPendingPlaceholderResponse(raw) ? "" : raw);
          setIsStreamingPreview(false);
        }
        setLastApplied(null);
        setElapsedSeconds(null);
        clearAnswerExtras();
        return;
      }

      /* Plan 111: a long answer's later part failed. It ends as a stopped answer does, except for a chat that is not
         on screen: nobody pressed Stop here, so that one takes the quiet road a failed answer takes below. */
      const restMissing = normalizeRestMissing(status.rest_missing);
      const brokeOffElsewhere = restMissing !== undefined && paintsForeignSlot;
      if (status.status === "cancelled" && !brokeOffElsewhere) {
        stopRequestedRef.current = false;
        setThinkingSummary(null);
        /* Stopped on purpose: the kept draft stays, the thinking lines go with the waiting phrase. */
        setLiveReasoning(null);
        const partialKeep =
          typeof status.partial_response === "string" && status.partial_response.trim()
            ? stripSoftContinueCue(status.partial_response).trim()
            : "";
        // `response` carries the kept draft (Plugin._cancelled_response_text); it falls back to a
        // stop status only when nothing readable had arrived, and that belongs in the notice.
        const cancelledText =
          partialKeep && !isPendingPlaceholderResponse(partialKeep)
            ? partialKeep
            : (status.response ?? "").trim();
        const cancelledBody = isStopNoticeResponse(cancelledText) ? "" : cancelledText;
        setIsStreamSettling(false);
        setIsStreamingPreview(false);
        setAskStopped(true);
        setOllamaContext({
          ...statusGame,
          asked_entity: status.strategy_spoiler_asked_entity ?? "",
          rest_missing: restMissing,
        });
        setIsAsking(false);
        setShortcutSetupVariant(null);
        setOllamaResponse(cancelledBody);
        setLastApplied(null);
        setElapsedSeconds(Number.isFinite(status.elapsed_seconds) ? status.elapsed_seconds : null);
        setLastExchange(null);
        clearAnswerExtras();
        pendingArchiveTurnRef.current = null;
        pendingThreadQuestionDisplayRef.current = null;
        void refreshInputTransparency();
        args.onGeneratingSlotChange?.(null);
        args.onSlotTurnsChanged?.();
        return;
      }

      if (status.status === "completed" || status.status === "failed" || brokeOffElsewhere) {
        const applied = status.applied ?? null;
        /*
         * The whole thinking, as the computer side kept it. From here on this is what the fold row
         * and the block it opens read, so the newest-600-characters slice the poll was publishing
         * is no longer needed — and an answer that came back with no thinking at all clears it,
         * which is what keeps the row off a turn that has nothing behind it.
         */
        const finishedReasoning = reasoningFromFinishedStatus(status);
        setLiveReasoning(null);
        const terminalText = buildResponseText(status.response ?? "No response text.", applied);
        setOllamaContext({
          ...statusGame,
          asked_entity: status.strategy_spoiler_asked_entity ?? "",
          low_memory: paintsForeignSlot ? undefined : normalizeLowMemory(status.low_memory), // plan 111: the warning's room bar
        });
        setIsAsking(false);
        setIsForeignPendingAsk(false);
        args.onGeneratingSlotChange?.(null);
        if (paintsForeignSlot && payloadSlotId && status.status === "completed" && status.success) {
          args.onSlotAnswerFinished?.(payloadSlotId);
        }
        if (!paintsForeignSlot) {
          setShortcutSetupVariant(
            status.status === "completed" && status.success ? status.shortcut_setup ?? null : null,
          );
          setOllamaResponse(terminalText);
        }
        setLastApplied(applied);
        setElapsedSeconds(Number.isFinite(status.elapsed_seconds) ? status.elapsed_seconds : null);

        if (paintsForeignSlot) {
          // The answer belongs to a slot the user left. Never settle a stream that is not on
          // screen — `setIsStreamSettling(true)` here would animate slot B's card.
          setIsStreamingPreview(false);
          setIsStreamSettling(false);
        } else if (streamPreviewActiveRef.current) {
          // T3: snap smooth reveal to full text in stream bubble, then swap to terminal layout (may change later).
          setIsStreamSettling(true);
        } else {
          setThinkingSummary(null);
          setIsStreamingPreview(false);
          setIsStreamSettling(false);
        }

        setLastRequestId(typeof status.request_id === "number" ? status.request_id : null);
        receiveStatusOffer(status); // plan 92: the offer to keep the question as a note, or none
        if (status.status === "completed" && status.success) {
          const q = (status.question || fallbackQuestion || "").trim();
          // Same blank-only guard as the pending branch above: closes the case where the Ask
          // finished the remount still holding a blank live header (nothing polled while
          // pending, or the poll loop was never reached — e.g. the mount-restore effect's
          // one-shot status.status === "completed" read on reopen). Never fires once a real
          // caption is already showing.
          if (q && !paintsForeignSlot) {
            setAskThreadDisplayQuestion((prev) => prev || q);
          }
          const answer = buildResponseText(status.response ?? "No response text.", applied);
          const disc = status.model_policy_disclosure;
          setModelPolicyDisclosure(
            disc && typeof disc === "object" && typeof (disc as ModelPolicyDisclosurePayload).model === "string"
              ? (disc as ModelPolicyDisclosurePayload)
              : null,
          );
          setPresetCarouselInject(normalizePresetCarouselInject(status.preset_carousel_inject));
          if (status.thinking_unsupported) {
            // Say it once per model. Silently doing nothing would leave the Thinking setting
            // looking broken on a model that simply cannot do it.
            const warnKey = (status.model || "").trim() || "__unknown_model__";
            if (!thinkingUnsupportedWarnedRef.current.has(warnKey)) {
              thinkingUnsupportedWarnedRef.current.add(warnKey);
              toaster.toast({
                title: "Thinking not supported",
                body: status.model
                  ? `${status.model} answered without it.`
                  : "This model answered without it.",
                duration: 4000,
              });
            }
          }
          if (q) {
            const category = detectPromptCategory(q);
            /*
             * Re-seed suggested prompts at most once per completed request: the same terminal
             * status can be applied more than once (restore + poll), and getContextualPresets
             * is randomized — repeated calls churned seedsKey and made the carousel twitch.
             */
            const reseedRid = typeof status.request_id === "number" ? status.request_id : null;
            if (reseedRid === null || promptsReseededForRequestRef.current !== reseedRid) {
              promptsReseededForRequestRef.current = reseedRid;
              void reseedSuggestedPrompts("contextual", category, true);
            }
            /*
             * The mode the question was asked in: the finished status says so (the back end knows),
             * which is the only source left after the panel was closed and reopened mid-answer.
             * This open's own Ask is the fallback for a back end that does not say. Neither known
             * leaves it unset, never Speed -- the chip then follows the panel's own mode.
             */
            const statusMode = ASK_MODE_IDS.find((m) => m === status.ask_mode);
            const requestAskMode: AskModeId | undefined =
              statusMode ?? lastAskContextRef.current.askMode ?? undefined;
            const displayQ = (pendingThreadQuestionDisplayRef.current?.trim() || q).trim();
            pendingThreadQuestionDisplayRef.current = null;
            // Skipped for a foreign slot: otherwise the slot on screen grows a feedback/retry
            // row that would act on another slot's answer. The origin slot's feedback row stays
            // empty until a later reload — accepted.
            if (!paintsForeignSlot) {
              setLastExchange({
                question: displayQ,
                answer,
                originalQuestion: q,
                model:
                  disc && typeof disc === "object" && typeof (disc as ModelPolicyDisclosurePayload).model === "string"
                    ? (disc as ModelPolicyDisclosurePayload).model
                    : null,
                attachments: lastAskContextRef.current.attachments ?? undefined,
                spoilerConsentEffective: status.strategy_spoiler_consent_effective ?? false,
                askMode: requestAskMode,
                appName: status.app_name ?? "",
                askedEntity: status.strategy_spoiler_asked_entity ?? "",
                reasoning: finishedReasoning,
              });
            }
            lastStrategyAskQuestionRef.current = q;
            /*
             * Tag the payload with the slot that asked it, whether or not that is the slot on
             * screen right now — CHAT-SLOTS-V3-05a: a Strategy branch block from slot A's poll
             * used to paint straight into the shared state and show up in slot B, because this
             * write (unlike `setLastExchange` just above) never checked `paintsForeignSlot`.
             * The exposed value below hides it again the moment the owner and the active slot
             * disagree, so it reappears correctly if the user switches back to slot A instead
             * of leaking into whichever slot happens to be on screen when the poll lands.
             */
            const branchesForThisSlot = normalizeStrategyGuideBranches(status.strategy_guide_branches);
            if (branchesForThisSlot) {
              strategyGuideBranchesOwnerSlotIdRef.current = payloadSlotId ?? activeSlotIdNow;
            }
            setStrategyGuideBranches(branchesForThisSlot);
            const checklistPayload = normalizeStrategyChecklist(status.strategy_checklist);
            /*
             * The mode the REQUEST ran under, not the mode the panel is showing now.
             *
             * This read used to be `a.askMode`, and `applyBackgroundStatusToUi` is a `useCallback`
             * whose deps are `[refreshInputTransparency, syncOllamaContextFromRunningApp]` — neither
             * changes when the ask mode does, so the prop was frozen at its first-render value.
             * Settings hydrate after mount, so that value is the default `"speed"` essentially
             * always: the guard was false on every completed Ask and the checklist could never be
             * stored, no matter what the user had selected. Measured on device 2026-08-27 through
             * `dbg_fe_log` — the panel read Strategy, the backend logged `checklist_parsed=True`,
             * and this line saw `askMode: "speed"`.
             *
             * `requestAskMode` (above) comes from the finished status, with `lastAskContextRef`
             * (written at submit from `askModeForRequest`) as the fallback — the checklist belongs
             * to the reply, so what matters is the mode that produced it, not what the panel
             * switched to since. The `lastExchange` write above sources it the same way.
             */
            if (checklistPayload && requestAskMode === "strategy") {
              /*
               * Only the game this answer was for may have its checklist drawn (plan 78,
               * finding 3). A game quit or switched while the answer wrote leaves the on-screen
               * list (and the ticks on it) belonging to another game or to none: merging into it
               * showed the old game's list under the answer, and its plain "1", "2", "3" item ids
               * carried ticks across. The list is still saved, under the game it was for, from
               * nothing but the answer's own items and that game's name.
               */
              paintAnswerChecklist({
                payload: checklistPayload,
                appId: status.app_id ?? "",
                statusAppName: status.app_name ?? "",
                runningAppId: Router.MainRunningApp?.appid?.toString() ?? "",
                runningAppName: Router.MainRunningApp?.display_name ?? "",
                readCurrent: () => strategyChecklistRef.current,
                fromMountRead,
                draw: setStrategyChecklist,
              });
            }

            const { autoSave, fsWrite, settingsLoaded } = desktopAutoSavePrefsRef.current;
            const rid = status.request_id;
            if (rid != null && typeof rid === "number" && !hasResponseAutosaved(rid)) {
              if (settingsLoaded === false) {
                // The two switches are still the first render's defaults: decide when they load.
                desktopAutoSavePrefsRef.current.waiting = { rid, answer, question: q, checklist: checklistPayload };
              } else if (autoSave && fsWrite) {
                saveReplyToDesktopNote(rid, answer, q, checklistPayload);
              }
            }
          } else {
            setLastExchange(null);
            setStrategyGuideBranches(null);
            pendingArchiveTurnRef.current = null;
            pendingThreadQuestionDisplayRef.current = null;
          }
        } else {
          setLastExchange(null);
          clearAnswerExtras();
          pendingArchiveTurnRef.current = null;
          pendingThreadQuestionDisplayRef.current = null;
        }
      void refreshInputTransparency();
      args.onSlotTurnsChanged?.();
      return;
    }

    setIsStreamingPreview(false);
    syncOllamaContextFromRunningApp();
    setIsAsking(false);
    setPresetCarouselInject(null);
  },
    [refreshInputTransparency, syncOllamaContextFromRunningApp],
  );

  const onTurnActivate = useCallback((key: string | "live") => {
    setExpandedTurnKey((prev) => (prev === key ? null : key));
  }, []);

  const onBackgroundPollError = useCallback((e: unknown) => {
    const msg = formatDeckyRpcError(e);
    args.onExternalFailure?.("background_poll", msg);
    setIsAsking(false);
    setThinkingSummary(null);
    setLiveReasoning(null);
    setIsStreamingPreview(false);
    setIsStreamSettling(false);
    setOllamaResponse(`Error: ${msg}`);
    setLastApplied(null);
    syncOllamaContextFromRunningApp();
    setLastExchange(null);
    clearAnswerExtras();
    setShortcutSetupVariant(null);
    pendingArchiveTurnRef.current = null;
    pendingThreadQuestionDisplayRef.current = null;
  }, [args, syncOllamaContextFromRunningApp]);

  // --- Background status polling (useBackgroundGameAi) ---
  const {
    startNextRequest,
    invalidateRequests,
    startBackgroundStatusPolling,
    isRequestActive,
  } = useBackgroundGameAi(applyBackgroundStatusToUi, onBackgroundPollError, () =>
    streamPollMsFor(gameIsRunning(ollamaContext), BACKGROUND_STREAM_POLL_MS),
  );

  // --- Mount restore: resume pending Ask after plugin remount ---
  // Lifted into useAskMountRestore. It must stay at exactly this point in the list: React
  // matches hooks by the order they run, not by name.
  useAskMountRestore({
    applyBackgroundStatusToUi,
    isRequestActive,
    startBackgroundStatusPolling,
    startNextRequest,
  });

  // --- Reply rating + follow-up chips ---
  /*
   * Lifted into useReplyFeedbackChips. Two things fix it to exactly this point in the list, and
   * React matches hooks by the order they run rather than by name: it needs `lastRequestId`,
   * declared above, and `clearUnifiedInput` just below wipes the chip error, so the setter has to
   * be in scope before that callback is written. Retry stays behind because it asks again.
   */
  const {
    onReplyFeedback,
    onReplyMicroAction,
    liveReplyFeedbackRating,
    liveReplyChipUsed,
    liveReplyChipError,
    setLiveReplyChipError,
    resetReplyFeedback,
  } = useReplyFeedbackChips({
    lastExchange,
    lastRequestId,
    setUnifiedInput: args.setUnifiedInput,
    askMode: args.askMode,
    pendingReplyFollowUpRef,
  });

  // --- Submit, cancel, clear Ask field ---
  const clearUnifiedInput = useCallback(() => {
    if (isAsking) {
      /* Ask-bar ✕ while a request is in flight: abort the backend too (it only reset UI state
         before, so Ollama kept generating — the "x doesn't stop it" regression). */
      void callDeckyWithTimeout<[], { ok?: boolean }>("abort_background_game_ai", []).catch(() => {
        /* best-effort RPC */
      });
      invalidateRequests();
      stopAskCompletionWatch();
      setIsAsking(false);
      /* Only a question in flight clears the last exchange. A finished answer keeps it, because the
         "Was this helpful?" row under the answer reads it (plan 107 lane A2). */
      setLastExchange(null);
    }
    args.setUnifiedInput("");
    args.setNavigationMessage("");
    setOllamaResponse("");
    setAskStopped(false);
    syncOllamaContextFromRunningApp();
    setLastApplied(null);
    clearAnswerExtras();
    setShortcutSetupVariant(null);
    args.setSelectedAttachment(null);
    pendingReplyFollowUpRef.current = null;
    setLiveReplyChipError(null);
    setElapsedSeconds(null);
    setShowSlowWarning(false);
    setIsStreamingPreview(false);
    setThinkingSummary(null);
    setLiveReasoning(null);
  }, [args, invalidateRequests, isAsking, syncOllamaContextFromRunningApp]);

  const onCancelAsk = useCallback(() => {
    void callDeckyWithTimeout<[], { ok?: boolean }>("abort_background_game_ai", []).catch(() => {
      /* best-effort RPC */
    });
    /*
     * Deliberately does NOT invalidate the poll, and does NOT write a cancel literal over the body.
     *
     * Both of those together are what made STREAM-04 impossible: the backend keeps the drafted text
     * and publishes it on the `cancelled` status, but the poll was torn down before it could arrive
     * and the answer the user was reading had already been replaced. The poll stops on its own once
     * a terminal status lands (`startBackgroundStatusPolling` only re-arms while `pending`).
     *
     * The body needs no assignment here: `ollamaResponse` already holds the last streamed partial,
     * so leaving it alone *is* keeping it. The cancelled status then confirms or refines it.
     */
    stopAskCompletionWatch();
    stopRequestedRef.current = true;
    /*
     * Bounded fallback: if the cancelled status never arrives (abort RPC lost, backend wedged),
     * stop polling anyway rather than leaving a poll running against a turn the user ended.
     */
    window.setTimeout(() => {
      if (!stopRequestedRef.current) return;
      stopRequestedRef.current = false;
      invalidateRequests();
    }, STOP_STATUS_GRACE_MS);
    const drafted = ollamaResponseRef.current.trim();
    const keptDraft = Boolean(drafted) && !isPendingPlaceholderResponse(drafted);
    setIsAsking(false);
    setThinkingSummary(null);
    setLiveReasoning(null);
    setIsStreamingPreview(false);
    setIsStreamSettling(false);
    setAskStopped(true);
    if (!keptDraft) {
      // Nothing readable arrived yet. A bare "Stopped" notice is not worth a turn — clear it and
      // hand the question back so it can be edited and resent.
      setOllamaResponse("");
      const pendingQuestion = askThreadDisplayQuestionRef.current.trim();
      if (pendingQuestion) args.setUnifiedInput(pendingQuestion);
    }
    syncOllamaContextFromRunningApp();
    setLastApplied(null);
    setElapsedSeconds(null);
    setShowSlowWarning(false);
    clearAnswerExtras();
    setShortcutSetupVariant(null);
  }, [args, invalidateRequests, syncOllamaContextFromRunningApp]);

  const onAskOllama = useCallback(
    async (overrideQuestion?: string, opts?: { threadQuestionDisplay?: string }) => {
      // The point here is to dismiss the on-screen keyboard before an Ask, and that is bound to
      // activeElement — the gamepad ring is the wrong question, not the right one.
      // focus-patterns-allow: blurring the DOM's focused element, not asking where the ring is.
      const active = uiActiveElement();
      if (active) {
        active.blur();
      }
      await new Promise((r) => setTimeout(r, 50));

      if (overrideQuestion !== undefined) {
        pendingReplyFollowUpRef.current = null;
      }

      const followUpPending = pendingReplyFollowUpRef.current;
      const q = (overrideQuestion ?? args.unifiedInput).trim();
      const ip = args.effectiveOllamaPcIp;
      if (!q) {
        toaster.toast({
          title: "Question required",
          body: "Type a question in the ask field first.",
          duration: 3500,
        });
        return;
      }
      if (!ip && !questionBypassesOllamaPcIpRequirement(q)) {
        toaster.toast({ title: "PC IP required", body: "Set your Ollama PC IP before asking.", duration: 4000 });
        return;
      }
      /*
       * Ten chats saved and none open: the list that asks which chat to delete opens now, and the
       * question is sent from there once a fresh chat exists. It stops here, before the thread is
       * touched, the question box is cleared (that happens only after the send goes out) and
       * `setIsAsking(true)` runs, so Cancel or B leaves everything as it was, question included.
       * The other two `setIsAsking(true)` calls are not submit paths: the pending poll repainting an
       * answer already running, and the "busy" reply to a send that already happened.
       */
      if (args.holdAskAtChatLimit?.(q, opts)) return;

      const arch = pendingArchiveTurnRef.current;
      /*
       * Guard added for the "ghost question" bug: this flush exists to replay the just-finished
       * turn into `askThreadCollapsed` synchronously, ahead of the disk reload's own race (see
       * the comment below). That is only correct when the flush lands in the SAME chat the turn
       * belongs to. `resetLiveAskPresentation` (a plain chat switch) deliberately leaves this ref
       * alone, so asking the first question in a brand-new chat used to replay the PREVIOUS
       * chat's last question above the new one, for as long as it took that previous chat's own
       * disk reload to overwrite it — roadmap: "the previous chat's question shows in a brand-new
       * chat for about 40 seconds". A turn whose slot no longer matches the chat we're asking
       * into now is simply stale and dropped below, not replayed.
       */
      const archBelongsToActiveSlot = (arch?.slotId ?? null) === (args.activeSlotIdRef?.current ?? null);
      if (arch && archBelongsToActiveSlot && arch.question.trim() && arch.answer.trim()) {
        /*
         * Do not append when the tail already holds this turn, or the previous turn shows up twice
         * for the whole length of this generation.
         *
         * Two writers reach this list and neither knows about the other. When the previous reply
         * landed, `onSlotTurnsChanged` fired `reloadActiveSlotTranscript`, which rebuilt the whole
         * list from the saved chat — turn N included. This flush then appended turn N a second time
         * from `pendingArchiveTurnRef`. Measured on device 2026-08-27 mid-Ask: the same question
         * appeared twice, once under its slot id and once under a freshly minted `turn-<ts>-<i>` id,
         * which is what named this line as the doubling writer. The next reload flattens it back,
         * so it self-corrects — but only after a generation that runs one to three minutes on this
         * hardware, which is exactly the window a QA pass is looking at.
         *
         * A row the reload already put there is left exactly as it is (plan 78, finding 2). It
         * used to be swapped for this flush's own copy, which is thinner: no thinking row, no
         * summary mark, and after a branch pick no game, named boss or spoiler consent either. The
         * reloaded row reads all of that off disk, including the consent flag (plan 77) and the
         * AppID, so there is nothing left for this copy to add. Swapping it also re-listed the
         * answer twice after a branch pick or a tapped glossary word: the screen's copy is titled
         * with the short caption ("I'm at: ..."), the saved row keeps the long prompt as its
         * question, and a question-text comparison said "different turn".
         *
         * "The same answer" is therefore the answer text, plus either the question matching in
         * either of its two spellings or the row carrying a slot's own turn id (a row this flush
         * minted itself has a `turn-` id, so a verbatim repeat after one of those is still a new
         * turn when no saved chat is active to reload from). This flush only adds its copy when the
         * reload has not landed yet.
         */
        setAskThreadCollapsed((prev) => {
          const last = prev[prev.length - 1];
          const archQuestion = arch.question.trim();
          const loadedRowHoldsTheAnswer =
            !!last &&
            last.answer.trim() === arch.answer.trim() &&
            (!last.id.startsWith("turn-") ||
              last.question.trim() === archQuestion ||
              last.questionDisplay?.trim() === archQuestion);
          if (loadedRowHoldsTheAnswer) return prev;
          return [
            ...prev,
            {
              id: `turn-${Date.now()}-${prev.length}`,
              question: arch.question,
              answer: arch.answer,
              transparency: arch.transparency ?? null,
              appId: arch.appId,
              appName: arch.appName,
              askedEntity: arch.askedEntity,
              spoilerConsentEffective: arch.spoilerConsentEffective === true,
            },
          ];
        });
        lastFlushedExchangeQuestionRef.current = arch.question.trim();
      }
      pendingArchiveTurnRef.current = null;
      setExpandedTurnKey("live");
      setAskStopped(false);
      stopRequestedRef.current = false;
      pendingThreadQuestionDisplayRef.current = opts?.threadQuestionDisplay?.trim() || null;
      setAskThreadDisplayQuestion(pendingThreadQuestionDisplayRef.current ?? q);

      const attachments: AskAttachmentSnapshot[] = followUpPending?.attachments?.length
        ? followUpPending.attachments
        : args.selectedAttachment
          ? [
              {
                path: args.selectedAttachment.path,
                name: args.selectedAttachment.name,
                source: args.selectedAttachment.source,
                app_id: args.selectedAttachment.app_id ?? "",
              },
            ]
          : [];

      const askModeForRequest = followUpPending?.askMode ?? args.askMode;
      const spoilerConsentForRequest = followUpPending?.spoilerConsentEffective ?? false;

      lastAskContextRef.current = {
        attachments: [...attachments],
        // Only a real answer mode is remembered: "auto" is never an answer's own mode (plan 110).
        askMode: ASK_MODE_IDS.find((m) => m === askModeForRequest) ?? null,
        rawQuestion: q,
      };

      if (followUpPending) {
        pendingReplyFollowUpRef.current = null;
      }

      const seq = startNextRequest();

      const runningApp = Router.MainRunningApp;
      const appId = runningApp?.appid?.toString() ?? "";
      const appName = runningApp?.display_name ?? "";

      /* A new Strategy question starts a new list. Under Auto the mode is not known until the accept reply. */
      const startNewChecklist = () => {
        setStrategyChecklist(null);
        strategyChecklistRef.current = null;
        void clearStrategyChecklistSession(appId).catch(() => {});
      };
      if (shouldResetChecklist(askModeForRequest, q)) startNewChecklist();

      setIsAsking(true);
      /*
       * A constant placeholder, not a composed line. The real opener arrives in the
       * start_background_game_ai response a round-trip later, woven with the question and the
       * running title. Composing one here instead meant the first thing the line did was replace
       * itself with a different template from the same pool — the client counter is per-mount,
       * the backend's is per-plugin-lifetime, so the two never agreed on which one to pick.
       */
      setThinkingSummary(THINKING_BLURB_PLACEHOLDER);
      /* A new question starts with no thinking of its own; the last one's lines must not linger. */
      setLiveReasoning(null);
      // Not clearAnswerExtras(): this place clears the carousel injection first, so it stays written out.
      setPresetCarouselInject(null);
      setStrategyGuideBranches(null);
      setModelPolicyDisclosure(null);
      setShortcutSetupVariant(null);
      setLastTransparency(null);
      /* The transcript falls back to this once a reply finishes and the details fetch has not
       * landed yet, so a new question must not start out showing the previous one's notes. */
      setKbAttachedNotes(null);
    setIsStreamingPreview(false);
    setIsStreamSettling(false);
    setOllamaResponse("");
      setLastApplied(null);
      setElapsedSeconds(null);
      setOllamaContext({
        app_id: appId,
        app_context: appId ? "active" : "none",
      });
      /*
       * The slot has to exist *before* the RPC, not after it: `start_background_game_ai`
       * files the user turn straight from this payload, so a missing `chat_slot_id` drops
       * the user turn silently and the assistant turn with an error a reply later. This is
       * free on the common path — `ensureActiveSlotForAsk` returns the active id without a
       * round trip when one is already selected. Best-effort by design: if slot creation
       * fails the Ask still runs, unpersisted, exactly as it behaved before.
       */
      let chatSlotIdForRequest = args.activeSlotIdRef?.current ?? null;
      try {
        chatSlotIdForRequest = (await args.ensureActiveSlotForAsk?.(q)) ?? chatSlotIdForRequest;
      } catch {
        /* An Ask that cannot be filed still has to run. */
      }
      try {
        const data = await callDeckyWithTimeout<
          [
            {
              question: string;
              PcIp: string;
              appId: string;
              appName: string;
              attachments: AskAttachment[];
              ask_mode: AskModeChoice;
              spoiler_consent: boolean;
              strategy_checklist_state?: ReturnType<typeof strategyChecklistToAskPayload>;
              reply_followup?: {
                chip_id: ReplyMicroActionId;
                parent_question: string;
                parent_answer: string;
                preferred_model: string | null;
              };
              chat_slot_id?: string;
              display_question?: string;
            },
          ],
          BackgroundStartResponse
        >("start_background_game_ai", [
          {
            question: q,
            PcIp: ip,
            appId,
            appName,
            attachments: attachments as AskAttachment[],
            ask_mode: askModeForRequest,
            spoiler_consent: spoilerConsentForRequest,
            ...(chatSlotIdForRequest ? { chat_slot_id: chatSlotIdForRequest } : {}),
            /*
             * The friendly caption the user saw, when it differs from the composed prompt (a
             * branch pick shows "I'm at: …" but sends "[Strategy follow-up] I'm at: …"). The
             * backend stores it on the saved turn so a reopened chat's header shows this and not
             * internal plumbing. The ref is set a few lines above and not cleared until the
             * request resolves, so it is still live here.
             */
            ...(pendingThreadQuestionDisplayRef.current?.trim()
              ? { display_question: pendingThreadQuestionDisplayRef.current.trim() }
              : {}),
            ...(followUpPending
              ? {
                  reply_followup: {
                    chip_id: followUpPending.chipId,
                    parent_question: followUpPending.parentQuestion,
                    parent_answer: followUpPending.parentAnswer,
                    preferred_model: followUpPending.preferredModel,
                  },
                }
              : {}),
            ...(shouldSendChecklistState(askModeForRequest, q, Boolean(strategyChecklistRef.current)) &&
            strategyChecklistRef.current
              ? { strategy_checklist_state: strategyChecklistToAskPayload(strategyChecklistRef.current) }
              : {}),
          },
        ]);

        if (!isRequestActive(seq)) return;

        if (data.status === "invalid") {
          setIsAsking(false);
          setOllamaResponse(data.response ?? "Request is invalid.");
          setLastApplied(null);
          setElapsedSeconds(null);
          pendingThreadQuestionDisplayRef.current = null;
          return;
        }

        if (data.status === "blocked") {
          setIsAsking(false);
          setOllamaResponse(data.response ?? "That input was not sent.");
          setLastApplied(null);
          setElapsedSeconds(null);
          setOllamaContext({
            app_id: appId,
            app_context: appId ? "active" : "none",
            // A blocked submit still starts a new question — clear the previous one's value
            // rather than let it linger under the new question's bubble.
            app_name: appName,
            asked_entity: "",
          });
          void refreshInputTransparency();
          pendingThreadQuestionDisplayRef.current = null;
          toaster.toast({
            title: "Input not sent",
            body: data.response ?? "Blocked by input checks.",
            duration: 5000,
          });
          return;
        }

        startAskCompletionWatch();

        // Swap the placeholder for the backend's woven opener. Absent on older backends and on
        // the immediate-completion paths below, where the placeholder is about to be cleared.
        const openingBlurb = sanitizeThinkingSummary(
          typeof data.thinking_summary === "string" ? data.thinking_summary : "",
        );
        if (openingBlurb) setThinkingSummary(openingBlurb);

        args.setUnifiedInput("");
        args.setSelectedAttachment(null);
        if (askModeForRequest === "auto" && shouldResetChecklist(data.ask_mode, q)) startNewChecklist();

        if (data.status === "completed" && data.success) {
          if (!isRequestActive(seq)) return;
          const now = Date.now() / 1000;
          const terminal: BackgroundRequestStatus = {
            status: "completed",
            request_id: data.request_id ?? null,
            question: q,
            app_id: data.app_id ?? appId,
            app_name: data.app_name ?? appName,
            app_context: (appId ? "active" : "none") as "active" | "none",
            success: true,
            response: data.response ?? "",
            applied: data.applied ?? null,
            elapsed_seconds: Number.isFinite(data.elapsed_seconds) ? Number(data.elapsed_seconds) : 0,
            error: null,
            started_at: now,
            completed_at: now,
            // Null is correct here, and this was filed as a bug on 2026-08-27 for looking like it
            // was not. `start_background_game_ai` only ever answers "completed" from
            // `_finalize_immediate_background_local_command` (main.py:2173), whose three call
            // sites are all guarded by `local_kinds.sanitizer` / `.shortcut` / `.note`
            // (main.py:2588, :2607, :2627). Those are local commands -- the model is never asked,
            // so there is no branch picker, no checklist and no policy disclosure to carry. The
            // old note guessed this path was unreachable only because replies are slow; it is
            // unreachable for model answers by construction. Do not "fix" this by passing
            // `data.strategy_*` through: that would be dead code on the only path that gets here.
            strategy_guide_branches: null,
            model_policy_disclosure: null,
            strategy_spoiler_consent_effective: false,
            shortcut_setup: data.shortcut_setup ?? null,
            note_offer: data.note_offer ?? null,
            // Carried through so an Ask that completes on the start call still reports a
            // model that refused to think; this path never polls, so nothing else would.
            thinking_unsupported: data.thinking_unsupported ?? false,
            model: data.model ?? null,
          };
          applyBackgroundStatusToUi(terminal, "");
          if (ip.trim().length > 0) {
            args.saveIp(ip);
          }
          if (data.meta === "shortcut_setup") {
            toaster.toast({
              title: "Quick-launch help",
              body: "In-app guide only. Tune the chord in Controller settings. See full recipe in docs.",
              duration: 5000,
            });
          }
          if (data.meta === "sanitizer_keyword") {
            void args.syncSettingsFromDisk().catch((err) => {
              console.error("syncSettingsFromDisk failed (sanitizer keyword)", err);
            });
            toaster.toast({
              title: "Sanitizer",
              body: "Mode saved. See README for commands.",
              duration: 4000,
            });
          }
          return;
        }

        if (data.status === "busy") {
          setIsAsking(true);
          setOllamaResponse(data.response ?? "A request is already in progress.");
        }

        if (data.status === "pending" && args.desktopDebugNoteAutoSave && args.filesystemWrite) {
          const screenshotPaths = attachments.map((at) => at.path).filter((p) => p.trim().length > 0);
          void callDeckyWithTimeout<[AppendDesktopChatEventPayload], AppendDesktopNoteResult>(
            "append_desktop_chat_event",
            [{ event: "ask", question: q, screenshot_paths: screenshotPaths }],
            DECKY_RPC_TIMEOUT_MS,
          ).catch(() => {});
        }

        if (ip.trim().length > 0) {
          args.saveIp(ip);
        }
        startBackgroundStatusPolling(seq, q);
      } catch (e: unknown) {
        if (!isRequestActive(seq)) return;
        const msg = formatDeckyRpcError(e);
        args.onExternalFailure?.("ask_ollama", msg);
        setIsAsking(false);
        setOllamaResponse(`Error: ${msg}`);
        setLastApplied(null);
        syncOllamaContextFromRunningApp();
        setStrategyGuideBranches(null);
        pendingThreadQuestionDisplayRef.current = null;
      }
    },
    [
      args,
      applyBackgroundStatusToUi,
      isRequestActive,
      refreshInputTransparency,
      startBackgroundStatusPolling,
      startNextRequest,
      syncOllamaContextFromRunningApp,
    ],
  );

  // --- Strategy branches + checklist toggles ---
  // Lifted into useStrategyBranchActions. It must stay at exactly this point in the list,
  // after onAskOllama is declared above: React matches hooks by the order they run, not by
  // name, and this closes over onAskOllama rather than reading it through a ref.
  const { onStrategyBranchPick, onStrategyChecklistToggle } = useStrategyBranchActions({
    lastExchange,
    setStrategyGuideBranches,
    setStrategyChecklist,
    setUnifiedInput: args.setUnifiedInput,
    unifiedInputFieldLayerRef: args.unifiedInputFieldLayerRef,
    unifiedInputHostRef: args.unifiedInputHostRef,
    activeSlotIdRef: args.activeSlotIdRef,
    lastFlushedExchangeQuestionRef,
    pendingArchiveTurnRef,
    lastStrategyAskQuestionRef,
    onAskOllama,
  });

  // --- Retry the last reply (rating and the chips live in useReplyFeedbackChips) ---
  const onRetryLastResponse = useCallback(() => {
    pendingReplyFollowUpRef.current = null;
    setLiveReplyChipError(null);
    const q = (lastExchange?.question || args.unifiedInput || askThreadDisplayQuestion).trim();
    if (!q) {
      toaster.toast({
        title: "Nothing to retry",
        body: "Complete an Ask first, or type a question in the field.",
        duration: 3500,
      });
      return;
    }
    void onAskOllama(q, { threadQuestionDisplay: q });
  }, [lastExchange?.question, args.unifiedInput, askThreadDisplayQuestion, onAskOllama]);

  // --- Session survival snapshot restore / reset ---
  // Lifted into useAskSessionSnapshotActions. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const {
    restoreSessionSnapshot,
    resetAskSessionSlice,
    resetLiveAskPresentation,
    restoreLastExchangeFromSavedChat,
  } =
    useAskSessionSnapshotActions({
      setOllamaResponse,
      syncOllamaContextFromRunningApp,
      lastExchange,
      setLastExchange,
      setAskThreadCollapsed,
      setAskThreadDisplayQuestion,
      setExpandedTurnKey,
      setSuggestedPrompts,
      setLastTransparency,
      setModelPolicyDisclosure,
      strategyGuideBranchesOwnerSlotIdRef,
      setStrategyGuideBranches,
      lastStrategyAskQuestionRef,
      setStrategyChecklist,
      setElapsedSeconds,
      setLastApplied,
      setShortcutSetupVariant,
      setPresetCarouselInject,
      setShowSlowWarning,
      setLastRequestId,
      setThinkingSummary,
      setLiveReasoning,
      isAsking,
      invalidateRequests,
      stopAskCompletionWatch,
      setIsAsking,
      setIsStreamingPreview,
      setIsStreamSettling,
      resetReplyFeedback,
      pendingArchiveTurnRef,
      pendingThreadQuestionDisplayRef,
      pendingReplyFollowUpRef,
      lastFlushedExchangeQuestionRef,
      setAskStopped,
    });

  /*
   * The read-side half of CHAT-SLOTS-V3-05a's fix: hide the branch block the instant its owning
   * slot and the slot on screen disagree, rather than trust every past and future write site to
   * have remembered to check. Missing ids (no chat-slots caller, or a legacy payload with no
   * owner recorded) fall back to showing it — same permissive default `paintsForeignSlot` uses
   * above, so nothing regresses for a caller that never wires slots in.
   */
  const activeSlotIdForExposure = args.activeSlotIdRef?.current ?? null;
  const strategyGuideBranchesOwner = strategyGuideBranchesOwnerSlotIdRef.current;
  const exposedStrategyGuideBranches =
    strategyGuideBranches &&
    strategyGuideBranchesOwner &&
    activeSlotIdForExposure &&
    strategyGuideBranchesOwner !== activeSlotIdForExposure
      ? null
      : strategyGuideBranches;

  return {
    ollamaResponse,
    ollamaContext,
    lastExchange,
    setLastExchange,
    strategyGuideBranches: exposedStrategyGuideBranches,
    strategyChecklist,
    modelPolicyDisclosure,
    presetCarouselInject,
    shortcutSetupVariant,
    suggestedPrompts,
    showSlowWarning,
    setShowSlowWarning,
    elapsedSeconds,
    lastTransparency,
    setLastTransparency,
    thinkingSummary,
    liveReasoning,
    kbAttachedNotes,
    lastRequestId,
    askThreadCollapsed,
    setAskThreadCollapsed,
    setAskThreadDisplayQuestion,
    setStrategyChecklist,
    expandedTurnKey,
    setExpandedTurnKey,
    onTurnActivate,
    askThreadDisplayQuestion,
    isAsking,
    askStopped,
    isForeignPendingAsk,
    isStreamingPreview,
    isStreamSettling,
    streamDisplayText,
    lastApplied,
    refreshInputTransparency,
    startNextRequest,
    invalidateRequests,
    clearUnifiedInput,
    onCancelAsk,
    onAskOllama,
    onRetryLastResponse,
    onReplyFeedback,
    onReplyMicroAction,
    liveReplyFeedbackRating,
    liveReplyChipUsed,
    liveReplyChipError,
    onStrategyBranchPick,
    onStrategyChecklistToggle,
    hydrateStrategyChecklistFromDisk,
    restoreSessionSnapshot,
    resetAskSessionSlice,
    resetLiveAskPresentation,
    restoreLastExchangeFromSavedChat,
    setStrategyGuideBranches,
    setSuggestedPrompts,
    reseedSuggestedPrompts,
  };
}

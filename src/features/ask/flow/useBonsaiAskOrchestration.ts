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
 *    and checklist state, the reply-feedback chips (kept in
 *    useReplyFeedbackChips), and session restore — is state this hook keeps
 *    so the screen files can stay simple.
 *
 * This file's own argument type lives beside its return type, in
 * askOrchestrationArgs.ts and askOrchestration.ts, in this folder. The Ask box's game tag's
 * own running-game poll is useOllamaGameContextSync, and the Show-details refresh is
 * useInputTransparencyRefresh. The mount-time restore effect itself (point 4 below) is
 * useAskMountRestore, and the Strategy Guide branch-pick and checklist-toggle callbacks are
 * useStrategyBranchActions. What each status does to the screen's state, step by step, is
 * applyBackgroundStatus, in its own file.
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
import type { AskOllamaOpts, BonsaiAskOrchestration } from "./askOrchestration";
import { answerControlFields, type AnswerControlFields } from "./answerControlFields";
import { dropAutoMark, isMarkedForAuto } from "../../preset-carousel/autoForThisOne";
import { wayAskedWith } from "./answerWay";
import { picturesAskedWith, picturesUnderTheAnswer } from "./picturesAskedWith";
import {
  isUntouchedFollowUp,
  mayGoBackIntoTheBox,
  notePictureInTheBox,
  noteQuestionSent,
  pictureAskedWithOwn,
} from "./whoseWords";
import { wordsAskedWith } from "./wordsAskedWith";
import {
  beginAsk,
  cancelAskOnItsWay,
  giveBackLogQuestion,
  holdLogQuestion,
  holdLogQuestionAgain,
  offerIsOver,
  picturesInTheBox,
  shouldAskForLogs,
  takeHeldLogQuestion,
  type HeldQuestion,
} from "./heldLogQuestion";
import { noteQuestionPutBack, questionBoxOnScreen, takeSentQuestionOut } from "./questionBox";
import type { UseBonsaiAskOrchestrationArgs } from "./askOrchestrationArgs";
import { type AskModeChoice } from "../../settings/bonsaiSettingsSchema";
import { ASK_MODE_IDS } from "../bar/askMode";
import { shouldResetChecklist, shouldSendChecklistState } from "../auto/effectiveAskMode";
import { checklistIsFromElsewhere, strategyChecklistToAskPayload } from "../../strategy/strategyChecklist";
import { clearStrategyChecklistSession } from "../../strategy/strategyChecklistPersistence";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "../../../shared/deckyCall";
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
import { saveReplyToDesktopNote } from "../../developer/saveReplyToDesktopNote";
import { settingsAsk } from "../../settings/askSettingsAnswer";
import { settingsForAsking } from "../../settings/askSettingsChange";
import { moveTurnedDown, noteAsked, settingOffersFor, type SettingOffers } from "../../settings/settingsWish";
import { setSettingLine } from "../../settings/askSettingLineStore";
import { questionBypassesOllamaPcIpRequirement } from "./localOnlyAskCommands";
import type { KbAttachedNote, TransparencySnapshot } from "../../../types/inputTransparency";
import { receiveAnswerWait } from "../../answer/reasoning/answerWaitStore";
import { isPendingPlaceholderResponse } from "./askThinkingPhases";
import { useSmoothStreamReveal } from "../../answer/stream/useSmoothStreamReveal";
import { peekBonsaiSessionPendingRestore } from "../../plugin-shell/bonsaiSessionSurvival";
import {
  initialExpandedTurnKeyFromSurvival,
  resolveInitialOllamaContext,
} from "./askOrchestrationRestore";
import { ownFailureAnswer } from "../../answer/transcript/noAnswerNotice";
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
import { applyBackgroundStatus, type DesktopAutoSavePrefs, type LastAskContext, lastAskIn, NOTHING_ASKED } from "./applyBackgroundStatus";

/* Words of the answer have come: something, and not the waiting phrase. */
function answerWordsHaveCome(drafted: string): boolean {
  const words = drafted.trim();
  return Boolean(words) && !isPendingPlaceholderResponse(words);
}

/**
 * How long Stop keeps polling for the `cancelled` status that carries the kept draft, before
 * giving up and tearing the poll down. Generous next to the 150ms/1200ms cadences — this is the
 * "abort never landed" path, not the normal one.
 */
const STOP_STATUS_GRACE_MS = 4000;

// Both live in askOrchestrationRestore.ts — pure functions, testable with no React.
// Re-exported so this hook's own test file can import them from here.
export { resolveInitialOllamaContext } from "./askOrchestrationRestore";

// UseBonsaiAskOrchestrationArgs lives in askOrchestrationArgs.ts, beside the
// return-type it pairs with. Re-exported so this hook's own test
// file can import it from here.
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
 *    through. It hands the status, with the state setters and refs it writes,
 *    to applyBackgroundStatus (applyBackgroundStatus.ts), which reads the
 *    status object's `status` field and writes the matching React state for
 *    pending, cancelled, completed or failed.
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
  /* An emptied box ends a follow-up that was never sent: what stands there next is a question of its own. */
  useEffect(() => {
    if (!args.unifiedInput.trim()) pendingReplyFollowUpRef.current = null;
  }, [args.unifiedInput]);
  /*
   * What THIS open of the panel pressed Ask with. Both stay null until Ask is pressed here: on a
   * fresh open (Quick Access closed and reopened) nothing in this hook knows what the question on
   * screen was asked with, and a made-up "Speed, no screenshots" there is worse than "unknown" --
   * it drops the Strategy checklist and sends refine chips out in the wrong mode.
   */
  const lastAskContextRef = useRef<LastAskContext>(NOTHING_ASKED);

  // --- Ask thread archive refs ---
  // The shape is PendingArchiveTurn in src/types/backgroundAsk.ts, so it can be shared
  // with useStrategyBranchActions without a second, drifting copy of it.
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
  /* What the question box holds now, for a question that comes back from a wait. */
  const boxNowRef = useRef(args.unifiedInput);
  boxNowRef.current = args.unifiedInput;

  // Read inside onCancelAsk without making the callback churn on every keystroke.
  const ollamaResponseRef = useRef(ollamaResponse);
  ollamaResponseRef.current = ollamaResponse;
  const askThreadDisplayQuestionRef = useRef(askThreadDisplayQuestion);
  askThreadDisplayQuestionRef.current = askThreadDisplayQuestion;

  // --- Running game context (Ollama app_id chip) ---
  // Lives in useOllamaGameContextSync. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const syncOllamaContextFromRunningApp = useOllamaGameContextSync({
    trackedRunningAppId,
    isAsking,
    setOllamaContext,
  });

  // --- Preset carousel + session RAG chips ---
  // Lives in useSuggestedPromptChips. It must stay at exactly this point in the list:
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
    spoilerSetting: args.spoilerSetting,
    saveSettingsNow: args.saveSettingsNow,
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
   * screen at the end shows up on screen as a flicker at the end, on the live answer bubble.
   */
  const [liveReasoning, setLiveReasoning] = useState<LiveReasoningSnapshot | null>(
    () => survivalPeek?.liveReasoning ?? null
  );
  /**
   * The "From the notes" block's own material for the live turn, read off
   * every "pending" poll the same reason `liveReasoning` above is -- a per-turn fact that only
   * reaches the screen once the reply finishes shows up as a flicker at the end. Not carried in the session-survival snapshot: a panel closed mid-stream and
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
    // While a game runs each status check's text shows as it lands, unsmoothed.
    enabled: streamRevealActive && smoothRevealFor(gameIsRunning(ollamaContext)),
    /* Also while it settles: the finished text can lack a block from its middle, and revealing on from there would
       draw half the answer for a moment and pull the page up. */
    done: !isAsking,
  });

  /*
   * `waiting` is a finished reply painted while the two switches are still at their first-render
   * defaults (the panel reopened and the reply was already done). Whether to save it is not known
   * yet, so it waits here and is settled the moment the settings arrive. It
   * lives in this ref, not a ref of its own, so the Ask hook's recorded hook order stays as it was.
   */
  const desktopAutoSavePrefsRef = useRef<DesktopAutoSavePrefs>({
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
      attachments: lastExchange.attachments,
      slotId: args.activeSlotIdRef?.current ?? null,
    };
  }, [lastExchange, ollamaContext?.app_id, args.activeSlotIdRef]);

  // --- Input transparency (Show details chip) ---
  // Lives in useInputTransparencyRefresh. It must stay at exactly this point in the list:
  // React matches hooks by the order they run, not by name.
  const refreshInputTransparency = useInputTransparencyRefresh({
    setLastTransparency,
    pendingArchiveTurnRef,
  });

  // --- Poll bridge: map get_background_game_ai_status → UI state ---
  const applyBackgroundStatusToUi = useCallback(
    (status: BackgroundRequestStatus, fallbackQuestion: string = "", fromMountRead: boolean = false) => {
      applyBackgroundStatus(status, fallbackQuestion, fromMountRead, {
        args,
        setOllamaContext,
        setIsAsking,
        setIsForeignPendingAsk,
        setOllamaResponse,
        setThinkingSummary,
        setLiveReasoning,
        setKbAttachedNotes,
        setIsStreamingPreview,
        setIsStreamSettling,
        setLastApplied,
        setElapsedSeconds,
        setStrategyGuideBranches,
        setModelPolicyDisclosure,
        setPresetCarouselInject,
        setShortcutSetupVariant,
        setAskThreadDisplayQuestion,
        setAskStopped,
        setLastExchange,
        setLastRequestId,
        setStrategyChecklist,
        clearAnswerExtras,
        stopRequestedRef,
        streamPreviewActiveRef,
        pendingArchiveTurnRef,
        pendingThreadQuestionDisplayRef,
        thinkingUnsupportedWarnedRef,
        promptsReseededForRequestRef,
        lastAskContextRef,
        lastStrategyAskQuestionRef,
        strategyGuideBranchesOwnerSlotIdRef,
        desktopAutoSavePrefsRef,
        strategyChecklistRef,
        refreshInputTransparency,
        syncOllamaContextFromRunningApp,
        reseedSuggestedPrompts,
      });
    },
    [refreshInputTransparency, syncOllamaContextFromRunningApp],
  );

  const onTurnActivate = useCallback((key: string | "live") => {
    setExpandedTurnKey((prev) => (prev === key ? null : key));
  }, []);

  const onBackgroundPollError = useCallback((e: unknown, askedIn: string | null) => {
    /* The failure is the asking chat's. With another chat on screen nothing is painted here: the checks go on, and it
       is said once that chat is open again. */
    if (askedIn && args.activeSlotIdRef && askedIn !== args.activeSlotIdRef.current) {
      setIsForeignPendingAsk(true);
      return true;
    }
    const msg = formatDeckyRpcError(e);
    args.onExternalFailure?.("background_poll", msg);
    args.onGeneratingSlotChange?.(null);
    setIsForeignPendingAsk(false);
    setIsAsking(false);
    setThinkingSummary(null);
    setLiveReasoning(null);
    setIsStreamingPreview(false);
    setIsStreamSettling(false);
    setOllamaResponse(ownFailureAnswer(msg));
    setLastApplied(null);
    syncOllamaContextFromRunningApp();
    setLastExchange(null);
    clearAnswerExtras();
    setShortcutSetupVariant(null);
    pendingArchiveTurnRef.current = null;
    pendingThreadQuestionDisplayRef.current = null;
    return false;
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
  // Lives in useAskMountRestore. It must stay at exactly this point in the list: React
  // matches hooks by the order they run, not by name.
  useAskMountRestore({
    applyBackgroundStatusToUi,
    isRequestActive,
    startBackgroundStatusPolling,
    startNextRequest,
  });

  // --- Reply rating + follow-up chips ---
  /*
   * Lives in useReplyFeedbackChips. Two things fix it to exactly this point in the list, and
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
  /* Noted on the question too: before the back end has it there is nothing to stop yet, and the Ask then stops it as
     soon as it is there. A plain function, so it adds nothing to the hook order. */
  const stopTheAnswer = () => {
    if (lastAskContextRef.current !== NOTHING_ASKED) lastAskContextRef.current.stopped = true;
    return callDeckyWithTimeout<[], { ok?: boolean; offer_ended?: BackgroundRequestStatus }>("abort_background_game_ai", []).catch(
      () => undefined,
    );
  };
  /* The Stop or the X met an offer the screen had not seen yet: it hands it back, to be taken off the screen. The reply
     belongs to the question that was stopped, which by then need not be the newest. */
  const endTheOfferItMet = (how: "stopped" | "thrown") => {
    const stopped = lastAskContextRef.current;
    return (reply?: { offer_ended?: BackgroundRequestStatus }) => {
      const ended = reply?.offer_ended;
      if (!ended) return;
      if (stopped !== NOTHING_ASKED) stopped.requestId ??= ended.request_id ?? undefined;
      applyBackgroundStatusToUi({ ...ended, offer_over: how, offer_words_back: stopped.wordsGivenBack });
    };
  };
  const clearUnifiedInput = useCallback(() => {
    /* Words typed in another chat than the one being answered: the X clears the box and nothing else. Stop, beside it,
       still ends that answer. With nothing typed there is no X on screen. */
    if (isAsking && isForeignPendingAsk && args.unifiedInput.trim()) {
      cancelAskOnItsWay();
      args.setUnifiedInput("");
      args.setNavigationMessage("");
      args.setSelectedAttachment(null);
      return;
    }
    if (isAsking) {
      /* Ask-bar ✕ while a request is in flight: abort the backend too (it only reset UI state
         before, so Ollama kept generating — the "x doesn't stop it" regression). */
      void stopTheAnswer().then(endTheOfferItMet("thrown"));
      invalidateRequests();
      stopAskCompletionWatch();
      setIsAsking(false);
      /* Only a question in flight clears the last exchange. A finished answer keeps it, because the
         "Was this helpful?" row under the answer reads it. */
      setLastExchange(null);
    }
    cancelAskOnItsWay();
    args.setUnifiedInput("");
    args.setNavigationMessage("");
    /* The X on a question being answered is a Stop: with no words yet, the quiet "Stopped." stands under the question,
       and a second X leaves it there. A chat changed to since has no question of its own to mark. After words came the X
       takes them off the screen, so no line claims none did. */
    if (answerWordsHaveCome(ollamaResponseRef.current)) setAskStopped(false);
    else if (isAsking && !isForeignPendingAsk && askThreadDisplayQuestionRef.current.trim()) setAskStopped(true);
    setOllamaResponse("");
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
  }, [args, invalidateRequests, isAsking, isForeignPendingAsk, syncOllamaContextFromRunningApp]);

  const onCancelAsk = useCallback(() => {
    void stopTheAnswer().then(endTheOfferItMet("stopped"));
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
    const keptDraft = answerWordsHaveCome(ollamaResponseRef.current);
    setIsAsking(false);
    setThinkingSummary(null);
    setLiveReasoning(null);
    setIsStreamingPreview(false);
    setIsStreamSettling(false);
    /* Stopped from another chat than the one that asked: this chat's own answer is not the stopped one. */
    if (!isForeignPendingAsk) setAskStopped(true);
    if (!keptDraft) {
      // Nothing readable arrived yet. A bare "Stopped" notice is not worth a turn — clear it and
      // hand the question back so it can be edited and resent.
      setOllamaResponse("");
      const pendingQuestion = askThreadDisplayQuestionRef.current.trim();
      /* Words already in the box are the person's own and stay. Only an empty box gets the question back, and never a
         button's. Its picture comes with it, unless one was attached since. */
      if (pendingQuestion && !args.unifiedInput.trim() && mayGoBackIntoTheBox(pendingQuestion)) {
        args.setUnifiedInput(pendingQuestion);
        args.setSelectedAttachment((there) => there ?? pictureAskedWithOwn(pendingQuestion));
        if (lastAskContextRef.current !== NOTHING_ASKED) lastAskContextRef.current.wordsGivenBack = true;
      }
    }
    syncOllamaContextFromRunningApp();
    setLastApplied(null);
    setElapsedSeconds(null);
    setShowSlowWarning(false);
    if (!isForeignPendingAsk) clearAnswerExtras(); // else they are this chat's own choice buttons
    setShortcutSetupVariant(null);
  }, [args, invalidateRequests, isForeignPendingAsk, syncOllamaContextFromRunningApp]);

  const onAskOllama = useCallback(
    async (overrideQuestion?: string, opts?: AskOllamaOpts) => {
      const stillWanted = beginAsk();
      // Take the page's focus off whatever has it before an Ask, which is a question about
      // activeElement, not about the gamepad ring. It does not close Steam's keyboard by itself when the
      // ring goes back to the question box: useAskBarPressHandlers.ts closes that one.
      // focus-patterns-allow: blurring the DOM's focused element, not asking where the ring is.
      const active = uiActiveElement();
      if (active) {
        active.blur();
      }
      await new Promise((r) => setTimeout(r, 50));
      /* Two presses in a row are one question, the newest. So is a press taken back by X. */
      if (!stillWanted()) return;

      if (overrideQuestion !== undefined) {
        pendingReplyFollowUpRef.current = null;
      }

      const followUpPending = pendingReplyFollowUpRef.current;
      const askedBefore = lastAskContextRef.current;
      const lastAsk = lastAskIn(askedBefore, args.activeSlotIdRef?.current);
      /* Asked again, a suggested reply's short words stand for a longer question, and that one goes out. */
      const words = (overrideQuestion ?? args.unifiedInput).trim();
      const asked = opts?.keepQuestionBox ? wordsAskedWith(words, lastAsk, askThreadCollapsed) : null;
      const q = asked?.question ?? words;
      const ip = args.effectiveOllamaPcIp;
      if (!q) {
        toaster.toast({
          title: "Question required",
          body: "Type a question in the ask field first.",
          duration: 3500,
        });
        return;
      }
      /* Only what was sent leaves the box, with its picture. Other words there were typed since. A crash question whose
         card the newer words went past comes back there. */
      const emptyTheBox = (waiting: HeldQuestion | null) => {
        const inBox = boxNowRef.current.trim();
        if (inBox === q) {
          const back = waiting && waiting.question !== q ? waiting : null;
          args.setUnifiedInput(back?.question ?? "");
          args.setSelectedAttachment(back?.picture ?? null);
          if (back) noteQuestionPutBack(back.question);
        } else if (waiting) {
          giveBackLogQuestion(waiting);
        }
      };
      /*
       * THE PLACE FOR WHAT IS NOT A QUESTION: up to here nothing is used up, noted, shown or sent, and no address or chat
       * was asked for, so words that the plugin answers by itself leave here. `overrideQuestion === undefined` means they
       * stood in the box. A short order about one of bonsAI's own settings is done on the screen.
       */
      const doSettingsAsk =
        overrideQuestion === undefined && !followUpPending
          ? settingsAsk(q, { pictureAttached: Boolean(args.selectedAttachment), answerBeingWritten: isAsking })
          : null;
      if (doSettingsAsk) {
        const waiting = takeHeldLogQuestion();
        offerIsOver(waiting); // the typed order goes on; an offer's words go back into the box
        doSettingsAsk();
        emptyTheBox(waiting);
        return;
      }
      if (!ip && !questionBypassesOllamaPcIpRequirement(q)) {
        toaster.toast({ title: "PC IP required", body: "Set your Ollama PC IP before asking.", duration: 4000 });
        return;
      }
      /* A choice under an answer, or a tapped word's "Explain": its words are not from the box either. */
      const underAnAnswer = overrideQuestion !== undefined && Boolean(opts?.threadQuestionDisplay) && !opts?.keepQuestionBox;
      const boxStays = opts?.keepQuestionBox === true || underAnAnswer;
      /* Asked again: the question takes its own pictures along, and the one in the box stays for the next question. */
      const ownPictures = opts?.keepQuestionBox
        ? opts.attachments ?? picturesAskedWith(q, lastAsk, askThreadCollapsed)
        : underAnAnswer
          ? opts?.attachments ?? picturesUnderTheAnswer(expandedTurnKey, lastExchange, lastAsk, askThreadCollapsed)
          : null;
      /* Asked again, a question keeps a way that was picked for it alone; else the choice of now counts. A tapped
         suggestion that wants steps or the full answer, and "Too short" (Quick's own length would win over it), are
         asked on Auto, this once. With Auto chosen anyway nothing was picked for this one alone, so a later switch to
         Quick counts for it. A question held back below keeps its own way with it. */
      const wantsMore = followUpPending?.chipId === "too_short" || (overrideQuestion === undefined && isMarkedForAuto(q));
      const picked =
        opts?.answerControl ??
        (opts?.keepQuestionBox ? wayAskedWith(q, lastAsk, askThreadCollapsed) : wantsMore ? "auto" : undefined);
      const thisOne = picked === args.answerControl ? undefined : picked;
      const kept = thisOne ? { ...opts, answerControl: thisOne } : opts;
      /*
       * Ten chats saved and none open: the list that asks which chat to delete opens now, and the
       * question is sent from there once a fresh chat exists. It stops here, before the thread is
       * touched, the question box is cleared (that happens only after the send goes out) and
       * `setIsAsking(true)` runs, so Cancel or B leaves everything as it was, question included.
       * The other two `setIsAsking(true)` calls are not submit paths: the pending poll repainting an
       * answer already running, and the "busy" reply to a send that already happened.
       */
      if (args.holdAskAtChatLimit?.(q, ownPictures ? { ...kept, attachments: ownPictures } : kept)) return;

      notePictureInTheBox(args.selectedAttachment);
      /*
       * A newly typed crash question beside a game: may bonsAI read the log? The question then waits on that card
       * (useLogQuestionCard.tsx), which sends it as one asked again, so it does not come by here twice. Never for a
       * button under an answer or a question asked again. Like the hold above, nothing in the chat was touched yet.
       */
      const typed = !followUpPending && !boxStays && !opts?.threadQuestionDisplay;
      const gameId = Router.MainRunningApp?.appid?.toString() ?? "";
      let mustWait = false;
      if (typed && gameId) {
        mustWait = args.mayAskForLogs !== false && (await shouldAskForLogs(q, gameId, Router.MainRunningApp?.display_name ?? ""));
        if (!stillWanted()) return;
      }
      /*
       * From here on this question goes ahead. What a press uses up is taken only now: a press given up during the
       * wait above would take it along, and the newer press would not find it.
       */
      if (overrideQuestion === undefined || isMarkedForAuto(q)) dropAutoMark();
      /* A crash question that still waits on its card is not sent: its words come back once this one is on its way,
         and its card does when this one was turned down, failed, or was stopped before that.
         When this one takes over the card, the older one must leave it, with the panel closed too. */
      const waiting = mustWait || questionBoxOnScreen() ? takeHeldLogQuestion() : null;
      /* The line about a setting, with its "Undo", stands until the next question: this is it. */
      setSettingLine(null);
      if (mustWait) {
        offerIsOver(waiting); // its card gives way: the words go into the box
        holdLogQuestion({ question: q, opts: kept, picture: args.selectedAttachment });
        emptyTheBox(waiting);
        return;
      }

      const arch = pendingArchiveTurnRef.current;
      const flushedBefore = lastFlushedExchangeQuestionRef.current;
      const listBefore = strategyChecklistRef.current;
      /*
       * This guard keeps a "ghost question" out: this flush exists to replay the just-finished
       * turn into `askThreadCollapsed` synchronously, ahead of the disk reload's own race (see
       * the comment below). That is only correct when the flush lands in the SAME chat the turn
       * belongs to. `resetLiveAskPresentation` (a plain chat switch) deliberately leaves this ref
       * alone, so asking the first question in a brand-new chat would replay the PREVIOUS
       * chat's last question above the new one, for as long as it took that previous chat's own
       * disk reload to overwrite it (about 40 seconds). A turn whose slot no longer matches the
       * chat we're asking into is simply stale and dropped, not replayed.
       */
      const archBelongsToActiveSlot = (arch?.slotId ?? null) === (args.activeSlotIdRef?.current ?? null);
      if (arch && archBelongsToActiveSlot && arch.question.trim() && arch.answer.trim()) {
        /*
         * Do not append when the tail already holds this turn, or the previous turn shows up twice
         * for the whole length of this generation.
         *
         * Two writers reach this list and neither knows about the other. When the previous reply
         * landed, `onSlotTurnsChanged` fired `reloadActiveSlotTranscript`, which rebuilt the whole
         * list from the saved chat — turn N included. This flush would then append turn N a second time
         * from `pendingArchiveTurnRef`. Measured on the device mid-Ask: the same question
         * appeared twice, once under its slot id and once under a freshly minted `turn-<ts>-<i>` id,
         * which is what named this line as the doubling writer. The next reload flattens it back,
         * so it self-corrects — but only after a generation that runs one to three minutes on this
         * hardware, which is exactly the window a QA pass is looking at.
         *
         * A row the reload already put there is left exactly as it is. Swapping it for this
         * flush's own copy would lose detail, because that copy is thinner: no thinking row, no
         * summary mark, and after a branch pick no game, named boss or spoiler consent either. The
         * reloaded row reads all of that off disk, including the consent flag and the
         * AppID, so there is nothing left for this copy to add. Swapping it would also re-list the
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
              attachments: arch.attachments,
            },
          ];
        });
        lastFlushedExchangeQuestionRef.current = arch.question.trim();
      }
      pendingArchiveTurnRef.current = null;
      setExpandedTurnKey("live");
      setAskStopped(false);
      setIsForeignPendingAsk(false); // this question is this chat's, from the press on
      stopRequestedRef.current = false;
      const shown = opts?.threadQuestionDisplay?.trim() || null;
      pendingThreadQuestionDisplayRef.current = asked && (!shown || shown === q) ? asked.shownAs : shown;
      setAskThreadDisplayQuestion(pendingThreadQuestionDisplayRef.current ?? q);

      const attachments: AskAttachmentSnapshot[] = ownPictures
        ? ownPictures
        : followUpPending?.attachments?.length
          ? followUpPending.attachments
          : picturesInTheBox(args.selectedAttachment);

      const askModeForRequest = followUpPending?.askMode ?? args.askMode;
      const spoilerConsentForRequest = followUpPending?.spoilerConsentEffective ?? false;

      const thisAsk: LastAskContext = (lastAskContextRef.current = {
        attachments: [...attachments],
        // Only a real answer mode is remembered: "auto" is never an answer's own mode.
        askMode: ASK_MODE_IDS.find((m) => m === askModeForRequest) ?? null,
        rawQuestion: q,
        shownAs: pendingThreadQuestionDisplayRef.current ?? q,
        control: thisOne,
        slotId: args.activeSlotIdRef?.current ?? null,
      });
      /* What this press is about to blank of the answer on screen, should an offer come instead of a new one. */
      thisAsk.putBack = () => {
        pendingArchiveTurnRef.current = arch;
        lastFlushedExchangeQuestionRef.current = flushedBefore;
        setAskThreadCollapsed(askThreadCollapsed);
        setExpandedTurnKey(expandedTurnKey);
        setAskThreadDisplayQuestion(askThreadDisplayQuestion);
        setOllamaResponse(ollamaResponse);
        setLastExchange(lastExchange); // its rating row: the X and a change of chat had taken it
        setAskStopped(askStopped);
        setOllamaContext(ollamaContext);
        setStrategyGuideBranches(strategyGuideBranches);
        setModelPolicyDisclosure(modelPolicyDisclosure);
        setPresetCarouselInject(presetCarouselInject);
        setShortcutSetupVariant(shortcutSetupVariant);
        setLastTransparency(lastTransparency);
        setKbAttachedNotes(kbAttachedNotes);
        setLiveReasoning(liveReasoning);
        setLastApplied(lastApplied);
        setElapsedSeconds(elapsedSeconds);
      };
      const ownWords = noteQuestionSent({
        sent: q,
        shown: lastAskContextRef.current.shownAs,
        fromBox: overrideQuestion === undefined,
        button: opts?.buttonsWords === true || isUntouchedFollowUp(q, followUpPending),
        pictures: followUpPending?.attachments?.length ? [] : attachments,
      });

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
      /* The screen writes no waiting line of its own, and the last question's line and wait must not linger. */
      setThinkingSummary(null);
      receiveAnswerWait(null);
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
      /* What was turned down on a new chat goes with the chat just made for it. */
      if (!thisAsk.slotId && chatSlotIdForRequest) moveTurnedDown(null, chatSlotIdForRequest);
      thisAsk.slotId = chatSlotIdForRequest;
      /* What may be offered in place of an answer, when these words turn out to be a wish about a setting. */
      const sentNow = settingsForAsking();
      const offers = ownWords ? settingOffersFor(chatSlotIdForRequest, sentNow) : null;
      let onItsWay = false;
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
              setting_offers?: SettingOffers;
            } & AnswerControlFields,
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
            ...answerControlFields(args, q, thisOne),
            ...(chatSlotIdForRequest ? { chat_slot_id: chatSlotIdForRequest } : {}),
            ...(offers ? { setting_offers: offers } : {}),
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
            strategyChecklistRef.current &&
            /* The chat as it stood at the press: with a question on screen, its answer is newer than the saved ones. */
            !checklistIsFromElsewhere(strategyChecklistRef.current, chatSlotIdForRequest, askThreadDisplayQuestion.trim() ? undefined : askThreadCollapsed[askThreadCollapsed.length - 1])
              ? { strategy_checklist_state: strategyChecklistToAskPayload(strategyChecklistRef.current) }
              : {}),
          },
        ]);

        thisAsk.requestId = data.request_id ?? undefined;

        /* Stopped before the back end had it: that stop met nothing, so it goes out again, before anything reads how far
           the answer is. */
        if (thisAsk.stopped && data.status === "pending") await stopTheAnswer();
        if (offers && data.status === "pending") noteAsked(data.request_id, sentNow, listBefore);

        if (!isRequestActive(seq)) {
          /* The panel was closed right after the press. The question is on its way, so it must not be sent twice. */
          if (data.accepted && !boxStays && !thisAsk.stopped) takeSentQuestionOut(q);
          return;
        }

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

        if (!thisAsk.stopped) startAskCompletionWatch();

        /* Stopped before it was accepted, or turned away while another answer is written: the question stays in the box,
           to be changed and sent again. */
        if (!thisAsk.stopped && data.status !== "busy") {
          onItsWay = true;
          if (!boxStays) emptyTheBox(waiting);
          else if (waiting) giveBackLogQuestion(waiting);
        }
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
            // Null is correct here, though it can look like a missed field. `start_background_game_ai`
            // only ever answers "completed" from `_finalize_immediate_background_local_command`
            // (main.py), whose three call sites (backend/ask/background_ask_rpc.py) are all
            // guarded by `local_kinds.sanitizer` / `.shortcut` / `.note`. Those are local
            // commands -- the model is never asked, so there is no branch picker, no checklist
            // and no policy disclosure to carry. This path is not unreachable merely because
            // replies are slow; it is unreachable for model answers by construction. Do not "fix" this by passing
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
          /* The answer on its way belongs to the question before. */
          lastAskContextRef.current = askedBefore;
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
        startBackgroundStatusPolling(seq, q, thisAsk.slotId);
      } catch (e: unknown) {
        if (!isRequestActive(seq)) return;
        const msg = formatDeckyRpcError(e);
        args.onExternalFailure?.("ask_ollama", msg);
        setIsAsking(false);
        setOllamaResponse(ownFailureAnswer(msg));
        setLastApplied(null);
        syncOllamaContextFromRunningApp();
        setStrategyGuideBranches(null);
        pendingThreadQuestionDisplayRef.current = null;
      } finally {
        /* With the request given up for good (another chat, the panel's end) there is no card to go back to. */
        if (waiting && !onItsWay) (isRequestActive(seq) ? holdLogQuestionAgain : giveBackLogQuestion)(waiting);
      }
    },
    [
      args,
      askThreadCollapsed,
      askThreadDisplayQuestion,
      expandedTurnKey,
      lastExchange,
      /* What `putBack` keeps of the screen as it was at the press. */
      askStopped,
      elapsedSeconds,
      kbAttachedNotes,
      lastApplied,
      lastTransparency,
      liveReasoning,
      modelPolicyDisclosure,
      ollamaContext,
      ollamaResponse,
      presetCarouselInject,
      shortcutSetupVariant,
      strategyGuideBranches,
      applyBackgroundStatusToUi,
      isRequestActive,
      refreshInputTransparency,
      startBackgroundStatusPolling,
      startNextRequest,
      syncOllamaContextFromRunningApp,
    ],
  );

  /* For the buttons this hook makes itself: a recording that still runs is stopped and read first. A plain function,
     so it adds nothing to the hook order. */
  const askAfterVoice: BonsaiAskOrchestration["onAskOllama"] = (question, opts) =>
    (args.askAfterVoiceRef?.current ?? onAskOllama)(question, opts);

  // --- Strategy branches + checklist toggles ---
  // Lives in useStrategyBranchActions. It must stay at exactly this point in the list,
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
    onAskOllama: askAfterVoice,
  });

  // --- Retry the last reply (rating and the chips live in useReplyFeedbackChips) ---
  const onRetryLastResponse = useCallback(() => {
    pendingReplyFollowUpRef.current = null;
    setLiveReplyChipError(null);
    /* The question beside the arrow comes before the box, which holds whatever the person has typed since. A
       suggested reply shows short words there: what it really sent is the original question. */
    const q = (lastExchange?.originalQuestion || lastExchange?.question || askThreadDisplayQuestion || args.unifiedInput).trim();
    if (!q) {
      toaster.toast({
        title: "Nothing to retry",
        body: "Complete an Ask first, or type a question in the field.",
        duration: 3500,
      });
      return;
    }
    void askAfterVoice(q, {
      threadQuestionDisplay: lastExchange?.question?.trim() || q,
      keepQuestionBox: true,
      attachments: lastExchange?.question ? lastExchange.attachments : undefined,
    });
  }, [lastExchange?.question, lastExchange?.originalQuestion, lastExchange?.attachments, args.unifiedInput, askThreadDisplayQuestion, onAskOllama]);

  // --- Session survival snapshot restore / reset ---
  // Lives in useAskSessionSnapshotActions. It must stay at exactly this point in the list:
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
   * The read-side half of the slot tag on the branch block: hide the block the instant its owning
   * slot and the slot on screen disagree, rather than trust every past and future write site to
   * have remembered to check. Missing ids (no chat-slots caller, or a legacy payload with no
   * owner recorded) fall back to showing it, so nothing regresses for a caller that never wires
   * slots in. No chat open (a new chat) is not a missing id: another chat's block stays hidden.
   */
  const activeSlotIdForExposure = args.activeSlotIdRef?.current ?? null;
  const strategyGuideBranchesOwner = strategyGuideBranchesOwnerSlotIdRef.current;
  const exposedStrategyGuideBranches =
    strategyGuideBranches &&
    strategyGuideBranchesOwner &&
    args.activeSlotIdRef &&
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

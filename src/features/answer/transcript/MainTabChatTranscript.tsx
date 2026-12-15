/**
 * Title: The chat transcript
 *
 * Purpose: Everything below the Ask bar: the whole conversation in this chat
 * — the finished questions and answers from before, and the one being asked
 * right now or just finished — plus, underneath all of that, a button to
 * save the chat to the desktop.
 *
 *     (empty-state logo, only when this chat has nothing in it yet)
 *
 *     [ N earlier ]                    <- only once there are 2+ old turns
 *       (opened: one line per day, "Yesterday · 30", each opening on its own)
 *     ── older question ──
 *        (its answer, only while that turn is the one expanded)
 *     ── older question ──
 *     ...
 *     ── newest / live question ──
 *        the answer (Copy in its lower-right corner)
 *        (a Strategy Guide branch picker or checklist, if one applies)
 *        Helpful / Not really, chips, Show details
 *          (opened: This answer | Session · N tabs, then that tab's own
 *           content — the chip ladder, or the session row list and Clear —
 *           plan 62 3c. Only the newest answer ever carries the Session tab.)
 *
 *     (situational hints: no game detected, a troubleshooting-shaped
 *      question with game-reading off, a permission denial)
 *     (slow-answer and applied-tuning banners)
 *
 * Used for: MainTab, filling the space above the dock that holds the
 * suggestion row and the Ask bar.
 *
 * Solves: Keeps the transcript's own layout and D-pad wiring apart from the
 * actual asking and polling logic, so this file only ever draws what it is
 * told — never decides on its own whether a question is still running.
 *
 * Does not: Submit a question or check whether one has finished — see
 * useBonsaiAskOrchestration for that. Does not decide what one answer's own
 * text looks like — the reply bubble and its markdown renderer do that
 * (buildAnswerBubbleElement, MainTabBonsaiAiMarkdownChunk).
 *
 * How it works:
 * 1. Work out whether there is a "live" turn to show at all — not just
 *    whether there is a live answer, but whether it should currently be the
 *    one on screen. A leftover answer still sitting in state after the real
 *    history has already archived it should not summon a stray extra turn.
 * 2. Work out how many of the older, finished turns to actually draw. Once
 *    there are two or more, they collapse behind an "N earlier" line and
 *    stay collapsed until someone opens it, which shows one line per day
 *    (buildEarlierList.tsx); a day opens on its own to that day's questions.
 *    The newest turn is never one of the ones hidden behind it.
 * 3. For every turn shown — older or live — draw the same three pieces in
 *    the same order: its question header (buildTurnHeaderElement()), its
 *    answer (buildAnswerBubbleElement(), through the shared
 *    renderAnswerBubble helper below), and, once the turn is finished, its
 *    row of actions (buildReplyActionsElement()) plus its own context chips.
 * 4. When Strategy Guide has more to offer on the newest answer — a branch
 *    to pick, or a checklist — draw one of renderStrategyBranchPicker() or
 *    renderStrategyChecklist() between the answer and the reply actions.
 * 5. Below all of the turns: a handful of situational hint rows (no game
 *    detected, a troubleshooting-shaped question with game-reading
 *    permission off), then the slow-answer and applied-tuning banners.
 * 6. (Save chat to Desktop is no longer here: it is an action in the chats
 *    menu opened from the chat's name in Decky's title bar, ChatsMenu.tsx.)
 *    (The separate "Session context (N turns)" box that used to sit here is
 *    gone — plan 62 3c folded its row list, chips and Clear into the newest
 *    answer's own Show details panel as a second tab; see
 *    `buildDetailsPanelElement`'s own doc comment for that focus graph.)
 *
 * Gotchas:
 * - There is deliberately no raw keyboard listener in this file for D-pad
 *   routing. A real controller press dispatches no DOM keyboard events at
 *   all (measured on device), so every hand-off lives on the elements
 *   themselves instead — buildTurnHeaderElement()'s own move into the
 *   answer, and buildAnswerBubbleElement()'s own walk through it.
 * - The live turn's row and its saved twin are ONE element (useLiveTurnTwin.ts,
 *   plan 93): when the chat reload turns the live turn into the newest saved
 *   turn, the row keeps its React key and every piece in it is named
 *   (`turnPiece`), so the answer, the question and the rating row are not
 *   rebuilt. A new piece needs a name, in the same order in both branches.
 * - The permission-hint rows below the transcript register themselves as
 *   Steam navigation targets (the navRef pattern) rather than being found by
 *   a plain button and a focus() call, because a DOM focus() alone does not
 *   carry the gamepad ring across a container boundary — the same trap
 *   other files in this phase describe. focusChatPermissionHintRow() is how
 *   a caller reaches them.
 *
 * Focus graph — the Show reasoning row (plan 57, added 2026-09-17):
 *
 *   A new stop sits between an open question and its answer, on any turn
 *   whose model thought before it answered. Written down here, in the
 *   section's parent, before the control was built, because AGENTS.md
 *   ("The Steam Deck focus graph") asks for exactly that.
 *
 *     question header (Retry, then the question text)
 *        | Down
 *     Show reasoning · 41 s          <- the new stop, id "show-reasoning"
 *        | Down
 *     the open reasoning block       <- a stop while open (plan 82)
 *        | Down
 *     the answer bubble's first stop
 *
 *   Down: the header's own Down tries the reasoning row first and enters the
 *     answer only when there is no row (buildTurnHeaderElement.tsx). The row's
 *     own Down enters the answer, the same call the header used to make; with
 *     the block open it lands on the block first, which Down and Up read a
 *     screen at a time before leaving it (buildReasoningFoldElement.tsx).
 *   Up: the row's Up hands the ring to Retry, and to the question header's own
 *     row when this turn offers no Retry. Up out of the answer needs nothing
 *     new — the answer's Up yields to Steam at its first section, and the row
 *     (or the open block, which hands on to the row) is the nearest thing above
 *     it, so the walk up visits the same stops as the walk down
 *     (REPLY-STOPS-MIRROR).
 *   A: opens the block of reasoning below the row, or closes it, and flips the
 *     row's own label between Show and Hide.
 *   B, only while the block is open: closes it and leaves the ring on the row,
 *     pressed on the row or on the block.
 *     Attached as onCancelButton and only while open — measured on device
 *     2026-08-28 (GlossaryTermChip.tsx): onButtonDown receives B but
 *     returning true does not stop Steam backing the ring out of the panel,
 *     and the handler's mere presence eats B even when it does nothing, so an
 *     always-on handler would leave B dead on a closed row.
 *   Being visible, not just focused: nothing new. The Main tab column's own
 *     focusin listener (useDockClearanceOnFocus) lifts whatever the ring lands
 *     on clear of the dock, and a row of this exact shape was measured doing
 *     that on the built-in screen on 2026-09-17 — the Show details row landed
 *     at 279-294 with the dock starting at 297.
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { PanelSectionRow, Button, Focusable } from "@decky/ui";
import bonsaiLogo from "../../../assets/icons/bonsai-logo.svg";
import {
  BONSAI_CHAT_AI_MAX_WIDTH_CSS,
} from "../../../shared/constants";
import { buildLiveReasoningSteps, buildReasoningFold } from "../reasoning/buildReasoningFoldElement";
import { getUiDocument, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import {
  buildKbNotesBlockElement,
  kbAttachedNotesFrom,
  kbNotesToShow,
  kbNotesAreCovered,
  kbCreditsView,
  focusKbNotesBlock,
  focusUpPastLiveKbNotesBlock,
  focusUpPastSessionContextStripKbNotesBlock,
} from "../../knowledge-library/buildKbNotesBlockElement";
import {
  buildDetailsPanelElement,
  closeDetailsPanel,
  focusChipLadderRow,
} from "../details/buildDetailsPanelElement";
import {
  focusChatPermissionHintRow,
  focusDownFromReplyUtilityRowOrPermHint,
  earlierPillLeftNavHandlers,
  closedQuestionMoveDown,
  questionMoveUpOut,
  earlierPillNav,
  firstArchivedHeaderMoveUp,
} from "../../../shared/dpad/chatTranscriptNavHelpers";
import { formatAppliedTuningBannerText } from "../../power/appliedTuningText";
import { ChatLatencyNotices } from "../notices/ChatLatencyNotices";
import { ChatTranscriptHintRows } from "./ChatTranscriptHintRows";
import { isNoAiSetUpAnswer } from "./noAiSetUpNotice";
import { askAnyway, isLowMemoryAnswer } from "./lowMemoryNotice";
import { buildRestMissingLine } from "./restMissingLine";
import type { ModelPolicyDisclosurePayload } from "../../models/modelPolicy";
import { StrategyChecklistPanel } from "../../strategy/StrategyChecklistPanel";
import type { BonsaiCapabilityKey } from "../../permissions/permissionDeepLink";
import { isPendingPlaceholderResponse, isStopNoticeResponse } from "../../ask/flow/askThinkingPhases";
import { BonsaiChatSecondaryButton } from "../reply-actions/BonsaiChatSecondaryButton";
import { buildReplyActionsElement } from "../reply-actions/buildReplyActionsElement";
import { useReplyDemote } from "../reply-actions/useReplyDemote";
import { useReplySuggestTip } from "../reply-actions/useReplySuggestTip";
import { archivedTurnTransparency } from "../details/archivedTurnTransparency";
import { buildAnswerBubbleElement } from "../bubble/buildAnswerBubbleElement";
import { buildNotesReadLine } from "../../user-notes/NotesReadLine";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { buildThinkingBlurbTextElement } from "../reasoning/buildThinkingBlurbTextElement";
import { buildTurnHeaderElement, focusAboveMissingAnswer, focusOpenQuestionText } from "./buildTurnHeaderElement";
import { useLiveTurnHeaderRingRestore } from "./useLiveTurnHeaderRingRestore";
import { buildCollapsedTurnTitle, buildExpandedTurnTitle } from "./chatTurnTitle";
import { type SessionContextTurn } from "../details/SessionContextStrip";
import { transparencyUiAvailable } from "../details/contextChipsFromSnapshot";
import type {
  AppliedResult,
  AskThreadCollapsedTurn,
  TurnReasoning,
  AskThreadExpandedTurnKey,
  OllamaContextUi,
  StrategyGuideBranchesPayload,
  StrategyChecklistState,
} from "../../../types/bonsaiUi";
import { ThinkingSpinnerIcon } from "../../../shared/icons/icons";
import type { TransparencySnapshot } from "../../../types/inputTransparency";
import { useStreamScrollPin } from "../stream/useStreamScrollPin";
import { turnPiece, useLiveTurnTwin } from "./useLiveTurnTwin";
import type { AskModeChoice } from "../../ask/bar/askMode";
import type { LastExchangeSnapshot, LiveThinkingSnapshot } from "../../../types/backgroundAsk";
import type { ReplyMicroActionId } from "../reply-actions/replyMicroActions";
import {
  focusDeckOwner,
  focusIntoAnswerBody,
  focusIntoAnswerFromAbove,
  focusReplyShowDetails,
  focusReplyNotesLine,
  focusReplyShowReasoning,
  focusReplyUtilityRow,
  focusLiveAnswerFromBelow,
  focusUpFromStrategyChecklist,
  queryLiveTurnSlot,
  registerStrategyBranchPickerNav,
  ringIsOnFirstStrategyBranch,
  ringIsOnLastStrategyBranch,
  strategyFirstBranchNavRef,
  strategyLastBranchNavRef,
  queryTurnSlot,
} from "../../../shared/dpad/liveTurnFocusGraph";
import { focusAnswerChunkAtIndex, focusLastAnswerChunk } from "../bubble/answerBubbleNavigation";
import { getRegisteredAnswerBubble } from "../../../shared/dpad/answerBubbleElRegistry";
import { focusedAnswerStopIndex, orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { focusRegisteredReplyStop } from "../../../shared/dpad/replyStopRegistry";
import { dismissTroubleshootHint, isTroubleshootHintDismissed } from "./troubleshootHintDismissals";
import { ensureGlossaryLoaded, glossaryKeyForTurn, type DrgGlossaryTerm } from "../../glossary/glossaryStore";
import {
  composeDrgGlossaryExplainFurtherQuestion,
  drgGlossaryExplainFurtherThreadDisplay,
} from "../../glossary/glossaryAsk";
import { protectedNamesFromNotes, type TurnSpoilerFacts } from "../../spoilers/unwrapAskedEntitySpoilerFences";
import { gameNameFromAttachedNotes } from "../../spoilers/spoilerTitleProfiles";
import type { SpoilerTier } from "../../settings/bonsaiSettingsSchema";
import { useEarlierTurnsPill } from "./useEarlierTurnsPill";
import { buildEarlierList } from "./buildEarlierList";
import { useTitleOverflow } from "./useTitleOverflow";
import { useKbNotesFold } from "../../knowledge-library/useKbNotesFold";
import { useReasoningFoldState } from "../reasoning/useReasoningFoldState";
import { usePermHintNavTargets } from "./usePermHintNavTargets";
import { useSpoilerFenceRecheck } from "../../spoilers/useSpoilerFenceRecheck";
import { strategyBranchesCoverState } from "../../strategy/strategyBranchesBehindCover";
import { effectiveModeForTurn } from "../../ask/auto/effectiveAskMode";
import {
  buildChatSummaryNoteElement,
  buildChatSummaryWarningElement,
  focusSumUpButtonWhenMounted,
} from "../../chats/sum-up/buildChatSummaryNoteElement";
import type { ChatSumUpState } from "../../chats/sum-up/chatSumUpModel";
import { textPx } from "../../../styles/textPx";
import { FirstRunSetupCardOrEmpty } from "../../main-tab/FirstRunSetupCard";

/* Re-exported so tests that import these focus helpers from this file (their home before this
 * split) need no edit — the block itself now lives in buildKbNotesBlockElement.tsx. */
export { focusKbNotesBlock, focusUpPastLiveKbNotesBlock, focusUpPastSessionContextStripKbNotesBlock };

export type MainTabChatTranscriptProps = {
  fullBleedRowStyle: React.CSSProperties;
  isAsking: boolean;
  selectedAttachment: import("../../../types/bonsaiUi").AskAttachment | null;
  ollamaContext: OllamaContextUi;
  unifiedInput: string;
  showSlowWarning: boolean;
  latencyWarningSeconds: number;
  ollamaResponse: string;
  elapsedSeconds: number | null;
  lastApplied: AppliedResult | null;
  /* Read by MainTab for the chats menu's Save to Desktop action (ChatsMenu.tsx); the transcript itself no
     longer draws a save button (plan 72). Kept here because MainTab hands its props on whole. */
  canSaveDesktopNote: boolean;
  onOpenDesktopNoteSave: () => void;
  desktopNoteSaveEnabled?: boolean;
  transparencySnapshot?: TransparencySnapshot | null;
  onRunOriginalAsk?: (rawQuestion: string) => void;
  strategyGuideBranches?: StrategyGuideBranchesPayload | null;
  onStrategyBranchPick?: (opt: { id: string; label: string }) => void;
  strategyChecklist?: StrategyChecklistState | null;
  onStrategyChecklistToggle?: (itemId: string, checked: boolean) => void;
  askThreadCollapsed?: AskThreadCollapsedTurn[];
  askThreadDisplayQuestion?: string;
  expandedTurnKey?: AskThreadExpandedTurnKey;
  onTurnActivate?: (key: string | "live") => void;
  modelPolicyDisclosure?: ModelPolicyDisclosurePayload | null;
  onOpenModelPolicyReadme?: () => void;
  shortcutSetupVariant?: "deck" | "stadia" | null;
  onOpenControllerSettings?: () => void;
  strategySpoilerMaskingEnabled?: boolean;
  /** Settings -> "How much to hide"; read by the spoiler un-hide of every answer drawn here (plan 100 lane V). */
  spoilerTier?: SpoilerTier | null;
  strategySpoilerAutoRevealAfterConsent?: boolean;
  isStreamingPreview?: boolean;
  streamDisplayText?: string;
  /** Stop was pressed on this turn: show the Stopped notice beside whatever text was kept. */
  askStopped?: boolean;
  /**
  * What fills the space under your question while the answer is being made: the stock waiting
  * phrase, and — on a model that thinks — the model's own newest words, plus (plan 58 phase 1)
  * which knowledge-base notes are attached so far. See LiveThinkingSnapshot.
  *
  * The `kbAttachedNotes` field is read off the same background poll status, the same way the
  * summary and reasoning fields already are — the live-before-the-first-word case (the lesson
  * the spoiler work paid for: a per-turn fact that only arrives with the finished reply
  * flickers). `transparencySnapshot` above is a *post-completion* fetch (`get_input_transparency`,
  * refreshed once an Ask finishes) and does not update mid-stream, so it cannot serve this by
  * itself. `index.tsx` supplies `liveThinking` from the background poll status, and main.py's
  * `_merge_partial_into_background_status` already copies the live snapshot's own note list into
  * it. `kbAttachedNotes` also does a second job once the reply finishes: the transcript below
  * keeps using it as a fallback until `transparencySnapshot` actually lands, since that fetch is
  * async and fires after completion (see the notes block's own comment where it reads this).
  */
  liveThinking?: LiveThinkingSnapshot | null;
  desktopAskVerboseLogging?: boolean;
  lastRequestId?: number | null;
  lastExchange?: LastExchangeSnapshot | null;
  onRetryLastResponse?: () => void;
  liveReplyFeedbackRating?: "up" | "down" | null;
  onReplyFeedback?: (rating: "up" | "down") => void;
  onReplyMicroAction?: (chipId: ReplyMicroActionId) => void;
  liveReplyChipUsed?: boolean;
  liveReplyChipError?: string | null;
  askMode: AskModeChoice;
  /** When false, troubleshooting-shaped Asks show a dismissible hint to enable game-context permission. */
  gameContextReadEnabled?: boolean;
  /** The open chat, from MainTabProps via the spread: the troubleshooting hint's Dismiss is kept per chat. */
  activeChatSlotId?: string | null;
  onNavigateToPermissions?: (capability: BonsaiCapabilityKey) => void;
  /** Jumps to the Ollama tab: the "Open the Ollama tab" row under the "AI is not set up" answer. */
  onNavigateToOllama?: () => void;
  /**
   * Starts a new Ask turn programmatically — same function preset chips and strategy branches
   * already use (useBonsaiAskOrchestration). Backs the DRG Survivor glossary "explain further" chip;
   * already part of MainTabProps and reaches this component via MainTab's `{...props}` spread, so
   * this only needs declaring here to type it.
   */
  onAskOllama?: (overrideQuestion?: string, opts?: { threadQuestionDisplay?: string }) => void | Promise<void>;
  /**
   * Plan 68: the open chat's own summary and the Sum up button's job, for the Session tab. Rides
   * on the open chat's row of the chat list (useChatSlots.ts); MainTab picks it out.
   */
  chatSumUp?: ChatSumUpState | null;
  /**
   * The slot row's carousel is sitting on the `[+]` create position. Cycling there deliberately
   * does not change the active slot, so the transcript cannot see it any other way; while it is
   * true the empty-slot preview stands in for the turn column even if the previous slot had
   * content (the drawn behavior of board 8f).
   */
  showEmptySlotPreview?: boolean;
  /**
   * The pending Ask belongs to a different chat slot. `isAsking` still has to be true — the ask
   * bar is genuinely busy — but this slot must not grow a live turn header for someone else's
   * question, which would also hide the empty-slot preview.
   */
  isForeignPendingAsk?: boolean;
};

/* Re-exported so tests that import these nav helpers from this file (their home before this
 * split) need no edit — they now live in chatTranscriptNavHelpers.ts. */
export {
  focusChatPermissionHintRow,
  focusDownFromReplyUtilityRowOrPermHint,
  earlierPillLeftNavHandlers,
  firstArchivedHeaderMoveUp,
};

/*
 * In: MainTabChatTranscriptProps — the live question and answer text (or the
 * streaming preview of it), the finished-turn history, which turn is
 * currently expanded, the Strategy Guide branch/checklist state, and a long
 * list of smaller flags and callbacks for feedback, permissions, and the
 * desktop-save button.
 * Out: the whole transcript, as drawn in the file header above.
 * What can go wrong: almost nothing is computed here beyond working out
 * which turns and panels should currently be visible — this function mostly
 * arranges props and derived flags into JSX. See the file header's Gotchas
 * for the two focus traps this file specifically works around.
 *
 * See the file header's How it works for the full step order; in short:
 * 1. Work out whether a live turn should show at all.
 * 2. Work out which older turns are visible versus collapsed behind the
 *    "N earlier" pill.
 * 3. Draw every visible turn's header, answer, and (once finished) its
 *    reply actions and context chips, through the shared helpers defined
 *    just above this function.
 * 4. Fold in a Strategy Guide branch picker or checklist where one applies.
 * 5. Draw the situational hint rows and warning banners below the turns.
 */
export function MainTabChatTranscript(props: MainTabChatTranscriptProps) {
  const {
    fullBleedRowStyle,
    isAsking,
    showEmptySlotPreview = false,
    isForeignPendingAsk = false,
    selectedAttachment,
    ollamaContext,
    unifiedInput,
    showSlowWarning,
    latencyWarningSeconds,
    ollamaResponse,
    elapsedSeconds,
    lastApplied,
    transparencySnapshot = null,
    strategyGuideBranches = null,
    onStrategyBranchPick,
    strategyChecklist = null,
    onStrategyChecklistToggle,
    askThreadCollapsed = [],
    askThreadDisplayQuestion = "",
    expandedTurnKey = "live",
    onTurnActivate,
    shortcutSetupVariant = null,
    onOpenControllerSettings,
    strategySpoilerMaskingEnabled = true,
    spoilerTier = null,
    strategySpoilerAutoRevealAfterConsent = false,
    isStreamingPreview = false,
    streamDisplayText = "",
    askStopped = false,
    liveThinking = null,
    desktopAskVerboseLogging = false,
    lastExchange = null,
    onRetryLastResponse,
    liveReplyFeedbackRating = null,
    onReplyFeedback,
    onReplyMicroAction,
    liveReplyChipUsed = false,
    liveReplyChipError = null,
    askMode,
    gameContextReadEnabled = false,
    activeChatSlotId = null,
    onNavigateToPermissions,
    onNavigateToOllama,
    onAskOllama,
    chatSumUp = null,
  } = props;

  /* Plan 98: the newest answer's "the note was wrong" rows (Wrong tip, Outdated, Wrong edition), handed to its reply row. */
  const replyDemote = useReplyDemote({ lastExchange, lastRequestId: props.lastRequestId ?? null });
  /* The notes marked under the newest answer right now: its notes block tags them at once and drops the tag on Undo. */
  const markedNow = replyDemote.state.phase === "done" ? replyDemote.state.picked : undefined;
  /* Plan 100: the newest answer's "Suggest as a tip" button, handed to its reply row (the row shows it only under a finished answer). */
  const replySuggestTip = useReplySuggestTip({ lastExchange, appId: ollamaContext?.app_id, appName: ollamaContext?.app_name });
  /* Why the rest of the answer on screen did not arrive (plan 111): the live turn ended like a stopped one, with a reason. */
  const liveRestMissing = askStopped && !isAsking ? ollamaContext?.rest_missing : undefined;
  const [sessionHighlightTurnId, setSessionHighlightTurnId] = useState<string | null>(null);
  const [transparencyDetailsOpen, setTransparencyDetailsOpen] = useState(false);
  /**
   * Which tab is showing inside the newest answer's own Show details panel (plan 62 3c). Only the
   * newest turn ever renders the tabs at all — see `renderDetailsPanel`'s `isNewest` — so this one
   * piece of state is unambiguous the same way `transparencyDetailsOpen` already is for "which turn
   * is expanded": only one turn is ever newest, the same reasoning `expandedTurnKey` itself rests
   * on above.
   */
  const [detailsTab, setDetailsTab] = useState<"answer" | "session">("answer");
  /*
   * Kept outside this component, per chat: a Quick Access close and reopen rebuilds the panel,
   * and plain state brought a dismissed hint back (plan70-L6-AFTER-DISMISS.json). The counter
   * only re-renders after a press; the answer itself is read from troubleshootHintDismissals.
   */
  const [, setTroubleshootHintDismissTick] = useState(0);
  const troubleshootingPermHintDismissed = isTroubleshootHintDismissed(activeChatSlotId);
  const dismissTroubleshootingPermHint = () => {
    dismissTroubleshootHint(activeChatSlotId);
    setTroubleshootHintDismissTick((n) => n + 1);
  };

  /*
   * `expandedTurnKey` is a dependency because the details panel is a single boolean shared by
   * whichever turn is expanded — only one ever is. Without the reset, opening details on one turn
   * and then expanding another would show the second turn already open on the first one's chips.
   */
  useEffect(() => {
    setSessionHighlightTurnId(null);
    setTransparencyDetailsOpen(false);
    setDetailsTab("answer");
  }, [
    transparencySnapshot?.raw_question,
    transparencySnapshot?.final_response,
    expandedTurnKey,
  ]);

  const noActiveGameContext =
    ollamaContext?.app_context !== "active" || !ollamaContext?.app_id?.trim();

  /**
   * Details toggle for one turn. Parameterised by turn key because the row is no longer live-only:
   * a slot-restored turn is expanded instead of "live" (useChatSlots.applySlotTranscript), and the
   * session-context highlight has to name the turn actually being inspected.
   */
  const makeToggleTransparencyDetails = (turnKey: string) => () => {
    setTransparencyDetailsOpen((open) => {
      const next = !open;
      setSessionHighlightTurnId(next ? turnKey : null);
      return next;
    });
  };

  const onToggleTransparencyDetails = makeToggleTransparencyDetails("live");

  /** Plan 68: A on the summed-up note opens Show details with its Session chip open (plan 105), ring on Sum up. */
  const openSessionTabFromNote = () => {
    setSessionHighlightTurnId(null);
    setDetailsTab("session");
    setTransparencyDetailsOpen(true);
    focusSumUpButtonWhenMounted();
  };

  const archivedTransparencyFor = (turn: AskThreadCollapsedTurn, index: number) =>
    archivedTurnTransparency({
      turn,
      index,
      total: askThreadCollapsed.length,
      liveSnapshot: transparencySnapshot,
    });
  /* What the spoiler un-hide reads for one turn; protectedNames comes off its notes' marks (D112 #7). With nothing
     running the turn names no game, so its notes' game stands in (gameNameFromAttachedNotes, plan 103 S1). */
  const archivedSpoilerFacts = (turn: AskThreadCollapsedTurn, index: number): TurnSpoilerFacts => ({
    askQuestion: turn.question, appId: turn.appId ?? null,
    appName: turn.appName || gameNameFromAttachedNotes(kbAttachedNotesFrom(archivedTransparencyFor(turn, index))) || null,
    askedEntity: turn.askedEntity ?? null, spoilerConsentEffective: turn.spoilerConsentEffective === true,
    protectedNames: protectedNamesFromNotes(kbAttachedNotesFrom(archivedTransparencyFor(turn, index))),
    spoilerTier,
  });

  /* The stock waiting phrase. Unchanged behaviour; it just arrives in the same parcel now. */
  const thinkingSummary = liveThinking?.summary ?? null;
  /*
   * The model's own thinking on the question running right now.
   *
   * `hasLiveReasoning` stays true for the rest of the turn once the first thought has arrived —
   * the slice is kept, not cleared, when the answer starts — which is what lets the stock waiting
   * phrase step aside for good on a turn where the model really did think.
   */
  const liveReasoningPartial = liveThinking?.reasoning?.partial ?? "";
  const hasLiveReasoning = liveReasoningPartial.trim().length > 0;
  const liveQuestion = askThreadDisplayQuestion.trim();
  const liveResponseBody = isStreamingPreview ? streamDisplayText : ollamaResponse;
  /* The live turn's notes: the poll's while asking, then the fetched snapshot once it lands (see the notes block). */
  const liveKbNotes = isAsking || !transparencySnapshot
    ? liveThinking?.kbAttachedNotes ?? [] : kbAttachedNotesFrom(transparencySnapshot);
  const liveSpoilerFacts: TurnSpoilerFacts = {
    askQuestion: liveQuestion || lastExchange?.question || "", appId: ollamaContext?.app_id ?? null,
    appName: ollamaContext?.app_name || lastExchange?.appName || gameNameFromAttachedNotes(liveKbNotes) || null,
    askedEntity: ollamaContext?.asked_entity || lastExchange?.askedEntity || null,
    /* While the answer is still coming, only the pending poll knows the turn's consent: `lastExchange`
       is empty (or still the PREVIOUS turn's) until the answer completes. */
    spoilerConsentEffective: isAsking
      ? ollamaContext?.spoiler_consent === true
      : lastExchange?.spoilerConsentEffective === true,
    protectedNames: protectedNamesFromNotes(liveKbNotes),
    spoilerTier,
  };
  /* The live turn's notes as its block shows them: the ones the answer used, judged on what has arrived (see the
     block below). The reply row's "the note was wrong" reasons offer the same notes (plan 98). */
  const liveKbNotesShown = kbNotesToShow(
    { question: liveQuestion, answer: isAsking ? liveResponseBody : lastExchange?.answer ?? "" },
    strategySpoilerMaskingEnabled,
    liveKbNotes,
    liveSpoilerFacts
  );
  /* The same notes still waiting for a cover to be opened: the block's place shows a caption meanwhile (call 14). */
  const liveKbNotesCovered = kbNotesAreCovered(
    { question: liveQuestion, answer: isAsking ? liveResponseBody : lastExchange?.answer ?? "" },
    strategySpoilerMaskingEnabled,
    liveKbNotes,
    liveSpoilerFacts
  );
  /* The knowledge library's glossary words for each game drawn here, asked for as soon as the game is
     known (the live question, or an earlier turn) so they are already in when an answer streams in: the
     first words to arrive redraw the answer's paragraphs, and that must not happen mid-reveal. */
  /* With nothing running, a turn's words follow the game its question names (plan 97 L5): its key is made
     from its question and the questions before it, so the back end can pick the game as it does for the notes. */
  const turnGlossaryKeys = useMemo(
    () => askThreadCollapsed.map((t, i) => glossaryKeyForTurn({ ...t, earlier: askThreadCollapsed.slice(0, i) })),
    [askThreadCollapsed]
  );
  const liveGlossaryKey = glossaryKeyForTurn({
    appId: liveSpoilerFacts.appId, question: liveSpoilerFacts.askQuestion, earlier: askThreadCollapsed,
  });
  const glossaryAppIdsKey = [liveGlossaryKey, ...turnGlossaryKeys]
    .filter((id, i, all) => id && all.indexOf(id) === i)
    .join("|");
  useEffect(() => {
    glossaryAppIdsKey.split("|").forEach((id) => ensureGlossaryLoaded(id));
  }, [glossaryAppIdsKey]);
  const showLiveResponse =
    Boolean(liveResponseBody.trim()) &&
    !(isAsking && !isStreamingPreview && isPendingPlaceholderResponse(liveResponseBody));
  // The newest answer a person is reading. A failed turn is saved and reloaded like any other, so by the time it is
  // read it is the newest archived turn, not the live one (Deck, plan96-P96-F1-NO-AI.json: the row never drew).
  const newestArchivedTurn = askThreadCollapsed[askThreadCollapsed.length - 1];
  const newestIsLive = expandedTurnKey === "live" && showLiveResponse;
  const newestShownAnswer = newestIsLive ? liveResponseBody : newestArchivedTurn?.answer;
  // The question the low-memory warning answered, for "Ask anyway" to send again.
  const warnedQuestion = (newestIsLive ? lastExchange?.question || liveQuestion : newestArchivedTurn?.question) ?? "";
  const warnedDisplay = newestIsLive ? warnedQuestion : newestArchivedTurn?.questionDisplay || warnedQuestion;
  /*
   * The live thinking shows only while the wait is still a wait. The moment the first of the
   * answer arrives the block goes, because the answer needs the room: the visible chat above the
   * question box is small on the built-in screen (with the question header and a 50px block at
   * its top, about 61px were left for the answer -- measured 2026-09-17,
   * workshop:test-evidence/plan57-M-fold-row-and-live-block.json).
   */
  const showLiveReasoningBlock =
    expandedTurnKey === "live" && isAsking && hasLiveReasoning && !showLiveResponse;
  /*
   * The thinking the live turn's fold row opens.
   *
   * Once the answer has finished, the finished record wins: it is the whole thinking the computer
   * side kept, where the live slice is only the newest 600 characters. Before that, the slice is
   * all there is, and showing it is better than a row that opens on nothing.
   */
  const liveTurnReasoning: TurnReasoning | null =
    lastExchange?.reasoning ??
    (hasLiveReasoning
      ? {
          text: liveReasoningPartial,
          seconds: liveThinking?.reasoning?.seconds ?? null,
          tokens: 0,
        }
      : null);

  /* The Show reasoning row's own open/closed state — lifted into its own hook, called from
     exactly the spot this block occupied (tests/test_ask_hook_order.py). */
  const { reasoningOpenFor, setReasoningOpenFor, liveSteps } = useReasoningFoldState(expandedTurnKey, liveReasoningPartial);

  /* Which turns have their "From the notes" block open, and scrolling a block's own header into
     view the moment it opens — lifted into its own hook, called from exactly the spot this block
     occupied (tests/test_ask_hook_order.py). */
  const { isKbNotesOpen, toggleKbNotesOpen, kbNotesHeaderElRefs } = useKbNotesFold();
  /* Show details never names a spoiler the notes block hides: see kbCreditsView for the rule.
     Asked per turn key, with that turn's own question and answer. */
  const creditsViewFor = (turnKey: string, snap: Parameters<typeof kbAttachedNotesFrom>[0]) => {
    const archived = askThreadCollapsed.find((t) => t.id === turnKey);
    const turnText =
      archived ??
      (turnKey === "live"
        ? {
            question: liveQuestion || lastExchange?.question || "",
            answer: isAsking ? liveResponseBody : lastExchange?.answer ?? "",
          }
        : {});
    return kbCreditsView(
      turnText,
      strategySpoilerMaskingEnabled,
      kbAttachedNotesFrom(snap),
      isKbNotesOpen(turnKey)
    );
  };

  /* Re-render whenever a spoiler fence opens or closes anywhere, so kbNotesBlockedBySpoiler's
     read of anySpoilerFenceOpen() below is never stale — lifted into its own hook, called from
     exactly the spot this block occupied (tests/test_ask_hook_order.py). */
  useSpoilerFenceRecheck();

  /**
   * Feature: the Show reasoning line between a question and its answer.
   * In: the turn and the thinking behind it. Out: the line, plus the block when it is open.
   *
   * What can go wrong: nothing, when there is no thinking — the caller passes null and gets null,
   * which is what keeps the line off an ordinary turn and off an answer that came back empty.
   */
  const renderReasoningFold = (turnKey: string, reasoning: TurnReasoning | null | undefined) => {
    if (!reasoning || !reasoning.text.trim()) return null;
    return buildReasoningFold({
      turnId: turnKey,
      open: reasoningOpenFor === turnKey,
      seconds: reasoning.seconds,
      text: reasoning.text,
      onToggle: () => setReasoningOpenFor((prev) => (prev === turnKey ? null : turnKey)),
      /*
       * Up: the question's own text first -- the stop Down visits between the question and
       * this line (plan 72 A-4: Up went straight past it, plan72-A4-UP-FAMILY-a.json) -- then
       * the question's row when this turn has no text stop. Never Retry (plan 79): Left from the
       * text is the one way onto it. All inside this turn's own column, so a plain focus is the
       * right move here (AGENTS.md, "The Steam Deck focus graph").
       */
      onMoveUp: () => {
        if (focusReplyNotesLine(queryTurnSlot(turnKey))) return true;
        if (focusOpenQuestionText(turnKey)) return true;
        return focusDeckOwner(turnHeaderElRefs.current[turnKey] ?? null);
      },
      /* Down: into the answer, the same call the question's own Down makes (the summed-up row first, plan 107 T1). */
      onMoveDown: () => focusIntoAnswerFromAbove(turnKey),
    });
  };
  /*
   * The response alone is not enough to justify a live turn.
   *
   * After a completed Ask the slot reload archives the exchange and expands the archived turn, but
   * `ollamaResponse` still holds that same answer. That left a live turn whose question was empty
   * and whose body was gated on `expandedTurnKey === "live"` — so it rendered as a bare header
   * reading "…" with nothing under it and nothing to activate. Requiring the live turn to be the
   * expanded one before a lone response can summon it removes that stub without hiding a real
   * answer: when live IS expanded, the response still shows.
   *
   * The separate case where a background Ask restores a response with no question (roadmap: "Live
   * Ask user bubble shows … after reopen") is NOT addressed here — that one needs the question
   * carried through get_background_game_ai_status.
   */
  const showLiveTurn =
    Boolean(liveQuestion) ||
    (isAsking && !isForeignPendingAsk) ||
    (showLiveResponse && expandedTurnKey === "live");

  /*
   * Roadmap: "the ring is lost when an answer finishes while you walk it." Walking Down into a
   * still-streaming answer parks the ring on one of its stops, registered under answerKey "live".
   * The instant the Ask completes, the slot reload archives the turn and points `expandedTurnKey`
   * at the newest archived id — `showLiveTurn` goes false and the WHOLE "live" Focusable subtree
   * below (key="live") unmounts, replaced by a brand-new turn slot (key=turn.id) in the archived
   * map above. That takes whatever stop held the ring with it: nothing on screen carries Steam's
   * ring class afterwards, and useStreamScrollPin's own delivery pass — which would otherwise bring
   * a surviving ring back into view — finds no ring to move and drags the pane to the very end
   * instead. Measured on device 2026-09-23 (workshop:test-evidence/plan64-STREAM-WALK-REC-01.json,
   * try 2): ring on a live answer stop, answer finishes, "no focus event recorded", scrollTop jumps
   * to 1333 of 1333.
   *
   * The fix remembers WHICH stop held the ring while the live turn shows -- its position, and the
   * element itself -- and on any later commit where that element is gone and nothing else holds
   * the ring, hands the ring to the same position in whichever bubble now shows the turn: the live
   * one, or its archived twin (`focusAnswerChunkAtIndex`, clamped to the last stop). Recorded on
   * every render rather than once at completion, because nothing here is told when the ring moves
   * -- Steam moves it without touching React state -- so the only reliable reading is "whatever it
   * was on the last commit". A ring that has moved anywhere else (Ask, Stop, the header) is left
   * alone, matching the rest of this file's rule that a restore only ever returns the ring to where
   * it already was.
   *
   * The first version (97cde97) only restored on the live -> archived edge and failed on the Deck
   * (workshop:test-evidence/plan64-STREAM-WALK-REC-01-try3.json): the stop was destroyed one step
   * earlier, when the finished answer re-rendered its sections under new keys inside the still-live
   * bubble, so by the archive edge the recorded position already read "no ring". Section keys are
   * now positional (buildAnswerSections.tsx), so that step keeps the element;
   * this watches for the element going away at any step rather than at one named edge.
   */
  const liveAnswerRingStopRef = useRef<{ index: number; el: HTMLElement } | null>(null);
  useLayoutEffect(() => {
    const held = liveAnswerRingStopRef.current;
    if (held && !held.el.isConnected) {
      liveAnswerRingStopRef.current = null;
      const owner = uiGamepadFocusElement();
      const ringHeldElsewhere = Boolean(owner && owner.isConnected && owner !== getUiDocument().body);
      const targetKey = showLiveTurn ? "live" : askThreadCollapsed[askThreadCollapsed.length - 1]?.id;
      if (!ringHeldElsewhere && targetKey) {
        /* No bubble any more: the answer ended as a checklist alone (plan 111), so its first step takes the ring. */
        if (!focusAnswerChunkAtIndex(targetKey, held.index)) focusIntoAnswerBody(targetKey);
      }
    }
    if (!showLiveTurn) return;
    const bubble = getRegisteredAnswerBubble("live");
    const stops = bubble ? orderedAnswerStops("live", bubble) : [];
    const index = focusedAnswerStopIndex(stops);
    liveAnswerRingStopRef.current = index >= 0 ? { index, el: stops[index]! } : null;
  });

  const appliedTuningBannerText = formatAppliedTuningBannerText(lastApplied);

  /* The "N earlier" line's open/close state and which days are open under it — lifted into its
     own hook, called from exactly the spot this block occupied (tests/test_ask_hook_order.py). */
  const earlierState = useEarlierTurnsPill({ askThreadCollapsed, showLiveTurn, headerNavFor: (id) => headerRingProps(id).headerNavRef });

  /* Whether an OPEN question's title really overflows its five-line cap — lifted into its own
     hook, called from exactly the spot this block occupied (see useTitleOverflow.ts). */
  const { overflowingTitles, measureTitleOverflow } = useTitleOverflow();

  /*
   * Roadmap: "Pressing A on an open question closes it and drops the highlight" — the answer
   * folds away and the ring lands nowhere, so the next D-pad press has to place it fresh instead
   * of moving it.
   *
   * While a turn is open AND it is the newest one, buildTurnHeaderElement offers Retry (D77), and
   * activation sits on the INNER `.bonsai-chat-turn-row-body` stop so a press on the icon cannot
   * also open or close the question. Collapsing that turn drops `onRetry` (only ever passed while
   * expanded), which changes the header from two child stops to one and unmounts whichever one
   * held the ring — Steam has nothing left to fall back to. The OUTER header element keeps the
   * same key and stays mounted through that change, so once a turn collapses this hands the ring
   * back to its own row (the header, which is still on screen) rather than leaving it to land
   * wherever Steam defaults to on the next press.
   *
   * Plain `focus()` rather than the nav registry: the header never leaves its own container, it
   * only loses whichever inner stop used to hold the ring, and a plain `focus()` between elements
   * in one container is the accepted move (AGENTS.md, "The Steam Deck focus graph"). The
   * `contains` check keeps that promise honest — if the row is ever not still inside this
   * transcript's own column for some reason, this does nothing rather than reaching outside it.
   */
  const turnHeaderElRefs = useRef<Record<string, HTMLElement | null>>({});
  /* The ring on the live question's Retry or text, kept across the archive swap (plan 70). */
  const headerRingProps = useLiveTurnHeaderRingRestore(
    showLiveTurn,
    askThreadCollapsed[askThreadCollapsed.length - 1]?.id,
    turnHeaderElRefs,
  );
  const prevExpandedTurnKeyRef = useRef<AskThreadExpandedTurnKey>(expandedTurnKey ?? null);
  useLayoutEffect(() => {
    const prevKey = prevExpandedTurnKeyRef.current;
    prevExpandedTurnKeyRef.current = expandedTurnKey ?? null;
    if (!prevKey || expandedTurnKey) return;
    const headerEl = turnHeaderElRefs.current[prevKey];
    if (!headerEl || !chatMainColumnRef.current?.contains(headerEl)) return;
    try {
      headerEl.focus({ preventScroll: true });
    } catch {
      /* Best effort — nothing else to fall back to for an arbitrary turn header. */
    }
  }, [expandedTurnKey]);

  /* Nav targets for the two permission-hint rows below the transcript — lifted into its own
     hook, called from exactly the spot this block occupied (tests/test_ask_hook_order.py). */
  const permHintNavTargets = usePermHintNavTargets();

  const chatMainColumnRef = useRef<HTMLDivElement | null>(null);
  /*
     Every Ask, not only the ones the streaming preview animates. Gating on `isStreamingPreview`
     alone meant that with the preview off - or on an answer that lands in a single commit, which
     a cached or short reply does - nothing ever brought the new text into view, so a long reply
     settled with its end below the fold and the pane still at the top. Measured on device
     2026-08-30: a 900px answer in a 616px pane, scrollTop 0, 176px of tail behind the dock.
     `ollamaResponse` joins the change key for the same reason: with the preview off that, not
     `streamDisplayText`, is what changes when the answer arrives.
  */
  useStreamScrollPin(
    chatMainColumnRef,
    /*
     * The model's own thinking joins the change key for the same reason the answer text is in it:
     * while the three live lines are the only thing under the question, they are the only thing
     * changing, and the follow has to re-measure as they do — the block is 50px where the stock
     * waiting phrase was 21px, so the end of the transcript moves when it appears.
     */
    `${isStreamingPreview ? streamDisplayText : ollamaResponse}${liveReasoningPartial}`,
    /*
     * The Ask, not the reveal: the poll that ends the Ask lands the rating row while the reveal still
     * settles for one frame, and the follow running in that frame brought the transcript's end into
     * view -- the page jumped 324 px with the ring on a chip (plan93-P93-M4-ANSWER-FINISH-after-chip-D3.json).
     * At the finish the view does not move (plan 93).
     */
    isAsking,
  );

  /*
   * Deliberately NOT gated on `expandedTurnKey === "live"`.
   *
   * Both payloads describe the most recently completed answer, and on the ordinary path that answer
   * is not live by the time they arrive: the post-Ask slot reload archives the exchange and re-points
   * the expanded key at its slot id (useChatSlots.applySlotTranscript), so a live-only gate meant the
   * picker and the checklist were never rendered at all — measured on device with the backend
   * reporting branch_options=2 and `.bonsai-strategy-branch-picker` count 0.
   *
   * Broadening the gate alone is not enough — the live *block* is gone by then too — so each of the
   * two render sites below decides for itself, exactly as Show details and the reply actions already
   * do. This is the same fix, applied to the two panels that were left behind.
   */
  const strategyBranchesReady =
    !isAsking &&
    Boolean(strategyGuideBranches?.options.length) &&
    Boolean(onStrategyBranchPick);

  const strategyChecklistReady =
    !isAsking &&
    effectiveModeForTurn(askMode, lastExchange?.askMode) === "strategy" &&
    Boolean(strategyChecklist?.items.length) &&
    Boolean(onStrategyChecklistToggle);

  /* The live turn's row and its saved twin are one element (useLiveTurnTwin.ts, plan 93). */
  const twin = useLiveTurnTwin(showLiveTurn, askThreadCollapsed.map((t) => t.id), activeChatSlotId);
  useEffect(() => {
    /* Not when the chat reload makes the live turn its saved twin: the turn is already where it
       was, and "nearest" from there scrolled a long answer back up to its question (plan 93). */
    if (!expandedTurnKey || expandedTurnKey === twin.twinNow) return;
    window.requestAnimationFrame(() => {
      const header = getUiDocument().querySelector(
        `[data-bonsai-turn-id="${expandedTurnKey}"]`
      ) as HTMLElement | null;
      header?.scrollIntoView?.({ block: "nearest", behavior: "auto" });
    });
  }, [expandedTurnKey]);

  /*
   * There is deliberately NO keydown listener for D-pad routing here. One lived in this spot
   * until 2026-08-27, carrying the header→bubble entry edge and the answer-walk dispatch — and
   * it was dead code on device: a real controller DOWN press dispatches zero DOM keyboard
   * events into the plugin (measured with a capture-phase logger on `document`, bridge press,
   * empty log). Steam routes the D-pad through its own focus tree, which invokes `Focusable`
   * `onMoveUp`/`onMoveDown` props — so those edges now live on the elements themselves:
   * buildTurnHeaderElement (header→bubble) and buildAnswerBubbleElement (bubble/stop walk).
   * See docs/audit/spoiler-dpad-01-keydown-dead-code-2026-08-27.md before reintroducing one.
   */

  /*
   * askQuestion/appId are the inputs the asked-entity spoiler unwrap runs on, so they must be
   * supplied for history turns too — not just "live". Deriving them from answerKey === "live"
   * meant an answer rendered unfenced while it was live and then re-fenced itself the moment
   * the next Ask pushed it into the collapsed thread.
   */
  /*
   * DRG Survivor glossary "explain further" chip (roadmap: tap-to-define jargon). Same
   * programmatic-Ask shape onStrategyBranchPick already uses: fill the input, then call
   * onAskOllama directly rather than requiring a manual Send.
   *
   * useCallback keyed only on onAskOllama, not on every render: MainTabBonsaiAiMarkdownChunk is
   * memoised specifically so the streaming reveal's per-tick re-renders skip re-parsing closed
   * markdown blocks, and a fresh function identity here on every render would defeat that for
   * every DRG Survivor reply (see the memo note on that component).
   */
  const onDrgGlossaryExplainFurther = useCallback(
    (term: DrgGlossaryTerm) => {
      if (!onAskOllama) return;
      void onAskOllama(composeDrgGlossaryExplainFurtherQuestion(term), {
        threadQuestionDisplay: drgGlossaryExplainFurtherThreadDisplay(term),
      });
    },
    [onAskOllama]
  );

  const renderAnswerBubble = (
    body: string,
    streaming: boolean,
    answerKey: string,
    facts: TurnSpoilerFacts,
    /* Where this turn's tap-to-define words are kept; its game's id when one ran (see glossaryKeyForTurn). */
    glossaryKey = "",
    /* An older open turn's own way down past it: its "Show N more" or day line, else the next question (plan 93). */
    downBelowTurn?: () => boolean) =>
    buildAnswerBubbleElement({
      /* The answer as saved, footers included: the "No close match" line shows even beside a notes block
         (plan 98 consult 1; the back end now adds it only when the question names a thing no note mentions). */
      body,
      streaming,
      spoilerMaskingEnabled: strategySpoilerMaskingEnabled,
      spoilerDefaultExpanded:
        answerKey === "live" &&
        strategySpoilerAutoRevealAfterConsent &&
        facts.spoilerConsentEffective,
      maxWidthCss: BONSAI_CHAT_AI_MAX_WIDTH_CSS,
      answerKey,
      /* Only the newest answer carries "Ask anyway" / "Open the Ollama tab" (plan 107 L1): its press acts on the newest turn. */
      isNewestAnswer: answerKey === (newestIsLive ? "live" : newestArchivedTurn?.id),
      /* Where renderStrategyChecklist draws the list: the live turn, or the newest saved one. */
      checklistDrawn: strategyChecklistReady && (answerKey === "live" || answerKey === newestArchivedTurn?.id),
      /* The warning's four numbers: the live turn's came with the finished status, a saved turn's with its record (plan 111). */
      lowMemory: answerKey === "live" ? (isAsking ? undefined : ollamaContext?.low_memory) : askThreadCollapsed.find((t) => t.id === answerKey)?.lowMemory,
      ...facts,
      /* The bubble hands this id on to the glossary only; a key for a game that was named, not running, matches no spoiler profile. */
      appId: glossaryKey || facts.appId,
      onDrgGlossaryExplainFurther: onAskOllama ? onDrgGlossaryExplainFurther : undefined,
      /*
       * Copy moved into this bubble's corner (D77). Everything buildAnswerCopyText needs is already
       * a parameter here, so it is computed once for both the archived and the live branch rather
       * than twice down in the reply row, where it used to live.
       *
       * Never while streaming: the bubble has no settled bottom to pin the icon to, and the text
       * would change under the press.
       */
      /* Nor on the back end's own stop placeholder ("Request cancelled."): nothing readable was kept,
         so there is nothing to copy (plan 74 leftover). */
      getAnswerCopyText:
        !streaming && body.trim() && !isStopNoticeResponse(body)
          ? () =>
              buildAnswerCopyText({ body, spoilerMaskingEnabled: strategySpoilerMaskingEnabled, ...facts })
          : undefined,
      /* Under an answer still writing, or a finished one with no reply row (a stopped answer reopened after
         leaving its chat, plan 107 FL): the notes block, an open details panel, the next question or day line,
         then the dock (plan 93). The same chain as the reply row's Down past it, when that row is drawn. */
      onMoveDownPastAnswer: () =>
        focusKbNotesBlock(answerKey) ||
        focusChipLadderRow(answerKey) ||
        Boolean(downBelowTurn?.()) ||
        focusDownFromReplyUtilityRowOrPermHint(queryTurnSlot(answerKey) ?? queryLiveTurnSlot()),
    });

  /*
   * The two strategy panels, rendered from whichever turn slot currently holds the newest answer.
   *
   * Extracted verbatim from the live branch so the archived branch can render the same markup rather
   * than a second copy of it. `placementKey` only distinguishes the React keys — the panels' D-pad
   * edges are position-based, not id-based: each edge exit returns false so the parent turn-slot
   * Focusable advances to the sibling above (answer bubble) or below (reply actions), and both
   * siblings sit in the same order in either branch. `liveTurnFocusGraph` reads them out of whatever
   * slot it is handed, so nothing there needs to change.
   */
  const renderStrategyBranchPicker = (placementKey: string, answer: string, facts: TurnSpoilerFacts) => {
    if (!strategyBranchesReady || !strategyGuideBranches || !onStrategyBranchPick) return null;
    /* An answer that opens with a shut cover (an ending question's): no choice until it is opened (plan 109 G5). */
    const coverState = strategyBranchesCoverState(answer, strategySpoilerMaskingEnabled, facts);
    if (coverState === "shut") return null;
    /* Steam's nav node for the buttons, so Up from the row below can hand the ring in (plan 72 A-4). */
    const pickerNav: { current: { TakeFocus?: (gamepad?: boolean) => unknown } | null } = { current: null };
    registerStrategyBranchPickerNav(pickerNav);
    /*
     * Up from the FIRST button leaves the choices: onto the answer's last section, the stop Down came from
     * (the summed-up row is drawn above the answer since plan 107 T1). The handler sits on this
     * Focusable because a Decky button does not forward move props (the deckNav below never runs on
     * the Deck). Up from any other button is Steam's own step to the button above. Behind an opened ending
     * cover the entry lands on the cover's last underlined word, else its "tap to hide" line, the stop Down
     * passed last (plan 109 G5c, answerBubbleHideLineUp.ts).
     */
    const upOutOfChoices = () => {
      if (!ringIsOnFirstStrategyBranch(queryTurnSlot(placementKey) ?? queryLiveTurnSlot())) return false;
      return focusLastAnswerChunk(placementKey);
    };
    /*
     * Down from the LAST button onto Helpful (plan 74 lane 3), through Helpful's own nav node, so it
     * does not land on whichever button the reply row last held (plan72-Z-FREEPLAY.json).
     * Not while a checklist sits between, nor when Helpful is greyed or
     * gone: Steam's own step already reaches the next row there.
     */
    const downOutOfChoices = () => {
      if (strategyChecklistReady && strategyChecklist) return false;
      if (!ringIsOnLastStrategyBranch(queryTurnSlot(placementKey) ?? queryLiveTurnSlot())) return false;
      return focusRegisteredReplyStop("helpful");
    };
    return (
      <Focusable
        key={`strategy-branches-${placementKey}`}
        className="bonsai-glass-panel bonsai-strategy-branch-picker"
        flow-children="vertical"
        {...({ navRef: pickerNav, onMoveUp: upOutOfChoices, onMoveDown: downOutOfChoices } as Record<string, unknown>)}
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          gap: 8,
          marginTop: 4,
          marginBottom: 8,
          padding: "10px 12px",
          borderRadius: 8,
          border: "1px solid rgba(150, 187, 223, 0.45)",
          background:
            "linear-gradient(180deg, rgba(64, 93, 124, 0.42) 0%, rgba(48, 71, 95, 0.42) 100%)",
          boxSizing: "border-box",
        }}
      >
        <div style={{ fontSize: textPx(12), color: "#dce8f4", fontWeight: 600 }}>
          {strategyGuideBranches.question}
        </div>
        {strategyGuideBranches.options.map((opt, idx) => {
          const lastIdx = strategyGuideBranches.options.length - 1;
          /*
           * Edge exits return false so the parent turn-slot Focusable advances to the
           * previous/next sibling (answer bubble / reply actions). Programmatic .focus()
           * is unreliable on Deck and caused skips to Save chat.
           */
          const deckNav =
            idx === 0 || idx === lastIdx
              ? {
                  ...(idx === 0 ? { onMoveUp: () => false } : {}),
                  ...(idx === lastIdx ? { onMoveDown: () => false } : {}),
                }
              : undefined;
          const button = (
            <BonsaiChatSecondaryButton
              key={`sg-branch-${opt.id}-${idx}`}
              className="bonsai-strategy-branch-btn"
              onClick={() => onStrategyBranchPick(opt)}
              style={{
                width: "100%",
                minHeight: 36,
                fontSize: textPx(12),
                fontWeight: 600,
                color: "#e8eef4",
                justifyContent: "flex-start",
                textAlign: "left",
                borderRadius: 4,
                border: "1px solid rgba(150, 187, 223, 0.35)",
                background: "rgba(36, 52, 70, 0.75)",
                boxShadow: "inset 0 1px 0 rgba(255, 255, 255, 0.06)",
              }}
              deckNav={deckNav}
            >
              {`${String.fromCharCode(65 + idx)}. ${opt.label}`}
            </BonsaiChatSecondaryButton>
          );
          /* The last button's own nav node, so Up from the reply row lands on it, not on A; the first's, so
             Down from the answer lands on A with the panel's page out of focus (plan 97). */
          const own = idx === lastIdx ? strategyLastBranchNavRef : idx === 0 ? strategyFirstBranchNavRef : null;
          return own ? (
            <Focusable key={`sg-branch-own-${opt.id}-${idx}`} {...({ navRef: own } as Record<string, unknown>)}>
              {button}
            </Focusable>
          ) : (
            button
          );
        })}
      </Focusable>
    );
  };

  const renderStrategyChecklist = (placementKey: string) => {
    if (!strategyChecklistReady || !strategyChecklist || !onStrategyChecklistToggle) return null;
    /*
     * Up from step 1 is named, the mirror of Down into it: the last choice button, else the answer's last
     * section (the summed-up note is above the answer since plan 107 T1). Left to Steam it landed on the Copy icon, the nearest stop above the
     * list (plan 103 F1, workshop:test-evidence/plan103-P103-M-CHECKLIST.json). With no answer drawn (the AI wrote a
     * checklist alone, plan 111) it is the question, or the line drawn between. Down from the last step stays
     * Steam's own: the reply row is the next sibling.
     */
    return (
      <StrategyChecklistPanel
        key={`strategy-checklist-${placementKey}`}
        checklist={strategyChecklist}
        onToggle={onStrategyChecklistToggle}
        onMoveUpFromFirst={() =>
          focusUpFromStrategyChecklist(queryTurnSlot(placementKey) ?? queryLiveTurnSlot(), placementKey) ||
          focusAboveMissingAnswer(placementKey)
        }
        onMoveDownFromLast={() => false}
      />
    );
  };

  const showTransparencyUi = transparencyUiAvailable(transparencySnapshot);
  const renderInlineLadder =
    expandedTurnKey === "live" &&
    !isAsking &&
    showTransparencyUi &&
    transparencyDetailsOpen;
  /*
   * Formerly its own always-visible "Ask diagnostics" block below the applied-tuning banner,
   * independent of Show details (roadmap: "Fold Show diagnostics into Show details"). Same gate as
   * before — desktop verbose logging on, and the backend actually returned ask_diagnostics for the
   * most recently completed Ask — now handed to the Developer details chip instead of a second
   * button. `transparencySnapshot` never changes mid-turn, so this one value is correct both for the
   * live ladder and for the newest archived turn's ladder below (see isNewestArchivedTurn).
   */
  const devDiagnosticsForLiveSnapshot = desktopAskVerboseLogging
    ? (transparencySnapshot?.ask_diagnostics ?? null)
    : null;

  const sessionLiveTurnForTabs: SessionContextTurn | null =
    showTransparencyUi && transparencySnapshot
      ? {
          id: "live",
          label: (askThreadDisplayQuestion || lastExchange?.question || "Latest Ask")
            .trim()
            .slice(0, 48),
          question: (askThreadDisplayQuestion || lastExchange?.question || "").trim(),
          snapshot: transparencySnapshot,
        }
      : null;

  /*
   * "N earlier" collapses the older archived turns behind one pill, so a long slot opens on its
   * newest answer instead of a wall of headers.
   *
   * "Earlier" must never include the newest visible turn. On the ordinary path that turn is
   * ARCHIVED, not live: after a completed Ask and after every QAM reopen `applySlotTranscript`
   * archives every turn and points `expandedTurnKey` at the newest archived id, so `showLiveTurn`
   * is false. Collapsing all archived turns there would hide the newest answer and leave the
   * expanded key naming a row that is not on screen.
   */
  const earlierTurns = showLiveTurn ? askThreadCollapsed : askThreadCollapsed.slice(0, -1);
  const earlierCount = earlierTurns.length;
  /*
   * Opened, "N earlier" shows one line per day and the questions of the days that are open (plan 79,
   * buildEarlierList.tsx); the turns after the earlier ones always show. Each rendered turn keeps
   * its position in `askThreadCollapsed` (`turnIndex` below) — the transparency lookup and the
   * newest-archived check both depend on it.
   */
  const hasEarlierLine = earlierCount >= 2;
  const earlier = buildEarlierList({
    turns: askThreadCollapsed,
    earlierCount,
    showLiveTurn,
    ...earlierState,
    expandedTurnKey,
    onTurnActivate,
    headerNavOf: (id) => headerRingProps(id).headerNavRef,
  });
  const archivedTurnsToRender = earlier.turnsToRender;

  return (
    <>
{(showEmptySlotPreview || (askThreadCollapsed.length === 0 && !showLiveTurn)) && (
  <PanelSectionRow>
    <FirstRunSetupCardOrEmpty>
    <div className="bonsai-chat-empty-state" aria-hidden>
      <img src={bonsaiLogo} className="bonsai-chat-empty-logo" alt="" />
      <div className="bonsai-chat-empty-caption">Ask anything — this slot keeps its own history.</div>
    </div>
    </FirstRunSetupCardOrEmpty>
  </PanelSectionRow>
)}
{!showEmptySlotPreview && (askThreadCollapsed.length > 0 || showLiveTurn) && (
  <PanelSectionRow>
    <div
      ref={chatMainColumnRef}
      className="bonsai-chat-main-column"
      style={{
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        display: "flex",
        flexDirection: "column",
        alignItems: "stretch",
      }}
    >
      <div className="bonsai-chat-transcript">
        {earlier.line}
        {/*
          * One flat list of keyed siblings: the day lines and the turn rows side by side. A day line
          * used to sit inside the Fragment of whichever row came after it, so opening or closing a day
          * moved the line into another Fragment, React remounted it, and the element holding Steam's
          * ring was gone (plan79-P79-EARLIER-BY-DAY.json). Same parent, same key: it stays put.
          */}
        {[...archivedTurnsToRender.flatMap((turn, renderIndex) => {
          const turnIndex = askThreadCollapsed.indexOf(turn);
          /* Hoisted out of the reply-actions IIFE below: the strategy panels need it too. */
          const isNewestArchivedTurn = turnIndex === askThreadCollapsed.length - 1;
          /*
           * A stopped Ask is persisted to the chat slot like any other turn (main.py records the
           * assistant turn on both cancel paths), so the reload this triggers (onSlotTurnsChanged)
           * archives it exactly like a completed Ask — expandedTurnKey moves off "live" onto this
           * turn's own id. `askStopped` survives that reload (only cleared by the next Ask or by
           * Clear cache), so it is still readable here; it is the render gate below that stopped
           * looking in the right place. `isStopNoticeResponse` tells a real kept draft apart from
           * the backend's own placeholder text ("Request cancelled.") for the no-draft case — the
           * deliberate "an empty stop shows nothing" behaviour from useBonsaiAskOrchestration.ts
           * stays preserved here rather than re-decided.
           */
          const isNewestStoppedArchivedTurn =
            isNewestArchivedTurn && askStopped && !isStopNoticeResponse(turn.answer);
          /* The same line in a chat opened from disk, where the live "stopped" mark is gone and only the saved one remains.
             Not while the next question is answered (the live mark clears at the next Ask too). */
          const isSavedStoppedNewest =
            isNewestArchivedTurn && !isAsking && turn.outcome === "stopped" && !isStopNoticeResponse(turn.answer);
          /* The turn after this one, unless a day line sits between: Down then is Steam's own move. */
          const nextTurn = archivedTurnsToRender[renderIndex + 1];
          return [
          ...(earlier.dayLinesBefore(turn.id) ?? []),
          <Focusable
            key={twin.slotKeyFor(turn.id)}
            flow-children="vertical"
            className="bonsai-chat-turn-slot"
          >
            {[turnPiece("header", buildTurnHeaderElement({
              turnId: turn.id,
              /* D60: an open turn shows the whole question (CSS caps it visually at five lines
                 with a fade on the last line); a closed turn keeps today's single cut line. */
              title:
                expandedTurnKey === turn.id
                  ? buildExpandedTurnTitle(turn.questionDisplay || turn.question)
                  : buildCollapsedTurnTitle(turn.questionDisplay || turn.question),
              expanded: expandedTurnKey === turn.id,
              tag: earlier.rowTag(turn.id),
              /* Only the OPEN turn's title can overflow its cap — measuring a closed, single-line
                 ellipsis title would be meaningless, so no ref is handed to the rest. */
              titleRef: expandedTurnKey === turn.id ? measureTitleOverflow(turn.id) : undefined,
              titleOverflowing: overflowingTitles[turn.id] ?? false,
              headerRef: (el: HTMLElement | null) => {
                turnHeaderElRefs.current[turn.id] = el;
              },
              /* Only a turn with no "N earlier" line above it has nothing for Up to climb to. */
              onMoveUp: earlier.firstRowMoveUp(turn.id) ?? firstArchivedHeaderMoveUp(hasEarlierLine ? -1 : turnIndex),
              onMoveDownPast: earlier.lineFollows(turn, nextTurn)
                ? undefined
                : closedQuestionMoveDown(nextTurn?.id ?? (showLiveTurn ? "live" : null)),
              /* What is drawn right over this row, for the question text's Up (plan 79): a day
                 line, else the turn above, else the "N earlier" line, else the tab bar above the chat. */
              onMoveUpOut: questionMoveUpOut(
                earlier.navAbove(turn.id) ??
                  (renderIndex > 0
                    ? headerRingProps(archivedTurnsToRender[renderIndex - 1]!.id).headerNavRef
                    : hasEarlierLine
                      ? earlierPillNav
                      : null)
              ),
              ...headerRingProps(turn.id),
              onActivate: () => onTurnActivate?.(turn.id),
              /*
               * Retry rides on the newest question's bubble now (D77) instead of the row under the
               * answer. It re-asks the turn it is drawn on, always: the turn already carries its
               * own question, so nothing here has to consult session state that may be gone.
               *
               * This used to route a stopped turn that way and every other turn through
               * onRetryLastResponse, which reads lastExchange. A stop clears lastExchange to null,
               * which is why the stopped case was special-cased -- but a plugin restart empties it
               * too, while the chat slots come back from Python and redraw the turn with a live
               * Retry badge. Pressing it toasted "Nothing to retry" and sent nothing (measured on
               * the Deck 2026-09-06: no request reached the backend). Both cases are the same
               * case, so there is one handler now.
               *
               * Passing the question as an override also makes onAskOllama clear any pending
               * reply follow-up itself, which is the clearing onRetryLastResponse did by hand.
               *
               * The stop-notice check keeps the one case that must still show no Retry: a stop
               * with nothing readable kept, where the answer is the backend's own placeholder.
               * That used to fall out of the lastExchange routing by accident; it is a condition
               * now, because the routing it depended on is gone.
               */
              onRetry:
                isNewestArchivedTurn &&
                expandedTurnKey === turn.id &&
                !isStopNoticeResponse(turn.answer)
                  ? () => {
                      void onAskOllama?.(turn.question, {
                        threadQuestionDisplay: turn.questionDisplay || turn.question,
                      });
                    }
                  : undefined,
              retryDisabled: isAsking,
            })),
            ...(expandedTurnKey === turn.id ? [
                turnPiece("stopped", (isNewestStoppedArchivedTurn || isSavedStoppedNewest) && !turn.restMissing ? (
                  /* Same status, same placement as the live-turn Stopped notice below — a
                     stopped turn just does not stay "live" long enough to reach it. */
                  <div
                    className="bonsai-chat-status-line bonsai-chat-stopped-line"
                    role="status"
                    style={{
                      color: "#9fb7d5",
                      fontSize: textPx(12),
                      lineHeight: 1.35,
                      marginBottom: 8,
                    }}
                  >
                    Stopped — partial answer kept.
                  </div>
                ) : null),
                turnPiece("summary-warning", buildChatSummaryWarningElement(turn.chatSummary)),
                turnPiece("notes-read", buildNotesReadLine(turn.id, archivedTransparencyFor(turn, turnIndex))),
                turnPiece("fold", renderReasoningFold(turn.id, turn.reasoning)),
                /* Plan 107 T1 (board 6, tab 1, choice A): the row sits right above the answer it speaks of,
                   touching it, after the notes line and the Show reasoning line. */
                turnPiece("summary-note", buildChatSummaryNoteElement({
                  turnKey: turn.id,
                  chatSummary: turn.chatSummary,
                  isNewest: isNewestArchivedTurn,
                  onOpen: openSessionTabFromNote,
                  /* Up: the stop drawn over it, all in this turn's own column, the reasoning fold's own way up. */
                  onMoveUp: () =>
                    focusReplyShowReasoning(queryTurnSlot(turn.id)) ||
                    focusReplyNotesLine(queryTurnSlot(turn.id)) ||
                    focusOpenQuestionText(turn.id) ||
                    focusDeckOwner(turnHeaderElRefs.current[turn.id] ?? null),
                })),
                turnPiece("bubble", renderAnswerBubble(turn.answer, false, turn.id, archivedSpoilerFacts(turn, turnIndex), turnGlossaryKeys[turnIndex],
                  () => earlier.downBelowRow(turn, nextTurn, (id) => headerRingProps(id).headerNavRef))),
                turnPiece("rest-missing", buildRestMissingLine(turn.restMissing, isNewestArchivedTurn)),
                /*
                 * Same placement as in the live turn — between the answer bubble and the reply
                 * actions — so the D-pad walk down the slot is unchanged. Gated to the newest
                 * archived turn because both payloads describe the newest answer only: hanging
                 * them off an older expanded turn would offer branches for an answer that is no
                 * longer on screen.
                 */
                turnPiece("branches", isNewestArchivedTurn ? renderStrategyBranchPicker(turn.id, turn.answer, archivedSpoilerFacts(turn, turnIndex)) : null),
                turnPiece("checklist", isNewestArchivedTurn ? renderStrategyChecklist(turn.id) : null),
                /*
                 * Show details on an expanded archived turn. Without this the control is
                 * unreachable after a completed Ask: the slot reload expands the archived turn
                 * rather than "live", and the live-only row below renders nothing.
                 *
                 * Feedback, Retry and the refinement chips stay tied to `lastExchange` — the most
                 * recently completed exchange — rather than to "live" specifically, because after a
                 * normal Ask finishes the slot reload expands the newest ARCHIVED turn, not live
                 * (useChatSlots.applySlotTranscript), leaving the whole action row dead code on the
                 * ordinary path. Wiring it here, gated to the newest archived turn while it still
                 * matches `lastExchange`, is the same fix already applied to Show details: teach the
                 * archived branch to render the control instead of assuming it stays live-only.
                 */
                ...((() => {
                  /* Keeps this row (Show details, a note on offer) on a stopped turn; the thumbs are left out
                     of it by `ratingUnavailable` below. `lastExchange` is cleared to null on cancel
                     (useBonsaiAskOrchestration.ts), which is right for its own job ("no completed
                     exchange to refine"), but alone it would drop the whole row for a turn with a kept answer. */
                  const showFeedbackHere =
                    isNewestArchivedTurn &&
                    !isAsking &&
                    (Boolean(lastExchange?.answer?.trim()) || isNewestStoppedArchivedTurn);
                  const transparencyAvailableHere = transparencyUiAvailable(
                    archivedTransparencyFor(turn, turnIndex)
                  );
                  /* A turn with nothing else to offer has no row at all (Copy is in the answer bubble's corner). */
                  if (!showFeedbackHere && !transparencyAvailableHere) {
                    return [];
                  }
                  /* What is drawn under this turn (a day line, the next question) before the dock (plan 93). */
                  const downPastUtilityRow = () =>
                    earlier.downBelowRow(turn, nextTurn, (id) => headerRingProps(id).headerNavRef) ||
                    focusDownFromReplyUtilityRowOrPermHint(queryTurnSlot(turn.id));
                  const kbNotesAll = kbAttachedNotesFrom(archivedTransparencyFor(turn, turnIndex));
                  const kbNotesFacts = archivedSpoilerFacts(turn, turnIndex);
                  const kbNotesHere = kbNotesToShow(turn, strategySpoilerMaskingEnabled, kbNotesAll, kbNotesFacts);
                  const actionsEl = buildReplyActionsElement({
                    replyKey: turn.id,
                    rating: showFeedbackHere ? liveReplyFeedbackRating : null,
                    onRate: showFeedbackHere
                      ? (rating) => onReplyFeedback?.(rating)
                      : () => {},
                    showFeedback: showFeedbackHere,
                    /* Half an answer (stopped, or its rest did not arrive) has no rating row: the rating
                       is saved, and it would say nothing about the reply. Retry above stays live. */
                    ratingUnavailable: isNewestStoppedArchivedTurn || Boolean(turn.restMissing),
                    transparencyOpen: transparencyDetailsOpen,
                    onToggleTransparency: transparencyAvailableHere
                      ? makeToggleTransparencyDetails(turn.id)
                      : undefined,
                    chipsDisabled: false,
                    chipUsed: showFeedbackHere ? liveReplyChipUsed : false,
                    chipError: showFeedbackHere ? liveReplyChipError : null,
                    onChip: showFeedbackHere ? onReplyMicroAction : undefined,
                    askInFlight: isAsking,
                    demote: showFeedbackHere
                      ? { ...replyDemote.actions, state: replyDemote.state, notes: kbNotesHere }
                      : undefined,
                    suggestTip: showFeedbackHere ? replySuggestTip : undefined,
                    /* Down must reach this turn's own ladder, then the "From the notes" block when
                       one is attached, then whatever came after this row before any of them existed. */
                    onMoveDownFromUtility: () =>
                      focusKbNotesBlock(turn.id) ||
                      focusChipLadderRow(turn.id) ||
                      downPastUtilityRow(),
                  });
                  return [
                      turnPiece("actions", actionsEl),
                      turnPiece("kb-notes", buildKbNotesBlockElement({
                        turnKey: turn.id,
                        notes: kbNotesHere,
                        covered: kbNotesAreCovered(turn, strategySpoilerMaskingEnabled, kbNotesAll, kbNotesFacts),
                        markedNow: showFeedbackHere ? markedNow : undefined,
                        open: isKbNotesOpen(turn.id),
                        onToggle: () => toggleKbNotesOpen(turn.id),
                        onMoveUp: () =>
                          focusReplyShowDetails(queryTurnSlot(turn.id)) ||
                          focusReplyUtilityRow(queryTurnSlot(turn.id)),
                        onMoveDown: () =>
                          focusChipLadderRow(turn.id) ||
                          downPastUtilityRow(),
                        headerRef: (el: HTMLElement | null) => {
                          kbNotesHeaderElRefs.current[turn.id] = el;
                        },
                        onCancel:
                          transparencyDetailsOpen && transparencyAvailableHere
                            ? () => closeDetailsPanel({
                                setTransparencyDetailsOpen,
                                setSessionHighlightTurnId,
                                querySlot: () => queryTurnSlot(turn.id),
                              })
                            : undefined,
                      })),
                  ];
                })()),
                turnPiece("details", transparencyDetailsOpen &&
                transparencyUiAvailable(archivedTransparencyFor(turn, turnIndex)) ? (
                  <div style={{ width: "100%", minWidth: 0, boxSizing: "border-box" }}>
                    {buildDetailsPanelElement({
                      turnKey: turn.id,
                      querySlot: () => queryTurnSlot(turn.id),
                      snapshot: archivedTransparencyFor(turn, turnIndex),
                      /*
                       * Only the newest archived turn matches `transparencySnapshot` — the post-Ask
                       * slot reload expands that turn instead of "live" (useChatSlots.applySlotTranscript),
                       * so this is the common path a completed Ask's diagnostics need to stay reachable
                       * on. An older expanded turn never held the live ask_diagnostics to begin with.
                       */
                      devDiagnostics: isNewestArchivedTurn ? devDiagnosticsForLiveSnapshot : null,
                      /*
                       * Plan 62 3c: only the newest answer ever carries the Session tab, so it never
                       * repeats down the chat — an older turn a person hand-expands keeps today's
                       * bare ladder, no tabs.
                       */
                      isNewest: isNewestArchivedTurn,
                      detailsTab,
                      setDetailsTab,
                      sessionLiveTurn: sessionLiveTurnForTabs,
                      archivedTurns: askThreadCollapsed,
                      sessionHighlightTurnId,
                      setSessionHighlightTurnId,
                      setTransparencyDetailsOpen,
                      sumUp: chatSumUp,
                      answerInFlight: isAsking,
                      creditsViewFor,
                    })}
                  </div>
                ) : null),
                /*
                  A "Context used · view in session context ↓" jump link used to render here (added
                  in 98434b0 alongside the transparency work). Removed 2026-08-23 at the maintainer's
                  call: it sat mid-transcript under every archived turn that had chips, cost two
                  lines of the 300px column, and only pre-selected a row in the Session context panel
                  a few rows below — which already lists every turn by its own question text. The
                  highlight state it drove is still reachable: expanding a turn's own details sets it
                  (see `transparencyDetailsOpen` below), so nothing lost a capability, only a
                  shortcut.
                */
            ] : []),
            ]}
          </Focusable>,
          ...(earlier.moreLinesAfter(turn.id) ?? []),
          ];
        }), ...(earlier.trailingDayLines ?? []), ...(showLiveTurn ? [
          <Focusable key={twin.liveSlotKey} flow-children="vertical" className="bonsai-chat-turn-slot">
            {[turnPiece("header", buildTurnHeaderElement({
              turnId: "live",
              variant: "live",
              /* Same open/closed split as the archived-turn header above (D60). */
              title:
                (expandedTurnKey === "live"
                  ? buildExpandedTurnTitle(liveQuestion)
                  : buildCollapsedTurnTitle(liveQuestion)) || "…",
              expanded: expandedTurnKey === "live",
              titleRef: expandedTurnKey === "live" ? measureTitleOverflow("live") : undefined,
              titleOverflowing: overflowingTitles.live ?? false,
              headerRef: (el: HTMLElement | null) => {
                turnHeaderElRefs.current.live = el;
              },
              isStreaming: isStreamingPreview,
              onActivate: () => onTurnActivate?.("live"),
              ...headerRingProps("live"),
              onMoveUpOut: questionMoveUpOut(
                earlier.navAboveLive() ??
                  (archivedTurnsToRender.length > 0
                    ? headerRingProps(archivedTurnsToRender[archivedTurnsToRender.length - 1]!.id).headerNavRef
                    : hasEarlierLine
                      ? earlierPillNav
                      : null)
              ),
              onRetry: expandedTurnKey === "live" ? onRetryLastResponse : undefined,
              retryDisabled: isAsking,
            })),
            turnPiece("reasoning-live", showLiveReasoningBlock && liveSteps.length > 0 ? (
              /*
               * The titles of the model's thinking steps, where the stock waiting phrase would be:
               * finished ones faded with a tick, the current one last (the maintainer's option B,
               * 2026-09-27 -- nothing else from the thinking shows live). Nothing is drawn until
               * the first step title is whole. No spinner: the list growing is the "still working"
               * signal.
               */
              <div className="bonsai-chat-reasoning-live" role="status" aria-live="polite">
                {buildLiveReasoningSteps(liveSteps)}
              </div>
            ) : null),
            turnPiece("thinking", expandedTurnKey === "live" && isAsking && thinkingSummary && !hasLiveReasoning && !showLiveResponse ? (
              /*
               * The stock waiting phrase, unchanged — and still the whole story with thinking
               * off, on a model that cannot think, and in the seconds before the model's first
               * thought arrives. It steps aside for good once that first thought has landed,
               * because a composed stand-in above the model's own words is worse than nothing.
               * It also goes once the answer's first words arrive: the wait is over, and with
               * thinking off nothing else would ever clear it.
               */
              <div
                className="bonsai-chat-status-line bonsai-chat-thinking-line"
                role="status"
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  color: "#9fb7d5",
                  fontSize: textPx(12),
                  lineHeight: 1.35,
                  marginBottom: 8,
                }}
              >
                <ThinkingSpinnerIcon size={14} className="bonsai-thinking-spinner" />
                {buildThinkingBlurbTextElement(thinkingSummary, strategySpoilerMaskingEnabled)}
              </div>
            ) : null),
            turnPiece("stopped", expandedTurnKey === "live" && askStopped && !liveRestMissing ? (
              /*
               * A status, not an answer. The drafted text stays in the bubble below — replacing it
               * with a cancel literal is what STREAM-04 was reported for.
               */
              <div
                className="bonsai-chat-status-line bonsai-chat-stopped-line"
                role="status"
                style={{
                  color: "#9fb7d5",
                  fontSize: textPx(12),
                  lineHeight: 1.35,
                  marginBottom: 8,
                }}
              >
                {showLiveResponse ? "Stopped — partial answer kept." : "Stopped."}
              </div>
            ) : null),
            turnPiece("fold", expandedTurnKey === "live" && showLiveResponse
              ? renderReasoningFold("live", liveTurnReasoning)
              : null),
            turnPiece("bubble", expandedTurnKey === "live" && showLiveResponse
              ? renderAnswerBubble(
                  liveResponseBody,
                  isStreamingPreview,
                  "live",
                  liveSpoilerFacts,
                  liveGlossaryKey
                )
              : null),
            turnPiece("rest-missing", expandedTurnKey === "live" && showLiveResponse
              ? buildRestMissingLine(liveRestMissing, true)
              : null),
            turnPiece("branches", expandedTurnKey === "live" ? renderStrategyBranchPicker("live", liveResponseBody, liveSpoilerFacts) : null),
            turnPiece("checklist", expandedTurnKey === "live" ? renderStrategyChecklist("live") : null),
            turnPiece("actions", expandedTurnKey === "live" &&
            !isAsking &&
            (lastExchange?.answer?.trim() || onRetryLastResponse)
              ? buildReplyActionsElement({
                  replyKey: "live",
                  rating: liveReplyFeedbackRating,
                  onRate: (rating) => {
                    onReplyFeedback?.(rating);
                  },
                  showFeedback: Boolean(lastExchange?.answer?.trim()),
                  ratingUnavailable: askStopped,
                  transparencyOpen: transparencyDetailsOpen,
                  onToggleTransparency:
                    showTransparencyUi ? onToggleTransparencyDetails : undefined,
                  chipsDisabled: false,
                  chipUsed: liveReplyChipUsed,
                  chipError: liveReplyChipError,
                  onChip: onReplyMicroAction,
                  askInFlight: isAsking,
                  demote: { ...replyDemote.actions, state: replyDemote.state, notes: liveKbNotesShown },
                  suggestTip: replySuggestTip,
                  onMoveDownFromUtility: () =>
                    focusKbNotesBlock("live") ||
                    focusChipLadderRow("live") ||
                    focusDownFromReplyUtilityRowOrPermHint(queryLiveTurnSlot()),
                })
              : null),
            turnPiece("kb-notes", expandedTurnKey === "live"
              ? (() => {
                  /*
                   * Unlike the row above, not gated on `!isAsking`: the whole point of publishing
                   * this live (game_ai_request.py's `_publish_kb_attached_notes_live`) is showing
                   * it before the reply finishes, not only once `buildReplyActionsElement` above
                   * has something to show. `liveThinking?.kbAttachedNotes` is what a live poll
                   * would carry mid-stream; `transparencySnapshot` is the post-completion fetch
                   * used once the turn is done. That fetch runs asynchronously after the reply
                   * finishes, so there is a real gap where `isAsking` has gone false but the
                   * fetch has not landed yet — switching straight to `transparencySnapshot` in
                   * that gap makes the block disappear and then reappear a moment later. Keep
                   * showing the live notes through that gap, and only defer to the fetched
                   * snapshot once it exists (an empty list counts as landed, so a genuinely
                   * note-free turn still clears).
                   */
                  return buildKbNotesBlockElement({
                    turnKey: "live",
                    notes: liveKbNotesShown,
                    covered: liveKbNotesCovered,
                    markedNow,
                    open: isKbNotesOpen("live"),
                    onToggle: () => toggleKbNotesOpen("live"),
                    /* While the answer writes there is no Show details yet: its last section is next (plan 93). */
                    onMoveUp: () =>
                      focusReplyShowDetails(queryLiveTurnSlot()) ||
                      focusLiveAnswerFromBelow(queryLiveTurnSlot()) ||
                      focusReplyUtilityRow(queryLiveTurnSlot()),
                    onMoveDown: () =>
                      focusChipLadderRow("live") ||
                      focusDownFromReplyUtilityRowOrPermHint(queryLiveTurnSlot()),
                    headerRef: (el: HTMLElement | null) => {
                      kbNotesHeaderElRefs.current.live = el;
                    },
                    onCancel: renderInlineLadder
                      ? () => closeDetailsPanel({
                          setTransparencyDetailsOpen,
                          setSessionHighlightTurnId,
                          querySlot: () => queryLiveTurnSlot(),
                        })
                      : undefined,
                  });
                })()
              : null),
            turnPiece("details", renderInlineLadder ? (
              <div style={{ width: "100%", minWidth: 0, boxSizing: "border-box" }}>
                {buildDetailsPanelElement({
                  turnKey: "live",
                  querySlot: () => queryLiveTurnSlot(),
                  snapshot: transparencySnapshot,
                  devDiagnostics: devDiagnosticsForLiveSnapshot,
                  // The live turn is always the newest answer while it is the one on screen.
                  isNewest: true,
                  detailsTab,
                  setDetailsTab,
                  sessionLiveTurn: sessionLiveTurnForTabs,
                  archivedTurns: askThreadCollapsed,
                  sessionHighlightTurnId,
                  setSessionHighlightTurnId,
                  setTransparencyDetailsOpen,
                  sumUp: chatSumUp,
                  answerInFlight: isAsking,
                  creditsViewFor,
                })}
              </div>
            ) : null),
            turnPiece("controller", expandedTurnKey === "live" && shortcutSetupVariant && onOpenControllerSettings ? (
              <div
                style={{
                  marginTop: 10,
                  maxWidth: BONSAI_CHAT_AI_MAX_WIDTH_CSS,
                }}
              >
                <Button onClick={onOpenControllerSettings}>Open Controller settings</Button>
                <div
                  style={{
                    marginTop: 6,
                    fontSize: textPx(11),
                    color: "rgba(200, 215, 230, 0.85)",
                    lineHeight: 1.4,
                  }}
                >
                  {shortcutSetupVariant === "deck"
                    ? "Then: Guide Button Chord Layout → your chord. Full macro steps: docs (§5 bonsai shortcut setup)."
                    : "Pick a spare button on your Stadia layout, then Guide Button Chord. Full steps: docs (§5)."}
                </div>
              </div>
            ) : null),
            ]}
          </Focusable>,
        ] : [])]}
      </div>
    </div>
  </PanelSectionRow>
)}
<ChatTranscriptHintRows
  fullBleedRowStyle={fullBleedRowStyle}
  isAsking={isAsking}
  showNoGameRow={!selectedAttachment && noActiveGameContext && Boolean(unifiedInput.trim())}
  gameContextReadEnabled={gameContextReadEnabled}
  troubleshootingPermHintDismissed={troubleshootingPermHintDismissed}
  unifiedInput={unifiedInput}
  onNavigateToPermissions={onNavigateToPermissions}
  showNoAiRow={isNoAiSetUpAnswer(newestShownAnswer)}
  onNavigateToOllama={onNavigateToOllama}
  showLowMemoryRow={isLowMemoryAnswer(newestShownAnswer)}
  onAskAnyway={onAskOllama && warnedQuestion ? () => void askAnyway(onAskOllama, warnedQuestion, warnedDisplay) : undefined}
  dismissTroubleshootingPermHint={dismissTroubleshootingPermHint}
  navTargets={permHintNavTargets}
/>
<ChatLatencyNotices
  isAsking={isAsking}
  showSlowWarning={showSlowWarning}
  isStreamingPreview={isStreamingPreview}
  latencyWarningSeconds={latencyWarningSeconds}
  showEmptySlotPreview={showEmptySlotPreview}
  elapsedSeconds={elapsedSeconds}
  appliedTuningBannerText={appliedTuningBannerText}
/>
{/*
 * The standalone "Ask diagnostics" block (its own always-visible button next to Show details) was
 * removed 2026-08-28 (roadmap: "Fold Show diagnostics into Show details") — same JSON, same gate on
 * desktopAskVerboseLogging, now rendered inside the "Developer details" chip by ContextChipLadder
 * (see devDiagnosticsForLiveSnapshot above) instead of a second adjacent disclosure control.
 */}
{/*
 * The separate "Session context (N turns) ▸" box that used to sit here is gone (plan 62 3c): its
 * content — the turn list, the active row's chips, and Clear — folded into the newest answer's own
 * Show details panel as a second tab ("Session · N"), reached by name via `buildDetailsPanelElement`
 * above, not by document position. A settled answer now costs one closed control instead of two.
 * `focusUpPastSessionContextStripKbNotesBlock` above is unchanged and still exported (its own test
 * file exercises it directly) but has no caller left inside this file now that nothing renders
 * where the strip used to sit — left as a working, tested utility rather than deleted, since
 * deciding whether anything else should reach for it belongs to whoever reviews this next.
 */}
    </>
  );
}

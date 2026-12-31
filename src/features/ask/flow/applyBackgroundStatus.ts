/**
 * Title: What each status of a question does to the Ask screen
 *
 * Purpose: The back end reports every question as a status: still working, stopped, finished, failed.
 *          This is the one function that turns a status into what the Ask screen shows. It passes on the
 *          wait and writes the back end's own waiting line, the answer as it streams in, the finished answer with its buttons, the
 *          Strategy Guide picker and checklist, and the notice for a stopped answer. It also tidies up
 *          after a question that belongs to a chat that is not on screen. It does not draw anything
 *          itself: it writes state, and the screen draws from that.
 *
 * Used for: `useBonsaiAskOrchestration` hands this its own state setters and refs every time a status
 *          arrives (from polling, from the one read made when the panel opens, and from an answer that
 *          comes back at once).
 *
 * Solves: The order of these writes matters (a fact written a moment late flickers on screen), and the
 *         code that does them was a few hundred lines in the middle of a hook. As a plain function with
 *         everything it touches named in `BackgroundStatusParts`, it can be read from top to bottom and
 *         tested by handing it stand-ins.
 *
 * Does not: Call React or keep anything between calls. All memory lives in the state and refs it is given. It
 *           never decides what a question may say; that happens on the back end.
 *
 * How it works: One pass down the status.
 * 1. A Sum up job's status is skipped, and an offer in place of an answer goes its own way
 *    (settingOfferEnding.ts). After Stop only a `cancelled` status may still touch the turn, or
 *    one that says the answer was over before the Stop reached it: `completed` for the chat on screen,
 *    `completed` or `failed` for another. With
 *    no chat open, a status that names a chat no longer saved is refused. A status for a chat other than the one on screen
 *    is never painted: while it is pending the quiet values are written instead, and when it finishes the
 *    answer text, the stream and the finished-answer row are left alone and the Strategy Guide picker it
 *    carries is tagged with the chat that asked it. The status's `wait` goes to the line that draws it
 *    (answerWaitStore.ts), and a status with none empties it.
 * 2. `pending` writes the back end's waiting line, the streamed text and the thinking so far, and clears what only
 *    a finished answer carries.
 * 3. `cancelled` ends the turn as a stop does and keeps the draft. A status whose later part failed in a
 *    chat that is not on screen takes the finished road below.
 * 4. `completed` and `failed` write the answer, the game it was for, the request's number and the offer
 *    to keep the question as a note. A successful answer with a question also files the turn, re-rolls
 *    the suggested prompts once, stores the Strategy Guide picker and checklist, and saves the desktop
 *    note when that is on.
 * 5. Any other status (idle) only stops the streaming preview and the spinner.
 *
 * Gotchas:
 * - The writes happen in a fixed order, recorded in __recorded__/statusMapperOrder.recorded and checked by
 *   useBonsaiAskOrchestration.statusMapperOrder.test.ts. A change to that order is a change to what the
 *   person sees, a moment at a time.
 * - The hook builds the `parts` it passes from what its callback captured on the render the callback was
 *   made, and it makes that callback again only when the two functions in its list change. So `args`,
 *   `reseedSuggestedPrompts` and `setStrategyChecklist` are the ones from that render, not the newest.
 *   Reading the question's ask mode from `args.askMode` here would therefore always see the first value
 *   (the default); the mode comes from the status and from `lastAskContextRef` instead.
 */
import type { Dispatch, MutableRefObject, SetStateAction } from "react";
import { toaster } from "@decky/api";
import { Router } from "@decky/ui";

import type { UseBonsaiAskOrchestrationArgs } from "./askOrchestrationArgs";
import { ASK_MODE_IDS } from "../bar/askMode";
import type { AskModeId } from "../../settings/bonsaiSettingsSchema";
import { buildResponseText } from "../../power/appliedTuningText";
import { detectPromptCategory, NO_TOPIC } from "../../preset-carousel/presets";
import { normalizeStrategyGuideBranches } from "../../strategy/strategyGuideBranches";
import { paintAnswerChecklist } from "../../strategy/strategyChecklistAnswer";
import { normalizeStrategyChecklist } from "../../strategy/strategyChecklist";
import { stripSoftContinueCue } from "./stripSoftContinueCue";
import type {
  AskAttachmentSnapshot,
  BackgroundRequestStatus,
  LastExchangeSnapshot,
  LiveReasoningSnapshot,
  PendingArchiveTurn,
  PresetCarouselInjectPayload,
} from "../../../types/backgroundAsk";
import type { ModelPolicyDisclosurePayload } from "../../models/modelPolicy";
import type {
  AnswerWay,
  AppliedResult,
  OllamaContextUi,
  StrategyChecklistState,
  StrategyGuideBranchesPayload,
} from "../../../types/bonsaiUi";
import { hasResponseAutosaved } from "../../user-notes/desktopChatAutosave";
import { saveReplyToDesktopNote } from "../../developer/saveReplyToDesktopNote";
import { rememberFinishedStatus, rememberNotesWhileWriting } from "../../answer/reply-actions/screenReading";
import { normalizePresetCarouselInject } from "../../preset-carousel/presetCarouselInject";
import type { KbAttachedNote } from "../../../types/inputTransparency";
import { keepIfUnchanged } from "./keepIfUnchanged";
import { sanitizeThinkingSummary } from "./thinkingSummaryText";
import { receiveAnswerWait } from "../../answer/reasoning/answerWaitStore";
import { reasoningFromFinishedStatus } from "../../answer/reasoning/reasoningDisplay";
import { normalizeLowMemory } from "../../answer/transcript/lowMemoryMarker";
import { normalizeRestMissing } from "../../answer/transcript/restMissingLine";
import { isPendingPlaceholderResponse, isStopNoticeResponse } from "./askThinkingPhases";
import { readAnswerWay } from "./answerWay";
import { gameFieldsFromStatus } from "./askOrchestrationRestore";
import { receiveStatusOffer } from "../../user-notes/userNotesStore";
import { isListedChat } from "../../chats/slots/keptChatList";
import { followUnsavedChat } from "../../chats/slots/chatNotSaved";
import { endWithSettingOffer } from "./settingOfferEnding";
import { noteAsked } from "../../settings/settingsWish";

type Setter<T> = Dispatch<SetStateAction<T>>;

/** What THIS open of the panel pressed Ask with; null until Ask is pressed here. */
export type LastAskContext = {
  attachments: AskAttachmentSnapshot[] | null;
  askMode: AskModeId | null;
  rawQuestion: string;
  /** The words shown beside its answer, when they differ from what was sent; else the same. */
  shownAs: string;
  /** Auto or Quick when it was picked for this question alone; absent when the saved choice went along. */
  control?: AnswerWay["control"];
  /** The chat it was asked in; null while none is open. */
  slotId: string | null;
  /** Stop or X was pressed for it. */
  stopped?: boolean;
  /** The back end's number for it, once it has taken the question. */
  requestId?: number;
  /** Stop put its words back into the box. */
  wordsGivenBack?: boolean;
  /** Puts back what the press blanked of the answer on screen, for an offer that comes instead of a new one. */
  putBack?: () => void;
};

export const NOTHING_ASKED: LastAskContext = { attachments: null, askMode: null, rawQuestion: "", shownAs: "", slotId: null };

/** The last question, for the chat that is open: another chat's is not looked at, the same words or not. */
export function lastAskIn(last: LastAskContext, slotId: string | null | undefined): LastAskContext {
  return last.slotId === (slotId ?? null) ? last : NOTHING_ASKED;
}

/**
 * What the two desktop-note switches were when the hook last looked, and a finished answer that is waiting
 * for them to be known.
 */
export type DesktopAutoSavePrefs = {
  autoSave: boolean;
  fsWrite: boolean;
  settingsLoaded: boolean | undefined;
  waiting: { rid: number; answer: string; question: string; checklist: ReturnType<typeof normalizeStrategyChecklist> } | null;
};

/** Everything `applyBackgroundStatus` reads and everything it writes, named. */
type BackgroundStatusParts = {
  /** The hook's own arguments; only these four are read. */
  args: Pick<
    UseBonsaiAskOrchestrationArgs,
    "activeSlotIdRef" | "onGeneratingSlotChange" | "onSlotTurnsChanged" | "onSlotAnswerFinished" | "onChatTakenBack" | "onChatReopen"
  >;

  // --- State it writes ---
  setOllamaContext: Setter<OllamaContextUi>;
  setIsAsking: Setter<boolean>;
  setIsForeignPendingAsk: Setter<boolean>;
  setOllamaResponse: Setter<string>;
  setThinkingSummary: Setter<string | null>;
  setLiveReasoning: Setter<LiveReasoningSnapshot | null>;
  setKbAttachedNotes: Setter<KbAttachedNote[] | null>;
  setIsStreamingPreview: Setter<boolean>;
  setIsStreamSettling: Setter<boolean>;
  setLastApplied: Setter<AppliedResult | null>;
  setElapsedSeconds: Setter<number | null>;
  setStrategyGuideBranches: Setter<StrategyGuideBranchesPayload | null>;
  setModelPolicyDisclosure: Setter<ModelPolicyDisclosurePayload | null>;
  setPresetCarouselInject: Setter<PresetCarouselInjectPayload | null>;
  setShortcutSetupVariant: Setter<NonNullable<BackgroundRequestStatus["shortcut_setup"]> | null>;
  setAskThreadDisplayQuestion: Setter<string>;
  setAskStopped: Setter<boolean>;
  setLastExchange: Setter<LastExchangeSnapshot | null>;
  setLastRequestId: Setter<number | null>;
  setStrategyChecklist: (next: SetStateAction<StrategyChecklistState | null>) => void;
  /** Blanks the branch picker, the model-policy notice and the carousel injection, in that order. */
  clearAnswerExtras: () => void;

  // --- Refs it reads and writes ---
  stopRequestedRef: MutableRefObject<boolean>;
  streamPreviewActiveRef: MutableRefObject<boolean>;
  pendingArchiveTurnRef: MutableRefObject<PendingArchiveTurn | null>;
  pendingThreadQuestionDisplayRef: MutableRefObject<string | null>;
  thinkingUnsupportedWarnedRef: MutableRefObject<Set<string>>;
  promptsReseededForRequestRef: MutableRefObject<number | null>;
  lastAskContextRef: MutableRefObject<LastAskContext>;
  lastStrategyAskQuestionRef: MutableRefObject<string>;
  strategyGuideBranchesOwnerSlotIdRef: MutableRefObject<string | null>;
  desktopAutoSavePrefsRef: MutableRefObject<DesktopAutoSavePrefs>;
  strategyChecklistRef: MutableRefObject<StrategyChecklistState | null>;

  // --- Things it calls ---
  refreshInputTransparency: () => Promise<void> | void;
  syncOllamaContextFromRunningApp: () => void;
  reseedSuggestedPrompts: (
    mode: "random" | "contextual",
    category?: string,
    forceRefresh?: boolean,
  ) => Promise<void>;
};

/**
 * What the lines between the question and its answer say, for as long as the status carries it: from before the first
 * word to the end. A line that only came with the end would push the page.
 */
function linesAboveAnswer(status: BackgroundRequestStatus) {
  const { chat_summary, user_notes_attached, user_notes_off_count } = status;
  return {
    ...(chat_summary && { chat_summary }),
    ...((user_notes_attached?.length || user_notes_off_count) && { notes_read: { user_notes_attached, user_notes_off_count } }),
  };
}

/*
 * In: one status as the back end reported it, the question to fall back on when the status carries none,
 * whether this is the one read made when the panel opened (the answer it describes is then already over),
 * and every piece of state, ref and callback it touches.
 * Out: nothing; it writes through the setters and refs it is given.
 * What can go wrong: nothing throws on purpose. A status with a field of the wrong type is treated as if the
 * field were missing.
 */
export function applyBackgroundStatus(
  status: BackgroundRequestStatus,
  fallbackQuestion: string,
  fromMountRead: boolean,
  parts: BackgroundStatusParts,
): void {
  const {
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
  } = parts;

  /* The Sum up button's own job has no question and no answer to paint (useChatSumUpJob). */
  if (status.kind === "sum_up") return;
  /* No answer: the card with the offer. */
  if (status.status === "setting_offer") return endWithSettingOffer(status, parts);
  const appId = status.app_id ?? "";
  const appContext = status.app_context === "active" ? "active" : "none";
  // The line's game: this status's, unless it names none while Steam has one running.
  const statusGame = gameFieldsFromStatus(
    appId,
    appContext,
    status.app_name ?? "",
    fromMountRead && status.status !== "pending",
  );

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
   * With no chat open, an answer that names a chat no longer saved is nobody's: the panel is rebuilt as the
   * Delete chat box closes and this read runs on every start, so the answer the back end still held came
   * back under a blank question, drawn as "..." (the last chat deleted). Refused, finished or pending. One
   * that names a saved chat means the person is on a new chat (the +) while that chat's answer is written:
   * it is another chat's, as below. An answer asked with no chat carries no `chat_slot_id`, so it is not
   * refused. Only when the hook was given the chat pointer at all.
   */
  if (payloadSlotId && args.activeSlotIdRef && !activeSlotIdNow && !isListedChat(payloadSlotId)) return;
  /* A chat that could not be saved has no id, so it says for itself when its new chat has been left. */
  const leftUnsaved = followUnsavedChat(status, args.activeSlotIdRef ? activeSlotIdNow : undefined);
  const paintsForeignSlot = leftUnsaved || Boolean(
    payloadSlotId && args.activeSlotIdRef && payloadSlotId !== activeSlotIdNow,
  );

  /*
   * After Stop, only `cancelled` may still touch this turn. The poll is left running on purpose
   * so the kept draft can arrive, but a `failed` result that was already in flight must not
   * replace the answer the user just stopped — and a `pending` one must not put the spinner back.
   * The loop re-arms only while pending, so terminal statuses end it either way.
   *
   * `completed` is the exception. The back end never writes it once it has stopped a question, so
   * it means the answer was finished, and saved whole in its chat, before the Stop got there. The
   * words may still have been typing out. Ignored, "Stopped — partial answer kept." stood over the
   * whole answer with nothing to press under it, until the panel was opened again.
   *
   * For another chat than the one on screen a `failed` one gets through too: nothing of it is drawn
   * here, and ignored, that chat went on counting as being written, with no "new answer" mark.
   */
  if (stopRequestedRef.current && status.status !== "cancelled") {
    const overElsewhere = paintsForeignSlot && status.status === "failed";
    if (status.status !== "completed" && !overElsewhere) return;
    stopRequestedRef.current = false;
    if (!paintsForeignSlot) setAskStopped(false);
  }
  receiveAnswerWait(status.wait);

  if (status.status === "pending") {
    noteAsked(status.request_id); // this screen is waiting for what comes of it
    // keepIfUnchanged: this arrives as a new object on every 150 ms poll; the same one must
    // not re-render the whole plugin (keepIfUnchanged.ts has the Deck measurement).
    setOllamaContext((prev) => keepIfUnchanged(prev, {
      // The pending poll is the only source of these while the answer is
      // still streaming — lastExchange stays empty until completion.
      ...statusGame,
      asked_entity: status.strategy_spoiler_asked_entity ?? "",
      // The same fact the finished status carries, known from the first poll so the live
      // bubble never covers a hidden block the person said they were fine seeing.
      spoiler_consent: status.strategy_spoiler_consent_effective === true,
      // Known before the first word, so its line stands above the answer from the start.
      ...linesAboveAnswer(status),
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
      /* Not clearAnswerExtras(): the choice buttons are this chat's own, and stay. */
      setModelPolicyDisclosure(null);
      setPresetCarouselInject(null);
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
     * Python is the only writer of this line: a count while a chat is summed up, or a short status the
     * model wrote. A poll that carries none keeps whatever is on screen.
     */
    const polledThinking = sanitizeThinkingSummary(
      typeof status.thinking_summary === "string" ? status.thinking_summary : "",
    );
    if (polledThinking) {
      setThinkingSummary(polledThinking);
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
      setLiveReasoning((prev) => {
        const newest = typeof status.reasoning_newest === "string" ? status.reasoning_newest : prev?.newest;
        return keepIfUnchanged(prev, {
          partial: polledReasoning.trim() ? polledReasoning : prev?.partial ?? "",
          seconds: polledReasoningSeconds ?? prev?.seconds ?? null,
          ...(newest === undefined ? {} : { newest }),
        });
      });
    }
    /*
     * The "From the notes" block's own material, read on every poll the
     * same way the reasoning slice above is. Unlike that slice this is not "keep the old
     * value when a poll carries nothing new" -- retrieval decides this once per turn and the
     * published value is stable for the rest of it, so an empty array here is itself the
     * correct, current fact ("nothing attached this turn"), not a gap to paper over.
     */
    if (Array.isArray(status.kb_attached_notes)) {
      rememberNotesWhileWriting(status.request_id, status.kb_attached_notes);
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

  /* A long answer's later part failed. It ends as a stopped answer does, except for a chat that is not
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
    /* The stop and the kept words are the asking chat's, and it has them saved. Another chat on screen gets no line, none
       of the words, and keeps its own newest answer. */
    if (!paintsForeignSlot) {
      setAskStopped(true);
      setOllamaContext({
        ...statusGame,
        asked_entity: status.strategy_spoiler_asked_entity ?? "",
        rest_missing: restMissing,
        ...linesAboveAnswer(status),
      });
    }
    setIsAsking(false);
    setIsForeignPendingAsk(false);
    if (!paintsForeignSlot) {
      setShortcutSetupVariant(null);
      setOllamaResponse(cancelledBody);
      setLastApplied(null);
      setElapsedSeconds(Number.isFinite(status.elapsed_seconds) ? status.elapsed_seconds : null);
      setLastExchange(null);
      clearAnswerExtras();
    }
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
      low_memory: paintsForeignSlot ? undefined : normalizeLowMemory(status.low_memory), // the warning's room bar
      ...(!paintsForeignSlot && linesAboveAnswer(status)),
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

    if (!paintsForeignSlot) setLastRequestId(typeof status.request_id === "number" ? status.request_id : null);
    receiveStatusOffer(status); // the offer to keep the question as a note, or none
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
        const category = detectPromptCategory(q, NO_TOPIC);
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
            attachments: lastAskIn(lastAskContextRef.current, args.activeSlotIdRef?.current).attachments ?? undefined,
            spoilerConsentEffective: status.strategy_spoiler_consent_effective ?? false,
            askMode: requestAskMode,
            appName: status.app_name ?? "",
            askedEntity: status.strategy_spoiler_asked_entity ?? "",
            reasoning: finishedReasoning,
            way: readAnswerWay(status.answer_plan),
          });
        }
        /*
         * The choice buttons, and the question a press on one quotes, are the chat on screen's. Another
         * chat's answer writes neither: its own are saved with it and read back when it is opened. The
         * slot that asked is noted with them, so a chat changed to without a reload hides them.
         */
        if (!paintsForeignSlot) {
          lastStrategyAskQuestionRef.current = q;
          const branchesForThisSlot = normalizeStrategyGuideBranches(status.strategy_guide_branches);
          if (branchesForThisSlot) {
            strategyGuideBranchesOwnerSlotIdRef.current = payloadSlotId ?? activeSlotIdNow;
          }
          setStrategyGuideBranches(branchesForThisSlot);
        }
        const checklistPayload = normalizeStrategyChecklist(status.strategy_checklist, status);
        /*
         * The mode the REQUEST ran under, not the mode the panel is showing now.
         *
         * Reading `a.askMode` here would be wrong: `applyBackgroundStatusToUi` is a `useCallback`
         * whose deps are `[refreshInputTransparency, syncOllamaContextFromRunningApp]` — neither
         * changes when the ask mode does, so the prop is frozen at its first-render value.
         * Settings hydrate after mount, so that value is the default `"speed"` essentially
         * always: the guard would be false on every completed Ask and the checklist could never be
         * stored, no matter what the user had selected. Measured on the device through
         * `dbg_fe_log` — the panel read Strategy, the backend logged `checklist_parsed=True`,
         * and a read of `a.askMode` saw `"speed"`.
         *
         * `requestAskMode` (above) comes from the finished status, with `lastAskContextRef`
         * (written at submit from `askModeForRequest`) as the fallback — the checklist belongs
         * to the reply, so what matters is the mode that produced it, not what the panel
         * switched to since. The `lastExchange` write above sources it the same way.
         */
        if (checklistPayload && requestAskMode === "strategy") {
          /*
           * Only the game this answer was for may have its checklist drawn. A game quit or
           * switched while the answer wrote leaves the on-screen list (and the ticks on it)
           * belonging to another game or to none: merging into it would show the old game's list
           * under the answer, and its plain "1", "2", "3" item ids would carry ticks across. The list is still saved, under the game it was for, from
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

        /* Before the auto-save: the finished answer is not drawn yet, and the note must cover what it will. */
        rememberFinishedStatus(answer, displayQ, status);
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
        /* The answer on screen, its rating row and its choice buttons are this chat's: another chat's takes none. */
        if (!paintsForeignSlot) {
          setLastExchange(null);
          setStrategyGuideBranches(null);
          pendingArchiveTurnRef.current = null;
        }
        pendingThreadQuestionDisplayRef.current = null;
      }
    } else {
      if (!paintsForeignSlot) {
        setLastExchange(null);
        clearAnswerExtras();
        pendingArchiveTurnRef.current = null;
      }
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
}

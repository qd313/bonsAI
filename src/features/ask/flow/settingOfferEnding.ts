/**
 * Title: A question that got an offer instead of an answer, on the Ask screen
 *
 * Purpose: Takes the live question off the screen, gives the older answer back what the press blanked of it, and puts
 * the typed words on hold, so their card is drawn at the end of the chat (useSettingWayCard.tsx).
 *
 * Used for: applyBackgroundStatus.ts, for the status "setting_offer", also the one Stop or the X took with them.
 *
 * Solves: There is no answer to draw, and the back end has already taken the question out of its chat, deleting a
 * chat that was made only for it.
 *
 * Does not: Judge the offer or draw it.
 *
 * How it works: The card belongs to the chat the question was asked in; a chat that is gone leaves the screen on a
 * new chat, which is where its card then stands. With another chat on screen, or after a Stop, there is no card: the
 * words go back into the box, as for every question not sent (heldLogQuestion.ts, questionBox.ts). Nothing typed is
 * written over, and a card that already waits stays. After the X they go nowhere.
 *
 * The press remembered what was on screen (`putBack` on the last ask): the rows, the choice buttons and the rest come
 * back as they were. A screen rebuilt meanwhile reads the chat again instead, as a panel opening does. The list of steps is the game's, and
 * comes back on screen and on disk either way.
 */
import type { MutableRefObject } from "react";

import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import type { StrategyChecklistState } from "../../../types/bonsaiUi";
import { toastFailure } from "../../../shared/failureToast";
import { receiveAnswerWait } from "../../answer/reasoning/answerWaitStore";
import { askedHere, moveTurnedDown, offerComes } from "../../settings/settingsWish";
import { scheduleStrategyChecklistSessionSave } from "../../strategy/strategyChecklistPersistence";
import { giveBackLogQuestion, holdLogQuestionAgain } from "./heldLogQuestion";
import { questionBoxOnScreen } from "./questionBox";

/* What of `applyBackgroundStatus`'s parts is written here, each only ever to one value. */
export type SettingOfferParts = {
  args: {
    activeSlotIdRef?: { readonly current: string | null };
    onGeneratingSlotChange?: (slotId: string | null) => void;
    onChatReopen?: (chatId: string) => void;
    onChatTakenBack?: (chatId: string) => void;
  };
  setIsAsking: (next: boolean) => void;
  setIsForeignPendingAsk: (next: boolean) => void;
  setThinkingSummary: (next: null) => void;
  setLiveReasoning: (next: null) => void;
  setIsStreamingPreview: (next: boolean) => void;
  setIsStreamSettling: (next: boolean) => void;
  setOllamaResponse: (next: string) => void;
  setAskThreadDisplayQuestion: (next: string) => void;
  setAskStopped: (next: boolean) => void;
  setLastApplied: (next: null) => void;
  setElapsedSeconds: (next: null) => void;
  stopRequestedRef: MutableRefObject<boolean>;
  pendingArchiveTurnRef: MutableRefObject<unknown>;
  pendingThreadQuestionDisplayRef: MutableRefObject<string | null>;
  lastAskContextRef: MutableRefObject<{ slotId: string | null; putBack?: () => void; wordsGivenBack?: boolean }>;
  setStrategyChecklist: (next: StrategyChecklistState) => void;
  strategyChecklistRef: MutableRefObject<StrategyChecklistState | null>;
};

/*
 * In: the status that carries the offer, with what may be written on the screen.
 * Out: nothing; the screen is written through `parts`. One offer is taken off the screen once.
 */
export function endWithSettingOffer(status: BackgroundRequestStatus, parts: SettingOfferParts): void {
  const { args } = parts;
  const offer = status.setting_offer;
  if (!offer) return;
  const stopped = status.offer_over === "stopped" || parts.stopRequestedRef.current;
  parts.stopRequestedRef.current = false;
  receiveAnswerWait(undefined);
  parts.setIsAsking(false);
  parts.setIsForeignPendingAsk(false);
  args.onGeneratingSlotChange?.(null);
  const requestId = status.request_id;
  if (typeof requestId !== "number" || !offerComes(requestId)) return;
  if (status.save_error) toastFailure("The chat could not be saved", status.save_error, 6000);
  const asked = askedHere(requestId);
  const last = parts.lastAskContextRef.current;
  /* The list a Strategy question cleared at the press. One ticked or drawn since is left alone. */
  if (asked?.checklist && !parts.strategyChecklistRef.current) {
    parts.setStrategyChecklist(asked.checklist);
    parts.strategyChecklistRef.current = asked.checklist;
    scheduleStrategyChecklistSessionSave(asked.checklist);
  }

  const active = args.activeSlotIdRef?.current ?? null;
  const here = !args.activeSlotIdRef || active === offer.chat_id || (offer.chat_gone && active === null);
  if (offer.chat_gone) {
    moveTurnedDown(offer.chat_id, null);
    args.onChatTakenBack?.(offer.chat_id);
  }
  if (here) {
    parts.setThinkingSummary(null);
    parts.setLiveReasoning(null);
    parts.setIsStreamingPreview(false);
    parts.setIsStreamSettling(false);
    parts.setOllamaResponse("");
    parts.setAskThreadDisplayQuestion("");
    parts.setAskStopped(false);
    parts.setLastApplied(null);
    parts.setElapsedSeconds(null);
    parts.pendingThreadQuestionDisplayRef.current = null;
    parts.pendingArchiveTurnRef.current = null;
    if (!offer.chat_gone) {
      if (last.putBack && last.slotId === offer.chat_id) last.putBack();
      else args.onChatReopen?.(offer.chat_id);
    }
  }
  const words = (status.question ?? "").trim();
  if (status.offer_over === "thrown" || !words) return;
  if (stopped) {
    if (!last.wordsGivenBack) giveBackLogQuestion({ question: words, picture: null });
    return;
  }
  const waiting = {
    question: words,
    picture: null,
    offered: {
      wish: offer.wish,
      chatId: offer.chat_gone ? null : offer.chat_id,
      requestId,
      maySendOn: asked !== undefined,
      keptForAShow: !questionBoxOnScreen(),
    },
  };
  if (here) holdLogQuestionAgain(waiting);
  else giveBackLogQuestion(waiting);
}

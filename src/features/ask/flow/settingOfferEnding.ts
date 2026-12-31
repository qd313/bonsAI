/**
 * Title: A question that got an offer instead of an answer, on the Ask screen
 *
 * Purpose: Takes the live question off the screen and puts the typed words on hold, so their card is drawn at the end
 * of the chat (useSettingWayCard.tsx).
 *
 * Used for: applyBackgroundStatus.ts, for the status "setting_offer".
 *
 * Solves: There is no answer to draw, and the back end has already taken the question out of its chat, deleting a
 * chat that was made only for it.
 *
 * Does not: Judge the offer or draw it. An older answer on screen stays.
 *
 * How it works: The card belongs to the chat the question was asked in; a chat that is gone leaves the screen on a
 * new chat, which is where its card then stands. With another chat on screen, or after a Stop, there is no card: the
 * words go back into the box, as for every question not sent (heldLogQuestion.ts, questionBox.ts). Nothing typed is
 * written over, and a card that already waits stays.
 */
import type { MutableRefObject } from "react";

import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { receiveAnswerWait } from "../../answer/reasoning/answerWaitStore";
import { moveTurnedDown, offerComes } from "../../settings/settingsWish";
import { giveBackLogQuestion, holdLogQuestionAgain } from "./heldLogQuestion";
import { questionBoxOnScreen } from "./questionBox";

/* What of `applyBackgroundStatus`'s parts is written here, each only ever to one value. */
export type SettingOfferParts = {
  args: {
    activeSlotIdRef?: { readonly current: string | null };
    onGeneratingSlotChange?: (slotId: string | null) => void;
    onSlotTurnsChanged?: () => void;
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
};

export function endWithSettingOffer(status: BackgroundRequestStatus, parts: SettingOfferParts): void {
  const { args } = parts;
  const offer = status.setting_offer;
  if (!offer) return;
  const stopped = parts.stopRequestedRef.current;
  parts.stopRequestedRef.current = false;
  receiveAnswerWait(undefined);
  parts.setIsAsking(false);
  parts.setIsForeignPendingAsk(false);
  args.onGeneratingSlotChange?.(null);
  if (typeof status.request_id !== "number" || !offerComes(status.request_id)) return;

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
    if (!offer.chat_gone) args.onSlotTurnsChanged?.();
  }
  const words = (status.question ?? "").trim();
  if (stopped || !words) return; // a Stop has given the words back already
  const waiting = {
    question: words,
    picture: null,
    offered: { wish: offer.wish, chatId: offer.chat_gone ? null : offer.chat_id, keptForAShow: !questionBoxOnScreen() },
  };
  if (here) holdLogQuestionAgain(waiting);
  else giveBackLogQuestion(waiting);
}

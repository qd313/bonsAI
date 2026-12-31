/**
 * Title: The question that waits on a card before it is sent
 *
 * Purpose: Before a crash question is sent, a small card may ask whether bonsAI may read the game's log. The question
 * waits here meanwhile: its words, everything it was asked with, and its picture. It leaves in one of two ways. It is
 * taken, once, and sent. Or it goes back into the question box, and nothing is sent.
 * Words about one of bonsAI's own settings wait here in the same way, under the card that shows where it is (`wayTo`),
 * and words the AI took for a wish about a setting, under the card with the offer (`offered`).
 *
 * Used for: useBonsaiAskOrchestration.ts (asks, and holds the question), useLogQuestionCard.tsx (the card's answers),
 * askSettingsAnswer.ts and useSettingWayCard.tsx (the same for the settings), index.tsx (says which question box is on screen), and what leaves a chat: useAskSessionSnapshotActions.ts,
 * useSessionResetActions.tsx, MainTab.tsx.
 *
 * Solves: The question must never go out twice, nor without an answer from the person. It is taken away before it is
 * sent, so a second press finds nothing. It is kept outside the screen because closing the panel takes the screen
 * apart: the next one to come up puts the words back. An offer found in place of an answer is also kept by the back
 * end, so it is told here when the words have left their card (`offerIsOver`).
 *
 * Does not: Decide which question is about a crash (the back end does), save a permission, or draw the card. Words the
 * person has typed since are never written over: the held words then come back after them.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";

import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import type { AskAttachmentSnapshot } from "../../../types/backgroundAsk";
import type { AskAttachment } from "../../../types/bonsaiUi";
import type { AskSettingsResult } from "../../settings/askSettingsMatch";
import type { SettingsWish } from "../../../types/backgroundAsk";
import type { AskOllamaOpts } from "./askOrchestration";
import {
  dropKeptWords,
  keepQuestion,
  putQuestionBack,
  questionBoxOnScreen,
  showQuestionBox,
  useKeptWordsComeBack,
  type QuestionBox,
} from "./questionBox";

export type HeldQuestion = {
  question: string;
  opts?: AskOllamaOpts;
  picture: AskAttachment | null;
  /** Set for words about a setting: which one, and whether they asked to see more spoilers. */
  wayTo?: { setting: string; showsMore: boolean };
  /**
   * Set for words that got an offer instead of an answer. `chatId`: the chat its card belongs to, null for a new
   * one. `made`: what is offered, once the card has checked it (null: nothing any more). `keptForAShow`: held while
   * the panel did not show, so its first showing draws the card instead of putting the words into the box.
   */
  offered?: {
    wish: SettingsWish;
    chatId: string | null;
    requestId: number;
    /** This screen was waiting for it: one that is no offer any more goes on to the AI by itself. */
    maySendOn: boolean;
    made?: AskSettingsResult | null;
    keptForAShow?: boolean;
  };
};

/**
 * The words of an offer have left their card, answered or put back: the back end stops saying that the offer waits,
 * so a screen started again does not bring it back.
 */
export function offerIsOver(over: HeldQuestion | null | undefined): void {
  const requestId = over?.offered?.requestId;
  if (requestId === undefined) return;
  void callDeckyWithTimeout<[number], unknown>("end_setting_offer", [requestId]).catch((e) =>
    console.error("[bonsAI] the offer could not be ended", e),
  );
}

/** How long the back end has to say whether to ask. No answer by then: the question is just sent. */
const ANSWER_WITHIN_MS = 1000;

let held: HeldQuestion | null = null;
let newestAsk = 0;
const listeners = new Set<() => void>();

function setHeld(next: HeldQuestion | null): void {
  held = next;
  listeners.forEach((fn) => fn());
}

/** What waits, or null; redraws the caller when that changes. */
function useHeld(): HeldQuestion | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => held,
  );
}

/** The crash question that waits, or null. */
export function useHeldLogQuestion(): HeldQuestion | null {
  const waits = useHeld();
  return waits?.wayTo || waits?.offered ? null : waits;
}

/** The words about a setting that wait, with or without an offer, or null. */
export function useHeldSettingWords(): HeldQuestion | null {
  const waits = useHeld();
  return waits?.wayTo || waits?.offered ? waits : null;
}

/** The picture attached in the question box, in the shape a question carries it. */
export function picturesInTheBox(picture: AskAttachment | null): AskAttachmentSnapshot[] {
  return picture
    ? [{ path: picture.path, name: picture.name, source: picture.source, app_id: picture.app_id ?? "" }]
    : [];
}

/**
 * An Ask has begun. Out: whether it is still the one to go on with, for after a wait. It is not once another Ask has
 * begun, or the person has left the chat (`leaveHeldLogQuestion`) or emptied the box (`cancelAskOnItsWay`).
 */
export function beginAsk(): () => boolean {
  const mine = ++newestAsk;
  return () => mine === newestAsk;
}

export function cancelAskOnItsWay(): void {
  newestAsk += 1;
}

/** Whether to ask about the logs before this question is sent. No clear yes within a second means no. */
export async function shouldAskForLogs(question: string, appId: string, appName: string): Promise<boolean> {
  try {
    const answer = await callDeckyWithTimeout<[string, string, string], { ask?: boolean }>(
      "check_ask_log_permission",
      [question, appId, appName],
      ANSWER_WITHIN_MS,
    );
    return answer?.ask === true;
  } catch {
    return false;
  }
}

export function holdLogQuestion(next: HeldQuestion): void {
  setHeld(next);
}

/** Takes the question away: only the first caller gets it. */
export function takeHeldLogQuestion(): HeldQuestion | null {
  const taken = held;
  if (taken) setHeld(null);
  return taken;
}

/**
 * Puts the waiting question back into the question box, unsent. Words typed there since stay, and the question comes
 * after them (`putQuestionBack`). With no box on screen (the panel is closed) it goes on waiting, and the next box
 * takes it.
 */
export function putHeldLogQuestionBack(): void {
  const back = questionBoxOnScreen() ? takeHeldLogQuestion() : null;
  if (back) putQuestionBack(back.question, back.picture);
  offerIsOver(back);
}

/**
 * A question that was taken off its card and not sent goes back into the box, and never over a newer one that waits.
 * `first`: before words typed meanwhile, because a message says that it is there.
 */
export function giveBackLogQuestion(taken: HeldQuestion, first = false): void {
  if (!putQuestionBack(taken.question, taken.picture, first)) {
    if (!held) return setHeld(taken);
    keepQuestion(taken.question, taken.picture);
  }
  offerIsOver(taken);
}

/** The question that went past this one was not sent: this one waits on its card again, unless a newer one does. */
export function holdLogQuestionAgain(taken: HeldQuestion): void {
  if (held) giveBackLogQuestion(taken);
  else setHeld(taken);
}

/**
 * The person left the chat: nothing on its way there is sent, and a waiting question goes back into the box.
 * `offerStays`: the screen is only being cleared for a chat read, which also happens as the panel comes back. An
 * offer's card then goes on waiting, and sees for itself whether its chat was left (useSettingWayCard.tsx).
 */
export function leaveHeldLogQuestion(offerStays = false): void {
  cancelAskOnItsWay();
  if (!(offerStays && held?.offered)) putHeldLogQuestionBack();
}

/**
 * Called once in the plugin's root, after everything that fills or empties the box as the panel opens.
 * In: the box, whether the settings have loaded (that can still empty it), and whether the panel shows. A question
 * still waiting when the panel opens goes back into the box. Not as it closes: that screen may be about to be thrown
 * away, and what the box held was noted before a pop-up opened, so the words would go with it.
 * Typed words that a button wrote over come back too (questionBox.ts), but not while a question waits: it goes first.
 */
export function useQuestionBoxForHeldQuestion(now: QuestionBox, ready: boolean, panelShows: boolean): void {
  const waits = useHeld() !== null;
  const mine = useRef(now);
  mine.current = now;
  useEffect(() => {
    if (!ready || !panelShows) return undefined;
    const leaves = showQuestionBox(mine);
    if (held?.offered?.keptForAShow) held.offered.keptForAShow = false;
    else putHeldLogQuestionBack();
    return leaves;
  }, [ready, panelShows]);
  useKeptWordsComeBack(now, ready && panelShows && !waits);
}

/** Test-only reset. */
export function resetHeldLogQuestionForTests(): void {
  held = null;
  dropKeptWords();
}

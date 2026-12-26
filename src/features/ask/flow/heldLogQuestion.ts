/**
 * Title: The crash question that waits for an answer about the game's logs
 *
 * Purpose: Before a crash question is sent, a small card may ask whether bonsAI may read the game's log. The question
 * waits here meanwhile: its words, everything it was asked with, and its picture. It leaves in one of two ways. It is
 * taken, once, and sent. Or it goes back into the question box, and nothing is sent.
 *
 * Used for: useBonsaiAskOrchestration.ts (asks, and holds the question), useLogQuestionCard.tsx (the card's answers),
 * index.tsx (says which question box is on screen), and what leaves a chat: useAskSessionSnapshotActions.ts,
 * useSessionResetActions.tsx, MainTab.tsx.
 *
 * Solves: The question must never go out twice, nor without an answer from the person. It is taken away before it is
 * sent, so a second press finds nothing. It is kept outside the screen because closing the panel takes the screen
 * apart: the next one to come up puts the words back.
 *
 * Does not: Decide which question is about a crash (the back end does), save a permission, or draw the card. Words the
 * person has typed since are never written over: the held words are then dropped.
 */
import { useEffect, useRef, useSyncExternalStore } from "react";

import { callDeckyWithTimeout } from "../../../shared/deckyCall";
import type { AskAttachmentSnapshot } from "../../../types/backgroundAsk";
import type { AskAttachment } from "../../../types/bonsaiUi";
import type { AskOllamaOpts } from "./askOrchestration";
import { dropKeptWords, putUnsentQuestionBack, questionBoxOnScreen, showQuestionBox, useKeptWordsComeBack, type QuestionBox } from "./questionBox";

export type HeldQuestion = {
  question: string;
  opts?: AskOllamaOpts;
  picture: AskAttachment | null;
};

/** How long the back end has to say whether to ask. No answer by then: the question is just sent. */
const ANSWER_WITHIN_MS = 1000;

let held: HeldQuestion | null = null;
let newestAsk = 0;
const listeners = new Set<() => void>();

function setHeld(next: HeldQuestion | null): void {
  held = next;
  listeners.forEach((fn) => fn());
}

/** The question that waits, or null; redraws the caller when that changes. */
export function useHeldLogQuestion(): HeldQuestion | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => held,
  );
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
export async function shouldAskForLogs(question: string, appId: string): Promise<boolean> {
  try {
    const answer = await callDeckyWithTimeout<[string, string], { ask?: boolean }>(
      "check_ask_log_permission",
      [question, appId],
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
 * Puts the waiting question back into the question box, unsent. A box that holds words keeps them. With no box on
 * screen (the panel is closed) it goes on waiting, and the next box takes it.
 * Out: the question that no longer waits, or null.
 */
export function putHeldLogQuestionBack(): HeldQuestion | null {
  const box = questionBoxOnScreen();
  if (!box) return null;
  const back = takeHeldLogQuestion();
  const { words, setWords, setPicture } = box;
  if (back && !words.trim()) {
    setWords((now) => (now.trim() ? now : back.question));
    setPicture((now) => now ?? back.picture);
  }
  return back;
}

/** A question that was taken and cannot be sent after all goes back into the box, unless a newer one waits by now. */
export function giveBackLogQuestion(taken: HeldQuestion): void {
  if (held || putUnsentQuestionBack(taken.question, taken.picture)) return;
  setHeld(taken);
  putHeldLogQuestionBack();
}

/** The person left the chat: nothing on its way there is sent, and a waiting question goes back into the box. */
export function leaveHeldLogQuestion(): void {
  cancelAskOnItsWay();
  putHeldLogQuestionBack();
}

/**
 * Called once in the plugin's root, after everything that fills or empties the box as the panel opens.
 * In: the box, whether the settings have loaded (that can still empty it), and whether the panel shows. A question
 * still waiting when the panel opens goes back into the box. Not as it closes: that screen may be about to be thrown
 * away, and what the box held was noted before a pop-up opened, so the words would go with it.
 * Typed words that a button wrote over come back too (questionBox.ts), but not while a question waits: it goes first.
 */
export function useQuestionBoxForHeldQuestion(now: QuestionBox, ready: boolean, panelShows: boolean): void {
  const waits = useHeldLogQuestion() !== null;
  const mine = useRef(now);
  mine.current = now;
  useEffect(() => {
    if (!ready || !panelShows) return undefined;
    const leaves = showQuestionBox(mine);
    putHeldLogQuestionBack();
    return leaves;
  }, [ready, panelShows]);
  useKeptWordsComeBack(now, ready && panelShows && !waits);
}

/** Test-only reset. */
export function resetHeldLogQuestionForTests(): void {
  held = null;
  dropKeptWords();
}

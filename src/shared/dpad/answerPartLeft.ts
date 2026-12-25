/**
 * Title: The answer part a person left for Steam's menu
 *
 * Purpose: The third Left in a row at an answer's part hands the press to Steam, whose menu then takes the ring.
 * This file keeps where that was: the stop, its part's number, and where the page stood.
 *
 * Used for: answerBubbleReturn.ts, which writes it at the hand-off and reads it when the ring comes back.
 *
 * Solves: Steam's Right out of its menu gives the ring to the whole answer, which says nothing about the part.
 *
 * Does not: Move the ring or the page.
 *
 * How it works: one note, for one way out and back. It is thrown away when the ring is back in a part, at the next Up
 * or Down inside an answer (`noteWhereRingLanded`), and when the plugin itself hands the ring into an answer
 * (`takeAnswerBubbleNavFocus`). It counts only for the way straight back, so it also goes when the tab changes
 * (useBonsaiPluginShell.ts) and when the panel is closed or opened again (its page hides or shows). An old note then never pulls the ring away from where a later press put it.
 */
import { getUiDocument } from "./uiDocument";

export type AnswerPartLeft = {
  /** The answer's own box: the note counts only for a ring that comes back onto this one. */
  bubble: HTMLElement;
  /** What held the ring: the part, or a cover or word inside it. */
  stop: HTMLElement;
  /** The part's place in the answer, for when a redraw replaced the element; -1 when it was in none. */
  index: number;
  /** Where the page stood. */
  scrollTop: number;
  /** True once the way back has begun, so one return is worked on once. */
  returning: boolean;
};

let left: AnswerPartLeft | null = null;
let moves = 0;
const listening = new WeakSet<Document>();

export function rememberAnswerPartLeft(note: AnswerPartLeft): void {
  const doc = getUiDocument();
  if (!listening.has(doc)) {
    listening.add(doc);
    doc.addEventListener("visibilitychange", forgetAnswerPartLeft);
  }
  left = note;
}

export function answerPartLeft(): AnswerPartLeft | null {
  return left;
}

/** Every Up or Down inside an answer, and every move of the plugin into one, says so here: the way back is over. */
export function forgetAnswerPartLeft(): void {
  left = null;
  moves += 1;
}

/** A number that changes with each of those moves, for work a moment later that a newer press must stop. */
export function answerMoves(): number {
  return moves;
}

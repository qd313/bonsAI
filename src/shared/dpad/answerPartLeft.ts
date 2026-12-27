/**
 * Title: The answer part a person left, for Steam's menu or for another tab
 *
 * Purpose: Two ways out of a long answer and back lose the reader's place. The third Left in a row goes to Steam, whose
 * menu then takes the ring. LB and RB go to another tab, and the answer is out of the page meanwhile. This file keeps
 * where that was: the answer's key, the part's number, and where the part stood on the screen.
 *
 * Used for: answerBubbleReturn.ts, which writes it on the way out and reads it when the ring comes back. holdPlaceOnReturn.ts,
 * which keeps the page there meanwhile.
 *
 * Solves: Both ways back give the ring to the whole answer, which says nothing about the part.
 *
 * Does not: Move the ring or the page.
 *
 * How it works: one note, for one way out and back. It is thrown away when the ring is back in the part (after another
 * tab: when the page has also stood still there), at the next Up or Down inside an answer (`noteWhereRingLanded`), when the plugin itself hands the ring into an answer
 * (`takeAnswerBubbleNavFocus`), when a finger touches the page (not on another tab), and when the panel is closed or opened again (its page hides or shows). A note for Steam's
 * menu also goes when the tab changes. One for another tab goes a second after Main is back, if the ring did not come to
 * the answer by then. An old note then never pulls the ring away from where a later press put it.
 *
 * An answer that is saved gets a new key, also while Main is off the screen: `renameAnswerPartLeft()` takes the note along.
 *
 * Gotcha: the answer is drawn anew when Main comes back (read on the Deck on 24 December, 3 of 3). So the note names the
 * part by its number, and the element that held the ring is good only for the way back from Steam's menu.
 */
import { getUiDocument } from "./uiDocument";

export type AnswerPartLeft = {
  /** Which way out: Steam's menu beside the panel, or another tab. */
  via: "menu" | "tab";
  /** The answer: the note counts only for a ring that comes back onto this one. */
  answerKey: string;
  /** What held the ring: the part, or a cover or word inside it. */
  stop: HTMLElement;
  /** The part's number in the answer, from 0; -1 when the ring was in none. */
  index: number;
  /** How far the part's top (the stop's, when it was in no part) was under the top of the pane. */
  top: number;
  /** True once the way back has begun, so one return is worked on once. */
  returning: boolean;
};

let left: AnswerPartLeft | null = null;
let moves = 0;
const listening = new WeakSet<Document>();

/** Once per page: hear the panel close or open, and a finger on the page. */
function listen(): void {
  const doc = getUiDocument();
  if (listening.has(doc)) return;
  listening.add(doc);
  doc.addEventListener("visibilitychange", forgetAnswerPartLeft);
  /* The page is the finger's from here on. Only a place waiting for Main to come back stays: the finger is on another tab. */
  doc.addEventListener("pointerdown", () => {
    if (left?.via === "tab" && !left.returning) moves += 1;
    else forgetAnswerPartLeft();
  }, true);
}

export function rememberAnswerPartLeft(note: AnswerPartLeft): void {
  listen();
  left = note;
}

export function answerPartLeft(): AnswerPartLeft | null {
  return left;
}

/** A place is kept for the way back from another tab. Whoever else would move the page of a chat just drawn holds still. */
export function placeWaitsForMain(): boolean {
  return left?.via === "tab";
}

/** The answer drawn under the key `from` is drawn under `to` now: the note goes with it (answerBubbleElRegistry.ts). */
export function renameAnswerPartLeft(from: string, to: string): void {
  if (left?.answerKey === from) left.answerKey = to;
}

/** Every Up or Down inside an answer, and every move of the plugin into one, says so here: the way back is over. */
export function forgetAnswerPartLeft(): void {
  left = null;
  moves += 1;
}

/** A number that changes with each of those moves and with a touch, for work a moment later that these must stop. */
export function answerMoves(): number {
  listen();
  return moves;
}

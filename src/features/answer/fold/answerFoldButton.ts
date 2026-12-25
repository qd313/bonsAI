/**
 * Title: The way onto "Show the rest" and "Show less"
 *
 * Purpose: Hands the highlight to the button at the foot of a folded or opened answer, by Steam's own transfer.
 *
 * Used for: FoldableAnswer.tsx says here where the button is. The two ways in ask for it: `takeAnswerFootButton`
 * (ChatTranscriptHintRows.tsx) from the answer's last part, the reply row and Copy, and `focusLastAnswerChunk`
 * (answerBubbleNavigation.ts) from everything else that stands under an answer.
 *
 * Does not: Draw the button, or import the answer walk: the walk imports this file.
 */
import { registerNavFocus, takeNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

let button: HTMLElement | null = null;

/** The button is drawn as `el`, with `nav` as its Steam node. Returns the way to take that back. */
export function registerAnswerFoldButton(el: HTMLElement | null, nav: NavRefHolder): () => void {
  button = el;
  registerNavFocus("answer-fold", nav);
  return () => {
    if (button === el) button = null;
    unregisterNavFocus("answer-fold", nav);
  };
}

/** True when this answer has the button and Steam took the move onto it. */
export function takeAnswerFoldButton(bubble: HTMLElement | null): boolean {
  return Boolean(button?.isConnected && bubble?.contains(button)) && takeNavFocus("answer-fold");
}

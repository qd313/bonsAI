/**
 * Title: The question box lets a fast second A pass by
 *
 * Purpose: Some buttons send or stop a question and put the highlight on the question box. The second A of a double press then
 * landed on the box and opened Steam's keyboard over the answer. For half a second after the highlight has come, A on
 * the box does nothing.
 *
 * Used for: the round arrow (buildTurnHeaderElement.tsx), "Tell me more" (tellMeMore.ts), a choice under an answer
 * (useStrategyBranchActions.ts), "Still stuck" (useDidItWork.tsx), Ask and Stop (useAskBarPressHandlers.ts) and "Ask
 * anyway" (lowMemoryNotice.ts). Not the X that empties the box: people type right after it. MainTabUnifiedAskBar.tsx says
 * which element the box is.
 *
 * Solves: Those buttons share one call, and the box is told from the rest of the screen without a page search.
 *
 * Does not: Do the holding back itself (ignoreFastA.ts). Does not touch any other way onto the box: somebody who walks
 * there and presses A at once gets the keyboard.
 */
import type { RefObject } from "react";

import { ignoreFastA } from "../../../shared/dpad/ignoreFastA";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";

type Box = RefObject<HTMLElement | null>;
let box: Box | null = null;

/** Out: takes the box away again, for an effect's clean-up; a newer box stays. */
export function registerQuestionBoxElement(holder: Box): () => void {
  box = holder;
  return () => {
    if (box === holder) box = null;
  };
}

/** The highlight onto the question box after a press that sent or stopped a question. Out: false when Steam refused. */
export function takeQuestionBoxAfterPress(): boolean {
  if (!takeNavFocus("unified-input")) return false;
  ignoreFastA(() => box?.current);
  return true;
}

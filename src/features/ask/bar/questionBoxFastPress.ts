/**
 * Title: The question box lets a fast second A pass by
 *
 * Purpose: Some buttons send a question and put the highlight on the question box. The second A of a double press then
 * landed on the box and opened Steam's keyboard over the answer. For half a second after the highlight has come, A on
 * the box does nothing.
 *
 *     A on "Tell me more"  >  the highlight on the box  >  A at once: nothing  >  A half a second later: the keyboard
 *
 * Used for: the round arrow (buildTurnHeaderElement.tsx), "Tell me more" (tellMeMore.ts), a choice under an answer
 * (useStrategyBranchActions.ts) and "Still stuck" (useDidItWork.tsx). MainTabUnifiedAskBar.tsx says which element the box is.
 *
 * Solves: A double press must not do two things (docs/focus-graph.md, rule 24), and an A pressed on purpose must work.
 *
 * Does not: Touch any other way onto the box: somebody who walks there and presses A at once gets the keyboard. Does not
 * hold back any other button, a tap, or an A on another control.
 *
 * How it works: One A reaches the box as `vgp_onbuttondown` and `vgp_onok` in the same millisecond, and Steam opens the
 * keyboard on the second. `vgp_onok` is stopped on its way down to the box (capture); stopped on its way out it is too
 * late. Both measured on the Deck, the panel's page focused and not. Steam's mark comes a moment after its transfer, so
 * the half second starts when the mark is seen, or at the first A if that is sooner. Any other button ends it early, for
 * then the person has moved on.
 */
import type { RefObject } from "react";

import { isOkDeckButtonEvent, isPressDeckEvent } from "../../../shared/dpad/focusNavigation";
import { ringIsOn } from "../../../shared/dpad/lostFocusHop";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { getUiDocument } from "../../../shared/dpad/uiDocument";

const IGNORE_A_MS = 500;
/** Without the highlight on the box after this long, it went somewhere else. */
const ARRIVES_WITHIN_MS = 1500;
const LOOK_EVERY_MS = 16;

type Box = RefObject<HTMLElement | null>;
let box: Box | null = null;
let endLast: () => void = () => {};

/** Out: takes the box away again, for an effect's clean-up; a newer box stays. */
export function registerQuestionBoxElement(holder: Box): () => void {
  box = holder;
  return () => {
    if (box === holder) box = null;
  };
}

/* In: nothing; the highlight is on its way to the box. Out: nothing. Everything it puts on the page is off again after two seconds. */
function ignoreFastA(): void {
  endLast();
  const doc = getUiDocument();
  const askedAt = performance.now();
  let arrivedAt: number | null = null;
  let timer = 0;
  const end = () => {
    window.clearTimeout(timer);
    doc.removeEventListener("vgp_onok", onA, true);
    doc.removeEventListener("vgp_onbuttondown", onButton, true);
  };
  const look = () => {
    const now = performance.now();
    if (arrivedAt === null && ringIsOn(box?.current)) arrivedAt = now;
    if (now - (arrivedAt ?? askedAt) >= (arrivedAt === null ? ARRIVES_WITHIN_MS : IGNORE_A_MS)) end();
    else timer = window.setTimeout(look, LOOK_EVERY_MS);
  };
  const onA = (evt: Event) => {
    if (!box?.current?.contains(evt.target as Node | null)) return;
    const now = performance.now();
    arrivedAt ??= now;
    if (now - arrivedAt >= IGNORE_A_MS) return end();
    evt.stopImmediatePropagation();
    evt.preventDefault();
  };
  const onButton = (evt: Event) => {
    if (isPressDeckEvent(evt) && !isOkDeckButtonEvent(evt)) end();
  };
  doc.addEventListener("vgp_onok", onA, true);
  doc.addEventListener("vgp_onbuttondown", onButton, true);
  endLast = end;
  look();
}

/** The highlight onto the question box after a press that sent a question. Out: false when Steam refused. */
export function takeQuestionBoxAfterPress(): boolean {
  if (!takeNavFocus("unified-input")) return false;
  ignoreFastA();
  return true;
}

/**
 * Title: Down with the ring round the whole answer
 *
 * Purpose: Steam sometimes rings the whole answer instead of one of its parts (after LB and RB, or after a redraw that
 * takes away the part holding the ring). Down then goes to the first part on screen, never past the answer.
 *
 * Used for: answerBubbleNavigation.ts, `handleAnswerBubbleMoveDown`, only with the ring on the answer's own box.
 *
 * Solves: On the Deck the ring's mark can follow a move only after the press is over. Read straight after the step, it
 * is still on the whole answer though the part already has the page's focus. Taking that for a refused move and passing
 * the press on sent the ring past all 22 parts to "Mark reply helpful"
 * (workshop:test-evidence/plan114-B1-P113-LEFT-RIGHT-MENU.json and plan111-P111-LONG-ANSWER-UP-y2.json).
 *
 * Does not: Choose the part or place it: the walk's own step does (`step`).
 *
 * How it works: the step is taken and believed. Only the next Down can tell whether the ring followed: if it finds the
 * ring on the whole answer still, that ring cannot be brought into a part (a panel page that has lost the browser's
 * focus and does not get it back), so from then on Down scrolls the answer, as Up does, and leaves at its end. So at
 * most one press finds nothing to do. That memory goes once the ring is seen off the answer's box: by a press
 * (`ringLeftWhole()`), or by a look a moment after the step and after Steam says the ring left (`lookIfRingLeft()`).
 * Steam saying the ring is ON the box does not drop it: said again after a step that failed, it would make every
 * Down a first one, and Down would do nothing for ever.
 */
import { chunkHasContentBelowViewport, findScrollablePanel } from "../../../shared/dpad/chatPanelScroll";
import { orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { elementHasFocus, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { panelStepDown } from "./answerBubbleBandGeometry";

/** The answer whose last Down was a step into a part, the ring's mark not seen to follow yet. */
let stepped: HTMLElement | null = null;

/** By then a ring that follows late has arrived. */
const RING_SETTLED_MS = 300;

/** The ring has moved since the last Down from a whole answer, or that walk is over: the next one steps again. */
export function ringLeftWhole(): void {
  stepped = null;
}

/** A moment from now, drop the memory of the last step if the ring is no longer on that answer's box. */
export function lookIfRingLeft(): void {
  const asked = stepped;
  if (!asked) return;
  window.setTimeout(() => {
    if (stepped === asked && uiGamepadFocusElement() !== asked) stepped = null;
  }, RING_SETTLED_MS);
}

/** In: the answer with the ring on its own box, its key, and the walk's step. Out: true when the press was used here. */
export function stepDownFromWhole(bubble: HTMLElement, answerKey: string | undefined, step: () => boolean): boolean {
  refocusPanelWindowIfLost();
  const parts = answerKey ? orderedAnswerStops(answerKey, bubble) : [];
  if (stepped === bubble) {
    const scroll = findScrollablePanel(bubble);
    const end = parts[parts.length - 1] ?? bubble;
    return Boolean(scroll && chunkHasContentBelowViewport(end, scroll) && panelStepDown(bubble));
  }
  if (!step()) return false;
  if (uiGamepadFocusElement() === bubble && parts.some((part) => elementHasFocus(part))) {
    stepped = bubble;
    lookIfRingLeft();
  }
  return true;
}

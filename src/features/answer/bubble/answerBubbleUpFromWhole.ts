/**
 * Title: Up with the ring round the whole answer
 *
 * Purpose: Steam sometimes rings the whole answer instead of one of its parts: coming back to the Main tab with LB
 * or RB does it, and so does a redraw that takes away the part holding the ring. Down already steps from there into
 * the part on screen. Up used to keep the ring where it was and move the page 80 points a press, so in the Deck's
 * 6,257-point answer the top was some 73 presses away and the ring looked stuck
 * (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json). Now Up steps into a part too, and the presses after
 * it go part by part like any other walk Up.
 *
 * Used for: answerBubbleNavigation.ts, `handleAnswerBubbleMoveUp`, only while the answer's top is above the screen.
 * With the top on screen Up still leaves the answer at once.
 *
 * Does not: move the page down on this press, or decide what a press does once the ring is on a part.
 *
 * How it works: `stepIntoPartFromWhole()` picks the uppermost part on screen, the one Down picks too: what is below
 * it has been on screen already, and a person pressing Up is on the way to the top. It lands there as Up lands on any
 * part from below. A part that fills the screen and runs on behind the question box takes the ring where it stands,
 * since showing its end first would move the page the wrong way.
 *
 * Gotcha: while the panel's page is without the browser's focus Steam may leave its ring on the whole answer. The
 * browser is asked for the focus first, as Down does; and if the ring stayed and the page did not move either, the
 * answer is false, so the press goes on to scroll the page and is never a press that changes nothing.
 */
import { chunkHasContentAboveViewport, readableBottomOf } from "../../../shared/dpad/chatPanelScroll";
import { orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { bandHeightOf, elementIsWithinViewportOf } from "./answerBubbleBandGeometry";
import { stepUpIntoSection } from "./answerBubbleCoverUp";
import { landGoingUpInPlace, landGoingUpInto } from "./answerBubbleWordsUp";

/**
 * In: the answer's box, its key and the scrolling pane. Out: true when the press was used here, the ring given to a
 * part or at least the page moved up; false at once when the ring is not on the whole answer or its top is on screen.
 */
export function stepIntoPartFromWhole(bubble: HTMLElement, answerKey: string | undefined, scroll: HTMLElement): boolean {
  if (!answerKey || uiGamepadFocusElement() !== bubble) return false;
  const parts = orderedAnswerStops(answerKey, bubble);
  const part = parts.find((el) => elementIsWithinViewportOf(el, scroll));
  if (!part || !chunkHasContentAboveViewport(parts[0]!, scroll)) return false;
  refocusPanelWindowIfLost();
  const shown = scroll.scrollTop;
  const { top, bottom } = part.getBoundingClientRect();
  const fillsTheScreen = bottom - top > bandHeightOf(scroll) && bottom > readableBottomOf(scroll);
  const landed = fillsTheScreen
    ? landGoingUpInPlace(bubble, part, scroll)
    : stepUpIntoSection(part, scroll) || landGoingUpInto(bubble, part, scroll);
  return landed && (uiGamepadFocusElement() !== bubble || scroll.scrollTop !== shown);
}

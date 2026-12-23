/**
 * Title: Up with the ring round the whole answer
 *
 * Purpose: Steam sometimes rings the whole answer instead of one of its parts: coming back to the Main tab with LB
 * or RB does it, and so does a redraw that takes away the part holding the ring. Down already steps from there into
 * a part on screen. Without this step Up would keep the ring where it was and move the page 80 points a press, so in the Deck's
 * 6,257-point answer the top is some 73 presses away and the ring looks stuck
 * (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json). So Up steps into a part too, and the presses after
 * it go part by part like any other walk Up.
 *
 * Used for: answerBubbleNavigation.ts, `handleAnswerBubbleMoveUp`, only while the answer's top is above the screen.
 * With the top on screen Up still leaves the answer at once.
 *
 * Does not: open a cover, or decide what a press does once the ring is on a part.
 *
 * How it works: `partToRing()` picks the topmost part that is whole on screen. With none whole it is the part showing
 * the most of itself, the lower one on a tie: never a sliver under the header while another part fills the screen. It
 * is then placed as Up places any part it lands on, which can move the page down, by less than a screen, to
 * bring up a part cut off by the question box.
 * A part taller than the screen whose end is behind the question box is not scrolled to that end, which could be
 * screens away: it takes the ring where it stands (`landGoingUpInPlace`).
 *
 * Gotcha: while the panel's page is without the browser's focus Steam may bring its ring to the part only after the
 * press, or never. The browser is asked for the focus first, as Down does, and the part is asked for once. If the next
 * Up finds the ring still on the whole answer (`askedInVain`), the press scrolls the page, as Up does with the ring on the whole answer,
 * so at most one press finds nothing to do, as everywhere in answerBubbleBoxLanding.ts.
 */
import { chunkHasContentAboveViewport, readableBottomOf } from "../../../shared/dpad/chatPanelScroll";
import { orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { panelLacksFocus } from "../../../shared/dpad/lostFocusHop";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { bandHeightOf, elementIsWhollyInBandOf } from "./answerBubbleBandGeometry";
import { askedInVain } from "./answerBubbleBoxLanding";
import { stepUpIntoSection } from "./answerBubbleCoverUp";
import { landGoingUpInPlace, landGoingUpInto } from "./answerBubbleWordsUp";

/** The topmost part whole on screen, else the one showing the most (the lower on a tie), else undefined. */
export function partToRing(parts: HTMLElement[], scroll: HTMLElement): HTMLElement | undefined {
  const whole = parts.find((el) => elementIsWhollyInBandOf(el, scroll));
  if (whole) return whole;
  const paneTop = scroll.getBoundingClientRect().top;
  const limit = readableBottomOf(scroll);
  let best: HTMLElement | undefined;
  let most = 0;
  for (const el of parts) {
    const { top, bottom } = el.getBoundingClientRect();
    const shows = Math.min(bottom, limit) - Math.max(top, paneTop);
    if (shows <= 0 || shows < most) continue;
    best = el;
    most = shows;
  }
  return best;
}

/**
 * In: the answer's box, its key and the scrolling pane. Out: true when the press was used here, the ring given to a
 * part or asked for it; false at once when the ring is not on the whole answer or its top is on screen.
 */
export function stepIntoPartFromWhole(bubble: HTMLElement, answerKey: string | undefined, scroll: HTMLElement): boolean {
  if (!answerKey || uiGamepadFocusElement() !== bubble) return false;
  const parts = orderedAnswerStops(answerKey, bubble);
  const part = partToRing(parts, scroll);
  if (!part || !chunkHasContentAboveViewport(parts[0]!, scroll)) return false;
  refocusPanelWindowIfLost();
  if (askedInVain(bubble)) return false;
  const shown = scroll.scrollTop;
  const { top, bottom } = part.getBoundingClientRect();
  const endOutOfSight = bottom - top > bandHeightOf(scroll) && bottom > readableBottomOf(scroll);
  const landed = endOutOfSight
    ? landGoingUpInPlace(bubble, part, scroll)
    : stepUpIntoSection(part, scroll) || landGoingUpInto(bubble, part, scroll);
  if (!landed || uiGamepadFocusElement() !== bubble || panelLacksFocus()) return landed;
  /* The page has the focus and the ring stayed all the same: undo a move down and let the press scroll up instead. */
  scroll.scrollTop = Math.min(scroll.scrollTop, shown);
  return false;
}

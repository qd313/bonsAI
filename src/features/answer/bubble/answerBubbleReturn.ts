/**
 * Title: Out to Steam's menu from an answer's part, and back onto that part
 *
 * Purpose: Three Lefts at an answer's part reach Steam's menu, and Right comes back. Steam's Right goes back into the
 * box the ring left and stops at the first thing in it that can hold the ring. For a line such as "8 earlier" that is
 * the line itself. A part sits inside the answer's box, and that box can hold the ring too, so Steam stops there: the
 * ring came back round the whole 6,253 point answer with the page slid 98 points
 * (workshop:test-evidence/plan114-B1-P113-LEFT-RIGHT-MENU.json). Here the ring is handed on to the part.
 *
 * Used for: buildAnswerBubbleElement.tsx: every part's Left, and the answer's box when it gets the ring.
 *
 * Does not: Move the ring in any other case. The ring round the whole answer after LB and RB, or after a redraw, is left
 * to the next Up or Down (answerBubbleUpFromWhole.ts, answerBubbleDownFromWhole.ts).
 *
 * How it works:
 * 1. `leftFromPart()` is a part's Left. When the press goes to Steam it notes the stop and where the page stood.
 * 2. `ringBackOnAnswer()` runs when the answer's box gets the ring. With no note for this answer it does nothing.
 * 3. A moment later, once Steam's own move is over, it reads the ring. Already in a part: done. On the whole answer: the
 *    page goes back to where it stood and the ring to the stop that was left. If that stop is gone, to the same part
 *    drawn anew, and if that is gone too, to the part on screen.
 * 4. It looks again a few times, because on the Deck the ring's mark can follow a move late. Any Up or Down ends it.
 */
import { answerPartLeft, forgetAnswerPartLeft, rememberAnswerPartLeft, type AnswerPartLeft } from "../../../shared/dpad/answerPartLeft";
import { resolveFocusedAnswerBubble } from "../../../shared/dpad/answerBubbleElRegistry";
import { focusAnswerStop, orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { findScrollablePanel } from "../../../shared/dpad/chatPanelScroll";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { elementIsWithinViewportOf, revealBelowDock, revealSectionInBand } from "./answerBubbleBandGeometry";
import { noteWhereRingLanded } from "./answerBubbleBoxLanding";
import { partToRing } from "./answerBubbleUpFromWhole";

/** How often the ring is looked at after it came back, and how far apart. */
const RETURN_LOOKS = 6;
const RETURN_LOOK_GAP_MS = 50;

/** Left at an answer's part: true holds the ring; false hands the press to Steam, with the part noted first. */
export function leftFromPart(evt: unknown): boolean {
  if (leftAtEdge("answer-section", evt)) return true;
  noteWhereRingLanded();
  const stop = uiGamepadFocusElement();
  const bubble = resolveFocusedAnswerBubble();
  const key = bubble && answerKeyOf(bubble);
  if (stop && bubble && key && stop !== bubble) {
    const index = orderedAnswerStops(key, bubble).findIndex((part) => part.contains(stop));
    const scrollTop = findScrollablePanel(bubble)?.scrollTop ?? 0;
    rememberAnswerPartLeft({ bubble, stop, index, scrollTop, returning: false });
  }
  return false;
}

function answerKeyOf(bubble: HTMLElement): string | undefined {
  return bubble.querySelector<HTMLElement>("[data-bonsai-answer-key]")?.dataset.bonsaiAnswerKey;
}

/** The answer's box, or something in it, got the ring: back onto the part, if this answer was left for Steam's menu. */
export function ringBackOnAnswer(bubble: HTMLElement | null): void {
  const left = answerPartLeft();
  if (!left || left.returning || left.bubble !== bubble) return;
  left.returning = true;
  look(left, 1);
}

function look(left: AnswerPartLeft, nth: number): void {
  window.setTimeout(() => {
    if (answerPartLeft() !== left) return;
    const ring = uiGamepadFocusElement();
    const inPart = ring !== left.bubble && left.bubble.contains(ring);
    if (inPart || !left.bubble.isConnected || nth > RETURN_LOOKS) {
      forgetAnswerPartLeft();
      return;
    }
    if (ring === left.bubble) handToPart(left);
    look(left, nth + 1);
  }, nth === 1 ? 0 : RETURN_LOOK_GAP_MS);
}

function handToPart(left: AnswerPartLeft): void {
  const { bubble, stop, index, scrollTop } = left;
  const scroll = findScrollablePanel(bubble);
  if (!scroll) return;
  const parts = orderedAnswerStops(answerKeyOf(bubble) ?? "", bubble);
  const known = bubble.contains(stop) ? stop : parts[index];
  if (known) scroll.scrollTop = scrollTop;
  const target = known ?? partToRing(parts, scroll);
  if (!target) return;
  refocusPanelWindowIfLost();
  focusAnswerStop(target);
  /* With the page back where it stood the stop is as it was left; else it is placed as any landing is. */
  if (known && elementIsWithinViewportOf(known, scroll)) return;
  revealBelowDock(target, scroll);
  revealSectionInBand(target, scroll);
}

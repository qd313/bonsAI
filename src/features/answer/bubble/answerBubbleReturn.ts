/**
 * Title: Out of an answer to Steam's menu or to another tab, and back onto the same part
 *
 * Purpose: Three Lefts at an answer's part reach Steam's menu, and Right comes back. Steam's Right goes back into the
 * box the ring left and stops at the first thing in it that can hold the ring. For a line such as "8 earlier" that is
 * the line itself. A part sits inside the answer's box, and that box can hold the ring too, so Steam stops there: the
 * ring came back round the whole 6,253 point answer with the page slid 98 points
 * (workshop:test-evidence/plan114-B1-P113-LEFT-RIGHT-MENU.json). Here the ring is handed on to the part.
 *
 * LB and RB do the same and worse: the answer is drawn anew, Steam rings the whole of it and scrolls to its end (part 11
 * at 2933 came back at 5717, 3 of 3 on the Deck). The part gets the ring back there too, and stands where it stood.
 *
 * Used for: buildAnswerBubbleElement.tsx: every part's Left, and the answer's box when it gets the ring.
 * useBonsaiPluginShell.ts: Main is left for another tab, and a tab is on screen.
 *
 * Does not: Move the ring in any other case. The ring round the whole answer after a redraw is left to the next Up or Down
 * (answerBubbleUpFromWhole.ts, answerBubbleDownFromWhole.ts).
 *
 * How it works:
 * 1. `leftFromPart()` is a part's Left. When the press goes to Steam it notes the stop and where the part stood.
 *    `leaveMainWithPlace()` notes the same just before another tab is shown, while the answer is still in the page.
 * 2. `ringBackOnAnswer()` runs when the answer's box gets the ring. With no note for this answer it does nothing.
 * 3. A moment later, once Steam's own move is over, it reads the ring. Already in a part (back from another tab: in the
 *    part that was left): done. On the whole answer: the page goes back to where it stood and the ring to the stop that
 *    was left. If that stop is gone, to the same part drawn anew, and if that is gone too, to the part on screen.
 * 4. It looks again a few times, because on the Deck the ring's mark can follow a move late. Any Up or Down ends it.
 *    Back from another tab the place is then kept while Steam's glide runs out (`keepPartAt`), and the note with it: LB in
 *    that time would else note wherever the sliding page is just then.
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
import { KEPT_FOR_MS, keepPartAt, readingPlace, topInPane } from "./answerReadingPlace";

/** How often the ring is looked at after it came back, and how far apart. */
const RETURN_LOOKS = 6;
const RETURN_LOOK_GAP_MS = 50;
/** Back on Main, the ring comes to the answer with the redraw or not at all: after this long the note is old. */
const TAB_RETURN_MS = 1000;

/** Left at an answer's part: true holds the ring; false hands the press to Steam, with the part noted first. */
export function leftFromPart(evt: unknown): boolean {
  if (leftAtEdge("answer-section", evt)) return true;
  noteWhereRingLanded();
  const stop = uiGamepadFocusElement();
  const bubble = resolveFocusedAnswerBubble();
  const key = bubble && answerKeyOf(bubble);
  const scroll = bubble && findScrollablePanel(bubble);
  if (stop && bubble && scroll && key && stop !== bubble) {
    const parts = orderedAnswerStops(key, bubble);
    const index = parts.findIndex((part) => part.contains(stop));
    const top = topInPane(parts[index] ?? stop, scroll);
    rememberAnswerPartLeft({ via: "menu", answerKey: key, stop, index, top, returning: false });
  }
  return false;
}

/** Main is about to give way to another tab: note the part when the ring is in an answer. */
export function leaveMainWithPlace(): void {
  const before = answerPartLeft();
  /* Left again before the page stood still on the part: that part is still the place, not where Steam put the page. */
  if (before?.via === "tab") return rememberAnswerPartLeft({ ...before, returning: false });
  forgetAnswerPartLeft();
  const stop = uiGamepadFocusElement();
  const place = resolveFocusedAnswerBubble() && readingPlace();
  if (stop && place) rememberAnswerPartLeft({ via: "tab", ...place, stop, returning: false });
}

/** A tab is on screen now: a note for Steam's menu is over, one for another tab counts for the ring's return with Main. */
export function tabShownAfterAnswer(isMain: boolean): void {
  const left = answerPartLeft();
  if (left?.via === "menu") forgetAnswerPartLeft();
  if (left?.via !== "tab" || !isMain) return;
  window.setTimeout(() => {
    if (answerPartLeft() === left && !left.returning) forgetAnswerPartLeft();
  }, TAB_RETURN_MS);
}

function answerKeyOf(bubble: HTMLElement): string | undefined {
  return bubble.querySelector<HTMLElement>("[data-bonsai-answer-key]")?.dataset.bonsaiAnswerKey;
}

/** The answer's box, or something in it, got the ring: back onto the part, if this answer was left for Steam's menu. */
export function ringBackOnAnswer(bubble: HTMLElement | null): void {
  const left = answerPartLeft();
  if (!left || left.returning || !bubble || left.answerKey !== answerKeyOf(bubble)) return;
  left.returning = true;
  look(left, bubble, 1);
}

function look(left: AnswerPartLeft, bubble: HTMLElement, nth: number): void {
  window.setTimeout(() => {
    if (answerPartLeft() !== left) return;
    const ring = uiGamepadFocusElement();
    const inPart = ring !== bubble && bubble.contains(ring);
    const part = orderedAnswerStops(left.answerKey, bubble)[left.index];
    const back = left.via === "tab" && part ? part.contains(ring) : inPart;
    const scroll = findScrollablePanel(bubble);
    if (back && left.via === "tab" && part && scroll) {
      keepPartAt(part, scroll, left.top);
      window.setTimeout(() => {
        if (answerPartLeft() === left) forgetAnswerPartLeft();
      }, KEPT_FOR_MS);
      return;
    }
    if (back || !bubble.isConnected || nth > RETURN_LOOKS) {
      forgetAnswerPartLeft();
      return;
    }
    if (bubble.contains(ring)) handToPart(left, bubble);
    look(left, bubble, nth + 1);
  }, nth === 1 ? 0 : RETURN_LOOK_GAP_MS);
}

function handToPart(left: AnswerPartLeft, bubble: HTMLElement): void {
  const { stop, index, top } = left;
  const scroll = findScrollablePanel(bubble);
  if (!scroll) return;
  const parts = orderedAnswerStops(left.answerKey, bubble);
  const known = bubble.contains(stop) ? stop : parts[index];
  if (known) scroll.scrollTop += topInPane(parts[index] ?? known, scroll) - top;
  const target = known ?? partToRing(parts, scroll);
  if (!target) return;
  refocusPanelWindowIfLost();
  focusAnswerStop(target);
  /* With the page back where it stood the stop is as it was left; else it is placed as any landing is. */
  if (known && elementIsWithinViewportOf(known, scroll)) return;
  revealBelowDock(target, scroll);
  revealSectionInBand(target, scroll);
}

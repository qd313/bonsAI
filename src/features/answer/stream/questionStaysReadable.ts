/**
 * Title: The highlighted control stays readable while an answer is written
 *
 * Purpose: With the highlight on something in the chat (the question, its Retry, a part of the answer), the page may
 * follow the growing answer only until that control is about to go under the chat's title. Retry sits at the foot of
 * the question, so there it is the question's own top that counts.
 *
 * Used for: useStreamScrollPin.ts, at every look of the follow while an answer writes.
 *
 * Solves: The follow already stopped at the ring's top, yet on the Deck a three-line question at y 109 ended at y 46
 * with the pane's top at 52 and could not be read on its first line
 * (workshop:test-evidence/plan114-B1-P113-RETRY-AFTER-FINISH.json). Two causes. The browser moved the page further than
 * asked: `scrollIntoView` honours the pane's own 80 px `scroll-padding-bottom`, which the follow did not count, so only
 * the page's end stopped it. And the pane fades its top 20 px, so a control stopped right at the edge is dimmed too.
 *
 * Does not: Scroll anything, or decide which ring counts: with the ring in the dock the follow goes to the answer's end
 * (ringOnScrollingContent in useStreamScrollPin.ts).
 */

/** The question's row, which holds its text and Retry. */
const QUESTION_SELECTOR = ".bonsai-chat-turn-row-header";
/** The pane's top fades over about this much (measured on a Deck screenshot, TabBodyFocusRoot.tsx). */
const TOP_FADE_PX = 20;
/** Steam's `scroll-padding-bottom` on the pane, for when its style cannot be read. */
const STEAM_SCROLL_PADDING_BOTTOM_PX = 80;

/** How far the page may still move up before the ringed control, or the question it sits in, goes under the title. Zero or less: not at all. */
export function roomAboveRing(ring: HTMLElement, scroll: HTMLElement): number {
  const kept = ring.closest(QUESTION_SELECTOR) ?? ring;
  return kept.getBoundingClientRect().top - scroll.getBoundingClientRect().top - TOP_FADE_PX;
}

/**
 * In: the pane, how much of its end the dock covers, and how much of the answer is to stay below the dock's top.
 * Out: the `scroll-margin-bottom` that makes `scrollIntoView({ block: "end" })` stop there. Rounded so it stops short,
 * never past.
 */
export function marginForExactStep(scroll: HTMLElement, covered: number, leftBelow: number): string {
  const style = scroll.ownerDocument.defaultView?.getComputedStyle(scroll);
  const padding = parseFloat(style?.scrollPaddingBottom ?? "");
  const padded = Number.isFinite(padding) ? padding : STEAM_SCROLL_PADDING_BOTTOM_PX;
  return `${Math.floor(covered - leftBelow - padded)}px`;
}

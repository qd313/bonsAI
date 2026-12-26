/**
 * Title: Keeping bonsAI's panel above Steam's on-screen keyboard
 *
 * Purpose: When Steam's keyboard opens, it makes the Quick Access page shorter (766 points to 566 on a
 * monitor) and draws itself over what was cut off. bonsAI pins its panel to a height in points, so the panel
 * kept its full height and the question box at its bottom sat behind the keyboard. This writes, beside each
 * pinned height, the most that height may be: the distance from the element's own top to the bottom of the
 * page as it is now. The browser works that out itself on every layout, so nothing listens for the keyboard
 * and nothing has to be undone when it closes. The element's own top is a number in that sum, so it has to be
 * written again when Steam moves the panel: beside a game its bar stands above the panel, 40 points high.
 *
 * Used for: deckyHeaderShape.ts (Decky's page), useQamPanelHeightGuard.ts (every box from there down to
 * bonsAI's own) and tabBodyViewport.ts (the scrolling part of a tab).
 *
 * Solves: A height measured while the keyboard is open would be the short one, and would stay after it
 * closes. `cutByKeyboard` tells the measuring code to use the pinned number instead of the box it sees.
 *
 * Does not: Scroll anything, or move the highlight.
 */

/** With Quick Access closed its page is 1 point high (measured on the Deck). That is not a keyboard. */
const SMALLEST_OPEN_PAGE_PX = 100;
/** The page's height is often a fraction (766 is 765.6). With this, no keyboard means no change at all. */
const ROUNDING_PX = 1;

const PAGE_FIT_VAR = "--bonsai-page-fit";

/**
 * In: a pinned height and the element's top, in points from the top of the page. Out: a CSS length, that
 * height or the room down to the page's bottom, whichever is less. On a page too short to be open, the last
 * term is huge and the pinned height stands.
 */
export function upToPageBottom(px: number, top: number): string {
  const lift = Math.round(top) - ROUNDING_PX;
  return `min(${px}px, max(100vh - ${lift}px, (${SMALLEST_OPEN_PAGE_PX}px - 100vh) * 9999))`;
}

/** Pins an element's height, but never past the bottom of the page. */
export function pinHeightInPage(el: HTMLElement, px: number, top: number): void {
  el.style.setProperty(PAGE_FIT_VAR, upToPageBottom(px, top));
  el.style.height = `${px}px`;
  el.style.minHeight = `var(${PAGE_FIT_VAR})`;
  el.style.maxHeight = `var(${PAGE_FIT_VAR})`;
}

/** Takes the limit off again. The caller puts the three heights back to what they were. */
export function forgetPageFit(el: HTMLElement): void {
  el.style.removeProperty(PAGE_FIT_VAR);
}

/** True when the page now goes on below this place, by more than rounding. */
export function pageGrewPast(el: HTMLElement, bottom: number): boolean {
  return (el.ownerDocument.defaultView?.innerHeight ?? 0) > bottom + ROUNDING_PX;
}

/**
 * True when this element's top is not where it was when its limit was written, so the limit is off by as much.
 * Never on the closed page, which says nothing about where the panel will be.
 */
export function pageFitIsStale(el: HTMLElement, writtenFor: number): boolean {
  if ((el.ownerDocument.defaultView?.innerHeight ?? 0) < SMALLEST_OPEN_PAGE_PX) return false;
  return Math.abs(el.getBoundingClientRect().top - writtenFor) > ROUNDING_PX;
}

/** True while the page ends above the place where an element of this top and full height would. */
export function cutByKeyboard(el: HTMLElement, top: number, fullPx: number): boolean {
  const pageH = el.ownerDocument.defaultView?.innerHeight ?? 0;
  return pageH >= SMALLEST_OPEN_PAGE_PX && pageH < top + fullPx - ROUNDING_PX;
}

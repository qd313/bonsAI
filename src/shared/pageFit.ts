/**
 * Title: Keeping bonsAI's panel above Steam's on-screen keyboard
 *
 * Purpose: When Steam's keyboard opens, it makes the Quick Access page shorter (766 points to 566 on a
 * monitor) and draws itself over what was cut off. bonsAI pins its panel to a height in points, so the panel
 * kept its full height and the question box at its bottom sat behind the keyboard. This writes, beside each
 * pinned height, the most that height may be: the distance from the element's own top to the bottom of the
 * page as it is now. The browser works that out itself on every layout, so nothing listens for the keyboard
 * and nothing has to be undone when it closes. Beside a game Steam draws two bars, 40 points each: one above
 * the panel, and one below it that stays there above the keyboard. Both are numbers in that sum, so it has to be
 * written again when they come or go.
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
 * In: a pinned height, and the points of the window that are not the element's to use: those above its top, plus
 * Steam's bar below the panel. Out: a CSS length, that height or the room that is left, whichever is less. On a
 * page too short to be open, the last term is huge and the pinned height stands.
 */
export function upToPageBottom(px: number, notOurs: number): string {
  const lift = Math.round(notOurs) - ROUNDING_PX;
  return `min(${px}px, max(100vh - ${lift}px, (${SMALLEST_OPEN_PAGE_PX}px - 100vh) * 9999))`;
}

/** Pins an element's height, but never past the bottom of the page. */
export function pinHeightInPage(el: HTMLElement, px: number, notOurs: number): void {
  el.style.setProperty(PAGE_FIT_VAR, upToPageBottom(px, notOurs));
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
 * False while Quick Access is put away: its page is 1 point high, or Steam does not draw it at all and every box
 * in it reads 0. Nothing read then says anything about the panel, so nothing may be written from it.
 */
export function panelIsShown(el: HTMLElement): boolean {
  if ((el.ownerDocument.defaultView?.innerHeight ?? 0) < SMALLEST_OPEN_PAGE_PX) return false;
  const rect = el.getBoundingClientRect();
  return rect.width > 0 || rect.height > 0;
}

/**
 * True when the limit was written for other bars than Steam draws now. In: what the limit took off the window's
 * height then, and Steam's lower bar now. Never while the panel is put away.
 */
export function pageFitIsStale(el: HTMLElement, lowerBar: number, writtenFor: number): boolean {
  return panelIsShown(el) && Math.abs(el.getBoundingClientRect().top + lowerBar - writtenFor) > ROUNDING_PX;
}

/** True while the page ends above the place where an element of this top and full height would. */
export function cutByKeyboard(el: HTMLElement, top: number, fullPx: number): boolean {
  const pageH = el.ownerDocument.defaultView?.innerHeight ?? 0;
  return pageH >= SMALLEST_OPEN_PAGE_PX && pageH < top + fullPx - ROUNDING_PX;
}

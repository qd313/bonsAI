/**
 * Title: The size observer that reports on the Deck: the one of the page an element is drawn in
 *
 * Purpose: Hand out the ResizeObserver of the element's own page, or the plugin page's own when that page has none.
 *
 * Used for: useStreamScrollPin.ts (following a writing answer), TabHelpStrip.tsx (the "Open all" band's place) and
 * useMainTabColumnFill.ts (the question box's place on a short chat).
 *
 * Solves: On the Deck the plugin's code runs in one page and the panel is drawn in another. An observer made in the
 * plugin's page is not driven by the panel page's frames (useAskBarInitialRingClaim.ts, plan 81), so it never
 * reports. Twice that was seen as a fault:
 * - plan105-P105-M-ANSWER-FOLLOW.json: the page did not move at all while an answer grew 345 px. The timer added then
 *   became the only thing that looked, so new lines were written behind the question box and the page hopped after
 *   them about 2.5 times a second: the jitter reported 2026-12-10.
 * - plan111-P111-M4-HELP-STRIP-WATCHER-z.json: the download bar left and "Open all" stayed 56 points too high.
 * The panel page's own observer reports in the frame the size changed, before that frame is drawn, so what the
 * caller moves in answer is drawn together with the change.
 *
 * Does not: Watch anything itself. The caller makes the observer, and disconnects it.
 */
export function sizeObserverOf(el: HTMLElement): typeof ResizeObserver | undefined {
  const own = el.ownerDocument.defaultView?.ResizeObserver;
  if (typeof own === "function") return own;
  return typeof ResizeObserver === "undefined" ? undefined : ResizeObserver;
}

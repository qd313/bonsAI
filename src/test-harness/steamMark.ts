/**
 * Title: Steam's ring mark, put on a moment after a transfer
 * Purpose: On the Deck Steam puts its `gpfocus` mark on a moment after a transfer (`TakeFocus`) has returned, not
 *          inside the call. Every transfer the plugin read back at once read "the ring did not follow", and every one
 *          had (workshop:test-evidence/plan97-P97-L14-FREEZE-hops-raw.txt). A stand-in that marks inside the call lets
 *          code pass that looks at the ring straight after its own transfer and gives the press up.
 * Used for: every stand-in that models Steam's transfer: lostFocusPanel.tsx, steamRing.tsx, transcriptPanelWalk.tsx.
 * How it works: `markLate` notes the element and lands the mark on a zero timer. The plugin's code, reading the page in
 *          the same press, sees the old mark. A test that asks where the ring is (`settleMark`, called by the stand-ins'
 *          own readers) is by then a later moment, so the mark lands first. `markNow` drops a mark still on its way.
 * Does not: Know how long the Deck really takes: it is only known to be more than nothing. Does not delay the mark after
 *           a plain `focus()` in a page that has the browser's focus. One old reading says that is late as well
 *           (spoilerFenceRegistry.ts), but with it late 51 answer tests fail, for walks that work on the Deck, so it wants measuring.
 */
const waiting = new WeakMap<Document, { el: HTMLElement; timer: ReturnType<typeof setTimeout> }>();

function drop(doc: Document): HTMLElement | null {
  const late = waiting.get(doc);
  if (!late) return null;
  clearTimeout(late.timer);
  waiting.delete(doc);
  return late.el;
}

/** Steam's mark on `el` alone, or on nothing, at once. */
export function markNow(doc: Document, el: HTMLElement | null): void {
  drop(doc);
  // focus-patterns-allow: the test stand-in for Steam itself, which owns the ring marker.
  doc.querySelectorAll(".gpfocus").forEach((e) => e.classList.remove("gpfocus"));
  el?.classList.add("gpfocus");
}

/** Steam's mark on `el` a moment from now, as after its transfer. */
export function markLate(doc: Document, el: HTMLElement): void {
  drop(doc);
  waiting.set(doc, { el, timer: setTimeout(() => settleMark(doc), 0) });
}

/** The moment has passed: a mark still on its way lands (nowhere, when its element has gone meanwhile). */
export function settleMark(doc: Document): void {
  const el = drop(doc);
  if (el?.isConnected) markNow(doc, el);
}

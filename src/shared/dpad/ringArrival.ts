/**
 * Title: Hearing Steam's ring arrive while the panel's page has lost the browser's focus
 *
 * Purpose: Tell a listener which control Steam's ring has just moved onto, in the one state where the page itself
 * says nothing: the panel on screen without the browser's focus.
 *
 * Used for: useTabBodyFocusScroll.ts (a tab's page and its help words), useDockClearanceOnFocus.ts (the landing is lifted
 * off the dock), DetailsSlot.tsx, useChipsHeldUnderRing.ts and FreshScreenshotChip.tsx (each looks again after a move).
 *
 * Solves: A page without the browser's focus sends no focus events, though Steam's ring walks on. Everything that ran on
 * `focusin` alone stood still: Up out of the row at the bottom left the last notes line 24 points behind the suggestion
 * chips, 3 of 3 (workshop:test-evidence/plan114-B2-DOCK-PADDING-FOCUS-GONE.json).
 *
 * Does not: Say anything while the page has its focus. `focusin` does then, and a listener keeps both. Does not move the
 * ring or ask for the focus back (navFocusRegistry.ts).
 *
 * How it works: Steam marks the ringed element with the class `gpfocus`. One observer per page watches class changes, for
 * all listeners together, and passes on an element that has just got the mark. Steam's `onGamepadFocus` would say the
 * same, but each control has to be handed it, and these listeners look after controls they do not draw.
 *
 * Gotchas: A React redraw that rewrites the ringed element's class wipes the mark and Steam puts it back. That is no
 * arrival, so the element that had the ring last is remembered and not reported twice in a row.
 */
import { uiWindowMissingFocus } from "./uiDocument";

type RingListener = (el: HTMLElement) => void;

interface PageWatch {
  listeners: Set<RingListener>;
  observer: MutationObserver;
}

const watches = new Map<Document, PageWatch>();

function watchPage(doc: Document): PageWatch {
  const listeners = new Set<RingListener>();
  let last: HTMLElement | null = null;
  const observer = new MutationObserver((records) => {
    /* The newest record first: two moves in one batch are one arrival, where the ring is now. */
    for (let i = records.length - 1; i >= 0; i--) {
      const el = records[i]!.target as HTMLElement;
      if (!el.classList.contains("gpfocus")) continue;
      if (el === last) return;
      last = el;
      if (uiWindowMissingFocus()) [...listeners].forEach((listener) => listener(el));
      return;
    }
  });
  observer.observe(doc.documentElement, { subtree: true, attributes: true, attributeFilter: ["class"] });
  return { listeners, observer };
}

/**
 * In: the page to listen on (the panel's own document) and what to do with the element the ring has just reached.
 * Out: the way to stop listening. The listener runs only while the panel's page is without the browser's focus.
 */
export function onRingArrivalWithoutFocus(doc: Document, listener: RingListener): () => void {
  if (typeof MutationObserver === "undefined") return () => {};
  const watch = watches.get(doc) ?? watchPage(doc);
  watches.set(doc, watch);
  watch.listeners.add(listener);
  return () => {
    watch.listeners.delete(listener);
    if (watch.listeners.size > 0 || watches.get(doc) !== watch) return;
    watch.observer.disconnect();
    watches.delete(doc);
  };
}

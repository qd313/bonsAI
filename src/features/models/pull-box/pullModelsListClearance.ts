/**
 * Title: Keep a model row clear of the list's sticky column-header row and its bottom edge
 *
 * Purpose: The AI models list has a sticky "Pull / Model / Size ..." header row at its top. The Deck's
 * scroll-into-view treats that strip as free space and does nothing for a row that is already partly
 * inside the list, so going Up onto the first model with the list scrolled left 15 of the row's 35 px
 * behind the header (plan79-P79-M9-MODELS-BOX-AFTER.json, 2026-10-02). After a row's button takes the
 * ring, this measures the row against the header and scrolls the list itself.
 *
 * Used for: `PullModelsModal.tsx` (`focusRowCell`), through `useListHeaderClearance`.
 *
 * The bottom edge too (plan 109 lane PB, Deck 2026-12-01): Steam scrolls the ringed button into view, not
 * its row, so the row's 5 px of padding under the button stayed cut at the list's bottom edge. A pass
 * that finds the row clear of the header scrolls the list down by whatever of the row is below the edge.
 * `showEndAfterLastRow` is the other bottom scroll: when Down leaves the last model, from any button in its row (a
 * PC's row ends on its Move down arrow, not on a star), the list goes to its end so the quiet words after it show. They are for the ring on Done: coming Up from there onto a model, the
 * list goes back until its last model is on the bottom edge, or the words would keep the room of two models for as
 * long as the ring is near the end (plan 111, the four-rows bar).
 *
 * Does not: decide where the ring goes.
 *
 * How it works: the hook hands the screen a ref for the list, a ref for the header row and `clearForRow`.
 * `clearHeader` is one measured pass. `scheduleClearHeader` runs it now and again on the
 * next frame and 150 ms later, because Steam can put a scroll back right after a press (the same repeat
 * useDockClearanceOnFocus.ts makes); a pass that finds the row clear does nothing.
 */

import { useCallback, useEffect, useRef } from "react";

const ROW_SELECTOR = ".bonsai-pullmodels-table-row--data";
/** Repeat passes after the immediate one: the next frame, then Steam's own glide time. */
const REPEAT_DELAYS_MS = [150];

/** One pass. `first` is the first model row, which always belongs at the very top of the list. */
function clearHeader(list: HTMLElement, header: HTMLElement, target: HTMLElement, first: boolean): boolean {
  const row = target.closest<HTMLElement>(ROW_SELECTOR);
  if (!row) return false;
  if (first) {
    if (list.scrollTop === 0) return false;
    list.scrollTop = 0;
    return true;
  }
  const rows = list.querySelectorAll<HTMLElement>(ROW_SELECTOR);
  const pastLast = list.getBoundingClientRect().bottom - rows[rows.length - 1].getBoundingClientRect().bottom;
  if (pastLast > 0.5) list.scrollTop = Math.max(0, list.scrollTop - pastLast);
  const box = row.getBoundingClientRect();
  const hidden = header.getBoundingClientRect().bottom - box.top;
  if (hidden > 0) {
    if (list.scrollTop <= 0) return false;
    list.scrollTop = Math.max(0, list.scrollTop - hidden);
    return true;
  }
  // Below the bottom edge, by no more than the room above the row, so the row never goes under the header.
  const below = Math.min(box.bottom - list.getBoundingClientRect().bottom, -hidden);
  if (below <= 0.5) return false;
  list.scrollTop += below;
  return true;
}

/** Runs the pass now, on the next frame and again shortly after. Returns a function that cancels the repeats. */
function scheduleClearHeader(
  list: HTMLElement,
  header: HTMLElement,
  target: HTMLElement,
  first: boolean
): () => void {
  clearHeader(list, header, target, first);
  const pass = () => {
    // The ring may have moved on; a late pass for a row it left would fight the next one.
    if (target.ownerDocument.activeElement === target) clearHeader(list, header, target, first);
  };
  const raf = window.requestAnimationFrame(pass);
  const timers = REPEAT_DELAYS_MS.map((ms) => window.setTimeout(pass, ms));
  return () => {
    window.cancelAnimationFrame(raf);
    timers.forEach((t) => window.clearTimeout(t));
  };
}

export function useListHeaderClearance() {
  const listRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const cancelRef = useRef<(() => void) | null>(null);
  useEffect(() => () => cancelRef.current?.(), []);
  /** Call after a row's button takes the ring. `first` is the first model row. */
  const clearForRow = useCallback((target: HTMLElement, first: boolean) => {
    cancelRef.current?.();
    cancelRef.current =
      listRef.current && headerRef.current ? scheduleClearHeader(listRef.current, headerRef.current, target, first) : null;
  }, []);
  /**
   * The ring went from `from`, a stop in the list, to `to`. Down off the last model, whichever of its row's stops it
   * was: scroll the list to its end, so the words after the last row are in view. A move inside the list, or up out
   * of it (a list of one model), changes nothing.
   */
  const showEndAfterLastRow = useCallback((from: HTMLElement, to: Node | null) => {
    const list = listRef.current;
    const rows = list?.querySelectorAll(ROW_SELECTOR);
    if (!list || !rows?.length || !rows[rows.length - 1].contains(from)) return;
    if (to && (list.contains(to) || list.compareDocumentPosition(to) & Node.DOCUMENT_POSITION_PRECEDING)) return;
    cancelRef.current?.();
    list.scrollTop = list.scrollHeight;
  }, []);
  return { listRef, headerRef, clearForRow, showEndAfterLastRow };
}

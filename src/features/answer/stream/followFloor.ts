/**
 * Title: The floor under a writing answer
 *
 * Purpose: While the page follows a writing answer, the transcript is not allowed to get shorter for a
 * moment, so the browser never pulls the page back and the follow never has to bring it forward again.
 *
 * Used for: useStreamScrollPin.ts, at every look of the follow while an answer writes, and when it ends.
 *
 * Solves: The page moving back and forth while tokens arrive (reported 2026-12-10: "the scroll jitters and
 * flickers"). The follow keeps the newest line at the top of the question box, and the question box is the
 * last thing in the pane, so a page that follows sits at the very end of its range. A writing answer does
 * not only grow: it gets a little shorter each time text settles into its final shape (a half-written block
 * leaving its waiting chip, bold or a list or a table laid out for real, the waiting line going when the
 * first words come; on the Deck 2026-10-14 a few px about seven times in one answer, 2026-10-22 48 px and
 * back within half a second). A page at the end of its range that gets shorter is pulled back by the browser
 * at once, by exactly that much; when the text grew again the follow brought it forward. Each such pair was
 * one visible shake of everything on screen.
 *
 * Does not: Scroll anything, or decide whether the page is following (it is told). Does not hold a real
 * collapse open: more than FOLLOW_FLOOR_MAX_GAP_PX of room under the text means something was closed (an
 * opened turn, a long covered block), and the page closes up as it always did.
 *
 * How it works: the floor is the column's own `min-height`, kept on the element, so nothing has to be
 * remembered here and a rebuilt column simply starts without one.
 * 1. `keepFollowFloor()` reads the column's height and where its content ends. While the page follows, the
 *    floor is raised to the column's height whenever that grew; it is never lowered by a look.
 * 2. When the content then gets shorter, the column keeps its height: there is a little empty room under the
 *    text, above the question box, the pane's range does not change, and nothing on screen moves. The next
 *    lines fill the room, and the page moves again only once the text is past it.
 * 3. If the room is more than FOLLOW_FLOOR_MAX_GAP_PX, the floor is taken away in that same look.
 * 4. `releaseFollowFloor()` takes it away when the answer ends, in the commit that ends it.
 */

/** The most room the floor holds open under the text: well above any passing change measured (48.6 px, plan 97). */
const FOLLOW_FLOOR_MAX_GAP_PX = 120;

/**
 * One look of the follow at `column` (the transcript's column, the element the follow brings to the fold).
 * `following` is false while the person holds the page somewhere else: the floor is then left as it is.
 */
export function keepFollowFloor(column: HTMLElement, following: boolean): void {
  const box = column.getBoundingClientRect();
  const floor = parseFloat(column.style.minHeight) || 0;
  const last = column.lastElementChild;
  const written = last ? last.getBoundingClientRect().bottom - box.top : box.height;
  if (floor > 0 && floor - written > FOLLOW_FLOOR_MAX_GAP_PX) {
    column.style.minHeight = "";
    return;
  }
  if (following && box.height > floor) column.style.minHeight = `${box.height}px`;
}

/** The answer ended, or the follow is going away: `column` is as tall as its content again. */
export function releaseFollowFloor(column: HTMLElement | null): void {
  if (column && column.style.minHeight !== "") column.style.minHeight = "";
}

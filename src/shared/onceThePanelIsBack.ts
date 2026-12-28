/**
 * Title: Say something once a box is closed and the panel is back
 *
 * Purpose: A pop-up made in the moment a box closes is drawn on Steam's page, and Quick Access then slides over it: it
 * could be read for a tenth of a second (workshop:test-evidence/plan118-T5-ERRORS.json). Made with the panel open, the
 * same pop-up stands over the panel. So what a box has to say about its own end waits until the panel is back.
 *
 * Used for: the Delete chat and Rename chat boxes, the note box, the downloads box and the lowered-notes box.
 *
 * Solves: "Chat not deleted" and "Note saved" that nobody could read.
 *
 * Does not: Delay a pop-up of a box that stays open, such as a note that was not saved: that one is seen over the box.
 *
 * How it works: a plain timer of the plugin's own page. Closing a box rebuilds the plugin's screen, and the timer
 * outlives that, as the held question's does (heldAsk.ts).
 */

/** Quick Access is back about 0.3 seconds after a box began to close; the rest is slack for a busy Deck. */
export const PANEL_BACK_MS = 1000;

/** Call it as the box closes. */
export function onceThePanelIsBack(say: () => void): void {
  setTimeout(say, PANEL_BACK_MS);
}

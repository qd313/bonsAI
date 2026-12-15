/**
 * Title: The one reopening after bonsAI's own screenshot
 *
 * Purpose: "Close menu & take screenshot" closes the panel, and the person opens it again to ask about
 * that picture. This file answers one question for the suggestion-chip row: is this that reopening, and
 * has nothing been pressed since? Only then may the offer take the row at once and the ring be moved
 * onto it (board 10, tab 7, card B: the one written exception to "the row never changes under the
 * ring", docs/focus-graph.md).
 *
 * Used for: useScreenshotBrowser.ts (starts and settles the note around the capture, and mounts
 * `useOwnCaptureReopening` at the plugin's root, so presses on every tab are heard);
 * FreshScreenshotChip.tsx (asks `ownShotMayTakeRing`, and ends the note when the ring has moved).
 *
 * Solves: The capture starts before the panel closes and its answer arrives while the panel is closed,
 * and reopening may rebuild the plugin's whole screen. React state would be lost, so the note is one
 * value in this module, which outlives the panel.
 *
 * How it works:
 * 1. The press starts a note (waiting). The back end's answer adds the picture's file name; a failure
 *    ends the note.
 * 2. The reopening begins when the panel's page turns visible, or when the plugin's screen is built
 *    anew on a visible page, whichever the Deck does.
 * 3. The note ends by itself at the first of: the ring handed over (once), any press, touch or key since
 *    the reopening, the panel closing again, a failed capture, two minutes. There is no timer: an old
 *    note answers no.
 *
 * Does not: Move the ring, decide whether there is an offer (the permission and the Kids lock are
 * checked there), or store anything on disk. It holds a file name and a time, never the picture.
 *
 * Gotchas: The file name is compared, not the path: Steam's folder can be reached by two paths.
 * A thumb resting on a stick or a trackpad, and the Steam and Quick Access buttons themselves, reach the
 * page as button events too; they are not presses inside bonsAI and do not end the note.
 */
import { useEffect } from "react";

import { getUiDocument } from "../../shared/dpad/uiDocument";
import { FRESH_SCREENSHOT_WINDOW_MS } from "./freshScreenshot";

type Note = {
  startedAt: number;
  /** The picture's file name, once the back end has answered. */
  name: string | null;
  /** The reopening has begun. */
  reopened: boolean;
  /** The screen whose own building began the reopening; null when the page turning visible did. */
  openedBy: object | null;
};

/** Steam's GamepadButton numbers for a finger resting on a stick or pad (17, 18, 19, 21), Steam and "..." (27, 28). */
const NOT_A_PRESS = new Set([17, 18, 19, 21, 27, 28]);

let note: Note | null = null;
const listeners = new Set<() => void>();

function change(next: Note | null): void {
  if (note === next) return;
  note = next;
  listeners.forEach((fn) => fn());
}

/** The press on "Close menu & take screenshot", before the panel closes. */
export function startOwnCaptureReopening(now: number = Date.now()): void {
  change({ startedAt: now, name: null, reopened: false, openedBy: null });
}

/** The capture worked. Does nothing when the note has already ended (a press since the reopening). */
export function ownCaptureReopeningHasPicture(name: string): void {
  if (note) change({ ...note, name });
}

/** Over: the ring was handed on, something was pressed, or the capture failed. */
export function endOwnCaptureReopening(): void {
  change(null);
}

/** Whether the offer of this picture may take the row and the ring now. */
export function ownShotMayTakeRing(name: string, now: number = Date.now()): boolean {
  return Boolean(note?.reopened && note.name === name && now - note.startedAt <= FRESH_SCREENSHOT_WINDOW_MS);
}

export function subscribeOwnCaptureReopening(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/**
 * Hears the panel open, close and be pressed. Mounted once, at the plugin's root. The page is the
 * panel's own (uiDocument.ts), where every gamepad press arrives whatever holds the ring.
 */
export function useOwnCaptureReopening(): void {
  useEffect(() => {
    const doc = getUiDocument();
    const me = {};
    const begin = (openedBy: object | null) => {
      if (note && !note.reopened) change({ ...note, reopened: true, openedBy });
    };
    if (doc.visibilityState === "visible") begin(me);

    const onVisibilityChange = () => {
      if (doc.visibilityState === "visible") begin(null);
      else if (note?.reopened) endOwnCaptureReopening();
    };
    const onPress = (evt: Event) => {
      if (!note?.reopened) return;
      const button = (evt as CustomEvent<{ button?: number } | null>).detail?.button;
      if (evt.type === "vgp_onbuttondown" && button !== undefined && NOT_A_PRESS.has(button)) return;
      endOwnCaptureReopening();
    };
    const pressTypes = ["vgp_onbuttondown", "pointerdown", "keydown"];
    doc.addEventListener("visibilitychange", onVisibilityChange);
    pressTypes.forEach((type) => doc.addEventListener(type, onPress, true));
    return () => {
      doc.removeEventListener("visibilitychange", onVisibilityChange);
      pressTypes.forEach((type) => doc.removeEventListener(type, onPress, true));
      /* This screen was the reopening and it is gone: over. A screen from before the capture, replaced
         just after the page turned visible, leaves the note to the one that replaces it. */
      if (note?.reopened && note.openedBy === me) endOwnCaptureReopening();
    };
  }, []);
}

/**
 * Title: The half second after a confirm box is drawn, in which its acting button does nothing
 *
 * Purpose: Steam first puts the ring on the first button of a new box, which here is the one that acts (wipe,
 * remove, clear), and the box hands it to Cancel a moment later. An A in that gap confirmed the action
 * (plan 111, row P111-CONFIRM-GAP). For the first CONFIRM_GAP_MS after the box is really on screen the acting
 * button swallows A, OK, Enter and a tap: nothing is greyed or changed to the eye and the box stays. A press that
 * began inside the gap does not count either, however late it ends. Cancel and B are never held back.
 *
 * Used for: TwoButtonConfirmModal.tsx, for its acting button only.
 *
 * How it works: the clock starts at the box's second animation frame after it mounted (drawn and painted, not
 * merely asked for), with a timer as a backstop in case frames never run. A press is judged by when it began: A
 * counts from the moment Steam calls onOKButton; a tap or Enter counts from the pointer, mouse, touch or key going
 * down, kept until the click that ends it.
 *
 * Does not: move the ring, grey the button, or know what the action is.
 */
import { useCallback, useEffect, useRef } from "react";

/** How long after the box is on screen its acting button ignores presses, in milliseconds. */
export const CONFIRM_GAP_MS = 500;

/**
 * The half second in use. Only the tests change it: the test setup turns it off so the many tests that press a box's
 * action straight after drawing it (they test what the action does) keep working, and the one test of the half
 * second itself turns it on.
 */
export const confirmGap = { ms: CONFIRM_GAP_MS };

/** The timer that starts the clock if no animation frame ever runs (a hidden popup). */
const FRAME_BACKSTOP_MS = 1000;

/** A press start older than this belongs to some earlier press, not to the click now arriving. */
const STALE_PRESS_MS = 3000;

export type PressKind = "ok" | "click";

/**
 * Out: `begin`, to call when a tap, Enter or other press goes down on the acting button; and `allows(kind)`, which
 * says whether the press now being delivered may act.
 */
export function useConfirmGap(): { begin: () => void; allows: (kind: PressKind) => boolean } {
  const drawnAt = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    const start = () => {
      if (drawnAt.current === null) drawnAt.current = Date.now();
    };
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(start);
    });
    const backstop = window.setTimeout(start, FRAME_BACKSTOP_MS);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(backstop);
    };
  }, []);

  const begin = useCallback(() => {
    startedAt.current = Date.now();
  }, []);

  const allows = useCallback((kind: PressKind): boolean => {
    if (confirmGap.ms === 0) return true;
    const now = Date.now();
    const kept = startedAt.current;
    /* A click ends a press that went down earlier; Steam's A is delivered at the moment it goes down. */
    const began = kind === "click" && kept !== null && now - kept < STALE_PRESS_MS ? kept : now;
    startedAt.current = null;
    const ok = drawnAt.current !== null && began - drawnAt.current >= confirmGap.ms;
    /* A swallowed A may still be followed by the click that ends it: that click is the same press. */
    if (!ok && kind === "ok") startedAt.current = began;
    return ok;
  }, []);

  return { begin, allows };
}

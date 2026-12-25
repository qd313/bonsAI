/**
 * Title: The half second after a confirm box is drawn, in which its acting button does nothing
 *
 * Purpose: Steam first puts the ring on the first button of a new box, which here is the one that acts (wipe,
 * remove, clear), and the box hands it to Cancel a moment later. An A in that gap would confirm the action.
 * For the first CONFIRM_GAP_MS after the box is really on screen the acting
 * button swallows A, OK, Enter and a tap: nothing is greyed or changed to the eye and the box stays. A press that
 * began inside the gap does not count either, however late it ends. Cancel and B are never held back.
 *
 * Used for: TwoButtonConfirmModal.tsx, for its acting button only, and AllowCard.tsx, for Allow.
 *
 * How it works: the clock starts at the box's second animation frame after it mounted (drawn and painted, not
 * merely asked for), with a timer as a backstop in case frames never run. A press is judged by when it began: A
 * counts from the moment Steam calls onOKButton; a tap or Enter counts from the pointer, mouse, touch or key going
 * down, kept until the click that ends it. A press Steam marks as a repeat (`detail.is_repeat`), or a key with
 * `repeat` set, never acts, even after the half second, so an A held down from before the box cannot confirm it.
 * A caller that hands the highlight to its safe button itself passes how long that may take: the clock then starts
 * when the caller says the highlight arrived (`start`, its first call only), or after that long if it never says.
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

/** True when Steam marked the press it handed over as a repeat of one held down (`detail.is_repeat`, as leftEdge.ts reads it). */
function isRepeat(evt: unknown): boolean {
  return (evt as { detail?: { is_repeat?: unknown } } | null | undefined)?.detail?.is_repeat === true;
}

/**
 * In: nothing, or how long the hand-over of the highlight may take.
 * Out: `begin`, to call when a tap, Enter or other press goes down on the acting button; `allows(kind)`, which
 * says whether the press now being delivered may act; and `start`, for a caller that passed a wait.
 */
export function useConfirmGap(handOverMs?: number): {
  begin: (repeat?: boolean) => void;
  allows: (kind: PressKind, press?: unknown) => boolean;
  start: () => void;
} {
  const drawnAt = useRef<number | null>(null);
  const startedAt = useRef<number | null>(null);

  useEffect(() => {
    const start = () => {
      if (drawnAt.current === null) drawnAt.current = performance.now();
    };
    if (handOverMs !== undefined) {
      const never = window.setTimeout(start, handOverMs);
      return () => window.clearTimeout(never);
    }
    let frame = window.requestAnimationFrame(() => {
      frame = window.requestAnimationFrame(start);
    });
    const backstop = window.setTimeout(start, FRAME_BACKSTOP_MS);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(backstop);
    };
  }, []);

  /* The first word of the highlight's arrival counts, even after the wait ran out: a slow hand-over is still covered,
     and coming back to the button later starts nothing again. */
  const arrived = useRef(false);
  const start = useCallback(() => {
    if (arrived.current) return;
    arrived.current = true;
    drawnAt.current = performance.now();
  }, []);

  const repeating = useRef(false);

  /* `repeat`: the key going down is a repeat of one held; the click it makes is not a press of its own. */
  const begin = useCallback((repeat = false) => {
    repeating.current = repeat;
    startedAt.current = performance.now();
  }, []);

  const allows = useCallback((kind: PressKind, press?: unknown): boolean => {
    /* A repeat never acts, at any time: an A held down from before the box must not confirm it. */
    const held = kind === "ok" ? isRepeat(press) : repeating.current;
    repeating.current = false;
    if (held) return false;
    if (confirmGap.ms === 0) return true;
    const now = performance.now();
    const kept = startedAt.current;
    /* A click ends a press that went down earlier; Steam's A is delivered at the moment it goes down. */
    const began = kind === "click" && kept !== null && now - kept < STALE_PRESS_MS ? kept : now;
    startedAt.current = null;
    const ok = drawnAt.current !== null && began - drawnAt.current >= confirmGap.ms;
    /* A swallowed A may still be followed by the click that ends it: that click is the same press. */
    if (!ok && kind === "ok") startedAt.current = began;
    return ok;
  }, []);

  return { begin, allows, start };
}

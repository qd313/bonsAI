/**
 * Title: The page turn on a plain tab, drawn as a short hop and then a glide
 *
 * Purpose: On the six plain tabs (Search, Ollama, Settings, Permissions, Developer and About) the D-pad
 * walks a long list, and about one press in three or four turns the page by about a third of the pane.
 * useTabBodyFocusScroll.ts makes that turn in one write, so on the Deck it was a jump in a single frame.
 * This file draws the same jump as a movement. The page has already moved when the drawing starts; the
 * drawing only paints the tab's content where it was, or as far back as still keeps the ringed row inside
 * Steam's band (the "hop": the rest of the move shows at once), and slides it to its true place over
 * TAB_TURN_MS with the tab slide's own easing. Where the page ends, how far it moves and how often are
 * not changed by anything here.
 *
 * Used for: TabBodyFocusRoot.tsx makes one per tab body and hands it to useTabBodyFocusScroll.ts, which
 * calls `turned` after its write when the page really moved (and no row is being held in place), and
 * `settle` before it measures anything.
 *
 * Solves: The snap (plan 108a). The maintainer picked B on mock-up board 7, "a short hop, then a glide",
 * which is the step 0 script's `flipband` mode. Measured on the Deck's own screen with that script: Steam
 * added no move of its own after any of the 13 drawn page turns, and every drawing showed from the frame
 * the page moved (workshop:test-evidence/plan108a-P108A-M-PROBE.json); in the deciding side-by-side run,
 * 72 drawn page turns each ended exactly where the plain page ends, with no more slow frames than the plain
 * page and about 85 frames a second while drawing (plan108a-P108A-M-PAIRED-try2.json).
 *
 * Does not: Move the page, the ring, or anything Steam reads as a scroll: the drawing is a transform on
 * the tab body, never a change to `scrollTop`. Time anything from the plugin's own window: the plugin's
 * code runs in Steam's hidden page, whose frame callbacks and size watchers are not the panel's (plan
 * 108a's rule 3), so there is no requestAnimationFrame and no ResizeObserver here. The drawing starts on
 * the pane's own `scroll` event, which the panel's page sends before it paints the frame the page moved
 * in, and it is drawn by the element's own animate(). The one timer is the give-up when no `scroll` event
 * comes. Draw anything while motion is held (tabMotionHeld in tabGlide.ts): Steam's Reduce Motion, or a
 * game running in the plugin's lighter mode, where this drawing cost about 9.7 frames a second against the
 * 5 allowed (plan108a-P108A-M-GAME.json). Keep anything once it ends: the drawing has no fill.
 *
 * How it works:
 *   1. `turned(pane, movedBy, row)`: a move shorter than TAB_TURN_MIN_PX, held motion, or a tab body with
 *      no animate() (jsdom has none) draws nothing. Otherwise the start is worked out now, from the row
 *      and the band in screen y after the move (`turnKeyframes`), and one listener waits, in the capture
 *      phase, for the pane's next `scroll` event; after SCROLL_WAIT_MS with none it is removed.
 *   2. On that event the tab body's root draws: `root.animate(keyframes, { duration, easing })`.
 *   3. `settle()` cancels a running drawing, so the page shows its true place at once, and removes a
 *      listener still waiting. The scroll code calls it first in every landing and every hold, so no box
 *      is ever measured mid-slide; TabBodyFocusRoot calls it when the tab body goes away.
 *
 * Gotchas: A box read while a drawing runs is the drawn box (getBoundingClientRect counts the transform),
 * which is why `settle()` must come before any measurement. A root drawn lower (a Down press) makes the
 * pane's scroll range longer by up to the drawn start for as long as the drawing runs; the hop keeps the
 * ringed row inside Steam's band, so Steam's own scroll has no reason to use that room.
 */
import { TAB_GLIDE_EASE, tabMotionHeld } from "./tabGlide";
import type { TabBodyTurnMotion, TabBodyTurnRow } from "../../shared/dpad/useTabBodyFocusScroll";

/** How a page turn is drawn: the whole move as a glide, a hop then a glide, a fade, or a blur (board 7's options). */
export type TabTurnLook = "glide" | "hop-glide" | "fade" | "blur";

/** The look the maintainer picked (B, "a short hop, then a glide"). A constant, not a setting. */
export const TAB_TURN_LOOK: TabTurnLook = "hop-glide";
/** How long the glide takes: the tab slide's 180 ms (tabGlide.ts), the length of the pick. */
export const TAB_TURN_MS = 180;
/** A page move shorter than this is not drawn (the step 0 script's own floor). */
export const TAB_TURN_MIN_PX = 20;
/** How long `turned` waits for the pane's `scroll` event before it gives up and draws nothing. */
const SCROLL_WAIT_MS = 100;

/**
 * The drawing for a page that moved by `movedBy` px (positive: the page went down, its content up). The
 * glides start at `translateY(start)`, the content drawn where it was before the move, and end at 0. For
 * "hop-glide" the start is clamped so the ringed row, drawn there, stays inside the band: its top not above
 * `bandTop` and its bottom not below `bandBottom`, all in screen y after the move (the step 0 script's sum).
 */
function turnKeyframes(look: TabTurnLook, movedBy: number, row: TabBodyTurnRow): Keyframe[] {
  if (look === "fade") return [{ opacity: 0.5 }, { opacity: 1 }];
  if (look === "blur") return [{ filter: "blur(3px)" }, { filter: "blur(0px)" }];
  const start =
    look === "glide"
      ? movedBy
      : Math.max(Math.min(0, row.bandTop - row.top), Math.min(Math.max(0, row.bandBottom - row.bottom), movedBy));
  return [{ transform: `translateY(${start}px)` }, { transform: "translateY(0px)" }];
}

/**
 * One tab body's page-turn drawing. `body` returns the tab body's root (the element drawn on), or null once
 * it is gone; `look` is TAB_TURN_LOOK except in tests.
 */
export function createTabTurnMotion(body: () => HTMLElement | null, look: TabTurnLook = TAB_TURN_LOOK): TabBodyTurnMotion {
  let running: Animation | null = null;
  /** Removes the listener still waiting for a `scroll` event, and its give-up timer. */
  let stopWaiting: (() => void) | null = null;

  const settle = (): void => {
    stopWaiting?.();
    const drawing = running;
    running = null;
    if (drawing) {
      try {
        drawing.cancel();
      } catch {
        /* Already gone with its element: nothing left to show. */
      }
    }
  };

  const turned = (pane: HTMLElement, movedBy: number, row: TabBodyTurnRow): void => {
    settle();
    if (Math.abs(movedBy) < TAB_TURN_MIN_PX || tabMotionHeld()) return;
    const root = body();
    if (!root || typeof root.animate !== "function") return;
    const keyframes = turnKeyframes(look, movedBy, row);
    const onScroll = () => {
      stop();
      const drawing = root.animate(keyframes, { duration: TAB_TURN_MS, easing: TAB_GLIDE_EASE });
      running = drawing;
      const done = () => {
        if (running === drawing) running = null;
      };
      drawing.onfinish = done;
      drawing.oncancel = done;
    };
    const timer = setTimeout(() => stop(), SCROLL_WAIT_MS);
    const stop = () => {
      pane.removeEventListener("scroll", onScroll, true);
      clearTimeout(timer);
      if (stopWaiting === stop) stopWaiting = null;
    };
    pane.addEventListener("scroll", onScroll, true);
    stopWaiting = stop;
  };

  return { settle, turned };
}

/**
 * Title: Smooth stream reveal hook
 * Purpose: Reveal streamed assistant tokens at a capped prose rate with fence burst after close.
 * Used for: MainTab live answer bubble while background Ask polls partial_response.
 * Solves: Blocky token jumps during streaming without delaying the final settle (it snaps to the full text on done), and
 * without costing the panel its frame rate: the text moves on the answer's beat (streamBeat.ts),
 * about 9 times a second, not on every frame -- every frame it moved was a frame the Deck had to
 * redraw while the model held the graphics chip (about 20 frames a second instead of about 55). And
 * a new text that is not the last one plus more letters never takes the answer off the screen.
 * Does not: Parse markdown fences — see streamMarkdownPrepare and splitResponseIntoChunks.
 */
import { useEffect, useRef, useState } from "react";
import { didNonSpoilerFenceJustClose, settleRevealCut } from "./streamMarkdownPrepare";
import { STREAM_BEAT_MS } from "./streamBeat";
import { streamPace } from "./streamPace";

type UseSmoothStreamRevealArgs = {
  targetText: string;
  enabled: boolean;
  done: boolean;
};

/** Slowest reveal, so a couple of trailing characters still animate rather than snapping. */
const PROSE_RATE_MIN = 40;
/**
 * Beats to keep the loop alive after catching up — about one poll interval, so a partial that
 * drains early is still being revealed when the next one lands. Bounded on purpose: an
 * unconditional reschedule never terminates, which spins forever under test fake timers.
 */
const IDLE_COAST_BEATS = 2;
/** After a non-spoiler fence closes, reveal backlog at this multiple. */
const FENCE_BURST_RATE_MULTIPLIER = 3;
/** How long that burst lasts: 0.75 s. */
const FENCE_BURST_BEATS = Math.round(750 / STREAM_BEAT_MS);

/**
 * Spend about one poll interval draining whatever has arrived. A rate derived from the backlog scales
 * itself (a fast host drains a big backlog quickly, a slow one trickles), where a hard chars/s ceiling
 * falls permanently behind a fast LAN GPU (~40 tok/s) and the remainder lands in one frame at the end.
 * Pacing it just over `BACKGROUND_STREAM_POLL_MS` (150 ms) keeps the reveal from sprinting to the end of
 * a partial and then idling until the next poll, which is a startup hitch on the Deck after the first
 * ~6-7 words. The number is 0.18 s for the AI on the Deck and 0.12 s with the AI on a PC, where text
 * arrives faster (streamPace.ts).
 */
function proseRevealRate(backlog: number): number {
  return Math.max(PROSE_RATE_MIN, backlog / streamPace().drainSeconds);
}

function sharedStartLength(a: string, b: string): number {
  const n = Math.min(a.length, b.length);
  let i = 0;
  while (i < n && a.charCodeAt(i) === b.charCodeAt(i)) i += 1;
  return i;
}

/* Blank lines in front of the first word. Nothing draws them, and the back end's live text starts with one at one moment
   and without it at the next: its cover puts one there, and it goes whenever a line at the end is held back. */
const BLANK_LINES_IN_FRONT = /^(?:[ \t]*\n)+/;

/**
 * Where the reveal goes on from when the new text is not the shown one plus more letters: a start of the NEW text, as far
 * as the two agree with the blank lines in front left out. With words on screen and nothing agreed (they turned out to be
 * hidden from the first letter), the new text's first cover or letter: going back to nothing took the whole answer box off
 * the screen for a beat, and with it the ring and any cover a person had opened.
 */
function restartCut(shown: string, target: string): number {
  const blank = BLANK_LINES_IN_FRONT.exec(target)?.[0].length ?? 0;
  const words = shown.replace(BLANK_LINES_IN_FRONT, "");
  const agreed = sharedStartLength(words, target.slice(blank));
  return settleRevealCut(target, blank + (agreed || (words.trim() ? 1 : 0)));
}

/**
 * Reveals streamed assistant text at a steady rate so polls feel continuous, one
 * step per beat. Snaps to full target when streaming ends. Fence body bursts at ~3×
 * after close.
 */
export function useSmoothStreamReveal({
  targetText,
  enabled,
  done,
}: UseSmoothStreamRevealArgs): string {
  const [displayText, setDisplayText] = useState("");
  const displayRef = useRef("");
  const targetRef = useRef(targetText);
  const prevTargetRef = useRef(targetText);
  const timerRef = useRef<number | null>(null);
  const lastTsRef = useRef<number | null>(null);
  const burstTicksRef = useRef(0);
  const idleTicksRef = useRef(0);

  const ensureTicking = () => {
    if (!enabled || done) return;
    if (timerRef.current != null) return;
    if (targetRef.current.length <= displayRef.current.length) return;
    lastTsRef.current = performance.now();
    idleTicksRef.current = 0;
    const tick = () => {
      const now = performance.now();
      const dt = Math.max(0, (now - (lastTsRef.current ?? now)) / 1000);
      lastTsRef.current = now;
      const target = targetRef.current;
      const cur = displayRef.current;
      const backlog = target.length - cur.length;
      if (backlog <= 0) {
        /*
         * Coast briefly instead of tearing the loop down on the first caught-up beat. Exiting
         * immediately meant the next partial had to wait for a React round trip before any
         * character moved, so draining a partial faster than the 150ms poll showed a visible pause
         * — the other half of the startup hitch. Coasting spans that gap; parking after it keeps
         * the loop finite, which an unconditional reschedule was not.
         */
        idleTicksRef.current += 1;
        if (idleTicksRef.current > IDLE_COAST_BEATS) {
          timerRef.current = null;
          return;
        }
        timerRef.current = window.setTimeout(tick, STREAM_BEAT_MS);
        return;
      }
      idleTicksRef.current = 0;
      const baseRate = proseRevealRate(backlog);
      const bursting = burstTicksRef.current > 0;
      const rate = bursting ? baseRate * FENCE_BURST_RATE_MULTIPLIER : baseRate;
      const step = Math.max(1, Math.floor(rate * dt) || 1);
      // Never half a fence marker, never part of a finished spoiler cover (settleRevealCut).
      const merged = target.slice(0, settleRevealCut(target, cur.length + step));
      displayRef.current = merged;
      setDisplayText(merged);
      if (bursting) burstTicksRef.current -= 1;
      timerRef.current = window.setTimeout(tick, STREAM_BEAT_MS);
    };
    timerRef.current = window.setTimeout(tick, STREAM_BEAT_MS);
  };

  useEffect(() => {
    const prev = prevTargetRef.current;
    if (didNonSpoilerFenceJustClose(prev, targetText)) {
      burstTicksRef.current = FENCE_BURST_BEATS;
    }
    prevTargetRef.current = targetText;
    targetRef.current = targetText;

    if (!enabled) {
      displayRef.current = targetText;
      setDisplayText(targetText);
      return;
    }
    if (done) {
      displayRef.current = targetText;
      setDisplayText(targetText);
      burstTicksRef.current = 0;
      return;
    }
    if (!targetText) {
      displayRef.current = "";
      setDisplayText("");
      return;
    }
    /*
     * A snapshot is not always the last one plus more letters. The back end's live spoiler cover
     * rewrites text already sent -- it wraps a sentence in a ```bonsai-spoiler fence once a
     * protected name arrives, moves that fence's closer as the sentence grows, and takes back a
     * word that could still become a name. Appending the new snapshot from the old length would
     * splice the two ("When fight" + "-spoiler\nWhen fighting the Soul Master…"): the opener
     * would be eaten, the name read in plain text for up to 9 s on the Deck, and the closer, left
     * over, would open a "Code block incoming…" chip. So
     * whenever the shown text is no longer the start of the new snapshot, fall back to the part
     * both agree on (restartCut) and reveal the rest from there.
     */
    const shown = displayRef.current;
    if (!targetText.startsWith(shown)) {
      const agreed = targetText.slice(0, restartCut(shown, targetText));
      displayRef.current = agreed;
      setDisplayText(agreed);
    }
    // Critical: restart the beat when new partials arrive after display caught up.
    ensureTicking();
  }, [targetText, enabled, done]);

  useEffect(() => {
    if (!enabled || done) {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      lastTsRef.current = null;
      return;
    }
    ensureTicking();
    return () => {
      if (timerRef.current != null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      lastTsRef.current = null;
    };
  }, [enabled, done]);

  if (!enabled) return targetText;
  if (done) return targetText;
  return displayText;
}

export { FENCE_BURST_RATE_MULTIPLIER };

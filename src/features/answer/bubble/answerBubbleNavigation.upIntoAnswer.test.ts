/**
 * Title: Up into an answer from below ends clear of the dock after Steam's glide
 *
 * Purpose: Walk Up into an answer from the row under it, on fake timers, let Steam glide the panel a moment
 * after the press, and check that the box the walk landed on is still wholly in the band: an answer whose last
 * section holds a spoiler cover, and older open answers with short last sections. Each block below says what
 * it pins.
 *
 * Used for: the entry from below (focusLastAnswerChunk), the Up step into a section with a cover
 * (stepUpIntoSection, answerBubbleCoverUp.ts) and the dock lift that leaves answer sections to the walk
 * (useDockClearanceOnFocus.ts).
 *
 * Solves: a box the walk placed correctly that Steam's later glide left under the dock.
 *
 * Does not: prove which of Steam's moves the Deck made (it proves the landing is put back after any glide that
 * leaves it under the dock, which is what the Deck check looks at); model the dock's own contents.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  DECK_SCREEN,
  GEO_ANSWER,
  PANE_TOP,
  WALK_DOCKS,
  WALK_RULES,
  resetDeckAnswerWalk,
  shapedAnswer,
  steamBubbleGlide,
  type AnswerShape,
} from "../../../test-harness/deckAnswerWalk";

beforeEach(() => {
  resetDeckAnswerWalk();
  vi.useFakeTimers();
});
afterEach(() => {
  vi.useRealTimers();
});

// Up from the rating row onto a last section that holds a spoiler cover ends clear of the dock.
// On the Deck's own screen, Down to "Mark reply helpful" and Up once put the ring on the answer's last section (109
// px, a spoiler cover at its top and a paragraph under it) at y 240 to 349 with the dock at 330: its last line
// wholly under the dock, the one before cut by 5 px. The walk placed the section as it landed, but Steam glides the
// whole answer a moment later (its bottom 80 px above the pane's bottom), and for a section holding a cover nothing
// put it back: the after-glide passes ran only for a section with no cover. The dock top here is the Deck's 330, a
// status note under the question box having made the dock taller than before.
{
  /** The dock's top in the free-play run (details slot from y 331). */
  const DOCK_TOP = 330;
  /** The pane's scroll position with the ring on "Mark reply helpful" in that run. */
  const ON_HELPFUL = 1281;

  describe.each(WALK_RULES)("Up from the rating row on the Deck's own screen, Steam scroll rule: %s", (rule) => {
    it("the last section ends at or above the dock once Steam's glide is over, its top still on screen", () => {
      const a = shapedAnswer(GEO_ANSWER, rule, DOCK_TOP, DECK_SCREEN);
      const last = a.stops[6]!;
      a.pane.scrollTop = ON_HELPFUL;

      expect(a.enterFromBelow()).toBe(true);
      expect(a.label(document.activeElement)).toBe("section7"); // its box first: text runs on under its cover
      steamBubbleGlide(a.bubble, a.pane, DECK_SCREEN.paneTop, DECK_SCREEN.paneBottom);
      vi.advanceTimersByTime(1000);

      expect(a.bottom(last)).toBeLessThanOrEqual(DOCK_TOP);
      expect(a.top(last)).toBeGreaterThanOrEqual(DECK_SCREEN.paneTop);

      // The walk Up goes on as before: the cover at the section's top, then the section above.
      expect(a.up()).toBe(true);
      expect(a.label(document.activeElement)).toBe("cover3");
      expect(a.up()).toBe(true);
      expect(a.label(document.activeElement)).toBe("section6");
    });

    it("Up inside the answer onto a section with a cover is put back the same way after a glide", () => {
      const a = shapedAnswer(GEO_ANSWER, rule, DOCK_TOP, DECK_SCREEN);
      const sixth = a.stops[5]!;
      a.pane.scrollTop = ON_HELPFUL;
      a.enterFromBelow();
      vi.advanceTimersByTime(1000);
      a.up(); // cover 3
      vi.advanceTimersByTime(1000);

      expect(a.up()).toBe(true);
      expect(a.label(document.activeElement)).toBe("section6");
      // Whatever glide comes after, under the dock by a line: the after-glide pass lifts it back.
      a.pane.scrollTop -= Math.max(0, DOCK_TOP + 20 - a.bottom(sixth));
      vi.advanceTimersByTime(1000);

      expect(a.bottom(sixth)).toBeLessThanOrEqual(DOCK_TOP + 4);
      expect(a.top(sixth)).toBeGreaterThanOrEqual(DECK_SCREEN.paneTop - 1);
    });
  });
}

// A box Up lands on, coming into an answer from below, stays clear of the dock after Steam's glide.
// Walking Up into an older open answer from its Read aloud row, the last section ("You gotta punish...", 30 px) took
// the ring 0% visible, at y 336 to 366 behind the question box, and the next Up left the section above it 67% behind
// the dock. Walking Down the same section showed.
// The walk places a box as it lands, but Steam glides the panel a moment after the press, and the dock lift leaves
// answer sections to the walk, so nothing put the box back. The glide is modelled here as the Deck measured it
// (revealBelowDock's note in answerBubbleBandGeometry.ts): the whole answer bubble scrolled "nearest", which for a bubble taller than the pane puts its bottom on the pane's
// bottom, under the dock. Then the timers run, as a second on the Deck would, and the box must be wholly in the band,
// with each of the harness's own glide rules too and both dock heights.
{

  const PANE_BOTTOM = 366;

  /** The Deck's older answer: two short sections, then the 30 px last one. */
  const OLDER_ANSWER: AnswerShape = {
    sections: [[300, 420], [428, 560], [568, 598]],
    covers: [],
    start: 0,
  };

  describe.each(WALK_DOCKS)("Up into an answer from below, dock at y %i", (dockTop) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("the last section, then the one above it, end wholly clear of the dock once Steam's glide is over", () => {
        const a = shapedAnswer(OLDER_ANSWER, rule, dockTop);
        const inBand = (el: HTMLElement) => a.top(el) >= PANE_TOP - 1 && a.bottom(el) <= dockTop + 4;
        /* Steam's late glide: the bubble "nearest", its bottom on the pane's bottom. */
        const bubbleGlide = () => {
          const over = a.bottom(a.bubble) - PANE_BOTTOM;
          if (a.bottom(a.bubble) - a.top(a.bubble) > PANE_BOTTOM - PANE_TOP || over > 0) a.pane.scrollTop += over;
        };
        // The ring is on the Read aloud row under the answer; the answer's end sits just above it.
        a.pane.scrollTop = OLDER_ANSWER.sections[2]![1] - dockTop + 40;

        expect(a.enterFromBelow()).toBe(true);
        expect(a.label(document.activeElement)).toBe("section3");
        bubbleGlide();
        vi.advanceTimersByTime(1000);
        expect(inBand(a.stops[2]!)).toBe(true);

        expect(a.up()).toBe(true);
        expect(a.label(document.activeElement)).toBe("section2");
        bubbleGlide();
        vi.advanceTimersByTime(1000);
        expect(inBand(a.stops[1]!)).toBe(true);
      });
    });
  });
}

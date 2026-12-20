/**
 * Title: Sections taller than the screen: entering, leaving and reading them with the D-pad
 *
 * Purpose: Walk answers that hold a section taller than the band on the Deck's numbers: going Up into one shows
 * its bottom edge, Up onto one never leaves a sliver of it at the top, Up from its first underlined word shows
 * its start, reading one neither loops nor jumps past its middle, and the last scroll stops at the section's
 * end. Each block below says what it pins.
 *
 * Used for: the answer walk's landing and scroll steps (answerBubbleNavigation.ts, answerBubbleBandGeometry.ts)
 * and the dock lift that leaves an answer's sections alone (useDockClearanceOnFocus.ts).
 *
 * Solves: a tall section shown by neither edge, a sliver at the top, a loop through a deep cover, and a last
 * scroll that runs a whole press past the end.
 *
 * Does not: prove the ring moves on the device (answerBubbleNavigation.ringFollowsScroll.test.ts); cover the
 * no-game screen for the tall-section-from-word case, where no section was taller than the room.
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  DEEP_COVER,
  PANE_TOP,
  TALL_348,
  TALL_348_BETWEEN,
  TALL_446,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  resetDeckAnswerWalk,
  shapedAnswer,
  walkAnswer,
  type AnswerShape,
  type SteamScrollRule,
} from "../../../test-harness/deckAnswerWalk";

beforeEach(resetDeckAnswerWalk);

// Going Up into a section taller than the band shows its bottom edge.
// With a game running the band was y 124 to 330 (206 px) and the answer had one 348 px section. Going Up into it from
// below it landed at y 66 to 414: the top 58 px under the header and the bottom 84 px under the dock, so neither edge
// showed and the rig read it 33% visible behind the question box. Now the walk shows its bottom edge just above the
// dock, to read the section from its end; Down entering it already showed its top edge.
// Built the way the Deck behaves: the pane runs y 88 to the dock at y 294 (a 206 px band), a press that only scrolls
// moves the panel 80 px, and Steam's own glide is applied after every press under three rules and under none, except
// to a stop taller than the band, which got none on the Deck.
{
  describe.each([
    ["one 348 px box", TALL_348],
    ["a 348 px box between two short ones", TALL_348_BETWEEN],
  ])("%s in a 206 px band (dock at y 294)", (_name, shape) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("Down shows the top edge on entering it, Up from below shows the bottom edge", () => {
        const a = shapedAnswer(shape, rule, 294);
        expect(a.enterFromAbove()).toBe(true);
        const tallIndex = shape.sections.findIndex(([top, bottom]) => bottom - top > 206);

        const down = walkAnswer(a, "down");
        expect(down.yielded).toBe(true);
        expect(down.problems).toEqual([]);
        expect(down.stops).toContain(`section${tallIndex + 1}`);

        // Ring comes from the row below the answer: the panel is at the answer's end.
        a.pane.scrollTop = shape.sections[shape.sections.length - 1]![1] - 294 + 8;
        expect(a.enterFromBelow()).toBe(true);
        const up = walkAnswer(a, "up");
        if (process.env.WALK_DEBUG) console.log("UP  ", rule, up.presses.join(" > "), JSON.stringify(up.problems));
        expect(up.yielded).toBe(true);
        expect(up.problems).toEqual([]);
        expect(up.stops).toContain(`section${tallIndex + 1}`);
      });

      it("the Up landing on the tall box shows its bottom edge, whatever the panel was doing", () => {
        const a = shapedAnswer(shape, rule, 294);
        const tallIndex = shape.sections.findIndex(([top, bottom]) => bottom - top > 206);
        const last = shape.sections.length - 1;
        a.pane.scrollTop = shape.sections[last]![1] - 294 + 8;
        expect(a.enterFromBelow()).toBe(true);
        // Walk Up until the ring first lands on the tall box.
        for (let i = 0; i < 12 && a.stops.indexOf(document.activeElement as HTMLDivElement) !== tallIndex; i += 1) {
          expect(a.up()).toBe(true);
        }
        const tall = a.stops[tallIndex]!;
        expect(document.activeElement).toBe(tall);

        expect(a.bottom(tall)).toBeLessThanOrEqual(294 + 4);
        expect(a.bottom(tall)).toBeGreaterThan(PANE_TOP);
      });
    });
  });

  /*
   * The Deck's own case (plan77-BLOCK2-GAME.json): the ring comes up into the tall box from the row below
   * while the panel is NOT at the answer's end, so the box's top is 58 px under the header and its bottom
   * 84 px under the dock. Neither edge showed.
   */
  describe.each(WALK_RULES)("Up into a 348 px box with the panel part way down, Steam scroll rule: %s", (rule) => {
    it("brings its bottom edge just above the dock", () => {
      const a = shapedAnswer(TALL_348, rule, 294);
      a.pane.scrollTop = 250; // the box spans y 50 to 398: top under the header, bottom under the dock
      expect(a.top(a.stops[0]!)).toBe(50);

      expect(a.enterFromBelow()).toBe(true);

      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.bottom(a.stops[0]!)).toBeLessThanOrEqual(294 + 4);
      expect(a.bottom(a.stops[0]!)).toBeGreaterThanOrEqual(294 - 4);
    });
  });
}

// Up onto a section taller than the screen never leaves just a sliver of it showing at the top.
// A section taller than the room above the dock is entered going Up from its end: the walk brings its bottom edge to
// the dock so it is read upward (`revealTallFromItsEnd`). That only ever scrolled when the end was hidden behind the dock. A tall section whose
// end sat above the dock, the usual shape when the section below has been read from its top and the panel stands just
// past the tall one, was left where it was: 1 to 8 px of it showing under the header, the ring on it. Now an end that
// sits more than 4 px above the dock is brought down to the dock too (never past scrollTop 0), so the last lines show
// above the dock.
// Built the way the Deck is: the no-game pane (88 to 454, dock 290) and the game's page (128 to 534, dock 330), a
// 400 px section above a short one, Steam's scroll under each modelled rule with its top margin on, and a bounded
// whole walk over two tall sections. Up from the first word inside a tall section is not changed here (its top goes
// to the pane top).
{
  const SCREENS = [
    { name: "no game (pane 88 to 454, dock 290)", paneTop: 88, paneBottom: 454, dockTop: 290 },
    { name: "a game running (pane 128 to 534, dock 330)", paneTop: 128, paneBottom: 534, dockTop: 330 },
  ];

  describe.each(SCREENS)("Up onto a 400 px section, $name", (screen) => {
    const { paneTop, dockTop } = screen;
    /** A 400 px section above a short one, the panel set so the tall one's bottom is `endAt` y. */
    const build = (rule: (typeof WALK_RULES)[number], endAt: number, tallTop = 300) => {
      const a = deckAnswer([[tallTop, tallTop + 400], [tallTop + 400, tallTop + 460]], tallTop + 400 - endAt, rule, {
        dockTop,
        paneTop,
        paneBottom: screen.paneBottom,
        steamTopMargin: true,
      });
      a.land(a.stops[1]!); // Steam's glide and the lift may move the panel; the test then sets it back
      a.pane.scrollTop = tallTop + 400 - endAt;
      return a;
    };
    const end = (a: ReturnType<typeof build>) => a.bottom(a.stops[0]!);

    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it.each([5, 12, 60, 150])("its end %i px under the header comes down to the dock", (under) => {
        const a = build(rule, paneTop + under);
        const before = a.bottom(a.stops[0]!);
        expect(before).toBe(paneTop + under); // the sliver or short stretch showing, as in the roadmap entry

        expect(a.up()).toBe(true);
        expect(document.activeElement).toBe(a.stops[0]);
        expect(end(a)).toBeGreaterThanOrEqual(dockTop - 8);
        expect(end(a)).toBeLessThanOrEqual(dockTop + 4);
      });
    });

    it("leaves an end already at the dock where it is", () => {
      const a = build(undefined, dockTop);
      const st = a.pane.scrollTop;
      expect(a.up()).toBe(true);
      expect(a.pane.scrollTop).toBe(st);
    });

    it("an end hidden behind the dock is still brought up to it (the older rule, unchanged)", () => {
      const a = build(undefined, dockTop + 70);
      expect(a.up()).toBe(true);
      expect(end(a)).toBe(dockTop);
    });

    it("never scrolls past the top of the page: with 5 px to give it moves 5 px, however far the end is from the dock", () => {
      const bottom = dockTop - 10; // page coordinates, so the page's first 5 px are all there is to scroll back
      const a = deckAnswer([[bottom - 280, bottom], [bottom, bottom + 60]], 5, undefined, {
        dockTop,
        paneTop,
        paneBottom: screen.paneBottom,
      });
      a.land(a.stops[1]!);
      a.pane.scrollTop = 5;
      expect(a.bottom(a.stops[0]!)).toBe(bottom - 5);
      expect(a.up()).toBe(true);
      expect(a.pane.scrollTop).toBe(0);
    });
  });

  /** Two sections each taller than the room, then a short one: walked Up from the row under the answer. */
  const TWO_TALL: AnswerShape = {
    sections: [[300, 580], [580, 860], [860, 930]],
    covers: [],
    start: 640,
  };

  describe.each(SCREENS)("a whole walk Up through two tall sections, $name", (screen) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("lands each tall section end first, visits every stop once, and ends", () => {
        const a = shapedAnswer(TWO_TALL, rule, screen.dockTop, {
          paneTop: screen.paneTop,
          paneBottom: screen.paneBottom,
          steamTopMargin: true,
        });
        expect(a.enterFromBelow()).toBe(true);
        const first = a.label(document.activeElement);
        expect(first).toBe("section3");

        const up = walkAnswer(a, "up", 40);
        expect(up.yielded).toBe(true);
        expect(up.problems).toEqual([]);
        expect(up.landings).toEqual(["section3", "section2", "section1"]);
        // Bounded: no section is read for ever, the walk is a handful of presses.
        expect(up.presses.length).toBeLessThan(30);
      });
    });
  });
}

// Up from the first underlined word of a section taller than the screen shows its start.
// With a game running (page 534 high, pane 128 to 534, dock 330, room 202) the long Zhukov paragraph was one section
// 525 px tall with five underlined words. Down onto it left its top exactly at the pane top (128.5, scrollTop 220):
// 38% showing. Up from its first word onto the same section did not move the panel: it stayed at 229.1 to 754.1 with
// 99 px of earlier content above it and only 100.9 px (19%) showing, 424 px under the dock. Up is meant to be Down
// reversed, so the landing is now placed the way Down places it: a section taller than the room has its top brought
// to the pane top.
// Built the way the Deck is: the game's pane, a 525 px section with five 15 px words at the page heights worked out
// from the Deck's scrollTops, a 45 px section after it, Steam's scroll under each modelled rule with its top margin
// on, and a bounded walk. A tall section entered from below is the one above (Going Up into a section taller than
// the band).
{
  const PANE_TOP = 128;
  const DOCK_TOP = 330;
  const SECTION: [number, number] = [349, 874];
  const WORDS = [363, 438, 604, 694, 754]; // page tops of the five 15 px words, read off the Deck's scrollTops

  function zhukov(rule: SteamScrollRule | undefined, steamTopMargin: boolean, liftScrollsToEnd = true) {
    const a = deckAnswer([SECTION, [874, 919]], 88, rule, {
      dockTop: DOCK_TOP,
      paneTop: PANE_TOP,
      paneBottom: 534,
      steamTopMargin,
      liftScrollsToEnd,
    });
    const words = WORDS.map((top) => a.word(a.stops[0]!, [top, top + 15]));
    const name = (el: Element | null) => {
      const w = words.indexOf(el as HTMLElement);
      if (w >= 0) return `word${w + 1}`;
      const s = a.stops.indexOf(el as HTMLDivElement);
      return s >= 0 ? `section${s + 1}` : "other";
    };
    const ring = () => document.activeElement as HTMLElement;
    /** The share of the section between the pane top and the dock, as a whole percent. */
    const shown = () => {
      const s = a.stops[0]!;
      const seen = Math.max(0, Math.min(a.bottom(s), DOCK_TOP) - Math.max(a.top(s), PANE_TOP));
      return Math.round((100 * seen) / (a.bottom(s) - a.top(s)));
    };
    return { ...a, words, name, ring, shown };
  }

  describe.each(WALK_RULES)("the Zhukov answer in the game's pane, Steam scroll rule: %s", (rule) => {
    describe.each([true, false])("Steam's top margin modelled: %s", (margin) => {
      it("Down onto the section puts its top at the pane top (the Deck: 128.5, 38% showing)", () => {
        const a = zhukov(rule, margin);
        expect(a.enterFromAbove()).toBe(true);
        expect(a.name(a.ring())).toBe("section1");
        expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(PANE_TOP - 1);
        expect(a.top(a.stops[0]!)).toBeLessThanOrEqual(PANE_TOP + 1);
        expect(a.shown()).toBeGreaterThanOrEqual(38);
      });

      it("Up from the first word onto the section puts its top at the pane top too, at least as much showing as Down", () => {
        const a = zhukov(rule, margin);
        a.enterFromAbove();
        expect(a.down()).toBe(true); // the first word
        expect(a.name(a.ring())).toBe("word1");

        expect(a.up()).toBe(true);
        expect(a.name(a.ring())).toBe("section1");
        expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(PANE_TOP - 1); // the Deck: 229.1, 99 px of earlier content above
        expect(a.top(a.stops[0]!)).toBeLessThanOrEqual(PANE_TOP + 1);
        expect(a.shown()).toBeGreaterThanOrEqual(38); // the Deck: 19%

        // And the way back is the way it came: Down from the box is the first word again, then the box again on Up.
        expect(a.down()).toBe(true);
        expect(a.name(a.ring())).toBe("word1");
        expect(a.up()).toBe(true);
        expect(a.name(a.ring())).toBe("section1");
      });

      it("walking Down to the end and Up again from there ends on the section with its start showing, no word twice", () => {
        const a = zhukov(rule, margin);
        a.enterFromAbove();
        for (let i = 0; i < 20 && a.down(); i += 1) {
          /* to the end of the answer */
        }
        expect(a.name(a.ring())).toBe("section2");

        const stops: string[] = [];
        expect(a.enterFromBelow()).toBe(true);
        for (let i = 0; i < 20; i += 1) {
          const named = a.name(a.ring());
          if (named !== stops[stops.length - 1]) stops.push(named); // a press that only scrolled keeps the stop
          if (!a.up()) break;
        }
        const words = stops.filter((s) => s.startsWith("word"));
        expect(new Set(words).size).toBe(words.length); // no word twice
        expect(words.length).toBe(5); // every word once
        expect(stops.length).toBeLessThan(16); // bounded: the walk ends, it does not loop
        expect(stops[stops.length - 1]).toBe("section1");
        expect(a.shown()).toBeGreaterThanOrEqual(38);
      });
    });
  });
}

// Reading a tall section with the D-pad neither loops nor jumps past its middle.
// The Deck showed that the plugin's own lift off the dock really moves the panel when it asks for an element's end
// (a section left at y 24 to 204, its bottom 86 px above the dock). Modelled that way, the test setup found two
// faults in reading a section taller than the band, both from the lift acting on a section the walk is reading by
// scrolling:
// - Up through a tall section with a spoiler cover deep in it looped for ever. With the ring on the cover, an Up press
//   scrolled the cover under the dock, so the walk moved the ring to its section, as it must. The lift then saw a
//   section whose top is above the screen and whose bottom is under the dock, and asked for its end: the panel jumped
//   back down 232 px, the cover came back, the next Up landed on it again, and so on.
// - Down through a tall section with the ring on an underlined game word jumped: once the word scrolled off the top,
//   the ring moved to its section and the lift sent the panel 265 px on, past the section's middle.
// The walk places every section it lands on itself, or reads it by scrolling; the lift leaves an answer's sections
// alone and lifts everything else as before. Built the way the Deck behaves, with the lift's scroll request moving
// the panel as measured.
{
  describe("Up through a tall section with a cover deep in it (372 px section, cover 192 px down)", () => {
    it("the press that carries the cover under the dock scrolls 80 px up and leaves the panel there", () => {
      const a = shapedAnswer(DEEP_COVER, undefined, 290, { liftScrollsToEnd: true });
      a.pane.scrollTop = 344;
      a.land(a.covers[0]!);
      expect([a.top(a.covers[0]!), a.bottom(a.covers[0]!)]).toEqual([176, 231]);

      expect(a.up()).toBe(true);
      // The ring moves to the section (the cover is now 21 px under the dock) and the panel stays where
      // the press put it. Before: the lift sent it back to 496, the cover returned, and Up looped.
      expect(document.activeElement).toBe(a.stops[1]);
      expect(a.pane.scrollTop).toBe(264);
    });

    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("Down then Up both end, with no dead press and the cover landed on at most once each way", () => {
          const a = shapedAnswer(DEEP_COVER, rule, dockTop, { liftScrollsToEnd: true });
          a.land(a.stops[0]!);

          const down = walkAnswer(a, "down", 30, false);
          const up = walkAnswer(a, "up", 30, false);
          if (process.env.WALK_DEBUG) {
            console.log("DOWN", dockTop, rule, down.presses.join(" > "), JSON.stringify(down.problems));
            console.log("UP  ", dockTop, rule, up.presses.join(" > "), JSON.stringify(up.problems));
          }

          expect(down.yielded).toBe(true);
          expect(up.yielded).toBe(true);
          expect(down.problems).toEqual([]);
          expect(up.problems).toEqual([]);
          expect(down.stops.filter((name) => name === "cover1").length).toBeLessThanOrEqual(1);
          expect(up.stops.filter((name) => name === "cover1").length).toBeLessThanOrEqual(1);
          // The tall box takes the ring on each side of its cover (the walk's design: it is entered on the
          // box, and the ring returns to the box once the cover has been read past), never a third time.
          expect(down.stops.filter((name) => name === "section2").length).toBeLessThanOrEqual(2);
          expect(up.stops.filter((name) => name === "section2").length).toBeLessThanOrEqual(2);
        });

        it("coming in from the row below, Up reads to the top of the answer and leaves it", () => {
          const a = shapedAnswer(DEEP_COVER, rule, dockTop, { liftScrollsToEnd: true });
          a.pane.scrollTop = DEEP_COVER.sections[2]![1] - dockTop + 8;
          expect(a.enterFromBelow()).toBe(true);

          const up = walkAnswer(a, "up", 30, false);

          expect(up.yielded).toBe(true);
          expect(up.problems).toEqual([]);
          expect(up.stops.filter((name) => name === "cover1").length).toBeLessThanOrEqual(1);
          expect(up.stops.filter((name) => name === "section2").length).toBeLessThanOrEqual(2);
        });
      });
    });
  });

  describe("Down through a tall section with the ring on an underlined game word", () => {
    it("reads on 80 px a press after the word scrolls off, without jumping past the section's middle", () => {
      // The Deep Rock Galactic answer of plan76-P76-M-GLOSSARY-STICK.json: one 662 px section, the word at y 189.
      const a = deckAnswer([[299, 961], [961, 991]], 332, undefined, { liftScrollsToEnd: true });
      const word = a.word(a.stops[0]!, [521, 536]);
      word.focus();

      const scrolls: number[] = [];
      while (document.activeElement !== a.stops[1] && scrolls.length < 12) {
        expect(a.down()).toBe(true);
        scrolls.push(a.pane.scrollTop);
      }

      // Before: [412, 757, 757], the lift taking the panel 265 px on when the ring moved to the section. The
      // last press stops with the section's bottom on the dock (19 px), then the next section is landed.
      expect(scrolls).toEqual([412, 492, 572, 652, 671, 865]);
      expect(document.activeElement).toBe(a.stops[1]);
    });
  });
}

// The last scroll through a section stops at its end, not a whole press past it.
// A 210 px section, 8 px taller than the 202 px band, landed at y 88 to 298, and the next Down scrolled a whole 80 px
// press to 8 to 218, its bottom 72 px above the dock and its top 80 px under the header, to show the last 8 px. Now a
// scroll press inside a section stops where the section ends (Down: its bottom on the dock) or starts (Up: its top on
// the header) when that is nearer than a whole press; longer sections still read 80 px a press until then.
{
  /** The Deck's answer A: two sections, 180 and 210 px, no cover. */
  const ANSWER_A: AnswerShape = { sections: [[280, 460], [460, 670]], covers: [], start: 0 };

  const at = (a: ReturnType<typeof shapedAnswer>) => {
    const ring = document.activeElement as HTMLElement;
    return `${a.label(ring)} ${a.top(ring)}-${a.bottom(ring)}`;
  };

  describe("the Deck's 210 px section, 8 px taller than the band (dock at y 290)", () => {
    it("Down shows its last 8 px with an 8 px scroll, then moves on; Up mirrors it", () => {
      const a = shapedAnswer(ANSWER_A, undefined, 290);
      expect(a.enterFromAbove()).toBe(true);
      expect(a.down()).toBe(true);
      expect(at(a)).toBe("section2 88-298"); // the Deck: 88.5-298.5

      expect(a.down()).toBe(true);
      expect(at(a)).toBe("section2 80-290"); // the Deck: 8.5-218.5, a whole 80 px press
      expect(a.down()).toBe(false); // on to the choices

      expect(a.up()).toBe(true);
      expect(at(a)).toBe("section2 88-298"); // its top back on the header, 8 px
      expect(a.up()).toBe(true);
      expect(at(a)).toBe("section1 110-290");
    });
  });

  /*
   * Every scroll press inside a section, in whole walks: after it, the section going Down still reaches the
   * dock, and going Up still reaches the header. A press that scrolls a section's far edge past that line is
   * the overshoot.
   */
  describe.each([
    ["answer A (180 and 210 px)", ANSWER_A],
    ["the 446 px section with a deep cover", TALL_446],
  ])("%s", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("no scroll press carries a section's far edge past the dock (Down) or the header (Up)", () => {
          const a = shapedAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);
          const overshoots: string[] = [];
          const press = (dir: "down" | "up") => {
            const before = document.activeElement;
            const scrollBefore = a.pane.scrollTop;
            const handled = dir === "down" ? a.down() : a.up();
            const ring = document.activeElement as HTMLElement;
            const section = a.stops.find((stop) => stop.contains(ring));
            if (handled && ring === before && section && a.pane.scrollTop !== scrollBefore) {
              const past = dir === "down" ? dockTop - a.bottom(section) : a.top(section) - PANE_TOP;
              if (past > 4) overshoots.push(`${dir} on ${a.label(ring)}: ${past} px past`);
            }
            return handled;
          };
          for (let i = 0; i < 20 && press("down"); i += 1);
          for (let i = 0; i < 20 && press("up"); i += 1);
          expect(overshoots).toEqual([]);
        });
      });
    });
  });
}

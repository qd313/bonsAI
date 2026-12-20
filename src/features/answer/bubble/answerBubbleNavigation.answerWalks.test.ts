/**
 * Title: A whole answer walked Down and then Up: the same stops, each one on screen
 *
 * Purpose: Walk whole answers Down and then Up on the Deck's numbers and check the stops: the same stops both
 * ways, every landing fully on screen (or its top edge when taller than the band), underlined game words as
 * stops in both directions, Down through covers to the end without bouncing, and one box read at a time with no
 * press that only scrolls when the stop is already read. Each block below says what it pins.
 *
 * Used for: the answer walk (answerBubbleNavigation.ts) in both directions, through the test harness's walk
 * helper.
 *
 * Solves: a stop that Down visits and Up skips (or the reverse), a landing half under the header or the dock,
 * and a loop on a cover.
 *
 * Does not: prove the ring moves on the device (answerBubbleNavigation.ringFollowsScroll.test.ts covers the
 * call that moves it).
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  DEEP_COVER,
  PANE_TOP,
  SOUL_SANCTUM,
  THREE_BOXES,
  THREE_COVERS,
  TWO_COVERS_IN_ONE_SECTION,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  resetDeckAnswerWalk,
  shapedAnswer,
  walkAnswer,
  type Box,
  type SteamScrollRule,
} from "../../../test-harness/deckAnswerWalk";

beforeEach(resetDeckAnswerWalk);

// A whole answer walked Down and then Up: same stops, every one fully on screen.
// A section's box was a stop Down visited after a scroll and Up skipped. The rule is that Up stops on it too, so a
// walk Down and a walk Up visit exactly the same stops.
// Built the way the Deck behaves: the pane runs y 88 (under the tab header) to the dock's top, a press that only
// scrolls moves the panel 80 px, and after every press Steam's own glide to the stop that took focus is applied,
// under three different rules and under none. Each answer is walked with the dock at the Deck's 290 and at 262 (a
// game running lifts its action row).
// Checked on every landing in both directions: the stop is fully inside the readable band, or, when it is taller than
// the band, its top edge is inside it (going Up a section taller than the band is read from its end); no press is
// dead; no press leaves the ring in place while the panel goes the wrong way; and no stop is visited twice in one
// direction.
{
  describe.each([
    ["Soul Sanctum", SOUL_SANCTUM],
    ["three covers", THREE_COVERS],
    ["two covers in one section", TWO_COVERS_IN_ONE_SECTION],
  ])("Down to the end of the %s answer, then Up back to the top", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("visits the same stops both ways and every landing is fully visible", () => {
          const a = shapedAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);
          const entry = a.label(document.activeElement);

          const down = walkAnswer(a, "down");
          const up = walkAnswer(a, "up");
          if (process.env.WALK_DEBUG) {
            console.log("DOWN", dockTop, rule, down.presses.join(" > "));
            console.log("UP  ", dockTop, rule, up.presses.join(" > "));
            console.log("PROB", dockTop, rule, JSON.stringify([...down.problems, ...up.problems]));
          }

          expect(down.yielded).toBe(true);
          expect(up.yielded).toBe(true);
          expect(down.problems).toEqual([]);
          expect(up.problems).toEqual([]);
          // No stop is visited twice in one direction.
          expect(new Set(down.stops).size).toBe(down.stops.length);
          expect(new Set(up.stops).size).toBe(up.stops.length);
          // The walk Up is the walk Down backwards, from the last stop to the first.
          expect(up.stops).toEqual([...down.stops].reverse());
          expect(down.stops[0]).toBe(entry);
        });

        it("visits the same stops when the walk Up comes first, from the end of the answer", () => {
          const a = shapedAnswer(shape, rule, dockTop);
          // The ring comes from the row below the answer, so the panel is scrolled to the answer's end.
          a.pane.scrollTop = shape.sections[shape.sections.length - 1]![1] - dockTop + 8;
          expect(a.enterFromBelow()).toBe(true);

          const up = walkAnswer(a, "up");
          const down = walkAnswer(a, "down");
          if (process.env.WALK_DEBUG) {
            console.log("UP1 ", dockTop, rule, up.presses.join(" > "));
            console.log("DOWN", dockTop, rule, down.presses.join(" > "));
            console.log("PROB", dockTop, rule, JSON.stringify([...up.problems, ...down.problems]));
          }

          expect(up.yielded).toBe(true);
          expect(down.yielded).toBe(true);
          expect(up.problems).toEqual([]);
          expect(down.problems).toEqual([]);
          expect(down.stops).toEqual([...up.stops].reverse());
        });
      });
    });
  });

  /*
   * A cover deep inside a section taller than the band. The ring enters that section on its box, reads
   * down to the cover, and a scroll past it hands the ring back to the box; the box's top is then far
   * above the screen, by design, and going Up the walk may not stop on the cover at all. No mirror is
   * promised for this shape (the report says so), but it must never loop, never waste a press, and
   * never land on the cover twice in one direction.
   */
  describe.each(WALK_DOCKS)("a cover deep in a tall section, dock at y %i", (dockTop) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("terminates both ways with no dead press, landing on the cover at most once each way", () => {
        const a = shapedAnswer(DEEP_COVER, rule, dockTop);
        a.land(a.stops[0]!);

        const down = walkAnswer(a, "down", 40, false);
        const up = walkAnswer(a, "up", 40, false);

        expect(down.yielded).toBe(true);
        expect(up.yielded).toBe(true);
        expect(down.problems).toEqual([]);
        expect(up.problems).toEqual([]);
        expect(down.stops.filter((name) => name === "cover1").length).toBeLessThanOrEqual(1);
        expect(up.stops.filter((name) => name === "cover1").length).toBeLessThanOrEqual(1);
        // The box may take the ring once each side of the cover, never a third time.
        expect(down.stops.filter((name) => name === "section2").length).toBeLessThanOrEqual(2);
        expect(up.stops.filter((name) => name === "section2").length).toBeLessThanOrEqual(2);
      });
    });
  });
}

// Underlined game words are stops both ways: a walk Down and a walk Up land on the same ones.
// Walking Down, each underlined word in the answer was a stop of its own; walking Up, the second section (three
// words) took one landing and two presses that only scrolled, and the first section the same: not one word was a
// stop. Up and Down must visit the same stops, in opposite order.
// Built the way the Deck behaves: the pane runs y 88 to the dock, a press that only scrolls moves the panel 80 px,
// and Steam's own glide to the stop that took focus follows every press, under each of the harness's rules and under
// none, with the dock at 290 and at 262.
// The check is on landings: the stops a press moved the ring onto. A tall section is read by scrolling, and when a
// scroll carries a word off the screen the ring is handed back to the section that holds it; that hand-off is the
// section's reading going on, not a landing. Up from a section's first word onto its box is a landing (the word is
// still on screen), which is why this block keeps its own walk rather than the harness's walkAnswer, whose hand-off
// rule cannot tell the two apart.
{
  interface WordShape {
    sections: Box[];
    /** Words as [section index, box]. */
    words: Array<[number, Box]>;
    start: number;
  }

  /**
   * The Deep Rock Galactic: Survivor answer of the Deck run, in page coordinates (its content y plus the
   * pane's 88): two sections taller than the band, 345 and 360 px, and seven underlined words, four in
   * the first section and three in the second, the first of those on the second section's first line.
   */
  const DRG_OVERCLOCKS: WordShape = {
    sections: [[294, 639], [639, 999]],
    words: [
      [0, [309, 324]], [0, [399, 414]], [0, [474, 489]], [0, [504, 519]],
      [1, [641, 656]], [1, [684, 699]], [1, [849, 864]],
    ],
    start: 0,
  };

  /** Three short sections, each wholly on screen at once, the middle one holding three words. */
  /**
   * The Zhukov answer of the Deck's round 2 (plan79-P79-UP-MIRRORS-DOWN-WORDS.json): one section a little
   * taller than the band (246 px) with its two underlined words on its first lines. Up from the row under it
   * first landed on the words when they were on screen, and on the box first when they were not: the order
   * changed with where the panel happened to sit.
   */
  const ZHUKOV: WordShape = {
    sections: [[300, 546]],
    words: [[0, [312, 327]], [0, [334, 349]]],
    start: 0,
  };

  const SHORT_WITH_WORDS: WordShape = {
    sections: [[236, 340], [348, 470], [478, 560]],
    words: [[1, [360, 375]], [1, [400, 415]], [1, [440, 455]]],
    start: 100,
  };

  function wordAnswer(shape: WordShape, rule: SteamScrollRule | undefined, dockTop: number) {
    const a = deckAnswer(shape.sections, shape.start, rule, { dockTop });
    const words = shape.words.map(([section, box]) => a.word(a.stops[section]!, box));
    const label = (el: Element | null): string => {
      const w = words.indexOf(el as HTMLElement);
      if (w >= 0) return `word${w + 1}`;
      const s = a.stops.indexOf(el as HTMLDivElement);
      return s >= 0 ? `section${s + 1}` : "other";
    };
    return { ...a, label };
  }
  type WordAnswer = ReturnType<typeof wordAnswer>;

  /**
   * Press one way until the answer yields (at most `limit` presses). Every landing must show: wholly in
   * the band, or for a box taller than it, one of its edges. A press that moves neither the ring nor the
   * panel is dead; one that leaves the ring and moves the panel the wrong way is a loop in the making.
   */
  function walk(a: WordAnswer, dir: "down" | "up", limit = 60) {
    const inBand = (el: HTMLElement) => a.top(el) >= PANE_TOP - 1 && a.bottom(el) <= a.dockTop + 4;
    const landings = [a.label(document.activeElement)];
    const presses = [...landings];
    const problems: string[] = [];
    let yielded = false;
    for (let i = 1; i <= limit; i += 1) {
      const before = document.activeElement as HTMLElement;
      const scrollBefore = a.pane.scrollTop;
      if (!(dir === "down" ? a.down() : a.up())) {
        yielded = true;
        break;
      }
      const ring = document.activeElement as HTMLElement;
      const name = a.label(ring);
      presses.push(name);
      const moved = a.pane.scrollTop - scrollBefore;
      if (ring === before && moved === 0) problems.push(`press ${i}: dead on ${name}`);
      if (ring === before && (dir === "down" ? moved < 0 : moved > 0)) problems.push(`press ${i}: wrong way on ${name}`);
      if (ring === before) continue;
      // The ring moved from a word to the section holding it because a scroll carried the word off the
      // screen: a hand-off. Going Down that is the only way it moves there (the section's placing may then
      // un-cut the word); going Up it happens only when the scroll left the word cut off at the dock. Up
      // from a section's first word onto its box is a landing, even when placing the box scrolls the panel.
      if (ring.contains(before) && (dir === "down" || !inBand(before))) continue;
      landings.push(name);
      const tall = a.bottom(ring) - a.top(ring) > a.dockTop - PANE_TOP;
      const edgeShows = (y: number) => y >= PANE_TOP - 1 && y <= a.dockTop + 4;
      if (!(inBand(ring) || (tall && (edgeShows(a.top(ring)) || edgeShows(a.bottom(ring)))))) {
        problems.push(`press ${i}: ${name} not visible (${a.top(ring)}..${a.bottom(ring)})`);
      }
    }
    return { landings, presses, problems, yielded };
  }

  describe.each([
    ["Deep Rock Galactic overclocks", DRG_OVERCLOCKS],
    ["three short sections", SHORT_WITH_WORDS],
    ["Zhukov", ZHUKOV],
  ])("the %s answer, Down to the end and then Up back to the top", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("lands on every word both ways, the same stops in opposite order, none twice", () => {
          const a = wordAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);

          const down = walk(a, "down");
          const up = walk(a, "up");
          if (process.env.WALK_DEBUG) {
            console.log("DOWN", dockTop, rule, down.presses.join(" > "));
            console.log("UP  ", dockTop, rule, up.presses.join(" > "));
            console.log("PROB", dockTop, rule, JSON.stringify([...down.problems, ...up.problems]));
          }

          expect(down.yielded).toBe(true);
          expect(up.yielded).toBe(true);
          expect(down.problems).toEqual([]);
          expect(up.problems).toEqual([]);
          // Every word is a landing going Down, and going Up.
          for (let i = 1; i <= shape.words.length; i += 1) {
            expect(down.landings).toContain(`word${i}`);
            expect(up.landings).toContain(`word${i}`);
          }
          // None twice in one direction, and Up is Down backwards. The walk Up starts where Down left the
          // ring: on its last landing, or on the box a scroll handed the ring back to, which is not a stop.
          const upStops = up.landings[0] === down.landings[down.landings.length - 1] ? up.landings : up.landings.slice(1);
          expect(new Set(down.landings).size).toBe(down.landings.length);
          expect(new Set(upStops).size).toBe(upStops.length);
          expect(upStops).toEqual([...down.landings].reverse());
        });

        it.each([8, 60, 140])("visits the same stops when the walk Up comes first, from the row under the answer (panel %i px past its end)", (past) => {
          const a = wordAnswer(shape, rule, dockTop);
          // The ring comes from the row below the answer, so the panel is scrolled to the answer's end or past it.
          a.pane.scrollTop = shape.sections[shape.sections.length - 1]![1] - dockTop + past;
          expect(a.enterFromBelow()).toBe(true);

          const up = walk(a, "up");
          const down = walk(a, "down");
          if (process.env.WALK_DEBUG) console.log("LAND1", dockTop, rule, up.landings.join(" "), "|", down.landings.join(" "));

          expect(up.yielded).toBe(true);
          expect(down.yielded).toBe(true);
          expect(up.problems).toEqual([]);
          expect(down.problems).toEqual([]);
          for (let i = 1; i <= shape.words.length; i += 1) expect(up.landings).toContain(`word${i}`);
          expect(new Set(up.landings).size).toBe(up.landings.length);
          expect(down.landings).toEqual([...up.landings].reverse());
        });

        it("Down to the end, out of the answer, and back in from the row under it: Up is Down reversed", () => {
          // The Deck's second sweep: Down left the answer for the choices, then Up came back from them.
          const a = wordAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);
          const down = walk(a, "down");
          a.pane.scrollTop = shape.sections[shape.sections.length - 1]![1] - dockTop + 40;
          expect(a.enterFromBelow()).toBe(true);
          const up = walk(a, "up");
          if (process.env.WALK_DEBUG) console.log("LAND2", dockTop, rule, down.landings.join(" "), "|", up.landings.join(" "));

          expect(down.problems).toEqual([]);
          expect(up.problems).toEqual([]);
          expect(up.landings).toEqual([...down.landings].reverse());
        });
      });
    });
  });
}

// Down walks a whole answer with covers to its end, and never bounces.
// The ring-follows-the-scroll step passed for words but looped for covers: on the Soul Sanctum answer Down went cover
// 1, cover 1, section 1's box, cover 1, box, cover 1... and never reached section 2, the menu or Helpful. Steam
// glided the panel after the ring moved to the box, which brought the cover back into view, and the step's memory of
// the cover it had left was tied to the cover being cut off, so it was forgotten, and the cover, which sits inside the
// box, counted as "ahead" of it again.
// The shape is the Deck's: section 1 is a cover then a paragraph (191 tall), section 2 one paragraph, section 3 a
// cover then a paragraph (218 tall), in a pane whose visible band is y 88 to 290. Every walk runs under each of the
// three Steam scroll rules the harness models, because the loop depends on where Steam leaves the panel, and that
// differed from stop to stop on the Deck.
{
  const RULES: Array<SteamScrollRule | undefined> = [undefined, "top", "padded", "center"];

  function soulSanctum(rule: SteamScrollRule | undefined) {
    const a = deckAnswer([[265, 456], [470, 620], [634, 852]], 0, rule);
    const cover1 = a.cover(a.stops[0]!, [273, 328]);
    const cover3 = a.cover(a.stops[2]!, [642, 697]);
    const label = (el: Element | null) =>
      el === cover1 ? "cover1" : el === cover3 ? "cover3" : `section${a.stops.indexOf(el as HTMLDivElement) + 1}`;
    return { ...a, cover1, cover3, label };
  }

  /** Press until the answer yields; every landing named, with what each press did to the ring and panel. */
  function walk(a: ReturnType<typeof soulSanctum>, dir: "down" | "up", limit = 30) {
    const landings: string[] = [a.label(document.activeElement)];
    const idle: number[] = [];
    let yielded = false;
    let presses = 0;
    for (let i = 1; i <= limit; i += 1) {
      presses = i;
      const ringBefore = document.activeElement;
      const scrollBefore = a.pane.scrollTop;
      if (!(dir === "down" ? a.down() : a.up())) {
        yielded = true;
        break;
      }
      const ring = document.activeElement as HTMLElement;
      const named = a.label(ring);
      if (landings[landings.length - 1] !== named) landings.push(named);
      if (ring === ringBefore && a.pane.scrollTop === scrollBefore) idle.push(i);
      // The ring is never left on a small stop that is cut off at the top of the pane.
      const isSection = a.stops.includes(ring as HTMLDivElement);
      expect(isSection || a.top(ring) >= PANE_TOP - 1, `press ${i} left ${named} cut off`).toBe(true);
    }
    return { landings, idle, yielded, presses };
  }

  describe.each(RULES)("Down through the Soul Sanctum answer (Steam scroll rule: %s)", (rule) => {
    it("reaches the end of the answer without landing on any stop twice, and no press is dead", () => {
      const a = soulSanctum(rule);
      a.land(a.cover1);

      const { landings, idle, yielded, presses } = walk(a, "down");
      if (process.env.WALK_DEBUG) console.log(rule, presses, landings.join(" > "));

      expect(presses).toBeLessThan(15); // a bounded walk: the Deck's looped for ever
      expect(yielded).toBe(true); // the answer handed the press on: Helpful and the menu are reachable
      expect(new Set(landings).size).toBe(landings.length); // no stop visited twice
      expect(landings[0]).toBe("cover1");
      expect(landings.indexOf("section2")).toBeGreaterThan(landings.indexOf("cover1"));
      expect(landings[landings.length - 1]).toMatch(/cover3|section3/);
      expect(idle).toEqual([]);
    });

    it("Up from the end walks back over the same stops and leaves at the top", () => {
      const a = soulSanctum(rule);
      a.land(a.cover1);
      walk(a, "down");

      const up = walk(a, "up");

      expect(up.yielded).toBe(true);
      expect(up.idle).toEqual([]);
      expect(new Set(up.landings).size).toBe(up.landings.length);
      // Down went cover 1, section 1's box, section 2, then the last section's cover and box. Up goes
      // the same stops back: the last section's box and cover, section 2, section 1's box, cover 1
      // (plan 77: Up stops on the box Down stops on).
      expect(up.landings.filter((name) => name !== "section3" && name !== "cover3")).toEqual([
        "section2",
        "section1",
        "cover1",
      ]);
    });
  });
}

// Down and Up read one box at a time, with no press that only scrolls when the stop is already read.
// Going Down, box 1 (146 px tall, so it fits the 206 px band) landed with its bottom at the dock. The next press only
// scrolled the panel 80 px, leaving the ring on box 1 with its top 20 px under the header, and the press after that
// landed on box 2. Same for boxes 2 and 3: three more presses than going Up, and a box half under the header for one
// press. Now, when the stop the ring is on is already fully read (its bottom edge is inside the band) and the next
// section starts below the dock, one Down brings that section under the header and lands on it. A stop whose bottom
// is still under the dock (a tall section being read) keeps its scroll-only presses: that is the reading design.
// Going Up has the mirror step: the ring's box read from its top, the one above wholly above the header, one Up lands
// on it (its bottom brought to the dock).
// Built the way the Deck behaves: the pane runs y 88 to the dock, a press that only scrolls moves the panel 80 px,
// Steam's own glide is applied after every press under three rules and under none, and the dock is at 290, 294 (the
// Deck's 206 px band) and 262 (a game running).
{
  const DOCKS = [290, 294, 262];

  describe.each(DOCKS)("three boxes, each below the dock once the one above is read, dock at y %i", (dockTop) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("Down lands on each next box in one press; Up mirrors it; every landing is fully visible", () => {
        const a = shapedAnswer(THREE_BOXES, rule, dockTop);
        expect(a.enterFromAbove()).toBe(true);

        const down = walkAnswer(a, "down");
        const up = walkAnswer(a, "up");
        if (process.env.WALK_DEBUG) {
          console.log("DOWN", dockTop, rule, down.presses.join(" > "), JSON.stringify(down.problems));
          console.log("UP  ", dockTop, rule, up.presses.join(" > "), JSON.stringify(up.problems));
        }

        expect(down.yielded).toBe(true);
        expect(up.yielded).toBe(true);
        expect(down.problems).toEqual([]);
        expect(up.problems).toEqual([]);
        expect(down.stops).toEqual(["section1", "section2", "section3"]);
        expect(up.stops).toEqual(["section3", "section2", "section1"]);
        // No press that only scrolls: every Down after the entry landed on the next box.
        expect(down.presses).toEqual(down.stops);
        expect(up.presses).toEqual(up.stops);
      });
    });
  });

  describe("Down reads a box that runs past the dock by scrolling, then moves on", () => {
    it("keeps the scroll-only presses while the ring's box still ends under the dock", () => {
      // Box 1 is 300 px tall in a 202 px band: its bottom is under the dock until the panel has scrolled.
      const a = shapedAnswer({ sections: [[236, 536], [544, 604]], covers: [], start: 92 }, undefined, 290);
      expect(a.enterFromAbove()).toBe(true);

      const down = walkAnswer(a, "down");

      expect(down.problems).toEqual([]);
      expect(down.stops).toEqual(["section1", "section2"]);
      // Scroll-only presses while it is read (the box's bottom was under the dock), then one landing.
      expect(down.presses.filter((name) => name === "section1").length).toBeGreaterThanOrEqual(2);
    });
  });
}

// A walk Down an answer with covers lands only on stops that are fully on screen.
// After a Down press that scrolled past cover 1, the ring sat on section 1's box with the top third of it, where the
// cover is, under the tab header (67% visible; with a game running, also partly under the dock's action row).
// Built the way the Deck behaves: the pane runs y 88 (under the tab header) to the dock's top, a press that only
// scrolls moves the panel 80 px, and after every press Steam's own glide to the stop that took focus is applied, under
// three different rules and under none. Each answer is walked with the dock at the Deck's 290 and at 262.
// Checked on every landing: the stop is fully inside the readable band, or, when it is taller than the band, its top
// edge is inside it. Also: no dead press, no press that leaves the ring in place while the panel goes the wrong way,
// no stop visited twice, and the walk reaches the end of the answer.
{
  describe.each([
    ["Soul Sanctum", SOUL_SANCTUM],
    ["three covers", THREE_COVERS],
  ])("Down to the end of the %s answer", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("lands only on stops that are fully visible, none twice, and reaches the end", () => {
          const a = shapedAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);

          const down = walkAnswer(a, "down");
          if (process.env.WALK_DEBUG) console.log("DOWN", dockTop, rule, down.presses.join(" > "), JSON.stringify(down.problems));

          expect(down.yielded).toBe(true);
          expect(down.problems).toEqual([]);
          expect(new Set(down.stops).size).toBe(down.stops.length);
        });
      });
    });
  });
}

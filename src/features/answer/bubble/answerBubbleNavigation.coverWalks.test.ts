/**
 * Title: Down and Up meet a spoiler cover that is still shut
 *
 * Purpose: Walk a whole answer Down and Up, on the Deck's own numbers, where a section holds a cover that is
 * still shut: a cover at the top of its section, a cover with only its own margin past it, Down and Up
 * visiting the same stops with covers included, and Up into an answer whose last section opens with a cover.
 * Each block below says what it pins.
 *
 * Used for: the answer walk's stop order and its cover steps (answerBubbleNavigation.ts).
 *
 * Solves: Down and Up stopping on different parts of an answer, or a press that only scrolls, around covers.
 *
 * Does not: prove the ring moves on the device (answerBubbleNavigation.ringFollowsScroll.test.ts covers the
 * call that moves it); model the reasoning fold above the answer or the rows below it, since a walk starts on
 * entry from above (or from the row below) and ends when the answer hands the press back to Steam.
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  DECK_SCREEN,
  FINAL_SMOKE,
  GEO_ANSWER,
  SOUL_SANCTUM,
  THREE_COVERS,
  TWO_COVERS_IN_ONE_SECTION,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  resetDeckAnswerWalk,
  shapedAnswer,
  walkAnswer,
  type AnswerShape,
} from "../../../test-harness/deckAnswerWalk";
import { registerSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { openHiddenCoverIn } from "./answerBubbleNavigation";

beforeEach(resetDeckAnswerWalk);

// Down and Up through an answer whose spoiler covers sit at the top of their sections.
// On the Deck, Down went from the cover at the top of section 5 straight to the cover in section 6, and section 5
// itself (141 px, well inside the screen) was never a stop going Down, while Up stopped on it. The next section's
// cover was already on screen, and "a hidden cover on screen and ahead of the ring" came before "the section's own
// box after its last cover". The same rule could also jump a whole short section to reach a cover two sections on.
// The measured answer has seven sections with the Deck's heights and positions and three 52 px covers, two of them
// 8 px below their section's top, on the Deck's own screen (pane 52 to 454, dock at 348). It is walked Down from the
// top and Up back with Steam's glide modelled three ways and not at all. The two lists must be mirror images, every
// section in both, no stop twice.
{
  /** The slot line (the dock's top) in that run. */
  const DECK_DOCK = 348;

  describe.each(WALK_RULES)("the measured answer on the Deck's own screen, Steam scroll rule: %s", (rule) => {
    it("Down and Up stop on the same parts, every section in both, mirror images, nothing twice", () => {
      const a = shapedAnswer(GEO_ANSWER, rule, DECK_DOCK, DECK_SCREEN);
      expect(a.enterFromAbove()).toBe(true);

      const down = walkAnswer(a, "down");
      const up = walkAnswer(a, "up");
      if (process.env.WALK_DEBUG) {
        console.log("DOWN", rule, down.presses.join(" > "));
        console.log("UP  ", rule, up.presses.join(" > "));
        console.log("PROB", rule, JSON.stringify([...down.problems, ...up.problems]));
      }

      expect(down.yielded).toBe(true);
      expect(up.yielded).toBe(true);
      // Every section is a stop going Down (section 5 was the one missed on the Deck).
      for (let s = 1; s <= GEO_ANSWER.sections.length; s += 1) expect(down.stops).toContain(`section${s}`);
      // The Deck's order: a section's cover, then the section, going Down.
      expect(down.stops).toEqual([
        "section1", "section2", "section3", "section4",
        "cover1", "section5", "cover2", "section6", "cover3", "section7",
      ]);
      expect(new Set(down.stops).size).toBe(down.stops.length);
      expect(new Set(up.stops).size).toBe(up.stops.length);
      expect(up.stops).toEqual([...down.stops].reverse());
      expect(down.problems).toEqual([]);
      expect(up.problems).toEqual([]);
    });
  });

  /*
   * The same cause, a step further: a short section with no cover between the ring and a cover two sections
   * on. With all three on screen, Down took the far cover and the short section in between was never a stop.
   */
  describe("a cover two sections ahead does not jump the section in between", () => {
    it("Down goes section, the short section, then the cover; Up comes back the same way", () => {
      const a = deckAnswer([[100, 150], [150, 190], [190, 280]]);
      const cover = a.cover(a.stops[2]!, [198, 250]);
      a.stops[0]!.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[1]);
      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(cover);
      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[2]);

      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(cover);
      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.stops[1]);
      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
    });
  });
}

// A cover with nothing but its own margin past it does not cost a press that only scrolls.
// With the ring on a section's hidden cover and nothing after the cover in that section but its 8 px margin (the
// Deck's lone cover is 55 px in a 71 px section), a landing that put the cover's bottom on the dock left that
// margin under it. The walk then counted the section as "not read yet", would not move on to the next section, and
// the press only scrolled the panel 80 px with the ring left on the cover. Up has the mirror case with a cover at
// the top of its section. So a cover with nothing but its margin past it stands for its section when the walk asks
// "has this been read?", both when it moves on to the next section and when it leaves the answer.
// Built the way the Deck behaves: the bubble's 9 px frame, the pane from y 88 to the dock, 80 px scroll presses,
// and the plugin's own lift off the dock after every landing.
{
  describe("Down from a cover whose bottom sits on the dock, its margin under it", () => {
    it("lands on the next section in one press (the final smoke answer, a game's dock at y 262)", () => {
      const a = shapedAnswer(FINAL_SMOKE, undefined, 262);
      a.pane.scrollTop = 288;
      a.land(a.covers[1]!);
      expect(a.bottom(a.covers[1]!)).toBe(262);
      expect(a.bottom(a.stops[1]!)).toBe(270); // the cover-only section's margin, 8 px under the dock

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[2]);
      expect([a.top(a.stops[2]!), a.bottom(a.stops[2]!)]).toEqual([96, 186]);
      expect(a.down()).toBe(false); // and that last box is left in one press too
    });

    it("lands on the next section in one press (the Soul Sanctum answer, dock at y 290)", () => {
      const a = shapedAnswer(SOUL_SANCTUM, undefined, 290);
      a.pane.scrollTop = 395;
      a.land(a.covers[1]!);
      expect([a.top(a.covers[1]!), a.bottom(a.covers[1]!)]).toEqual([235, 290]);

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[3]);
      expect(a.top(a.stops[3]!)).toBe(96);
    });

    it("leaves the answer in one press when the cover ends its last section", () => {
      const a = shapedAnswer(TWO_COVERS_IN_ONE_SECTION, undefined, 290);
      a.pane.scrollTop = 401;
      a.land(a.covers[2]!);
      expect(a.bottom(a.covers[2]!)).toBe(290);

      expect(a.down()).toBe(false);
      expect(a.pane.scrollTop).toBe(401);
    });
  });

  describe("Up from a cover whose top sits on the header, its margin above it", () => {
    it("lands on the section above in one press, showing its bottom edge (three covers, a game's dock)", () => {
      const a = shapedAnswer(THREE_COVERS, undefined, 262);
      a.pane.scrollTop = 488;
      a.land(a.covers[2]!);
      expect(a.top(a.covers[2]!)).toBe(88);
      expect(a.top(a.stops[2]!)).toBe(80); // the margin, 8 px under the header

      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.stops[1]);
      expect(a.bottom(a.stops[1]!)).toBe(262); // a section taller than the band, read from its end
    });

    it("leaves the answer in one press when the cover starts its first section", () => {
      const a = shapedAnswer(SOUL_SANCTUM, undefined, 290);
      a.pane.scrollTop = 185;
      a.land(a.covers[0]!);
      expect(a.top(a.covers[0]!)).toBe(88);

      expect(a.up()).toBe(false);
      expect(a.pane.scrollTop).toBe(185);
    });
  });
}

// Down and Up visit the same stops, covers included.
// Down landed on the box around a cover where Up landed on the cover, and every run that showed it began with a walk
// Up: a flag set when the ring first landed on a cover made every later walk Down skip it. A section that holds only
// a cover also landed on the section's outer box, where A did nothing. Both directions must visit the same stops,
// in opposite order.
// Built from the Deck's three shapes side by side: a section with a paragraph and then a cover, a section that is
// only a cover, and a section that starts with a cover and then has a paragraph.
{
  /*
   * Down and Up visit the same stops, covers included (REPLY-STOPS-MIRROR-01). Built from the Deck's
   * three shapes side by side: a section with a paragraph and then a cover, a section that is only a
   * cover, and a section that starts with a cover and then has a paragraph. All on screen at once so
   * the walk is the stops themselves, not the scrolling.
   */
  describe("Down and Up visit the same stops", () => {
    function threeShapes() {
      const a = deckAnswer([[100, 170], [170, 230], [230, 285]]);
      const cover1 = a.cover(a.stops[0]!, [130, 165]); // second child: a paragraph comes first
      const cover2 = a.cover(a.stops[1]!, [175, 225]); // the section is only a cover
      const cover3 = a.cover(a.stops[2]!, [233, 265]); // first child, a paragraph after
      return { ...a, cover1, cover2, cover3 };
    }
    const name = (a: ReturnType<typeof threeShapes>, el: Element | null) => {
      const covers: Array<Element | null> = [a.cover1, a.cover2, a.cover3];
      const at = covers.indexOf(el);
      return at >= 0 ? `cover${at + 1}` : `section${a.stops.indexOf(el as HTMLDivElement) + 1}`;
    };

    /** Walk from `from` in one direction until the answer yields, naming every stop landed on. */
    function walk(a: ReturnType<typeof threeShapes>, from: HTMLElement, dir: "down" | "up"): string[] {
      from.focus();
      const seen: string[] = [];
      for (let i = 0; i < 12; i += 1) {
        if (!(dir === "down" ? a.down() : a.up())) break;
        seen.push(name(a, document.activeElement));
      }
      return seen;
    }

    it("Down over the three shapes lands on each cover, never on the box around one", () => {
      const a = threeShapes();
      expect(walk(a, a.cover1, "down")).toEqual(["cover2", "cover3"]);
    });

    it("Up over the three shapes lands on the same covers in reverse", () => {
      const a = threeShapes();
      expect(walk(a, a.cover3, "up")).toEqual(["cover2", "cover1"]);
    });

    it("Down after a walk Up still lands on the covers (the walk Up used to use them up)", () => {
      const a = threeShapes();
      const up = walk(a, a.cover3, "up");
      expect(up).toEqual(["cover2", "cover1"]);

      expect(walk(a, a.cover1, "down")).toEqual(["cover2", "cover3"]);
      // And once more, as a second pass down the same answer.
      expect(walk(a, a.cover1, "down")).toEqual(["cover2", "cover3"]);
    });

    it("entering from the section above lands on the cover-only section's cover", () => {
      const a = threeShapes();
      walk(a, a.cover3, "up");
      a.stops[0]!.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.cover1); // section 1's own cover first, in reading order
      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.cover2);
    });

    it("a cover the ring has left is not offered again by the next Down", () => {
      const a = threeShapes();
      a.cover2.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.cover3);
      expect(a.down()).toBe(false); // nothing below: the answer yields, as it always did
    });

    it("a cover in a section taller than the band lands when it is on screen, then the scroll goes on", () => {
      const a = deckAnswer([[100, 500], [500, 560]]);
      const cover = a.cover(a.stops[0]!, [110, 165]);
      a.bubble.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(cover);
      // Text runs on below the cover, so the section's box is the next stop (plan 77): the ring goes to
      // it at once, placed with its top on the header (12 px; the Deck's final smoke run had box 1 at y 88,
      // plan77-P77-FINAL-SMOKE.json, then by the plugin's lift, now by the walk's own landing). Reading the
      // tall section then goes on by scrolling, 80 px a press, with the ring on the box (the next section
      // is 210 px below the band).
      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.pane.scrollTop).toBe(12);
      expect(a.down()).toBe(true);
      expect(a.pane.scrollTop).toBe(92);
      expect(a.down()).toBe(true);
      expect(a.pane.scrollTop).toBe(172);
    });
  });

  /*
   * workshop:test-evidence/plan76-S1.json: on the Deck the first Down after landing on each cover did
   * nothing a person could see, and the second left it (2 of 2 runs, both covers). The cover registers
   * itself through an inline ref, which runs again on every render, and each run reset its "already
   * offered" flag: the next Down offered the cover the ring was already on, focused it again, and
   * reported the press handled with nothing changed. The walk now asks where the ring is instead, so a
   * cover the ring is on is never offered to it.
   */
  describe("Down from a cover the ring is already on", () => {
    it("is not a dead press when the cover registered itself again after the ring landed", () => {
      const a = deckAnswer([[100, 500], [500, 560]]);
      const cover = a.cover(a.stops[0]!, [110, 165]);
      cover.focus();
      registerSpoilerFence("cover-1", cover); // a re-render: the same element, registered afresh

      expect(a.down()).toBe(true);

      // The press did something a person can see: text runs on below the cover, so the ring moved to
      // the section's box.
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("walks on to the next cover instead of landing on the same one", () => {
      const a = deckAnswer([[100, 200], [200, 280]]);
      const first = a.cover(a.stops[0]!, [110, 190]);
      const second = a.cover(a.stops[1]!, [210, 270]);
      first.focus();
      registerSpoilerFence("cover-1", first);

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(second);
    });
  });

  describe("A on a section that holds a hidden cover", () => {
    it("opens the first hidden cover on screen inside it", () => {
      const a = deckAnswer([[100, 170], [170, 230]]);
      let opened = 0;
      a.cover(a.stops[0]!, [110, 160], () => (opened += 1));

      expect(openHiddenCoverIn(a.stops[0]!)).toBe(true);
      expect(opened).toBe(1);
    });

    it("does nothing on a section with no hidden cover, or one that is off screen", () => {
      const a = deckAnswer([[100, 170], [700, 760]]);
      let opened = 0;
      a.cover(a.stops[1]!, [710, 750], () => (opened += 1));

      expect(openHiddenCoverIn(a.stops[0]!)).toBe(false);
      expect(openHiddenCoverIn(a.stops[1]!)).toBe(false);
      expect(opened).toBe(0);
    });
  });

  /*
   * Plan 77: a section with text after its cover has a box stop of its own, and Down and Up agree on it
   * whatever the panel is doing: Down goes cover, box, next section; Up goes next section, box, cover.
   * (Until then Down stopped on the box only when a scroll happened to cut the cover off, and Up never
   * did: workshop:test-evidence/plan76-REPLY-STOPS-MIRROR-01-try2.json.) Everything is on screen at once
   * here, so the panel plays no part.
   */
  describe("A section with text after its cover has a box stop, both ways", () => {
    function coverThenText() {
      const a = deckAnswer([[100, 190], [190, 250]]);
      const cover = a.cover(a.stops[0]!, [105, 150]); // 40 px of text below it
      return { ...a, cover };
    }

    it("Down goes cover, the section's box, then the next section", () => {
      const a = coverThenText();
      a.cover.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[1]);
    });

    it("Up goes next section, the box, then the cover, then leaves", () => {
      const a = coverThenText();
      a.stops[1]!.focus();

      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.cover);
      expect(a.up()).toBe(false);
    });

    it("walking Down again after a walk Up offers the box again", () => {
      const a = coverThenText();
      a.stops[1]!.focus();
      a.up();
      a.up();
      expect(document.activeElement).toBe(a.cover);

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("a section that ends with its cover, or is only its cover, has no box stop", () => {
      const a = deckAnswer([[100, 170], [170, 230]]);
      const first = a.cover(a.stops[0]!, [130, 165]); // 5 px below it: the section's own padding
      first.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[1]);
      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(first);
    });

    it("a cover deep in a tall section does not trade the ring with the section's box for ever", () => {
      // A section taller than the band whose cover is deep inside it: Down enters on the box, lands on the
      // cover once it scrolls into view, and the scroll past it hands the ring back to the box (the cover
      // slides off the top). The box stop after the cover is NOT offered on top of that, and the cover is
      // not offered again: the walk goes on to the next section.
      const a = deckAnswer([[20, 100], [100, 700], [700, 760]]);
      const cover = a.cover(a.stops[1]!, [500, 555]);
      a.stops[0]!.focus();

      const landings: Element[] = [];
      for (let i = 0; i < 20 && document.activeElement !== a.stops[2]; i += 1) {
        expect(a.down()).toBe(true);
        const ring = document.activeElement as Element;
        if (landings[landings.length - 1] !== ring) landings.push(ring);
      }

      expect(document.activeElement).toBe(a.stops[2]);
      expect(landings.filter((el) => el === cover)).toHaveLength(1);
      // The box, the cover, and the box once more after a scroll took the cover away: never a third time.
      expect(landings.filter((el) => el === a.stops[1]).length).toBeLessThanOrEqual(2);
    });
  });

  describe("Down into a section that is only a cover", () => {
    it("lands on the cover, lifted clear of the dock, when only the box is on screen", () => {
      // The next section's box starts 1 px above the dock (y 289 against 290) but the cover inside it, 8 px
      // lower, is not on screen yet. The box stands in for the cover (A on it opens the cover), so the walk
      // takes the cover itself, the stop Up lands on.
      const a = deckAnswer([[100, 200], [289, 360]]);
      const cover = a.cover(a.stops[1]!, [297, 352]);
      a.stops[0]!.focus();

      expect(a.down()).toBe(true);

      expect(document.activeElement).toBe(cover);
      expect(a.bottom(cover)).toBeLessThanOrEqual(290 + 4);
    });
  });
}

// Up into an answer from below, when its last section opens with a hidden cover.
// In an answer with two "Spoiler" covers, the last section (a cover with text under it) was a stop walking Down
// (cover 2, then that section's box) but skipped walking Up: Up from choice A went straight to cover 2. Both
// directions must visit the same stops, in opposite order.
// Built the way the Deck behaves: Steam's glide after every landing under each of the harness's rules and none, the
// dock at 290 and at 262. The walk Up comes first, from the row under the answer, then the walk Down from the top
// must be the same stops reversed; and the other way round.
{
  /** The Deck's shape, as near as the sweep shows it: cover 1 then text, a tall section, and a last section that is cover 2 then text. */
  const COVER_THEN_TEXT_LAST: AnswerShape = {
    sections: [[265, 400], [408, 700], [708, 830]],
    covers: [[0, [273, 328]], [2, [716, 771]]],
    start: 69,
  };

  describe.each(WALK_DOCKS)("an answer whose last section is a cover then text, dock at y %i", (dockTop) => {
    describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
      it("Up from the row below lands on the last section's box first, then its cover, the reverse of Down", () => {
        const a = shapedAnswer(COVER_THEN_TEXT_LAST, rule, dockTop);
        a.pane.scrollTop = COVER_THEN_TEXT_LAST.sections[2]![1] - dockTop + 8;
        expect(a.enterFromBelow()).toBe(true);
        expect(a.label(document.activeElement)).toBe("section3");

        const up = walkAnswer(a, "up");
        const down = walkAnswer(a, "down");
        if (process.env.WALK_DEBUG) console.log("UP1", dockTop, rule, up.stops.join(" > "), "|", down.stops.join(" > "));

        expect(up.yielded).toBe(true);
        expect(down.yielded).toBe(true);
        expect(up.problems).toEqual([]);
        expect(down.problems).toEqual([]);
        expect(new Set(up.stops).size).toBe(up.stops.length);
        expect(down.stops).toEqual([...up.stops].reverse());
      });

      it("Down to the end and then Up again visits the same stops", () => {
        const a = shapedAnswer(COVER_THEN_TEXT_LAST, rule, dockTop);
        expect(a.enterFromAbove()).toBe(true);
        const down = walkAnswer(a, "down");
        // Out of the answer at the bottom, and back in from the row below, as the Deck's sweep did.
        expect(a.enterFromBelow()).toBe(true);
        const up = walkAnswer(a, "up");
        if (process.env.WALK_DEBUG) console.log("DOWN", dockTop, rule, down.stops.join(" > "), "|", up.stops.join(" > "));

        expect(down.problems).toEqual([]);
        expect(up.problems).toEqual([]);
        expect(down.stops).toContain("section3");
        expect(up.stops).toEqual([...down.stops].reverse());
      });
    });
  });
}

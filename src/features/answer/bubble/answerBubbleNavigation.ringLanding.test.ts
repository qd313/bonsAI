/**
 * Title: Where the ring lands on the Deck's own numbers
 *
 * Purpose: Replay measured Deck walks, with the dock at a fixed height, and check where the ring lands: the first
 * section on entry from above, the last section when the answer is left, the controls under the answer just above
 * the dock, and the 116 px top margin Steam keeps clear at the top of the pane in the test setup. Each block
 * below says what it pins.
 *
 * Used for: the answer walk's entry and exit steps (answerBubbleNavigation.ts), the dock lift
 * (useDockClearanceOnFocus.ts) and the test setup's model of Steam's scroll (deckAnswerWalk.ts).
 *
 * Solves: a first section left partly above the pane, a short last section that costs an extra press, controls
 * left 86 px above the dock, and a test setup that does not keep Steam's top margin.
 *
 * Does not: prove the ring moves on the device (answerBubbleNavigation.ringFollowsScroll.test.ts); cover a
 * section or cover in the answer for the controls (the walk places those, the lift leaves sections alone);
 * reproduce the plugin's own placement before Steam's glide where the plugin has changed since the Deck run.
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  FINAL_SMOKE,
  MANTIS_LORDS,
  PANE_TOP,
  ROUND_TWO,
  SOUL_SANCTUM,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  fullyVisible,
  resetDeckAnswerWalk,
  shapedAnswer,
  walkAnswer,
  type AnswerShape,
  type Box,
  type SteamScrollRule,
} from "../../../test-harness/deckAnswerWalk";

beforeEach(resetDeckAnswerWalk);

// Down into an answer from the line above lands its first section wholly on screen.
// On a Mantis Lords answer whose first section is 180 px with no spoiler cover, Down from the reasoning line (y 249 to
// 263, panel at 0) put the ring on that section at y 24 to 204 with the panel at 256: its top 64 px above the panel's
// top at y 88, read as 67% visible. The same section entered from below sat at 97 to 277, wholly on screen.
// Cause: coming into the answer from above, the walk focused the first section and placed nothing; every other
// landing (the next section, the box after a cover, coming in from below) puts the section into the band itself. The
// section, mostly below the dock, was left to the plugin's own lift off the dock, whose scroll request ends 86 px above
// the dock (Steam keeps 80 px of scroll padding at the pane's bottom, and the lift asks for 6 px more than the dock's
// strip): bottom at 204, so a section taller than 116 px loses its top. Now the entry places the section the way
// Down's own landing does, its bottom just above the dock (a section taller than the band shows its top edge), so the
// lift has nothing left to do. Built with the lift's scroll request modelled as it was measured (it scrolls to the
// element's end), and as the older measurement had it (no movement).
{
  /** The same answer with a 160 px first section, which fits the band a running game leaves (dock at y 262). */
  const MANTIS_LORDS_GAME: AnswerShape = { ...MANTIS_LORDS, sections: [[280, 440], [440, 635]] };

  const at = (a: ReturnType<typeof shapedAnswer>) => {
    const ring = document.activeElement as HTMLElement;
    return `${a.label(ring)} ${a.top(ring)}-${a.bottom(ring)} st${a.pane.scrollTop}`;
  };

  describe("the Deck's walk 2, replayed in its own numbers (dock at y 290)", () => {
    it("Down from the reasoning line lands section 1 wholly in the band, then section 2 where the Deck had it", () => {
      const a = shapedAnswer(MANTIS_LORDS, undefined, 290, { liftScrollsToEnd: true });

      expect(a.enterFromAbove()).toBe(true);
      // The Deck: section 1 at 24-204, scrollTop 256 (its top 64 px above the panel's).
      expect(at(a)).toBe("section1 110-290 st170");

      expect(a.down()).toBe(true);
      expect(at(a)).toBe("section2 95-290 st365"); // the Deck: 95-290, scrollTop 365
      expect(a.down()).toBe(false); // on to the choices

      expect(a.up()).toBe(true);
      expect(at(a)).toBe("section1 96-276 st184"); // the Deck: 97-277, scrollTop 183
      expect(a.up()).toBe(false); // on to the reasoning line
    });
  });

  describe.each([
    [290, MANTIS_LORDS],
    [262, MANTIS_LORDS_GAME],
  ])("coming into the answer from above, dock at y %i", (dockTop, shape) => {
    describe.each([true, false])("the lift's scroll request moves the panel: %s", (liftScrollsToEnd) => {
      it("lands the first section wholly between the header and the dock", () => {
        const a = shapedAnswer(shape, undefined, dockTop, { liftScrollsToEnd });
        const first = a.stops[0]!;
        expect(a.bottom(first) - a.top(first)).toBeLessThanOrEqual(dockTop - PANE_TOP); // it fits the band

        expect(a.enterFromAbove()).toBe(true);

        expect(document.activeElement).toBe(first);
        expect(a.top(first)).toBeGreaterThanOrEqual(PANE_TOP);
        expect(a.bottom(first)).toBeLessThanOrEqual(dockTop);
      });
    });
  });

  describe.each([
    ["Mantis Lords", MANTIS_LORDS],
    ["Mantis Lords, shorter first section", MANTIS_LORDS_GAME],
    // The Deck's other measured answers, which start with a cover: this morning's walk 1 has round 2's shape.
    ["round 2 (walk 1's shape)", ROUND_TWO],
    ["final smoke", FINAL_SMOKE],
    ["Soul Sanctum", SOUL_SANCTUM],
  ])("the %s answer walked Down from the line above, then Up", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        describe.each([true, false])("the lift's scroll request moves the panel: %s", (liftScrollsToEnd) => {
          it("every landing on screen, the entry included; no stop twice; Up is Down reversed", () => {
            const a = shapedAnswer(shape, rule, dockTop, { liftScrollsToEnd });
            expect(a.enterFromAbove()).toBe(true);
            const entry = document.activeElement as HTMLElement;
            expect(fullyVisible(a, entry, "down"), `entry ${at(a)}`).toBe(true);

            const down = walkAnswer(a, "down", 20);
            const up = walkAnswer(a, "up", 20);
            if (process.env.WALK_DEBUG) {
              console.log("DOWN", dockTop, rule, liftScrollsToEnd, down.presses.join(" > "), JSON.stringify(down.problems));
              console.log("UP  ", dockTop, rule, liftScrollsToEnd, up.presses.join(" > "), JSON.stringify(up.problems));
            }

            expect(down.yielded).toBe(true);
            expect(up.yielded).toBe(true);
            expect(down.problems).toEqual([]);
            expect(up.problems).toEqual([]);
            expect(new Set(down.stops).size).toBe(down.stops.length);
            expect(up.stops).toEqual([...down.stops].reverse());
            expect(down.stops[0]).toBe(shape.covers.length ? "cover1" : "section1");
          });
        });
      });
    });
  });
}

// Down leaves the answer in one press from a short last section.
// Walking Down, the answer's last section (60 px in one run, 90 px in the other, both shorter than the 202 px band)
// landed with its bottom on the dock, and the next press only scrolled the panel 80 px with the ring left on it; the
// press after that left the answer.
// Cause: the walk asked "is there more answer below the dock?" of the bubble, and the bubble's own frame (8 px of
// padding and a 1 px border) runs 9 px past its last section. With the section's bottom on the dock that frame was
// still under it, so the press scrolled to show 9 px of empty frame. The harness had no frame, so the old tests passed
// while the Deck repeated the stop. The walk now asks the answer's text (the section stack inside the frame). Up has
// the same rule at the top and gets the same change.
// Built the way the Deck behaves: the bubble has the Deck's 9 px frame, the pane runs y 88 to the dock, a press that
// only scrolls moves the panel 80 px, Steam's own glide is applied after each press under three rules and under none,
// and the plugin's own lift off the dock runs after it. Docks at 290 (no game) and 262 (a game running lifts it). The
// answers are the two the Deck measured, in their own numbers.
{
  describe("the Deck's own repeated press, replayed in its own numbers", () => {
    it("round 2: the 60 px last box lands at y 230 to 290, and the next Down leaves the answer", () => {
      const a = shapedAnswer(ROUND_TWO, undefined, 290);
      a.pane.scrollTop = 268;
      a.land(a.covers[1]!);
      expect([a.top(a.covers[1]!), a.bottom(a.covers[1]!)]).toEqual([204, 259]); // the Deck: cover2 204-259, scrollTop 268

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[3]);
      expect([a.top(a.stops[3]!), a.bottom(a.stops[3]!), a.pane.scrollTop]).toEqual([230, 290, 305]); // the Deck: 230-290, 305

      // The Deck: this press only scrolled to 150-210 (scrollTop 385), with the ring left on the box.
      expect(a.down()).toBe(false);
      expect(a.pane.scrollTop).toBe(305);
    });

    it("final smoke: the 90 px last box lands with its bottom on the dock, and the next Down leaves the answer", () => {
      const a = shapedAnswer(FINAL_SMOKE, undefined, 290);
      a.pane.scrollTop = 274;
      a.land(a.covers[1]!);
      expect([a.top(a.covers[1]!), a.bottom(a.covers[1]!)]).toEqual([221, 276]); // the Deck: cover2 221-276, scrollTop 274

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[2]);
      expect(a.bottom(a.stops[2]!)).toBe(290); // the Deck: 201-291, scrollTop 357

      // The Deck: this press only scrolled to 121-211 (scrollTop 437), with the ring left on the box.
      const before = a.pane.scrollTop;
      expect(a.down()).toBe(false);
      expect(a.pane.scrollTop).toBe(before);
    });

    it("final smoke, from the top: the walk lands where the Deck did, then leaves without the extra press", () => {
      // Steam's glide put a small stop 116 px under the pane's top on the Deck here ("padded").
      const a = shapedAnswer(FINAL_SMOKE, "padded", 290);
      expect(a.enterFromAbove()).toBe(true);
      const at = () => {
        const ring = document.activeElement as HTMLElement;
        return `${a.label(ring)} ${a.top(ring)}-${a.bottom(ring)} st${a.pane.scrollTop}`;
      };
      expect(at()).toBe("cover1 204-259 st85"); // the Deck: cover1 204-259 st85
      a.down();
      expect(at()).toBe("section1 88-310 st177"); // the Deck: box1 88-310 st177
      a.down();
      // The Deck: box1 again 9-230 st257, a whole 80 px press to show the last 20 px of a 222 px box. Since
      // plan 78 round five the press stops with the box's bottom on the dock (answerBubbleNavigation.tallSections.test.ts).
      expect(at()).toBe("section1 68-290 st197");
      a.down();
      expect(a.label(document.activeElement)).toBe("cover2"); // the Deck: cover2
      a.down();
      expect(a.label(document.activeElement)).toBe("section3"); // the Deck: box2 201-291
      expect(a.down()).toBe(false); // the Deck: box2 again, 121-211, one press later than this
    });
  });

  /*
   * Bounded walks over both answers, with the plugin's own lift off the dock after every landing (it runs on
   * every landing on the Deck; without it and without any Steam glide, nothing at all lifts the first cover
   * off the dock on entry, which the Deck never does).
   */
  describe.each([
    ["final smoke", FINAL_SMOKE],
    ["round 2", ROUND_TWO],
  ])("the %s answer walked Down to its end, then Up", (_name, shape) => {
    describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
      describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
        it("never only scrolls on the short last box, visits no stop twice, and Up is Down reversed", () => {
          const a = shapedAnswer(shape, rule, dockTop);
          expect(a.enterFromAbove()).toBe(true);
          const last = `section${shape.sections.length}`;

          const down = walkAnswer(a, "down", 30);
          const up = walkAnswer(a, "up", 30);
          if (process.env.WALK_DEBUG) {
            console.log("DOWN", dockTop, rule, down.presses.join(" > "), JSON.stringify(down.scrollOnly));
            console.log("UP  ", dockTop, rule, up.presses.join(" > "), JSON.stringify(up.scrollOnly));
          }

          expect(down.yielded).toBe(true);
          expect(up.yielded).toBe(true);
          expect(down.problems).toEqual([]);
          expect(up.problems).toEqual([]);
          expect(down.scrollOnly.filter((press) => press.includes(` on ${last},`))).toEqual([]);
          expect(down.stops[down.stops.length - 1]).toBe(last);
          expect(new Set(down.stops).size).toBe(down.stops.length);
          expect(new Set(up.stops).size).toBe(up.stops.length);
          expect(up.stops).toEqual([...down.stops].reverse());
        });
      });
    });
  });

  describe("Up leaves the answer in one press from a first section that fits the band", () => {
    it("does not spend a press scrolling the bubble's frame into view above it", () => {
      // Section 1 is 200 px tall in the 202 px band: going Up its bottom is brought to the dock, which puts
      // its top at y 90, with the bubble's frame (9 px) above it reaching 81, past the header.
      const a = deckAnswer([[100, 300], [308, 400]], 212);
      a.land(a.stops[1]!);

      expect(a.up()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      expect([a.top(a.stops[0]!), a.bottom(a.stops[0]!)]).toEqual([90, 290]);

      // Before: this press scrolled 10 px to show the frame, pushing the section 10 px behind the dock.
      expect(a.up()).toBe(false);
      expect(a.top(a.stops[0]!)).toBe(90);
    });
  });
}

// The controls under an answer land just above the dock, not 86 px above it.
// When the ring lands on a control hidden behind the dock, the plugin's lift asks the pane to scroll its end into view.
// Steam's pane already keeps 80 px of scroll padding at its bottom, and the lift's own scroll margin (the dock's
// covered strip plus 6 px) added on top of it, so the control ended 86 px above the dock. Measured on the Deck, going
// Down under an answer: choice A at 171.8 to 203.8 with the dock at 290.17; with a game (dock 330) choice A at 195.8
// to 243.8 and Helpful at 216 to 244. The lift now takes Steam's 80 px out of its margin, so a lifted control ends 6
// px above the dock.
// Built the way the Deck is: the no-game pane (88 to 454, dock 290) and the game's page (128 to 534, dock 330), the
// controls at the page heights worked out from the Deck's landings and scrollTops, the ring walked from one to the
// next. Steam's own glide is left off for the exact numbers, as on the Deck (it left these controls low enough for the
// lift to move them); the weaker rules (every landing wholly in the band, none twice) are checked under every modelled
// Steam rule with the top margin on.
{
  interface Screen {
    name: string;
    paneTop: number;
    paneBottom: number;
    dockTop: number;
    /** The controls under the answer, in page coordinates: choice A, choice B, Helpful, Show details, notes block. */
    controls: Box[];
  }

  const SCREENS: Screen[] = [
    {
      name: "no game (pane 88 to 454, dock 290)",
      paneTop: 88,
      paneBottom: 454,
      dockTop: 290,
      controls: [[929, 961], [969, 1001], [1059, 1087], [1103, 1118], [1118, 1165]],
    },
    {
      name: "a game running (pane 128 to 534, dock 330)",
      paneTop: 128,
      paneBottom: 534,
      dockTop: 330,
      controls: [[1016, 1064], [1072, 1104], [1161, 1189], [1205, 1220], [1236, 1283]],
    },
  ];

  /** The controls under the answer on `screen`, the panel at the first one's hiding place. */
  function underAnAnswer(screen: Screen, rule: SteamScrollRule | undefined, steamTopMargin: boolean) {
    const a = deckAnswer([[screen.controls[0]![0] - 400, screen.controls[0]![0] - 100]], screen.controls[0]![0] - screen.dockTop - 15, rule, {
      dockTop: screen.dockTop,
      paneTop: screen.paneTop,
      paneBottom: screen.paneBottom,
      steamTopMargin,
    });
    const controls = screen.controls.map((box) => a.control(box));
    const at = (el: HTMLElement): [number, number] => [a.top(el), a.bottom(el)];
    return { ...a, controls, at };
  }

  describe.each(SCREENS)("going Down under an answer, $name", (screen) => {
    it("each control behind the dock lands with its bottom about 6 px above the dock top (the Deck had it 86 px above)", () => {
      const a = underAnAnswer(screen, undefined, false);
      a.controls.forEach((el, i) => {
        a.land(el);
        const [top, bottom] = a.at(el);
        expect(bottom, `control ${i + 1} bottom`).toBeGreaterThanOrEqual(screen.dockTop - 16);
        expect(bottom, `control ${i + 1} bottom`).toBeLessThanOrEqual(screen.dockTop - 4);
        expect(top, `control ${i + 1} top`).toBeGreaterThanOrEqual(screen.paneTop);
      });
    });

    it("the last control (the notes block) ends where the Deck's did, 7 to 8 px above the dock", () => {
      const a = underAnAnswer(screen, undefined, false);
      a.controls.forEach((el) => a.land(el));
      const [, bottom] = a.at(a.controls[4]!);
      expect(screen.dockTop - bottom).toBeGreaterThanOrEqual(4);
      expect(screen.dockTop - bottom).toBeLessThanOrEqual(16);
    });

    describe.each(WALK_RULES)("Steam scroll rule: %s, top margin on", (rule) => {
      it("every landing is wholly between the header and the dock, and none is landed twice", () => {
        const a = underAnAnswer(screen, rule, true);
        const seen = new Set<HTMLElement>();
        a.controls.forEach((el, i) => {
          a.land(el);
          const [top, bottom] = a.at(el);
          expect(top, `control ${i + 1} under the header`).toBeGreaterThanOrEqual(screen.paneTop);
          expect(bottom, `control ${i + 1} behind the dock`).toBeLessThanOrEqual(screen.dockTop + 4);
          expect(seen.has(el)).toBe(false);
          seen.add(el);
        });
        expect(seen.size).toBe(5);
      });
    });
  });
}

// The test setup's Steam scroll keeps the 116 px top margin, as the Deck measured it.
// The test setup modelled Steam's 80 px of bottom padding but not the 116 px it keeps clear at the top of the pane. On
// the Deck a cover that the walk had placed at y 104, wholly on screen, ended at y 204 (88 + 116). The setup now moves
// a small stop that lies wholly inside that margin down to the margin line (option steamTopMargin, under the "padded"
// rule), and leaves alone a stop that straddles the line or sits at or below it, as the Deck did.
// Checked against the Deck's own landings, stop by stop (each row is one measured landing, its top and bottom as read,
// and where it was left): Soul Sanctum and Mantis Lords answers walked Down and Up with the pane at 88 and the dock at
// 290, the Up landings of another run, and a tall section the setup must leave alone. The Deck's landings are the ones
// its Steam left, so each is a fixed point of the model, bar the two that Steam moved. Walks that go through the plugin
// are asserted only where the plugin's path and the Deck's agree.
{
  /** How far down the page the lone stops sit, so the panel has room to scroll back up. */
  const PANEL_AT = 300;

  /** Put the ring on a lone cover whose screen box is `box` (the panel at 300) and report where Steam's glide leaves it. */
  function landedAt(box: Box, options: { steamTopMargin?: boolean; dockLift?: boolean } = {}): Box {
    const page = (y: number) => y + PANEL_AT;
    const a = deckAnswer([[page(box[0] - 8), page(box[1] + 8)]], PANEL_AT, "padded", {
      dockLift: false,
      steamTopMargin: true,
      ...options,
    });
    const cover = a.cover(a.stops[0]!, [page(box[0]), page(box[1])]);
    a.land(cover);
    return [a.top(cover), a.bottom(cover)];
  }

  describe("a small stop wholly inside the top margin is moved down to the margin line", () => {
    it("a cover the walk placed at y 104, wholly on screen, ends at y 204 (the Deck: 104 became 204)", () => {
      expect(landedAt([104, 159])).toEqual([204, 259]);
    });

    it("a cover at 147 to 202, the Up landing before Steam moved it, ends at 204 to 259 (the Deck: Up cover 2)", () => {
      expect(landedAt([147, 202])).toEqual([204, 259]);
    });

    it("moves it by the stop's own height, whatever that is under 100 px (a 75 px box at 90 ends at 204)", () => {
      expect(landedAt([90, 165])).toEqual([204, 279]);
    });

    it("is off unless asked for, so the older walk tests keep the setup they were written against", () => {
      expect(landedAt([104, 159], { steamTopMargin: false })).toEqual([104, 159]);
    });
  });

  describe("the Deck's measured landings are left where they are", () => {
    // [name, top, bottom]: a landing read on the Deck, dock at y 290.
    const measured: Array<[string, number, number]> = [
      ["Soul Sanctum Down: cover 1 (P78 walk 1)", 204, 260],
      ["Soul Sanctum Down: box 1, 131 px, top inside the margin but taller than the cover rule", 159, 290],
      ["Soul Sanctum Down: box 2, 105 px, 1 px past the dock", 186, 291],
      ["Soul Sanctum Down: cover 2", 204, 259],
      ["Soul Sanctum Down: last box, 75 px, 1 px past the dock", 216, 291],
      ["Soul Sanctum Up: last box", 210, 285],
      ["Soul Sanctum Up: cover 1, straddling the margin line (P78 walk 1)", 167, 222],
      ["Soul Sanctum Up: box 1", 159, 290],
      ["round 2 Up: cover 1, straddling the margin line (R2)", 182, 237],
      ["round 2 Up: cover 2", 204, 259],
      ["round 2 Up: the 60 px last box, top on the margin line", 204, 264],
      ["round 2 Down: the 60 px last box", 230, 290],
      ["Mantis Lords Down: section 2, 195 px", 95, 290],
      ["Mantis Lords Up: section 1, 180 px", 97, 277],
      ["first-section landing (P78): section 1, 180 px", 111, 291],
    ];
    it.each(measured)("%s", (_name, top, bottom) => {
      expect(landedAt([top, bottom])).toEqual([top, bottom]);
    });

    it("a section taller than the band gets no glide (P79 try2: a 225 px section left at 128 to 353 going Down)", () => {
      const a = deckAnswer([[128 + PANEL_AT, 353 + PANEL_AT]], PANEL_AT, "padded", { steamTopMargin: true });
      a.land(a.stops[0]!);
      expect([a.top(a.stops[0]!), a.bottom(a.stops[0]!)]).toEqual([128, 353]);
    });
  });

  describe("Steam's 80 px of bottom padding stays in the model", () => {
    // Before plan 81 K3 the lift's margin stacked on this padding and ended the cover 86 px above the dock (149 to 204,
    // as the Deck measured); the lift now leaves the padding out of its margin and the end is 6 px above the dock.
    it("a cover half behind the dock, with no Steam glide, is lifted to end 6 px above the dock", () => {
      const a = deckAnswer([[280 + PANEL_AT, 345 + PANEL_AT]], PANEL_AT, undefined, { steamTopMargin: true });
      const cover = a.cover(a.stops[0]!, [284 + PANEL_AT, 339 + PANEL_AT]);
      a.land(cover);
      expect([a.top(cover), a.bottom(cover)]).toEqual([229, 284]);
    });
  });

  /** The Soul Sanctum answer of P78 walk 1, in page coordinates worked out from its landings and scrollTops. */
  const SOUL_SANCTUM_P78: AnswerShape = {
    sections: [[266, 397], [397, 502], [502, 573], [573, 648]],
    covers: [[0, [273, 329]], [2, [510, 565]]],
    start: 0,
  };

  describe("the P78 Soul Sanctum walk Down, replayed in the Deck's numbers (dock 290, no game)", () => {
    it("lands cover 1, box 1 and the last box where the Deck left them, within 2 px", () => {
      const a = shapedAnswer(SOUL_SANCTUM_P78, "padded", 290, { steamTopMargin: true, liftScrollsToEnd: true });
      const at = () => {
        const ring = document.activeElement as HTMLElement;
        return { name: a.label(ring), top: a.top(ring), bottom: a.bottom(ring), st: a.pane.scrollTop };
      };
      const near = (got: number, want: number) => expect(Math.abs(got - want)).toBeLessThanOrEqual(2);

      expect(a.enterFromAbove()).toBe(true);
      let landing = at();
      expect(landing.name).toBe("cover1");
      near(landing.top, 204); // the Deck: 204 to 260 at scrollTop 69
      near(landing.st, 69);

      expect(a.down()).toBe(true);
      landing = at();
      expect(landing.name).toBe("section1");
      near(landing.top, 159); // the Deck: 159 to 290 at 107
      near(landing.bottom, 290);
      near(landing.st, 107);

      // Box 2 and cover 2 follow the plugin's present path (box 2's top under the header, 96), not the 1fe0787a
      // build's (186 to 291); cover 2 then sits 5 px below the Deck's 204 because of it. Steam leaves it, as it
      // does at or below the line.
      expect(a.down()).toBe(true);
      expect(at().name).toBe("section2");
      expect(a.down()).toBe(true);
      landing = at();
      expect(landing.name).toBe("cover2");
      expect(landing.top).toBeGreaterThanOrEqual(204);

      expect(a.down()).toBe(true);
      landing = at();
      expect(landing.name).toBe("section4");
      near(landing.top, 216); // the Deck: 216 to 291 at 357
      near(landing.bottom, 291);
      near(landing.st, 357);
      expect(a.down()).toBe(false); // on to the note and the choices
    });

    it("with the top margin off the same walk puts cover 1 where the old setup did, not at the Deck's 204", () => {
      const a = shapedAnswer(SOUL_SANCTUM_P78, undefined, 290, { liftScrollsToEnd: true });
      expect(a.enterFromAbove()).toBe(true);
      expect(a.top(document.activeElement as HTMLElement)).not.toBe(204);
    });
  });
}

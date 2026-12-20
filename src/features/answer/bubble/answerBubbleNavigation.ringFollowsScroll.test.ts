/**
 * Title: The answer walk keeps the ring on something you can see
 *
 * Purpose: Check that, after a press that scrolls, the ring is never left on a cover, a revealed cover's hide line
 * or a word that the scroll has cut off: it moves to the section that holds it and the scroll stays. Reading a
 * tall section by scrolling is unchanged. The second block runs the same walks inside a page that has lost the
 * browser's focus, where Steam gives a section's first word the ring instead of the section. Each block below says
 * what it pins.
 *
 * Used for: the ring-follows-the-scroll step of the answer walk (answerBubbleNavigation.ts) and the lost-focus
 * walk beside it.
 *
 * Solves: the ring left on a word or a cover that has scrolled off the screen, an extra Down per cover that seems
 * to do nothing, and a long answer where Down is stuck until Quick Access is closed and opened again.
 *
 * Does not: prove the ring moves on the device. On the device Steam calls the section's move handler, which calls
 * focusAnswerStop (a plain focus() between two Focusables of the same answer, the call the walk already makes
 * from a cover or word to the next section). Also does not prove that Steam really picks the first word on the
 * Deck: the rig cannot take the page's focus away.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  PANE_TOP,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  resetDeckAnswerWalk,
  steamGlide,
  type Box,
  type SteamScrollRule,
} from "../../../test-harness/deckAnswerWalk";
import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";

beforeEach(resetDeckAnswerWalk);

// The answer walk keeps the ring on something you can see.
// Built from the shapes the Deck measured: the visible band runs from y 88 to the dock at y 290, and a press that only
// scrolls moves the panel 80 px.
// - Down onto an underlined game word, then five presses that only scrolled with the ring still on the word, 300 px
//   above the screen.
// - A press that only scrolled left the ring on a cover with a third of it cut off at the top.
// - Each cover cost one extra Down that seemed to do nothing, with the cover 67% behind the tab bar while the ring sat
//   on it.
// The rule under test: after a press that scrolls, the ring is never left on a cover, a revealed cover's hide line or
// a word that the scroll has cut off; it moves to the section that holds it and the scroll stays. Reading a tall
// section by scrolling is unchanged.
{
  /*
   * The Deep Rock Galactic answer: one tall section (662 px) holding a list, and in it the word
   * "overclock" (index 3) at content y 521, with the last section 440 px below it. The ring landed on
   * the word with the panel at 332; the Deck's next five presses only scrolled.
   */
  describe("Down through a tall section with the ring on an underlined word", () => {
    it("moves the ring to the section before the word is carried off the top, and keeps scrolling", () => {
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const wordEl = a.word(a.stops[0]!, [521, 536]);
      wordEl.focus();
      expect(a.top(wordEl)).toBe(189);

      const scrolls: number[] = [];
      let presses = 0;
      while (document.activeElement !== a.stops[1] && presses < 12) {
        expect(a.down()).toBe(true);
        presses += 1;
        scrolls.push(a.pane.scrollTop);
        const ring = document.activeElement as HTMLElement;
        // The whole point: whatever the ring is on after a press, it is not cut off above the pane.
        expect(ring === a.stops[0] || ring === a.stops[1] || a.top(ring) >= PANE_TOP).toBe(true);
      }

      // Reading a tall section by scrolling is untouched: 80 px a press, then onto the last section,
      // the same six presses the Deck took (five scroll-only presses, then the move on). Since plan 78
      // round five the last of them stops with the section's bottom on the dock (19 px, not 80), and the
      // move on brings the next section under the header.
      expect(scrolls).toEqual([412, 492, 572, 652, 671, 865]);
      expect(presses).toBe(6);
      expect(document.activeElement).toBe(a.stops[1]);
    });

    it("hands the ring to the section on the press that cuts the word, not before", () => {
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const wordEl = a.word(a.stops[0]!, [521, 536]);
      wordEl.focus();

      a.down(); // the word is at y 109, still inside the band
      expect(document.activeElement).toBe(wordEl);

      a.down(); // now at y 29
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("does not land on the word it just left, even while a sliver of it still shows", () => {
      // The word ends up cut by 8 px at the top with its bottom still inside the band: the shape that
      // would make the walk land on it, scroll it away, move off it, and land on it again.
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const wordEl = a.word(a.stops[0]!, [572, 587]);
      wordEl.focus();

      a.down(); // y 160 -> stays
      expect(document.activeElement).toBe(wordEl);
      a.down(); // y 80: cut
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.bottom(wordEl)).toBeGreaterThan(PANE_TOP); // a sliver of it is still on screen

      a.down();
      expect(document.activeElement).not.toBe(wordEl);
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("still walks on to a word further down, and not back to one above", () => {
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const above = a.word(a.stops[0]!, [430, 445]);
      const here = a.word(a.stops[0]!, [572, 587]);
      const below = a.word(a.stops[0]!, [760, 775]);
      here.focus();

      a.down(); // scroll, still visible
      a.down(); // cut: the ring goes to the section
      expect(document.activeElement).toBe(a.stops[0]);
      a.down(); // the word below is now on screen and ahead: the walk lands on it
      expect(document.activeElement).not.toBe(above);
      expect(document.activeElement).toBe(below);
    });

    it("keeps skipping the words it has passed for as long as the ring stays in that section", () => {
      // Round two: the memory used to end when the word came back on screen, which is exactly what
      // Steam's own scroll does after the ring moves to the section, and the walk then went round
      // in a circle (plan76-P76-WALK-COVERS.json). It now belongs to the section, whatever the panel does.
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const first = a.word(a.stops[0]!, [430, 445]);
      const second = a.word(a.stops[0]!, [572, 587]);
      second.focus();
      a.down();
      a.down(); // the second word is cut: the ring is on the section
      expect(document.activeElement).toBe(a.stops[0]);

      a.pane.scrollTop = 332; // the panel is put back: both words are on screen, the ring is unchanged
      a.down();

      expect(document.activeElement).not.toBe(first); // it is before the word the ring left
      expect(document.activeElement).not.toBe(second);
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("leaves the ring alone when the word is still wholly on screen after the scroll", () => {
      const a = deckAnswer([[299, 961], [961, 991]], 332);
      const wordEl = a.word(a.stops[0]!, [621, 636]);
      wordEl.focus();

      a.down();
      expect(document.activeElement).toBe(wordEl);
    });
  });

  describe("Up through a tall section with the ring on an underlined word", () => {
    it("moves the ring to the section when the scroll carries the word off the bottom", () => {
      // The panel is at 700 and the word sits at y 250, just above the dock (readable band ends at 290).
      const a = deckAnswer([[100, 961], [961, 991]], 700);
      const wordEl = a.word(a.stops[0]!, [950, 965]);
      wordEl.focus();
      expect(a.top(wordEl)).toBe(250);

      expect(a.up()).toBe(true); // 700 -> 620: the word is now at y 330, behind the dock
      expect(a.pane.scrollTop).toBe(620);
      expect(a.top(wordEl)).toBe(330);
      expect(document.activeElement).toBe(a.stops[0]);
    });

    it("leaves the ring on the word while it is still above the dock after the scroll", () => {
      const a = deckAnswer([[100, 961], [961, 991]], 700);
      const wordEl = a.word(a.stops[0]!, [890, 905]); // y 190
      wordEl.focus();

      expect(a.up()).toBe(true); // y 270: still on screen
      expect(document.activeElement).toBe(wordEl);
    });
  });

  /*
   * The Hollow Knight Soul Sanctum answer, in the Deck's numbers (COVER-SCROLL): section 1 holds a
   * paragraph, a cover 55 tall and a paragraph; section 2 is one paragraph; section 3 is a cover and
   * a paragraph (218 tall). The ring was on cover 1 at y 149 with the panel at 140.
   */
  describe("Down with the ring on a cover", () => {
    const SECTIONS: Box[] = [[250, 441], [487, 637], [637, 855]];

    it("moves the ring to the cover's section box, wholly on screen, when text runs on below the cover", () => {
      const a = deckAnswer(SECTIONS, 140);
      const cover1 = a.cover(a.stops[0]!, [289, 344]);
      cover1.focus();
      expect(a.top(cover1)).toBe(149);

      expect(a.down()).toBe(true);

      // The section's box is the stop after its last cover (plan 77), so the ring goes to it at once
      // instead of after a scroll that cuts the cover off. Until 2026-09-29 that scroll left the box at
      // 67% visible, its top third under the tab header (plan76-P76-WALK-COVERS-try2.json).
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(PANE_TOP);
      expect(a.bottom(a.stops[0]!)).toBeLessThanOrEqual(290);
      expect(a.top(cover1)).toBeGreaterThanOrEqual(PANE_TOP);
    });

    it("brings a box that starts under the tab header back into the band when the ring moves to it", () => {
      // A cover with a word-sized stop after it can still be cut by a scroll: here the first of two covers
      // in one section, the second below the screen. The scroll cuts the first, the ring moves to the box,
      // and the box is set under the header, cover and all. The section runs 80 px past the dock, so the
      // press is a whole one (a press stops at a section's end when that is nearer, plan 78 round five).
      const a = deckAnswer([[250, 510], [517, 667]], 140);
      const first = a.cover(a.stops[0]!, [289, 344]);
      a.cover(a.stops[0]!, [640, 695]);
      first.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(PANE_TOP);
      expect(a.top(first)).toBeGreaterThanOrEqual(PANE_TOP);
    });

    /*
     * workshop:test-evidence/plan76-S1.json: the first Down after landing on each cover did nothing a
     * person could see, and the second left it (2 of 2 runs, both covers), with the cover 67% behind
     * the tab bar at the dead press. Whatever the cover's height on screen, a Down whose next stop is
     * off screen must either move the ring or visibly scroll the panel, and leave the ring on something
     * that is on screen.
     */
    it("no Down from a cover is a dead press, wherever the cover sits when the ring lands on it", () => {
      for (let coverTop = 100; coverTop <= 240; coverTop += 10) {
        resetDeckAnswerWalk();
        // A tall section holding the cover, and the next section far below the screen.
        const a = deckAnswer([[coverTop - 40, coverTop + 400], [coverTop + 400, coverTop + 460]]);
        const cover = a.cover(a.stops[0]!, [coverTop, coverTop + 55]);
        cover.focus();
        const scrolledFrom = a.pane.scrollTop;

        expect(a.down()).toBe(true);

        const ring = document.activeElement as HTMLElement;
        const somethingHappened = ring !== cover || a.pane.scrollTop !== scrolledFrom;
        expect(somethingHappened, `cover at ${coverTop}`).toBe(true);
        expect(ring === a.stops[0] || a.top(ring) >= PANE_TOP, `cover at ${coverTop}`).toBe(true);
      }
    });

    it("does the same for a revealed cover's hide line", () => {
      // As above, a section running a whole press past the dock, so the press cuts the line.
      const a = deckAnswer([[250, 510], [517, 667]], 140);
      const hide = a.hideLine(a.stops[0]!, [289, 304]);
      hide.focus();

      expect(a.down()).toBe(true);
      expect(document.activeElement).toBe(a.stops[0]);
      // The scroll carried the line 19 px above the band; the box that now holds the ring is brought
      // back under the header (taller than the band, so right under it), and the line with it.
      expect(a.top(a.stops[0]!)).toBe(PANE_TOP);
      expect(a.top(hide)).toBeGreaterThanOrEqual(PANE_TOP);
    });

    it("does not put the ring back on the cover it left, and walks on to the next section", () => {
      const a = deckAnswer(SECTIONS, 140);
      const cover1 = a.cover(a.stops[0]!, [289, 344]);
      cover1.focus();

      a.down(); // hop to section 1, brought wholly under the header: section 2 is now below the dock
      expect(document.activeElement).toBe(a.stops[0]);
      let presses = 0;
      while (document.activeElement === a.stops[0] && presses < 6) {
        expect(a.down()).toBe(true); // scrolls the panel until section 2 is on screen, then lands on it
        presses += 1;
        expect(document.activeElement).not.toBe(cover1);
      }
      expect(document.activeElement).toBe(a.stops[1]);
      expect(presses).toBeLessThanOrEqual(2);
    });

    it("lands on a cover in the next section rather than on the section around it", () => {
      const a = deckAnswer(SECTIONS, 380);
      const cover3 = a.cover(a.stops[2]!, [645, 700]);
      a.stops[1]!.focus();

      expect(a.down()).toBe(true); // section 3 starts at y 257 and its cover at y 265: both on screen
      expect(document.activeElement).toBe(cover3);
    });
  });
}

// Down and Up through a long answer while the page has lost focus and Steam rings a section's first word.
// Down was stuck in a very long answer until Quick Access was closed and opened again. The one loop found by reading
// the code: the panel's page is without the browser's focus, so a section is reached by Steam's own transfer, and
// Steam gives the ring to the first underlined word inside the section, not to the section. Down scrolled 80 px, the
// word was cut off, the walk "handed the ring to the section" (the ring stayed on the word), and scrolled back to the
// section's top. Every press the same.
// Built on the Deck's pane inside a page whose focus a test takes away (lostFocusPanel.tsx). Steam's glide follows the
// ring here, and only when the ring moved, under the three rules and none. "late": the ring arrives once the press is
// over. That is what the Deck's own log shows for a transfer onto a section (every such line reads "followed false",
// with the ring still on the stop before), so a walk that only works when the ring moves at once is caught.
// The last group is the other way round: where Steam does give the section the ring, the walk must be the focused
// walk, press for press. Words and covers have no nav node in the plugin, so without the page's focus the walk cannot
// hop onto them; that group gives them one, or no lost-focus walk could have their stops to compare.
{

  /** Section heights, and how far down each section its words sit: at the head, in the middle, at the end. */
  const LONG: Array<[height: number, words: number[]]> = [
    [180, []], [420, [10, 200, 390]], [130, [40]], [520, [5, 260]], [300, [250]], [90, []], [450, [60]], [140, [100]],
  ];

  /** The same with a shut cover at a section's head (words after it or none) and one further down a tall section. */
  const COVERED: Array<[height: number, words: number[], covers: number[]]> = [
    [180, [60], []], [300, [], [8]], [420, [100, 200, 390], [8]], [240, [40, 90], []], [520, [5, 260], [330]],
    [71, [], [8]], [450, [60], []], [160, [100], [8]],
  ];

  type Case = { rule: SteamScrollRule | undefined; dock: number; late: boolean; lands: "word" | "section" };

  let page: PanelPage;
  type Layout = Array<[height: number, words: number[], covers?: number[]]>;

  /** `innerNav`: words and covers take Steam's transfer too (see the header). */
  function longAnswer({ rule, dock, late, lands }: Case, layout: Layout = LONG, innerNav = false) {
    const boxes: Box[] = [];
    const wordsAt: Array<[number, Box]> = [];
    const coversAt: Array<[number, Box]> = [];
    let y = 120;
    layout.forEach(([height, words, covers = []], i) => {
      boxes.push([y, y + height]);
      for (const at of words) wordsAt.push([i, [y + at, y + at + 15]]);
      for (const at of covers) coversAt.push([i, [y + at, y + at + 55]]);
      y += height + 8;
    });
    const a = deckAnswer(boxes, 0, undefined, { dockTop: dock, dockLift: false });
    Object.defineProperty(a.pane, "scrollHeight", { value: y + 400, configurable: true });
    page = mountPanelPage();
    page.host.appendChild(page.doc.adoptNode(a.pane));
    const covers = coversAt.map(([i, box]) => a.cover(a.stops[i]!, box));
    const words = wordsAt.map(([i, box]) => a.word(a.stops[i]!, box));
    /* A section's stops in the page's own order, top to bottom: the walk reads covers by that and words by place. */
    for (const stop of a.stops) stop.append(...([...stop.children] as HTMLElement[]).sort((x, y) => a.top(x) - a.top(y)));
    let pending: HTMLElement | null = null;
    const giveNav = (el: HTMLElement, target: HTMLElement) => {
      const TakeFocus = () => {
        if (late) pending = target;
        else page.steamMove(target);
        return true;
      };
      registerRowNav(el, { current: { TakeFocus } });
    };
    a.stops.forEach((stop, i) => {
      const firstWord = words[wordsAt.findIndex(([section]) => section === i)];
      giveNav(stop, lands === "word" && firstWord ? firstWord : stop);
    });
    if (innerNav) [...words, ...covers].forEach((el) => giveNav(el, el));
    const name = (el: Element | null) => {
      const w = words.indexOf(el as HTMLElement);
      const c = covers.indexOf(el as HTMLElement);
      if (c >= 0) return `cover${c + 1}`;
      return w >= 0 ? `word${w + 1}` : `section${a.stops.indexOf(el as HTMLDivElement) + 1}`;
    };
    const glideFrom = (before: HTMLElement | null) => {
      const ring = page.ring();
      if (ring && ring !== before) steamGlide(ring, a.pane, rule, { paneTop: PANE_TOP, dockTop: dock });
    };
    const press = (dir: "down" | "up" | "enter") => {
      const before = page.ring();
      const handled = dir === "enter" ? a.enterFromAbove() : dir === "down" ? a.down() : a.up();
      if (pending) page.steamMove(pending);
      pending = null;
      glideFrom(before);
      return handled;
    };
    /**
     * Press one way until the answer gives the press up, at most `limit` times. `repeats`: a ring and scroll position
     * the walk had already been in. `back`: a press that left the ring where it was and moved the pane the wrong way.
     */
    const walk = (dir: "down" | "up", limit: number) => {
      const at = () => `${name(page.ring())}@${a.pane.scrollTop}`;
      const log = [at()];
      const repeats: string[] = [];
      const back: string[] = [];
      let left = false;
      for (let i = 1; i <= limit && !left; i += 1) {
        const before = page.ring();
        const scroll = a.pane.scrollTop;
        if (!press(dir)) {
          left = true;
          break;
        }
        const moved = a.pane.scrollTop - scroll;
        if (before === page.ring() && (dir === "down" ? moved <= 0 : moved >= 0)) back.push(`press ${i}: ${at()}`);
        if (log.includes(at())) repeats.push(`press ${i}: ${at()}`);
        log.push(at());
      }
      return { left, repeats, back, trail: log.join(" > ") };
    };
    return { ...a, words, walk, press };
  }

  const CASES: Case[] = WALK_RULES.flatMap((rule) => WALK_DOCKS.flatMap((dock) => [true, false].flatMap((late) =>
    (["word", "section"] as const).map((lands) => ({ rule, dock, late, lands })))));

  describe("a long answer while the panel's page has lost the browser's focus", () => {
    afterEach(() => page.remove());

    it.each(CASES)("rule $rule, dock $dock, ring late $late, transfer lands on the $lands: 30 Downs reach the end", (c) => {
      const a = longAnswer(c);
      page.steamMove(a.stops[0]!);
      page.setFocused(false);
      const down = a.walk("down", 30);
      expect(down.repeats, down.trail).toEqual([]);
      expect(down.back, down.trail).toEqual([]);
      expect(down.left, down.trail).toBe(true);
      expect(a.stops[a.stops.length - 1]!.contains(page.ring()), down.trail).toBe(true);

      /* And back up from there, the press turned round in place: the mirror, to the first section. */
      const up = a.walk("up", 30);
      expect(up.repeats, up.trail).toEqual([]);
      expect(up.back, up.trail).toEqual([]);
      expect(up.left, up.trail).toBe(true);
      expect(page.ring()).toBe(a.stops[0]);
    });

    /* The focus goes away while the ring is on a word the walk put it on: the first, the second or the last of one section. */
    it.each(CASES.flatMap((c) => [0, 1, 2].map((word) => ({ ...c, word }))))(
      "rule $rule, dock $dock, ring late $late, lands on the $lands: focus lost on word $word, Down and Up both get out",
      ({ word, ...c }) => {
        for (const dir of ["down", "up"] as const) {
          resetDeckAnswerWalk();
          const a = longAnswer(c);
          const at = a.words[word]!;
          a.pane.scrollTop = Math.max(0, a.top(at) - PANE_TOP - 60);
          page.steamMove(at);
          page.setFocused(false);
          const walk = a.walk(dir, 30);
          /* Up from the first word asks Steam for the section once: that one press may find nothing to move. */
          const still = dir === "up" && word === 0 && c.lands === "word" ? 1 : 0;
          expect(walk.repeats.length, `${dir}: ${walk.trail}`).toBeLessThanOrEqual(still);
          expect(walk.back.length, `${dir}: ${walk.trail}`).toBeLessThanOrEqual(still);
          expect(walk.left, `${dir}: ${walk.trail}`).toBe(true);
          if (dir === "down") page.remove();
        }
      },
    );
  });

  describe("Steam gives the section the ring: the lost-focus walk is the focused walk, press for press", () => {
    afterEach(() => page.remove());

    const walkBothWays = (c: Case, layout: Layout, focused: boolean) => {
      resetDeckAnswerWalk();
      const a = longAnswer(c, layout, true);
      page.steamMove(a.control([96, 112]));
      page.setFocused(focused);
      expect(a.press("enter")).toBe(true); // Down from the row above the answer
      const down = a.walk("down", 60);
      const up = a.walk("up", 60);
      expect([down.left, up.left], `${down.trail} || ${up.trail}`).toEqual([true, true]);
      return { down: down.trail, up: up.trail };
    };

    it.each(CASES.filter((c) => c.lands === "section").flatMap((c) => [
      { ...c, shape: "words", layout: LONG as Layout },
      { ...c, shape: "words and covers", layout: COVERED as Layout },
    ]))("rule $rule, dock $dock, ring late $late, $shape", ({ layout, shape, ...c }) => {
      const focused = walkBothWays(c, layout, true);
      page.remove();
      expect(focused.down).toContain("word1@");
      if (shape !== "words") expect(focused.down).toContain("cover1@");
      expect(walkBothWays(c, layout, false)).toEqual(focused);
    });
  });
}

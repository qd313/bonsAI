/**
 * Title: Down and Up through an opened cover, and into a cover that sits deep in a section
 *
 * Purpose: Walk an answer on the Deck's numbers where a cover is open or sits deep in a tall section: Down
 * onto the "tap to hide" line from every side with Up as its mirror, Up through an opened ending cover on a
 * short answer and a tall one, and Down into a section whose cover sits deep inside it, which must be read
 * from its top first. Each block below says what it pins.
 *
 * Used for: answerBubbleNavigation.ts (focusFirstAnswerChunk, moveDownInAnswer, handleAnswerBubbleMoveUp,
 * focusLastAnswerChunk), answerBubbleHideLineUp.ts, answerBubbleWordsUp.ts.
 *
 * Solves: a walk that skips an opened cover's hide line, or lands on a deep cover before the text above it.
 *
 * Does not: draw the real transcript (MainTabChatTranscript.coveredEndingChoice.test.tsx does, with a short
 * answer; its stand-in cannot draw a section taller than the screen, this harness can); cover what an Up out
 * of the answer's top lands on (that is Steam's own step, or the summed-up row's); prove the ring moves on the
 * device (answerBubbleNavigation.ringFollowsScroll.test.ts).
 */
import { beforeEach, describe, expect, it } from "vitest";
import {
  TALL_416,
  TALL_446,
  WALK_DOCKS,
  WALK_RULES,
  deckAnswer,
  fullyVisible,
  resetDeckAnswerWalk,
  shapedAnswer,
  walkAnswer,
  type AnswerShape,
  type Box,
} from "../../../test-harness/deckAnswerWalk";
import { registerAnswerBubbleNav } from "../../../shared/dpad/answerBubbleElRegistry";
import { registerOpenCoverHideLine } from "../../../shared/dpad/spoilerFenceRegistry";

// Down into an opened cover lands on its "tap to hide" line, from every side, and Up is the mirror.
// Tested at the level of the answer's own walk, with the Deck's numbers and Steam's scroll after every press. On the
// Deck, one Down from the question row into an answer whose cover was open landed on "Answer, part 1" (y 154 to 351),
// not on "tap to hide" (168 to 183): only a shut cover was looked for on the way in. The same line was missed from a
// section above the cover, the shape of an answer with a line or a paragraph before it. Each walk goes from the row
// above the answer Down to the first button under it, then Up again and out; the Up list must be the Down list
// reversed.
{
  type Shape = {
    name: string;
    sections: Box[];
    /** Opened covers' hide lines, shut covers and underlined words, each as [section, box]. */
    open: Array<[number, Box]>;
    shut?: Array<[number, Box]>;
    words?: Array<[number, Box]>;
    /** The stops between the row above and the first button, in Down's order. */
    stops: string[];
  };

  /* A 150 px ending answer, its hide line 14 px down, as the Deck had it; and one taller than the screen. */
  const SHORT: Box = [280, 430];
  const TALL: Box = [280, 930];
  const HEAD: Box = [294, 309];
  const ENDINGS: Shape[] = [
    { name: "no word", sections: [SHORT], open: [[0, HEAD]], stops: ["hide 1"] },
    { name: "one word", sections: [SHORT], open: [[0, HEAD]], words: [[0, [350, 365]]], stops: ["hide 1", "word 1"] },
    {
      name: "two words",
      sections: [SHORT],
      open: [[0, HEAD]],
      words: [[0, [330, 345]], [0, [390, 405]]],
      stops: ["hide 1", "word 1", "word 2"],
    },
    { name: "tall, no word", sections: [TALL], open: [[0, HEAD]], stops: ["hide 1", "section 1"] },
    /* Lane MB's shape: the plugin's own line above the cover is a section of its own. */
    {
      name: "a line above the cover",
      sections: [[280, 310], [318, 468]],
      open: [[1, [332, 347]]],
      stops: ["section 1", "hide 1"],
    },
    {
      name: "a line above the cover, two words",
      sections: [[280, 310], [318, 468]],
      open: [[1, [332, 347]]],
      words: [[1, [370, 385]], [1, [420, 435]]],
      stops: ["section 1", "hide 1", "word 1", "word 2"],
    },
  ];
  const OTHERS: Shape[] = [
    {
      name: "a paragraph, an opened cover, a paragraph",
      sections: [[280, 360], [370, 550], [560, 650]],
      open: [[1, [384, 399]]],
      words: [[1, [460, 475]]],
      stops: ["section 1", "hide 1", "word 1", "section 3"],
    },
    {
      name: "the opened cover starts below the dock",
      sections: [[280, 460], [470, 620]],
      open: [[1, [484, 499]]],
      stops: ["section 1", "hide 1"],
    },
    {
      name: "two opened covers with a paragraph between",
      sections: [[280, 400], [408, 500], [508, 640]],
      open: [[0, HEAD], [2, [522, 537]]],
      words: [[2, [580, 595]]],
      stops: ["hide 1", "section 2", "hide 2", "word 1"],
    },
    {
      name: "an opened cover, then a shut one",
      sections: [[280, 400], [408, 479]],
      open: [[0, HEAD]],
      shut: [[1, [416, 471]]],
      stops: ["hide 1", "cover 1"],
    },
    /* The word is the opened cover's own stop: a shut cover already on screen below it does not take its turn. */
    {
      name: "an opened cover with a word, then a shut one",
      sections: [[280, 370], [378, 449]],
      open: [[0, HEAD]],
      shut: [[1, [386, 441]]],
      words: [[0, [330, 345]]],
      stops: ["hide 1", "word 1", "cover 1"],
    },
    {
      name: "an opened cover with a word and a shut one in one section",
      sections: [[280, 420]],
      open: [[0, HEAD]],
      shut: [[0, [357, 412]]],
      words: [[0, [325, 340]]],
      stops: ["hide 1", "word 1", "cover 1"],
    },
    {
      name: "a shut cover, then an opened one",
      sections: [[280, 351], [359, 480]],
      open: [[1, [373, 388]]],
      shut: [[0, [288, 343]]],
      stops: ["cover 1", "hide 1"],
    },
    {
      name: "an opened cover and a shut one in one section",
      sections: [[280, 420]],
      open: [[0, HEAD]],
      shut: [[0, [357, 412]]],
      stops: ["hide 1", "cover 1"],
    },
    {
      name: "the same, under a paragraph",
      sections: [[280, 330], [338, 478]],
      open: [[1, [352, 367]]],
      shut: [[1, [415, 470]]],
      stops: ["section 1", "hide 1", "cover 1"],
    },
    /* Not at the head of its section: the section's box is the stop, both ways, and its opening is read first. */
    {
      name: "an opened cover deep in a tall section",
      sections: [[280, 720]],
      open: [[0, [640, 655]]],
      stops: ["section 1"],
    },
  ];

  const RULES = ["top", "padded", "center"] as const;
  const SCREENS = RULES.flatMap((rule) => [290, 262].flatMap((dockTop) => [false, true].map((margin) => ({ rule, dockTop, margin }))));

  function setUp(shape: Shape, screen: (typeof SCREENS)[number]) {
    const a = deckAnswer(shape.sections, 0, screen.rule, { dockTop: screen.dockTop, steamTopMargin: screen.margin });
    const names = new Map<Element, string>();
    a.stops.forEach((el, i) => names.set(el, `section ${i + 1}`));
    shape.open.forEach(([s, box], i) => {
      const hide = a.hideLine(a.stops[s]!, box);
      registerOpenCoverHideLine(`open-${i}`, hide);
      names.set(hide, `hide ${i + 1}`);
    });
    /* Drawn top to bottom, as the page has them: the walk asks which of a word and a cover comes first. */
    const small = [
      ...(shape.shut ?? []).map(([s, box], i) => ({ s, box, name: `cover ${i + 1}`, draw: a.cover })),
      ...(shape.words ?? []).map(([s, box], i) => ({ s, box, name: `word ${i + 1}`, draw: a.word })),
    ].sort((x, y) => x.box[0] - y.box[0]);
    small.forEach(({ s, box, name, draw }) => names.set(draw(a.stops[s]!, box), name));
    const end = shape.sections[shape.sections.length - 1]![1];
    const choice = a.control([end + 20, end + 50]);
    names.set(choice, "A");
    const nameOf = () => names.get(document.activeElement!) ?? "?";
    /** One press: no press claimed while nothing moved, and a small stop it lands on is wholly on screen. */
    const step = (press: () => boolean, trail: string[]): boolean => {
      const ring = document.activeElement as HTMLElement;
      const shown = a.pane.scrollTop;
      if (!press()) return false;
      const now = document.activeElement as HTMLElement;
      expect(now !== ring || a.pane.scrollTop !== shown, `claimed on ${nameOf()}, nothing moved: ${trail.join(" > ")}`).toBe(true);
      if (now === ring) return true;
      expect(trail, `${nameOf()} visited twice: ${trail.join(" > ")}`).not.toContain(nameOf());
      trail.push(nameOf());
      if (!a.stops.includes(now as HTMLDivElement)) {
        const where = `${nameOf()} at ${a.top(now)} to ${a.bottom(now)}`;
        expect(a.top(now) >= a.paneTop - 1 && a.bottom(now) <= a.dockTop + 4, where).toBe(true);
      }
      return true;
    };
    const byName = (name: string) => [...names].find(([, n]) => n === name)![0] as HTMLElement;
    return { a, choice, step, nameOf, byName };
  }

  describe.each([...ENDINGS, ...OTHERS])("an answer with an opened cover ($name)", (shape) => {
    beforeEach(() => {
      resetDeckAnswerWalk();
      registerAnswerBubbleNav("turn-1", { current: null });
    });

    it.each(SCREENS)("$rule glide, dock at $dockTop, Steam's top margin $margin: Down from the row above, then Up and out", (screen) => {
      const { a, choice, step } = setUp(shape, screen);
      const down: string[] = [];
      expect(step(a.enterFromAbove, down), "Down from the row above did not land in the answer").toBe(true);
      for (let i = 0; i < 40 && step(a.down, down); i++);
      expect(down, "Down").toEqual(shape.stops);

      a.land(choice); // the answer has nothing more below: the named step to the first button under it
      const up: string[] = [];
      expect(step(a.enterFromBelow, up), "Up from the first button did not land in the answer").toBe(true);
      for (let i = 0; i < 40 && step(a.up, up); i++);
      expect(up, "Up").toEqual([...shape.stops].reverse());

      /* And Down again from above (the ring on the row there): the Up walk leaves nothing behind that changes the way in. */
      (document.activeElement as HTMLElement).blur();
      const again: string[] = [];
      step(a.enterFromAbove, again);
      expect(again).toEqual(shape.stops.slice(0, 1));
    });
  });

  describe("turning back Up inside an opened cover taller than the screen", () => {
    beforeEach(() => {
      resetDeckAnswerWalk();
      registerAnswerBubbleNav("turn-1", { current: null });
    });

    it.each(SCREENS)("$rule glide, dock at $dockTop, Steam's top margin $margin: Up from the section's box goes back to tap to hide, then out", (screen) => {
      const { a, step, nameOf } = setUp(ENDINGS[3]!, screen);
      a.enterFromAbove();
      for (let i = 0; i < 10 && nameOf() === "hide 1"; i++) a.down();
      expect(nameOf()).toBe("section 1"); // the scroll carried the line off the screen
      const up = [nameOf()];
      for (let i = 0; i < 20 && step(a.up, up); i++);
      expect(up).toEqual(["section 1", "hide 1"]);
    });
  });

  describe("the ring on the whole answer, on none of its sections", () => {
    beforeEach(() => {
      resetDeckAnswerWalk();
      registerAnswerBubbleNav("turn-1", { current: null });
    });

    it.each(RULES)("%s glide: Down goes to the opened cover's tap to hide line", (rule) => {
      const { a, nameOf } = setUp(ENDINGS[0]!, { rule, dockTop: 290, margin: true });
      a.bubble.focus();
      a.pane.scrollTop = 150;
      expect(a.down()).toBe(true);
      expect(nameOf()).toBe("hide 1");
    });
  });

  /*
   * Both ways into an answer first hand its bubble Steam's focus, and Steam may put the ring back on the stop it last
   * had there: "tap to hide" itself, or a word. The landing is the same either way, never the section's box.
   */
  describe("Steam gives the ring back to the stop it last had in the answer", () => {
    beforeEach(() => {
      resetDeckAnswerWalk();
      registerAnswerBubbleNav("turn-1", { current: null });
    });

    const screen = { rule: "padded", dockTop: 290, margin: true } as const;
    const remembers = (el: () => HTMLElement) =>
      registerAnswerBubbleNav("turn-1", { current: { TakeFocus: () => (el().focus(), true) } });

    it.each(["hide 1", "word 1"])("last on %s: Down from the row above lands on tap to hide", (last) => {
      const { a, byName, nameOf } = setUp(ENDINGS[1]!, screen);
      remembers(() => byName(last));
      expect(a.enterFromAbove()).toBe(true);
      expect(nameOf()).toBe("hide 1");
    });

    it("last on tap to hide, no word: Up from the first button lands on tap to hide", () => {
      const { a, byName, choice, nameOf } = setUp(ENDINGS[0]!, screen);
      a.enterFromAbove();
      a.land(choice);
      remembers(() => byName("hide 1"));
      expect(a.enterFromBelow()).toBe(true);
      expect(nameOf()).toBe("hide 1");
    });
  });
}

// Up through an opened ending cover is the mirror of Down, on a short answer and a tall one.
// An ending answer is one section wholly inside a cover; A on the cover puts the ring on its "Spoiler, tap to hide"
// line at the section's head. Down from there reads the section's underlined words (scrolling a tall one), then
// leaves the answer for the follow-up choice's first button. Up from that button must visit the same stops in
// reverse and end on the hide line. The Deck went tap to hide, "bench", A, then Up from A jumped straight back to
// tap to hide. Walked with the Deck's numbers and Steam's scroll after every press (three rules).
{
  const RULES = ["top", "padded", "center"] as const;

  type Shape = { name: string; section: Box; words: Box[]; scrollTop: number };
  const SHAPES: Shape[] = [
    { name: "short, one word", section: [250, 400], words: [[330, 345]], scrollTop: 140 },
    { name: "short, no word", section: [250, 400], words: [], scrollTop: 140 },
    { name: "tall, two words", section: [250, 900], words: [[400, 415], [780, 795]], scrollTop: 140 },
    { name: "tall, no word", section: [250, 900], words: [], scrollTop: 140 },
  ];

  function setUp(shape: Shape, rule: (typeof RULES)[number]) {
    const end = shape.section[1];
    const a = deckAnswer([shape.section], shape.scrollTop, rule);
    const names = new Map<HTMLElement, string>();
    const hide = a.hideLine(a.stops[0]!, [shape.section[0] + 8, shape.section[0] + 23]);
    registerOpenCoverHideLine("ending", hide);
    names.set(hide, "tap to hide");
    names.set(a.stops[0]!, "section");
    shape.words.forEach((box, i) => names.set(a.word(a.stops[0]!, box), `word ${i + 1}`));
    const choiceA = a.control([end + 20, end + 50]);
    names.set(choiceA, "A");
    const nameOf = () => names.get(document.activeElement as HTMLElement) ?? "?";
    return { a, hide, choiceA, nameOf };
  }

  describe.each(SHAPES)("an opened ending cover ($name)", (shape) => {
    beforeEach(resetDeckAnswerWalk);

    it.each(RULES)("%s glide: Down from tap to hide to A, then Up from A, visit the same stops in reverse", (rule) => {
      const { a, hide, choiceA, nameOf } = setUp(shape, rule);
      a.land(hide);

      const down = [nameOf()];
      for (let i = 0; i < 40 && document.activeElement !== choiceA; i++) {
        if (!a.down()) a.land(choiceA); // the answer has nothing more below: Steam's own step to the first button
        if (nameOf() !== down[down.length - 1]) {
          expect(down, `${nameOf()} visited twice going Down: ${down.join(" > ")}`).not.toContain(nameOf());
          down.push(nameOf());
        }
      }
      expect(down[down.length - 1], down.join(" > ")).toBe("A");

      expect(a.enterFromBelow(), "Up from A did not land in the answer").toBe(true);
      const up = walkUpAndOut(a, ["A", nameOf()], nameOf);
      if (process.env.WALK_DEBUG) console.log(shape.name, rule, "DOWN", down.join(" > "), "| UP", up.join(" > "));
      expect(up, `Down was ${down.join(" > ")}`).toEqual([...down].reverse());
    });
  });

  /**
   * Up until the answer gives the press back (Steam then moves the ring out of it): no stop twice, and no press
   * claimed while the ring stays put and the panel does not move (a dead end; the first version of this fix made
   * "tap to hide" one, every further Up claimed and nothing moving).
   */
  function walkUpAndOut(a: ReturnType<typeof deckAnswer>, trail: string[], nameOf: () => string): string[] {
    for (let i = 0; i < 40; i++) {
      const ring = document.activeElement;
      const shown = a.pane.scrollTop;
      if (!a.up()) return trail;
      const moved = document.activeElement !== ring;
      expect(moved || a.pane.scrollTop !== shown, `Up claimed on ${nameOf()} and nothing moved: ${trail.join(" > ")}`).toBe(true);
      if (moved) {
        expect(trail, `${nameOf()} visited twice going Up: ${trail.join(" > ")}`).not.toContain(nameOf());
        trail.push(nameOf());
      }
    }
    throw new Error(`Up never left the answer: ${trail.join(" > ")}`);
  }

  /*
   * An opened cover in a MIDDLE section (the auditor's walk): Up from the row under the answer climbs through the
   * last section, the middle one's word and hide line, the first section, then leaves the answer, no stop twice.
   */
  describe("an opened cover in the middle section of three", () => {
    beforeEach(resetDeckAnswerWalk);

    const SECTIONS: Box[] = [[250, 330], [340, 520], [530, 620]];
    it.each(RULES.flatMap((rule) => [[rule, true], [rule, false]] as const))(
      "%s glide (a word in it: %s): Up from below reaches the section above and leaves",
      (rule, withWord) => {
        const a = deckAnswer(SECTIONS, 140, rule);
        const names = new Map<HTMLElement, string>();
        a.stops.forEach((el, i) => names.set(el, `section ${i + 1}`));
        const hide = a.hideLine(a.stops[1]!, [348, 363]);
        registerOpenCoverHideLine("middle", hide);
        names.set(hide, "tap to hide");
        if (withWord) names.set(a.word(a.stops[1]!, [430, 445]), "word");
        const nameOf = () => names.get(document.activeElement as HTMLElement) ?? "?";

        expect(a.enterFromBelow()).toBe(true);
        const up = walkUpAndOut(a, ["below", nameOf()], nameOf);
        if (process.env.WALK_DEBUG) console.log("middle", rule, withWord, up.join(" > "));
        expect(up).toEqual(["below", "section 3", ...(withWord ? ["word"] : []), "tap to hide", "section 1"]);
      },
    );
  });
}

// Down into a section whose spoiler cover sits deep inside it reads the section first.
// On two answers whose first section is taller than the band (446 and 416 px) with a cover 383 and 353 px down, Down
// from the reasoning line landed on the cover (229 to 284, scrollTop 448 and 418). The section's opening text was
// never on screen going Down, and the next Down left the answer. Going Up the walk was right: cover, then the section
// read upward.
// Cause: coming into an answer, a hidden cover anywhere in its first section took the ring before the section, however
// deep it sat; and after a hop to the next section, a cover of that section peeking into the band did the same. Both
// now apply only to a cover at the head of its section: one whose bottom is within the first screenful of the section
// (cover bottom minus section top, plus the 8 px the walk leaves above a section, no more than the band), so landing
// on it leaves no unread text above the header. A deeper cover is reached by reading: the walk lands on the section
// with its top on the header, scrolls it 80 px a press, and lands on the cover when it comes on screen. Built the way the Deck behaves, under both of the lift's measured
// behaviours.
{
  const at = (a: ReturnType<typeof shapedAnswer>) => {
    const ring = document.activeElement as HTMLElement;
    return `${a.label(ring)} ${a.top(ring)}-${a.bottom(ring)} st${a.pane.scrollTop}`;
  };

  /** A 131 px section, then a 320 px one with its cover 200 px down, then a 75 px one: the hop's case. */
  const COVER_200_DOWN: AnswerShape = {
    sections: [[228, 359], [359, 679], [679, 754]],
    covers: [[1, [559, 614]]],
    start: 69,
  };

  describe("the Deck's 446 px answer, replayed in its own numbers (dock at y 290)", () => {
    beforeEach(resetDeckAnswerWalk);

    it("Down from the reasoning line lands on the section, top on the header, and reads down to the cover", () => {
      // The Deck's numbers here match the lift's own step (its scroll request left the panel still).
      const a = shapedAnswer(TALL_446, undefined, 290, { liftScrollsToEnd: false });

      expect(a.enterFromAbove()).toBe(true);
      expect(at(a)).toBe("section1 88-534 st206"); // the Deck: cover 229-284, scrollTop 448

      const down: string[] = [];
      while (a.down()) down.push(at(a));
      expect(down).toEqual([
        "section1 8-454 st286",
        "section1 -72-374 st366",
        "section1 -152-294 st446",
        "cover1 231-286 st446",
      ]);
    });
  });

  /*
   * Each answer walked Down from the line above and back Up. `landings` leaves out the hand-off from a cover
   * back to the section holding it once a scroll has carried the cover away: that is the section's reading
   * going on, which the Deck's own Up walk shows (cover, then the section at -72 to 374). No stop is landed on
   * twice in one direction. On the Deck's two answers the cover ends its section, and the stops Up are the
   * stops Down reversed; with text after a deep cover, each direction enters the section on its box and meets
   * the cover after it, so the box comes before the cover both ways.
   */
  describe.each([
    ["446 px section, cover 383 px down", TALL_446, ["section1", "cover1"], ["cover1"], true],
    [
      "416 px section, cover 353 px down, then a cover-only section",
      TALL_416,
      ["section1", "cover1", "cover2"],
      ["cover2", "cover1"],
      true,
    ],
    [
      "320 px section after a short one, cover 200 px down, text after it",
      COVER_200_DOWN,
      ["section1", "section2", "cover1", "section3"],
      ["section3", "section2", "cover1", "section1"],
      false,
    ],
  ] as Array<[string, AnswerShape, string[], string[], boolean]>)(
    "%s",
    (_name, shape, downLandings, upLandings, mirrored) => {
      beforeEach(resetDeckAnswerWalk);

      describe.each(WALK_DOCKS)("dock at y %i", (dockTop) => {
        describe.each(WALK_RULES)("Steam scroll rule: %s", (rule) => {
          describe.each([true, false])("the lift's scroll request moves the panel: %s", (liftScrollsToEnd) => {
            it("Down reads the section before its cover, nothing landed twice, the cover once each way", () => {
              const a = shapedAnswer(shape, rule, dockTop, { liftScrollsToEnd });
              expect(a.enterFromAbove()).toBe(true);
              const entry = document.activeElement as HTMLElement;
              expect(a.label(entry)).toBe("section1");
              expect(fullyVisible(a, entry, "down"), `entry ${at(a)}`).toBe(true);

              const down = walkAnswer(a, "down", 30);
              const up = walkAnswer(a, "up", 30);
              if (process.env.WALK_DEBUG) {
                console.log("DOWN", dockTop, rule, liftScrollsToEnd, down.presses.join(" > "), JSON.stringify(down.problems));
                console.log("UP  ", dockTop, rule, liftScrollsToEnd, up.presses.join(" > "), JSON.stringify(up.problems));
              }

              expect(down.yielded).toBe(true);
              expect(up.yielded).toBe(true);
              expect(down.problems).toEqual([]);
              expect(up.problems).toEqual([]);
              expect(down.landings).toEqual(downLandings);
              expect(up.landings).toEqual(upLandings);
              if (mirrored) expect(up.stops).toEqual([...down.stops].reverse());
            });
          });
        });
      });
    }
  );
}

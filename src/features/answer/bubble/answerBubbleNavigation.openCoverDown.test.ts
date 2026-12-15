/**
 * Title: Down into an opened cover lands on its "tap to hide" line, from every side, and Up is the mirror
 *
 * Purpose: Pin plan 111 lane CV at the level of the answer's own walk, with the Deck's numbers and Steam's scroll
 * after every press. On the Deck (2026-12-14, plan111-P111-M3-COVER-WORD-UP.json) one Down from the question row
 * into an answer whose cover was open landed on "Answer, part 1" (y 154 to 351), not on "tap to hide" (168 to
 * 183): only a SHUT cover was looked for on the way in. The same line was missed from a section above the cover,
 * the shape of an answer with a line or a paragraph before it. Each walk here goes from the row above the answer
 * Down to the first button under it, then Up again and out; the Up list must be the Down list reversed.
 *
 * Used for: answerBubbleNavigation.ts (`focusFirstAnswerChunk`, `moveDownInAnswer`, `handleAnswerBubbleMoveUp`),
 * answerBubbleHideLineUp.ts, answerBubbleWordsUp.ts.
 * Does not: Draw the real transcript (MainTabChatTranscript.coveredEndingChoice.test.tsx does), or cover what an
 * Up out of the answer's top lands on: that is Steam's own step (or the summed-up row's).
 */
import { beforeEach, describe, expect, it } from "vitest";

import { deckAnswer, resetDeckAnswerWalk, type Box } from "../../../test-harness/deckAnswerWalk";
import { registerAnswerBubbleNav } from "../../../shared/dpad/answerBubbleElRegistry";
import { registerOpenCoverHideLine } from "../../../shared/dpad/spoilerFenceRegistry";

beforeEach(() => {
  resetDeckAnswerWalk();
  registerAnswerBubbleNav("turn-1", { current: null });
});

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

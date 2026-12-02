/**
 * Title: Up through an opened ending cover is the mirror of Down, on a short answer and a tall one
 *
 * Purpose: Pin plan 109 lane G5c at the level of the answer's own walk, with the Deck's numbers and Steam's
 * scroll after every press (three rules). An ending answer is one section wholly inside a cover; A on the cover
 * puts the ring on its "Spoiler — tap to hide" line at the section's head. Down from there reads the section's
 * underlined words (scrolling a tall one), then leaves the answer for the follow-up choice's first button. Up from
 * that button (`focusLastAnswerChunk`, what the choice's Up calls) must visit the same stops in reverse and end on
 * the hide line. The Deck (block P2, plan109-P109-G5B-COVER-UP-01-try2.json) went tap to hide > "bench" > A, then
 * Up from A jumped straight back to tap to hide.
 *
 * Used for: answerBubbleHideLineUp.ts, answerBubbleWordsUp.ts.
 * Does not: Draw the real transcript (MainTabChatTranscript.coveredEndingChoice.test.tsx does, with a short answer;
 *           its stand-in cannot draw a section taller than the screen, this harness can).
 */
import { beforeEach, describe, expect, it } from "vitest";

import { deckAnswer, resetDeckAnswerWalk, type Box } from "../../../test-harness/deckAnswerWalk";
import { registerOpenCoverHideLine } from "../../../shared/dpad/spoilerFenceRegistry";

beforeEach(resetDeckAnswerWalk);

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

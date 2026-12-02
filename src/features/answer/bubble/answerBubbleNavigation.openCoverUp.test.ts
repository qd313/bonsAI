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
    const up = ["A", nameOf()];
    for (let i = 0; i < 40 && document.activeElement !== hide; i++) {
      if (!a.up()) break;
      if (nameOf() !== up[up.length - 1]) {
        expect(up, `${nameOf()} visited twice going Up: ${up.join(" > ")}`).not.toContain(nameOf());
        up.push(nameOf());
      }
    }
    if (process.env.WALK_DEBUG) console.log(shape.name, rule, "DOWN", down.join(" > "), "| UP", up.join(" > "));
    expect(up, `Down was ${down.join(" > ")}`).toEqual([...down].reverse());
  });
});

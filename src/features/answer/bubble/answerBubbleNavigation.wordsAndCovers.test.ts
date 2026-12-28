/**
 * Title: Up gets out of an answer whatever words and covers lie in one part of it
 *
 * Purpose: On the Deck Up went round for ever in an answer of one part: the whole of it, the shut cover in its middle,
 * the underlined word above the cover, the whole of it again (workshop:test-evidence/plan118-T7-UP-LOOP.png).
 *
 * Used for: answerBubbleWordsUp.ts (`wordStepUp`), answerBubbleCoverUp.ts and the Up press that asks them.
 *
 * Solves: Every order of up to three words and covers in one part, close together and far apart (the part then taller than
 * the screen), with and without text under the last one, alone and between two other parts, under Steam's three scroll rules
 * and none. Up must leave the answer, meet no word and no cover twice, and never press for nothing. 78 of these 320 walks
 * never ended before.
 *
 * Does not: Draw a real answer. MainTabChatTranscript.wordsAndCovers.test.tsx walks the drawn one, up to the question. Does
 * not ask for more than the walk has ever done: coming in from below it takes the box and the last cover first, so a word
 * under that cover is met going Down only, and a word above the screen may be scrolled past.
 */
import { beforeEach, describe, expect, it } from "vitest";

import { PANE_TOP, WALK_RULES, deckAnswer, resetDeckAnswerWalk, type Box } from "../../../test-harness/deckAnswerWalk";

const ORDERS = ["wc", "cw", "wwc", "wcw", "cww", "wcc", "cwc", "ccw", "cc", "ww"];
const WORD_PX = 18;
const COVER_PX = 55;

beforeEach(() => resetDeckAnswerWalk());

/** One part with `order`'s words (w) and covers (c), `gap` apart, `tail` px of text under the last; `between`: a part above and one below. */
function answerOf(order: string, gap: number, tail: number, between: boolean, rule: (typeof WALK_RULES)[number]) {
  const top = between ? 360 : 200;
  let y = top + 14;
  const items = [...order].map((kind) => {
    const box: Box = [y, y + (kind === "w" ? WORD_PX : COVER_PX)];
    y = box[1] + gap;
    return { kind, box };
  });
  const end = items[items.length - 1]!.box[1] + 8 + tail;
  const part: Box = [top, end];
  const a = deckAnswer(between ? [[200, 344], part, [end + 16, end + 160]] : [part], 0, rule);
  const holder = a.stops[between ? 1 : 0]!;
  const names = new Map<Element, string>(a.stops.map((stop, i) => [stop, `part ${i + 1}`]));
  items.forEach(({ kind, box }, i) => names.set(kind === "w" ? a.word(holder, box) : a.cover(holder, box), `${kind}${i + 1}`));
  const bottom = between ? end + 160 : end;
  return { a, holder, small: items.map(({ kind }, i) => `${kind}${i + 1}`), at: () => names.get(document.activeElement!) ?? "outside", bottom };
}

/** Up until the answer hands the press on. A ring a scroll moved from a small stop onto the part round it is no landing. */
function walkUp({ a, at }: ReturnType<typeof answerOf>) {
  const landings = [at()];
  for (let i = 0; i < 60; i += 1) {
    const ring = document.activeElement!;
    const was = `${at()} ${a.pane.scrollTop}`;
    if (!a.up()) return { landings, left: true };
    if (`${at()} ${a.pane.scrollTop}` === was) return { landings: [...landings, "a press for nothing"], left: false };
    const now = document.activeElement!;
    if (now === ring) continue;
    const carriedOff = now.contains(ring) && ring.getBoundingClientRect().bottom > a.dockTop + 4;
    if (!carriedOff) landings.push(at());
  }
  return { landings, left: false };
}

describe.each(ORDERS)("a part with %s", (order) => {
  describe.each([["close together", 30], ["far apart", 260]])("%s", (_far, gap) => {
    it.each([0, 70].flatMap((tail) => [false, true].flatMap((between) => WALK_RULES.map((rule) => [tail, between, rule] as const))))(
      "Up leaves it, no stop twice, every one met (%i px of text under the last, between two parts: %s, Steam's scroll: %s)",
      (tail, between, rule) => {
        const answer = answerOf(order, gap, tail, between, rule);
        answer.a.pane.scrollTop = Math.max(0, answer.bottom - answer.a.dockTop + 20);
        expect(answer.a.enterFromBelow()).toBe(true);
        const { landings, left } = walkUp(answer);
        const trail = landings.join(" > ");
        expect(left, trail).toBe(true);
        const small = landings.filter((name) => !name.startsWith("part"));
        expect(new Set(small).size, trail).toBe(small.length);
        expect(answer.a.top(answer.a.stops[0]!), "less than a line of the answer is above the screen").toBeGreaterThan(PANE_TOP - 16);
        if (gap > 100 || between) return;
        expect(new Set(landings).size, trail).toBe(landings.length);
        const aboveLastCover = order.includes("c") ? answer.small.slice(0, order.lastIndexOf("c") + 1) : answer.small;
        expect(small, trail).toEqual([...aboveLastCover].reverse());
      },
    );
  });
});

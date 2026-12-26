/**
 * Title: A numbered list keeps its numbers in every part of an answer
 * Purpose: An answer is cut into parts for the D-pad (cutAnswerSections), and each part is drawn on
 *   its own. These read the numbers the screen draws, part after part, and hold them to the numbers
 *   the AI wrote, while the answer is written and once it is finished (a chat opened again later
 *   draws the finished form).
 * Used for: buildAnswerBubbleElement, with the real section cut and the real markdown drawing.
 * Solves: every part began its list at 1 again, so ten items read 1 2 3, 1 2 3 4, 1 2 3.
 * Does not: measure where the number is painted; jsdom has no layout.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { StreamScrambleContext } from "../stream/streamScrambleContext";
import { resetLiveScrambleMemoForTests } from "../stream/liveScrambleMemo";

afterEach(() => {
  cleanup();
  resetAnswerStopRegistry();
  resetLiveScrambleMemoForTests();
});

const SENTENCE = "It pays for weapons and armor, so keep mining it whenever a node is close to you. ";
const LONG = SENTENCE.repeat(3).trim();

const bubble = (body: string, streaming: boolean) => (
  <StreamScrambleContext.Provider value={{ enabled: false, settleMs: 0, stopped: false }}>
    {buildAnswerBubbleElement({
      body,
      streaming,
      spoilerMaskingEnabled: true,
      maxWidthCss: "100%",
      answerKey: "live",
    })}
  </StreamScrambleContext.Provider>
);

/** The number each top-level numbered item is drawn with, grouped by the part that holds it. */
function drawnByPart(container: HTMLElement): number[][] {
  return Array.from(container.querySelectorAll(".bonsai-answer-stop")).map((part) =>
    Array.from(part.querySelectorAll("ol"))
      .filter((ol) => !ol.parentElement?.closest("ol"))
      .flatMap((ol) => {
        const from = Number(ol.getAttribute("start") ?? 1);
        return Array.from(ol.children).map((_, i) => from + i);
      }),
  );
}

const drawn = (body: string, streaming = false) => {
  const { container } = render(bubble(body, streaming));
  const parts = drawnByPart(container);
  cleanup();
  return parts;
};

const upTo = (n: number) => Array.from({ length: n }, (_, i) => i + 1);
/** Ten items, long enough to be cut into several parts; `mark` writes each item's number. */
const list = (mark: (n: number) => number, gap = "\n") =>
  upTo(10)
    .map((n) => `${mark(n)}. **Upgrade ${n}:** ${LONG}`)
    .join(gap);

/** The list is in more than one part, or the test proves nothing about the cut. */
function expectCut(parts: number[][]) {
  expect(parts.filter((p) => p.length > 0).length).toBeGreaterThan(1);
}

describe("a numbered list cut into parts", () => {
  it("draws 1 to 10 as the AI wrote them", () => {
    const parts = drawn(`Follow this order:\n\n${list((n) => n)}`);
    expectCut(parts);
    expect(parts.flat()).toEqual(upTo(10));
  });

  it("draws the same numbers with a blank line between items", () => {
    const parts = drawn(list((n) => n, "\n\n"));
    expectCut(parts);
    expect(parts.flat()).toEqual(upTo(10));
  });

  it("draws the written numbers at every step while the answer is written", () => {
    const whole = `Follow this order:\n\n${list((n) => n)}`;
    const view = render(bubble(whole.slice(0, 20), true));
    let seen: number[] = [];
    for (let end = 60; end < whole.length + 40; end += 40) {
      view.rerender(bubble(whole.slice(0, end), true));
      seen = drawnByPart(view.container).flat();
      expect(seen).toEqual(upTo(seen.length));
    }
    expect(seen).toEqual(upTo(10));
    view.rerender(bubble(whole, false));
    expect(drawnByPart(view.container).flat()).toEqual(upTo(10));
  });

  it("keeps counting after a paragraph, a cover or a sub-list between two items", () => {
    const fence = "```";
    const body = [
      "1. First.",
      "A paragraph between the items.",
      "2. Second.",
      `${fence}bonsai-spoiler\nThe boss falls.\n${fence}`,
      "3. Third.\n- a point\n- another point",
      "4. Fourth.",
    ].join("\n\n");
    expect(drawn(body).flat()).toEqual([1, 2, 3, 4]);
  });

  it("counts on across parts when the AI writes 1. before every item", () => {
    const parts = drawn(`Follow this order:\n\n${list(() => 1)}`);
    expectCut(parts);
    expect(parts.flat()).toEqual(upTo(10));
  });

  it("counts on across parts for 1. items with blank lines between, live and finished", () => {
    const whole = list(() => 1, "\n\n");
    const parts = drawn(whole);
    expectCut(parts);
    expect(parts.flat()).toEqual(upTo(10));
    const view = render(bubble(whole.slice(0, 20), true));
    for (let end = 60; end < whole.length + 40; end += 40) {
      view.rerender(bubble(whole.slice(0, end), true));
      const seen = drawnByPart(view.container).flat();
      expect(seen).toEqual(upTo(seen.length));
    }
  });

  it("counts on when the next part opens on an item's own second paragraph", () => {
    const body = `1. ${LONG}\n1. ${LONG}\n1. ${LONG}\n\n   More about the third.\n1. ${LONG}`;
    const { container } = render(bubble(body, false));
    const parts = drawnByPart(container);
    expect(parts.length).toBeGreaterThan(1);
    expect(parts.flat()).toEqual([1, 2, 3, 4]);
    expect(container.textContent).toContain("More about the third.");
  });

  it("leaves a 1. that starts a new list after a paragraph at 1", () => {
    const body = `1. ${LONG}\n1. ${LONG}\n1. ${LONG}\n\n${SENTENCE.repeat(8).trim()}\n\n1. A new list.`;
    expect(drawn(body).flat()).toEqual([1, 2, 3, 1]);
  });

  it("draws two and three digit numbers", () => {
    const body = upTo(10)
      .map((n) => `${n + 95}. ${LONG}`)
      .join("\n");
    const parts = drawn(body);
    expectCut(parts);
    expect(parts.flat()).toEqual(upTo(10).map((n) => n + 95));
  });
});

/**
 * Counting a "1." list on never takes words out of their item. A part of the answer that starts inside a list is drawn
 * with the number the whole answer gives that item. From step 10 on the number is wider than "1", the words under the
 * item then stood too far out to belong to it, and a hidden part's words were drawn in plain view. Such an item keeps
 * the AI's "1" now; plain words move in with the wider number.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../bubble/buildAnswerBubbleElement";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { resetSpoilerFenceOpenCountForTests } from "./MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
/* A code box above makes the screen cut the answer right in front of the "1.". */
const BOX = `${F}\nfps 60\n${F}\n`;
const cover = (lead: string, under: string, words: string, mark = F) =>
  `${lead}${mark}bonsai-spoiler\n${under}${words}\n${under}${mark}`;
const after = (step: string, rest: string) => `${BOX}${step} Step.\n\n${rest}`;

/* Name, the answer, and the number its last list shows: the AI's own where a wider one would move a mark. */
const SHAPES: [string, string, number][] = [
  ["step 10", after("10.", cover("1. ", "   ", "zqc dies.")), 1],
  ["step 99", after("99.", `${cover("1. ", "   ", "zqc dies.")}\nEnd.`), 1],
  ["step 9", after("9.", cover("1. ", "   ", "zqc dies.")), 1],
  ["a number no wider than one", after("8.", cover("1. ", "   ", "zqc dies.")), 9],
  ["tildes", after("10.", cover("1. ", "   ", "zqc dies.", "~~~")), 1],
  ["words of the item below the part", after("10.", `${cover("1. ", "   ", "zqc dies.")}\n   Then rest.`), 1],
  ["two hidden parts", after("10.", `${cover("1. ", "   ", "zqc dies.")}\n${cover("1. ", "   ", "zqc falls.")}\nEnd.`), 1],
  ["a hidden part above too", `${cover("", "", "zqc waits.")}\n${after("10.", cover("1. ", "   ", "zqc dies."))}`, 1],
];

function draw(body: string, streaming: boolean) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "counted-covers",
    askQuestion: "where do i go",
  });
  return el ? render(el).container : document.createElement("div");
}

const starts = (box: HTMLElement) => [...box.querySelectorAll("ol")].map((list) => Number(list.getAttribute("start") ?? 1));

describe("a list counted on across a cut keeps plain words in their item", () => {
  afterEach(cleanup);

  it("counts a wider number and moves the words under the item in with it", () => {
    const box = draw(after("10.", "1. Go.\n\n   Then rest.\n   - Left."), false);
    expect(starts(box).at(-1)).toBe(11);
    const item = [...box.querySelectorAll("li")].at(-1) as HTMLElement;
    const last = [...box.querySelectorAll("ol")].at(-1)!.querySelector(":scope > li") as HTMLElement;
    expect(last.textContent).toContain("Then rest.");
    expect(last.textContent).toContain("Left.");
    expect(item.textContent).toContain("Left.");
  });
});

describe("a list counted on across a cut keeps its hidden words in their item", () => {
  afterEach(cleanup);

  for (const [name, written, number] of SHAPES) {
    it(`keeps them shut, finished and in Copy, and counts the list (${name})`, () => {
      const box = draw(written, false);
      expect(box.textContent).not.toContain("zqc");
      expect(box.querySelectorAll(".bonsai-spoiler-reveal-target").length).toBeGreaterThan(0);
      expect(starts(box).at(-1)).toBe(number);
      expect(buildAnswerCopyText({ body: written, askQuestion: "where do i go" })).not.toContain("zqc");
    });

    it(`keeps them shut at every letter, as the AI writes it (${name})`, () => {
      for (let end = 1; end <= written.length; end++) {
        const soFar = written.slice(0, end);
        expect(draw(soFar, true).textContent, soFar).not.toContain("zqc");
      }
    });
  }
});

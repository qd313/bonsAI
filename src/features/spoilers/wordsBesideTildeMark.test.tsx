/**
 * Words the AI writes beside a ~~~ opening mark are a hidden part's words. Markdown takes them for the block's label
 * and draws them nowhere, so the part opened to nothing or could not be opened at all. They are drawn inside it now:
 * one press shows them, and they are never in view before that.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText, SPOILER_HIDDEN_COPY_PLACEHOLDER } from "../answer/reply-actions/answerCopyText";
import { answerKeepsAShutCover } from "./unwrapAskedEntitySpoilerFences";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";

const QUESTION = "where do i go";

/* The last column: words of the answer that stay in plain view beside the part. */
const SAVED: [string, string, string][] = [
  ["one line", "Go north.\n\n~~~bonsai-spoiler She zqc dies.~~~", "Go north."],
  ["the end mark below", "Go north.\n\n~~~bonsai-spoiler She zqc dies.\n~~~\n\nThen rest.", "Then rest."],
  ["more words below the first", "~~~bonsai-spoiler She zqc dies.\nHe zqc wakes.\n~~~\n\nThen rest.", "Then rest."],
  ["in a bullet", "Go north.\n\n- ~~~bonsai-spoiler She zqc dies.\n  ~~~\n\nThen rest.", "Then rest."],
  ["in a quote", "Go north.\n\n> ~~~bonsai-spoiler She zqc dies.\n> ~~~\n\nThen rest.", "Then rest."],
  ["four tildes", "Go north.\n\n~~~~bonsai-spoiler She zqc dies.\n~~~~", "Go north."],
];

function draw(body: string, streaming: boolean, spoilerMaskingEnabled = true) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled,
    maxWidthCss: "100%",
    answerKey: "beside-tildes",
    askQuestion: QUESTION,
  });
  return el ? render(el).container : document.createElement("div");
}

describe("words beside a ~~~ opening mark", () => {
  afterEach(cleanup);

  for (const [name, saved, plain] of SAVED) {
    it(`are inside the shut part, and one press shows them (${name})`, () => {
      const box = draw(saved, false);
      expect(box.textContent).not.toContain("zqc");
      expect(box.textContent).toContain(plain);
      const copied = buildAnswerCopyText({ body: saved, askQuestion: QUESTION });
      expect(copied).not.toContain("zqc");
      expect(copied).toContain(SPOILER_HIDDEN_COPY_PLACEHOLDER);
      expect(answerKeepsAShutCover(saved, true, { question: QUESTION })).toBe(true);
      const buttons = box.querySelectorAll(".bonsai-spoiler-reveal-target button");
      expect(buttons).toHaveLength(1);
      fireEvent.click(buttons[0]!);
      expect(box.textContent).toContain("She zqc dies.");
    });

    it(`are never in view while the AI writes (${name})`, () => {
      for (let end = 1; end <= saved.length; end++) {
        expect(draw(saved.slice(0, end), true).textContent, saved.slice(0, end)).not.toContain("zqc");
      }
    });
  }

  it("are plain words where covers are switched off, on screen and in Copy", () => {
    const saved = SAVED[1]![1];
    expect(draw(saved, false, false).textContent).toContain("She zqc dies.");
    expect(buildAnswerCopyText({ body: saved, askQuestion: QUESTION, spoilerMaskingEnabled: false })).toContain(
      "She zqc dies."
    );
  });

  it("are not the word the screen itself writes beside a part it keeps shut", () => {
    /* A stray mark after a part: the screen shuts what it opened, and marks that part "shut" for itself. */
    const F = "`".repeat(3);
    const box = draw(`${F}bonsai-spoiler\nPress A.\n${F}\n${F}\nShe falls.`, false);
    box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
    expect(box.textContent).toContain("She falls.");
    expect(box.textContent).not.toContain("shut");
  });
});

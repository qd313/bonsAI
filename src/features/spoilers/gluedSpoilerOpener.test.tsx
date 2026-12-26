/**
 * A hidden block whose opening mark is glued onto the end of a sentence ("The```bonsai-spoiler",
 * the words of the block on the lines below) must never show its words -- plan 77 helper A.
 *
 * Measured on the real renderer before the fix: the markdown reader takes an opening mark that
 * is not at the start of a line for the start of an inline code span, so once the closing mark
 * arrived the whole block was drawn as visible inline code, and while it streamed in its words
 * showed as plain text. Copy already hid it (the older backtick pairing); the screen did not.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { expandOneLineSpoilerFences } from "./expandOneLineSpoilerFences";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";

const F = "`".repeat(3);
const F5 = "`".repeat(5);
const SECRET = "Soul Master teleports.";

/** Shapes with the opening mark glued onto a sentence. All of them hide the secret. */
const SHAPES: Record<string, string> = {
  "glued, body on the next line": `The${F}bonsai-spoiler\n${SECRET}\n${F}\nGood luck.`,
  "glued after a space": `The boss is tough. ${F}bonsai-spoiler\n${SECRET}\n${F}\nGood luck.`,
  "glued, blank line inside": `The${F}bonsai-spoiler\n${SECRET}\n\nMore words.\n${F}\nGood luck.`,
  "glued to a bullet's text": `- tip:${F}bonsai-spoiler\n${SECRET}\n${F}\nGood luck.`,
  "glued, closing mark glued too": `The${F}bonsai-spoiler\n${SECRET}${F}\nGood luck.`,
  "five backticks glued to a word": `The${F5}bonsai-spoiler\n${SECRET}\n${F5}\nGood luck.`,
  "five backticks glued to a <": `<${F5}bonsai-spoiler\n${SECRET}\n${F5}\nGood luck.`,
  "five backticks after a space, three to close": `Tough. ${F5}bonsai-spoiler\n${SECRET}\n${F}\nGood luck.`,
};

function renderAnswer(body: string, streaming = false) {
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "glued-opener",
  });
  expect(el).not.toBeNull();
  return render(el!);
}

describe("a hidden block whose opening mark is glued onto a sentence", () => {
  afterEach(() => {
    cleanup();
    resetAnswerStopRegistry();
    resetSpoilerFenceOpenCountForTests();
  });

  for (const [name, body] of Object.entries(SHAPES)) {
    it(`is covered on screen, never drawn as inline code (${name})`, () => {
      const { container } = renderAnswer(body);
      expect(container.textContent).not.toContain("Soul Master");
      expect(container.textContent).not.toContain("bonsai-spoiler");
      expect(container.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
      expect(container.querySelector(".bonsai-md-inline-code")).toBeNull();
    });

    it(`never shows its words while it streams in (${name})`, () => {
      const opened = body.indexOf("bonsai-spoiler\n") + "bonsai-spoiler\n".length;
      for (let i = 1; i <= body.length; i++) {
        const { container, unmount } = renderAnswer(body.slice(0, i), true);
        if (i >= opened) {
          expect(container.textContent, `after ${i} letters of ${name}`).not.toContain("Soul");
        }
        unmount();
        resetAnswerStopRegistry();
      }
    });

    it(`is still hidden in Copy and Read aloud (${name})`, () => {
      for (const out of [buildAnswerCopyText({ body })]) {
        expect(out).not.toContain("Soul Master");
        expect(out).not.toContain("bonsai-spoiler");
      }
    });
  }

  it("opens onto its words when tapped, keeping the sentence it was glued to", () => {
    const { container } = renderAnswer(SHAPES["glued, body on the next line"]!);
    expect(container.textContent).toContain("The");
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement);
    expect(container.textContent).toContain(SECRET);
    expect(container.textContent).toContain("Good luck.");
  });

  it("puts the opening mark on its own line, and touches nothing else", () => {
    expect(expandOneLineSpoilerFences(`The${F}bonsai-spoiler\nx\n${F}`)).toBe(
      `The\n${F}bonsai-spoiler\nx\n${F}`
    );
    expect(expandOneLineSpoilerFences(`The${F5}bonsai-spoiler\nx\n${F5}`)).toBe(
      `The\n${F5}bonsai-spoiler\nx\n${F5}`
    );
    // Marks already at the start of a line, in a bullet, in a quote or indented, stay as written.
    for (const ok of [
      `${F}bonsai-spoiler\nx\n${F}`,
      `- ${F}bonsai-spoiler\n  x\n  ${F}`,
      `> ${F}bonsai-spoiler\n> x\n> ${F}`,
      `  ${F}bonsai-spoiler\n  x\n  ${F}`,
      `1. ${F}bonsai-spoiler\n   x\n   ${F}`,
      // A longer fence mark at the start of its line is not glued to anything.
      `${F}\`bonsai-spoiler\nx\n${F}\``,
    ]) {
      expect(expandOneLineSpoilerFences(ok)).toBe(ok);
    }
  });
});

/** Three to eight backticks, in the shapes tests/test_covers_with_any_number_of_backticks.py runs through the back end. */
describe("a hidden block written with any number of backticks", () => {
  afterEach(() => {
    cleanup();
    resetAnswerStopRegistry();
    resetSpoilerFenceOpenCountForTests();
  });

  for (let n = 3; n <= 8; n++) {
    const M = "`".repeat(n);
    const shapes: Record<string, string> = {
      "at the start of the answer": `${M}bonsai-spoiler\n${SECRET}\n${M}\nGood luck.`,
      "at the start of a line": `Go left.\n${M}bonsai-spoiler\n${SECRET}\n${M}\nGood luck.`,
      "after a word": `Go left. ${M}bonsai-spoiler\n${SECRET}\n${M}\nGood luck.`,
      "stuck to a word": `Go${M}bonsai-spoiler\n${SECRET}\n${M}\nGood luck.`,
      "words on the opening line": `Go left.\n${M}bonsai-spoiler ${SECRET}\nAnd more.\n${M}\nGood luck.`,
      "all on one line": `Go left.\n${M}bonsai-spoiler ${SECRET}${M}\nGood luck.`,
      "all on one line, stuck to a word": `Go${M}bonsai-spoiler ${SECRET}${M}\nGood luck.`,
      "inside bold marks": `**7. ${M}bonsai-spoiler ${SECRET}${M}**\nGood luck.`,
    };
    for (const [name, body] of Object.entries(shapes)) {
      it(`hides its words on every step and at the end (${n} backticks, ${name})`, () => {
        for (let i = 1; i <= body.length; i++) {
          const { container, unmount } = renderAnswer(body.slice(0, i), true);
          expect(container.textContent, body.slice(0, i)).not.toContain("Soul");
          unmount();
          resetAnswerStopRegistry();
        }
        const { container } = renderAnswer(body);
        expect(container.textContent).not.toContain("Soul");
        expect(container.textContent).toContain("Good luck.");
        expect(container.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
      });
    }
  }
});

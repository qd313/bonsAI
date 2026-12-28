/**
 * A hidden block the model writes on one line ("```bonsai-spoiler The Soul Master teleports. ```")
 * must still be a cover that opens onto its text (plan 72 lane 6).
 *
 * Measured on the real renderer before the fix: markdown reads text after the opening backticks
 * as the block's label, so the shape the back end's safety net leaves ("```bonsai-spoiler The
 * Soul Master teleports.\n```") drew a cover that opened onto the word "undefined", and the raw
 * shape (no safety net that turn) drew no cover at all: the spoiler showed as plain code text.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { expandOneLineSpoilerFences } from "./expandOneLineSpoilerFences";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";

const F = "`".repeat(3);
const SECRET = "The Soul Master teleports.";

/** The one-line shapes: as the model writes them, and as the back end's safety net leaves them. */
const SHAPES: Record<string, string> = {
  "glued to a bullet, raw": `- tip: ${F}bonsai-spoiler ${SECRET} ${F}\nGood luck.`,
  "own line, raw": `Intro.\n${F}bonsai-spoiler ${SECRET}${F}\nGood luck.`,
  "glued to a bullet, after the safety net": `- tip: \n${F}bonsai-spoiler ${SECRET} \n${F}\nGood luck.`,
  "own line, after the safety net": `Intro.\n${F}bonsai-spoiler ${SECRET}\n${F}\nGood luck.`,
};

function renderAnswer(body: string, streaming = false) {
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "one-line",
  });
  expect(el).not.toBeNull();
  return render(el!);
}

describe("a hidden block written on one line", () => {
  afterEach(() => {
    cleanup();
    resetAnswerStopRegistry();
    resetSpoilerFenceOpenCountForTests();
  });

  for (const [name, body] of Object.entries(SHAPES)) {
    it(`is covered, and opens onto its text (${name})`, () => {
      const { container } = renderAnswer(body);
      expect(container.textContent).not.toContain("Soul Master");
      expect(container.textContent).not.toContain("bonsai-spoiler");
      const reveal = container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement | null;
      expect(reveal).not.toBeNull();
      fireEvent.click(reveal!);
      expect(container.textContent).toContain(SECRET);
      expect(container.textContent).not.toContain("undefined");
      expect(container.textContent).toContain("Good luck.");
    });
  }

  it("leaves a block written the usual way, and every other fence, exactly as it was", () => {
    const usual = `Intro.\n\n${F}bonsai-spoiler\n${SECRET}\n${F}\n\n${F}json\n{"a": 1}\n${F}\nEnd.`;
    expect(expandOneLineSpoilerFences(usual)).toBe(usual);
  });

  it("never shows the text while it streams in", () => {
    for (const body of [SHAPES["glued to a bullet, raw"]!, SHAPES["own line, raw"]!]) {
      for (let i = 1; i <= body.length; i++) {
        const { container, unmount } = renderAnswer(body.slice(0, i), true);
        expect(container.textContent, `after ${i} letters of ${body}`).not.toContain("Soul Master");
        unmount();
        resetAnswerStopRegistry();
      }
    }
  });
});

describe("a last hidden part whose words start with code in ticks", () => {
  const seven = "`".repeat(7);
  const codeFirst = `${seven}bonsai-spoiler \`noclip\` He falls.${seven}`;

  it("gets lines of its own, and stays open while the answer is written", () => {
    const text = `Go.\n${codeFirst}\n\nThen walk.`;

    expect(expandOneLineSpoilerFences(text)).toContain(`He falls.\n${seven}`);
    expect(expandOneLineSpoilerFences(text, true)).not.toContain(`He falls.\n${seven}`);
  });

  it.each([
    ["a closed part", "```bonsai-spoiler\nHe falls.\n```"],
    ["a closed part in a list", "2. ```bonsai-spoiler\n   He falls.\n   ```"],
    ["a closed code box", "```\nls\n```"],
  ])("gets lines of its own below %s too", (_name, above) => {
    const out = expandOneLineSpoilerFences(`${above}\n\n- ${codeFirst}`);

    expect(out).toContain(`He falls.\n${seven}`);
    expect(out).not.toContain(`- ${seven}bonsai-spoiler`);
  });

  it("gets lines of its own with closed blocks below, and holds them while the answer is written", () => {
    const text = `${codeFirst}\n\n\`\`\`ini\nx=1\n\`\`\``;

    expect(expandOneLineSpoilerFences(text)).toContain(`He falls.\n${seven}\n\n\`\`\`ini`);
    expect(expandOneLineSpoilerFences(text, true)).not.toContain("x=1");
  });

  it("is left as written when something below is left open", () => {
    const text = `${codeFirst}\n\n\`\`\`\nThe boss is your father.`;

    expect(expandOneLineSpoilerFences(text)).toContain(codeFirst);
  });

  it.each([
    ["a part never ended", "```bonsai-spoiler\nShe falls."],
    ["a code box never ended", "```\nls"],
    ["a mark in the middle of a line", "Go. ``` Then."],
    ["a list number on its own line", "Words.\n10. "],
  ])("is left as written below %s", (_name, above) => {
    const text = above.endsWith(". ") ? above + codeFirst : `${above}\n\n${codeFirst}\n\nThe boss is your father.`;

    expect(expandOneLineSpoilerFences(text)).toContain(codeFirst);
  });
});

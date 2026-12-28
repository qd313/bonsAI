/**
 * Title: While an answer is written, the words after a cover in a list are shown
 *
 * Purpose: Draws answers with a cover (or a code box) behind a bullet or a number, letter by letter, and looks for
 * the words below it while the answer still writes. The words under a cover are looked for at every letter.
 *
 * Used for: buildAnswerBubbleElement and streamMarkdownPrepare.ts.
 *
 * Solves: with no name to protect, the words after such a cover did not appear until the answer ended: the block's
 * closing mark was taken for the opening of a new block.
 *
 * Does not: Test the back end's live text (tests/ does) or the typing effect (marksWhileWriting does).
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const AFTER = "Then rest at the bench.";
const END = `\n\n${AFTER}\n\nThe map is by the stairs.`;

/** A closed block behind a list mark, in the shapes the panel reads as closed. `under` must never be read. */
const CLOSED: Record<string, { reply: string; under?: string }> = {
  "a bullet": { reply: `Go left.\n\n- ${F}bonsai-spoiler\n  The boss is your father.\n  ${F}${END}`, under: "father" },
  "a number": { reply: `Go left.\n\n1. ${F}bonsai-spoiler\n   The boss is your father.\n   ${F}${END}`, under: "father" },
  "a star and four marks": {
    reply: `Go left.\n\n* ${F}\`bonsai-spoiler\n  The boss is your father.\n  ${F}\`${END}`,
    under: "father",
  },
  tildes: { reply: `Go left.\n\n1. ~~~bonsai-spoiler\n   The boss is your father.\n   ~~~${END}`, under: "father" },
  "an empty line inside": {
    reply: `Go left.\n\n- ${F}bonsai-spoiler\n  Press A.\n\n  The boss is your father.\n  ${F}${END}`,
    under: "father",
  },
  "a code box": { reply: `Run this.\n\n- ${F}ini\n  fps=40\n  ${F}${END}` },
  "no empty line after": {
    reply: `Go left.\n\n- ${F}bonsai-spoiler\n  The boss is your father.\n  ${F}\n${AFTER}`,
    under: "father",
  },
};

/** A block not closed the plainest way: what stands below it stays held, or covered, until the answer ends. */
const LEFT_OPEN: Record<string, string> = {
  "never closed": `Go left.\n\n- ${F}bonsai-spoiler\n  The boss is your father.\n\n${AFTER}`,
  "closed too far out": `Go left.\n\n- ${F}bonsai-spoiler\n  The boss is your father.\n${F}\n${AFTER}`,
  "closed at once, the words below": `Go left.\n\n- ${F}bonsai-spoiler\n  ${F}\n  The boss is your father.`,
  "closed by a longer mark inside": `Go left.\n\n- ${F}bonsai-spoiler\n    ${F}\`\n    The boss is your father.`,
  "a second part that starts with a code word": `Go left.\n\n2. ${F}bonsai-spoiler\n   He falls.\n   ${F}\n\n- ${F}bonsai-spoiler \`noclip\` The boss is your father.${F}`,
  "such a part, and another block below": `- ${F}bonsai-spoiler\n  He falls.\n  ${F}\n\n- ${F}bonsai-spoiler \`noclip\` The boss is your father.${F}\n\n${F}ini\nx=1\n${F}`,
  /* The finished answer keeps what follows such a step under the cover too. */
  "closed four blanks in": `Go left.\n\n10. ${F}bonsai-spoiler\n    The boss is your father.\n    ${F}\n\n${AFTER}`,
};

const view = (body: string) =>
  buildAnswerBubbleElement({
    body,
    streaming: true,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "live",
    askQuestion: "Hollow Knight: where do I find the map?",
  });

/** Draws `reply` letter by letter and hands each moment's words to `look`. */
function writeOut(reply: string, look: (words: string, sofar: string) => void) {
  const { container, rerender } = render(<>{view(reply.slice(0, 1))}</>);
  for (let n = 1; n <= reply.length; n += 1) {
    act(() => rerender(<>{view(reply.slice(0, n))}</>));
    look(container.textContent ?? "", reply.slice(0, n));
  }
  return container;
}

afterEach(() => {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
});

describe("the words after a block behind a list mark, while the answer is written", () => {
  for (const [name, { reply, under }] of Object.entries(CLOSED)) {
    it(`are shown as they arrive: ${name}`, () => {
      const late: string[] = [];
      const last = AFTER.length - 1;
      const container = writeOut(reply, (words, sofar) => {
        if (under) expect(words).not.toContain(under);
        /* Once the sentence after the block has arrived whole, it is on the screen. */
        if (sofar.includes(AFTER.slice(0, last)) && !words.includes(AFTER.slice(0, last))) late.push(sofar.slice(-30));
      });
      expect(late.slice(0, 3)).toEqual([]);
      expect(container.textContent).toContain(AFTER);
      expect(container.textContent).not.toContain("Code block incoming");
    });
  }

  for (const [name, reply] of Object.entries(LEFT_OPEN)) {
    it(`stay held or covered: ${name}`, () => {
      /* Neither the covered sentence nor, where the block is not closed, the one after it may be read. */
      writeOut(reply, (words) => expect(words).not.toContain("father"));
    });
  }
});

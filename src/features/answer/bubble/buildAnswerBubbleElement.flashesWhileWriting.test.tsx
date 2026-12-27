/**
 * Title: While an answer is written, nothing stands for a moment that does not belong there
 *
 * Purpose: Draws answers letter by letter and looks at every moment for two flashes: the box that says a code block
 * is coming where a hidden part comes, and the stars of a bold word.
 *
 * Used for: buildAnswerBubbleElement, undecidedFenceOpener.ts and streamMarkdownPrepare.ts.
 *
 * Solves: with a blank between the marks and the cover's name, "Code block incoming…" stood until the name was
 * whole; and "**Bold:**" showed its stars when one of its two closing stars had arrived.
 *
 * Does not: Test the typing effect (marksWhileWriting does) or the back end's live text (tests/ does).
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);

const view = (body: string) =>
  buildAnswerBubbleElement({
    body,
    streaming: true,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "live",
    askQuestion: "Hollow Knight: where do I find the map?",
  });

/** Every moment at which the words on screen, after `reply` grew by a letter, match `wrong`. */
function moments(reply: string, wrong: RegExp): string[] {
  const seen: string[] = [];
  const { container, rerender } = render(<>{view(reply.slice(0, 1))}</>);
  for (let n = 1; n <= reply.length; n += 1) {
    act(() => rerender(<>{view(reply.slice(0, n))}</>));
    if (wrong.test(container.textContent ?? "")) seen.push(reply.slice(0, n).slice(-24));
  }
  return seen;
}

afterEach(() => {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
});

describe("no flash while an answer is written", () => {
  for (const [name, opener] of Object.entries({
    "a blank before the name": `${F} bonsai-spoiler`,
    "tildes and a blank": "~~~ bonsai-spoiler",
    "in a list, a blank before the name": `- ${F} bonsai-spoiler`,
  })) {
    it(`no code box where a hidden part comes: ${name}`, () => {
      const inside = opener.startsWith("- ") ? "  " : "";
      const close = `${inside}${opener.replace(/^- /, "").split(" ")[0]}`;
      const reply = `Go left.\n\n${opener}\n${inside}The boss is your father.\n${close}\n\nThen rest.`;
      expect(moments(reply, /Code block incoming/)).toEqual([]);
      expect(moments(reply, /father/)).toEqual([]);
    });
  }

  for (const reply of [
    "**Bold:** press A.",
    "Go left.\n\n**Tip:** wait for the bell.\n- **Then:** jump.",
    "A **very long warning** stands here.",
  ]) {
    it(`no stars of a bold word: ${JSON.stringify(reply.slice(0, 16))}`, () => {
      expect(moments(reply, /\*/)).toEqual([]);
    });
  }
});

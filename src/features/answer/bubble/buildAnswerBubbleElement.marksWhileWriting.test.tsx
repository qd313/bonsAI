/**
 * Title: While an answer is written with the typing effect, a cover's mark is never read
 *
 * Purpose: Draws the answers the Deck showed, letter by letter, with the effect's signs on, and looks at every
 * moment: no raw mark in view, no empty gray box, and no sign standing on a line that begins with a mark.
 *
 * Used for: buildAnswerBubbleElement and ScrambledAnswerText.tsx.
 *
 * Solves: seen on the Deck (row T3-MARKS): "```bonsai-spoiler" stood raw for a third of a second where a cover had
 * been, and an empty box for a tenth. The signs stood on the mark's own line, so the reader took the mark for words.
 *
 * Does not: Measure pixels, or test the back end's live text (tests/ does).
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { StreamScrambleContext, STREAM_SCRAMBLE_STOCK } from "../stream/streamScrambleContext";
import { resetLiveScrambleMemoForTests } from "../stream/liveScrambleMemo";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const REST = "\n\nThen rest at the bench.";

/** The stand-in replies the Deck was fed, each wrong in its marks. */
const REPLIES: Record<string, string> = {
  "closer stuck to the words": `Go left.\n\n${F}bonsai-spoiler\nPress A.${F}\nThe boss is your father.\n${F}${REST}`,
  "in a list item": `Go left.\n\n- ${F}bonsai-spoiler\n  Press A.\n    ${F}\n${F}\nThe boss is your father.${REST}`,
  "words beside a mark": `${F}bonsai-spoiler\nPress A.\n${F} Phase two. Watch out.\nThe boss is your father.\n${F}`,
  "in a quote": `Go left.\n\n> ${F}bonsai-spoiler\n> Press A.\n> ${F}\n${F}\nThe boss is your father.${REST}`,
  "in a numbered item": `Go left.\n\n10. ${F}bonsai-spoiler\n    The boss is your father.\n    ${F}${REST}`,
  "tildes": `Go left.\n\n- ~~~bonsai-spoiler\n  The boss is your father.\n  ~~~${REST}`,
  "a code box": `Run this.\n\n- ${F}ini\n  fps=40\n  ${F}${REST}`,
};

function view(body: string) {
  const bubble = buildAnswerBubbleElement({
    body,
    streaming: true,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "live",
    askQuestion: "Hollow Knight: where do I find the map?",
  });
  return <StreamScrambleContext.Provider value={STREAM_SCRAMBLE_STOCK}>{bubble}</StreamScrambleContext.Provider>;
}

/** What a person can read: the page's words without the effect's letters, which are drawn as signs. */
function readable(container: HTMLElement): string {
  const copy = container.cloneNode(true) as HTMLElement;
  copy.querySelectorAll(".bonsai-stream-scramble").forEach((n) => n.remove());
  return copy.textContent ?? "";
}

/** What is wrong with this moment, in words; "" when nothing is. */
function fault(container: HTMLElement): string {
  const words = readable(container);
  if (/bonsai|```|~~~/.test(words)) return `a raw mark is read: ${JSON.stringify(words)}`;
  const signs = Array.from(container.querySelectorAll(".bonsai-stream-scramble")).map((n) => n.textContent ?? "");
  if (signs.some((s) => /bonsai|spoiler/.test(s))) return `signs on a mark's line: ${JSON.stringify(signs)}`;
  if (Array.from(container.querySelectorAll("pre")).some((pre) => !(pre.textContent ?? "").trim())) return "an empty box";
  return "";
}

beforeEach(() => {
  vi.useFakeTimers();
  resetLiveScrambleMemoForTests();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("a cover's mark while the answer is written with the typing effect", () => {
  for (const [name, reply] of Object.entries(REPLIES)) {
    /* How fast the letters come moves the place where the signs begin, so every pace is tried. */
    for (const [step, every] of [[1, 30], [1, 100], [1, 450], [4, 110], [9, 250]] as const) {
      it(`${name}, ${step} letter(s) every ${every} ms`, () => {
        const seen: string[] = [];
        const first = view(reply.slice(0, 1));
        const { container, rerender } = render(first);
        for (let n = 1; n <= reply.length + step - 1; n += step) {
          act(() => rerender(view(reply.slice(0, n))));
          for (let t = 0; t < every; t += 45) {
            act(() => {
              vi.advanceTimersByTime(Math.min(45, every - t));
            });
            const wrong = fault(container);
            if (wrong) seen.push(`at ${JSON.stringify(reply.slice(0, n).slice(-40))}: ${wrong}`);
          }
        }
        expect(seen.slice(0, 4)).toEqual([]);
      });
    }
  }
});

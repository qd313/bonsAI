/**
 * The hidden words of a cover are never readable when the AI wrote a broken mark beside it: a code block it
 * forgot to close, a mark of three backticks on the cover's own line, or a long row of backticks above it. A
 * sentence beside a cover's closing mark leaves the cover only in an answer the back end knows to be whole. The same for a cover on a bullet, with a colon
 * after its name, or under a mark that stands four spaces in.
 *
 * Draws the answers of tests/contracts/covers-beside-broken-marks.json letter by letter, finished and opened,
 * and in Copy. The back end reads the same answers in tests/test_covers_beside_broken_marks.py.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { expandOneLineSpoilerFences } from "./expandOneLineSpoilerFences";
import { repoRoot } from "../../test-harness/repoPaths";

/** `finished` is the whole answer as the back end hands it over, when that is not what the AI wrote. */
type Case = { name: string; written: string; finished?: string; shown: string[] };
const contract = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "covers-beside-broken-marks.json"), "utf-8")
) as Record<string, unknown>;
const hidden = contract.hidden as string;
const { openers } = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "cover-name-spellings.json"), "utf-8")
) as { openers: string[] };
/** The same hidden words under the cover's name in every spelling that is taken for it, as the AI wrote it. */
const SPELLED: Case[] = openers.map((opener) => ({
  name: JSON.stringify(opener),
  written: `Go left.\n\n${opener}\n${contract.hidden as string}\n${opener[0]!.repeat(opener.search(/[^`~]/))}\n\nThen rest at the bench.`,
  shown: ["Go left.", "Then rest at the bench."],
}));
const TWO_ON_A_LINE = (contract.words_behind_two_covers_on_one_line as { cases: Case[] }).cases;
const CASES = [...(Object.values(contract).filter(Array.isArray).flat() as Case[]), ...TWO_ON_A_LINE, ...SPELLED];
const F = "`".repeat(3);
const HIDDEN_START = "The boss";

function draw(body: string, streaming: boolean) {
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "broken-marks",
  });
  return el ? render(el) : null;
}

function reset() {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
}

describe("a cover beside a broken mark", () => {
  afterEach(reset);

  for (const c of CASES) {
    it(`never shows its words while the answer arrives (${c.name})`, () => {
      for (let end = 1; end <= c.written.length; end++) {
        const text = draw(c.written.slice(0, end), true)?.container.textContent ?? "";
        expect(text, c.written.slice(0, end)).not.toContain(HIDDEN_START);
        reset();
      }
    });

    it(`stands shut in the finished answer, with every other word there, and opens (${c.name})`, () => {
      const { container } = draw(c.finished ?? c.written, false)!;
      expect(container.textContent).not.toContain(HIDDEN_START);
      // A stray closing tag the AI wrote is words like any other; the cover's own label never shows.
      expect(container.textContent!.split("</bonsai-spoiler>").join("")).not.toContain("bonsai-spoiler");
      for (const words of c.shown) expect(container.textContent).toContain(words.replace(/\*\*/g, ""));
      fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement);
      expect(container.textContent).toContain(hidden);
    });

    it(`is still hidden in Copy (${c.name})`, () => {
      expect(buildAnswerCopyText({ body: c.finished ?? c.written })).not.toContain(HIDDEN_START);
    });
  }

  it("opens a one-line cover about the boss asked about, with the words behind it in plain view", () => {
    const turn = { spoilerMaskingEnabled: true, maxWidthCss: "100%", answerKey: "asked", streaming: false } as const;
    const open = (body: string) => render(buildAnswerBubbleElement({ ...turn, body, askQuestion: "how do i beat Gohma" })!).container;
    expect(open(`Look: ${F}bonsai-spoiler Gohma falls.${F}\nThen heal up.`).textContent).toContain("Gohma falls.");
    cleanup();
    const other = open(`Look: ${F}bonsai-spoiler She falls.${F}\nThen heal up, Gohma is slow.`);
    expect(other.textContent).not.toContain("She falls.");
    expect(other.textContent).toContain("Then heal up, Gohma is slow.");
  });

  it("ends a code block in a list or a quote where it stands, and drops one with nothing in it", () => {
    const cover = `${F}bonsai-spoiler\nx\n${F}`;
    expect(expandOneLineSpoilerFences(`- ${F}\n  code\n  ${F}bonsai-spoiler\n  x\n  ${F}`)).toBe(
      `- ${F}\n  code\n  ${F}\n  ${F}bonsai-spoiler\n  x\n  ${F}`
    );
    expect(expandOneLineSpoilerFences(`> ${F}\n> code\n> ${F}bonsai-spoiler\n> x\n> ${F}`)).toBe(
      `> ${F}\n> code\n> ${F}\n> ${F}bonsai-spoiler\n> x\n> ${F}`
    );
    expect(expandOneLineSpoilerFences(`${F}json\n${cover}`)).toBe(`\n${cover}`);
  });

  it("keeps a sentence beside a second mark hidden, since more hidden words may follow", () => {
    for (const text of [
      `${F}bonsai-spoiler\n${F} ${hidden}\n${F}`,
      `${F}bonsai-spoiler\nPress A.\n${F} Then heal. ${hidden}`,
    ]) {
      expect(expandOneLineSpoilerFences(text)).toBe(text);
    }
  });

  it("leaves covers written well in a list exactly as they were", () => {
    const list = [1, 2, 3].map((n) => `${n}. Boss:\n   ${F}bonsai-spoiler\n   x\n   ${F}`).join("\n");
    expect(expandOneLineSpoilerFences(list)).toBe(list);
    const bullets = `- ${F}bonsai-spoiler\n  x\n  ${F}\n`.repeat(3);
    expect(expandOneLineSpoilerFences(bullets)).toBe(bullets);
  });

  it("leaves an answer whose code blocks are closed exactly as it was", () => {
    const cover = `${F}bonsai-spoiler\nx\n${F}`;
    for (const ok of [
      `${F}\ncode\n${F}\n\n${cover}\n\n${F}json\n{}\n${F}`,
      `- ${F}\n  code\n\n${cover}`,
      `Use ${F}npm i${F} now.\n${cover}`,
      `${cover}\n\n${cover}`,
    ]) {
      expect(expandOneLineSpoilerFences(ok)).toBe(ok);
    }
  });
});

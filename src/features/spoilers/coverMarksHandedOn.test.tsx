/**
 * The screen's half of tests/contracts/cover-marks-handed-on.json: the text the back end hands on for an answer
 * whose closing mark was stuck to a word, or thrown away under a bullet, draws with the hidden words shut.
 * tests/test_covers_beside_broken_marks.py proves the back end hands on exactly this text.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { repoRoot } from "../../test-harness/repoPaths";

type Case = { name: string; handed_on: string; shown: string[] };
const contract = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "cover-marks-handed-on.json"), "utf-8")
) as { hidden: string; cases: Case[] };

describe("a cover the back end kept shut past a broken mark", () => {
  afterEach(() => {
    cleanup();
    resetAnswerStopRegistry();
    resetSpoilerFenceOpenCountForTests();
  });

  for (const c of contract.cases) {
    it(`stands shut on screen and opens (${c.name})`, () => {
      const { container } = render(
        buildAnswerBubbleElement({
          body: c.handed_on,
          streaming: false,
          spoilerMaskingEnabled: true,
          maxWidthCss: "100%",
          answerKey: "cover-marks",
        })!
      );
      expect(container.textContent).not.toContain("The boss");
      for (const words of c.shown) expect(container.textContent).toContain(words);
      fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement);
      expect(container.textContent).toContain(contract.hidden);
    });
  }
});

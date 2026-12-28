/**
 * The plugin's own lines under an answer never stand under a cover, also under a hidden block that nothing ends:
 * opened with any number of backticks or tildes. A chat saved by an earlier version holds such a text, with a
 * "```" below it that ended nothing, so the safety line was drawn inside the cover.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const LINE =
  "**bonsAI safety check:** Back up your saves and files before you delete or reset anything, because you may not " +
  "get them back.";
const MARKS = ["`", "~"].flatMap((tick) => [3, 4, 5, 6, 7, 8, 9].map((n) => tick.repeat(n)));
const LEADS: [string, string][] = [["", ""], ["- ", "  "], ["> ", "> "]];

function draw(body: string, question: string) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming: false,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "long-mark-lines",
    askQuestion: question,
  });
  return el ? render(el).container : document.createElement("div");
}

describe("the safety line below a hidden block that nothing ends", () => {
  afterEach(cleanup);

  for (const mark of MARKS) {
    it(`is readable, and the block stays shut (opened with ${mark.length} of ${mark[0]})`, () => {
      for (const [first, rest] of LEADS) {
        /* What an earlier version saved: no end mark of the block's own, and "```" where one was written. */
        for (const end of ["", `\n${F}`, `\n\n${rest}Then rest.\n${F}`]) {
          const saved = `${first}${mark}bonsai-spoiler\n${rest}Grimthak zqc falls.${end}\n\n\u2014\n${LINE}`;
          for (const question of ["where do i go", "how do i beat Grimthak"]) {
            const box = draw(saved, question);
            expect(box.textContent, saved).toContain("Back up your saves");
            expect(buildAnswerCopyText({ body: saved, askQuestion: question }), saved).toContain("Back up your saves");
            /* A part about the boss asked about may open by itself once it is properly ended. */
            if (question === "where do i go") expect(box.textContent, saved).not.toContain("zqc");
          }
        }
      }
    });
  }
});

/**
 * An end mark longer than three backticks never leaves the next hidden part in view. A cover that names the boss
 * asked about opens by itself, and the screen took only three backticks as its end. The rest of a longer mark then
 * stood on a line of its own and started a code box, with the next cover's words in it (0.7.1 as first built).
 *
 * Draws the saved text, finished and as a chat opened again draws it, and Copy; and what the AI wrote, letter by
 * letter. "zqc" is the other cover's word: it may be read nowhere.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const ASKED = "how do i beat Grimthak";
const ticks = (n: number) => "`".repeat(n);
const OTHER = `${F}bonsai-spoiler\nShe zqc dies.\n${F}`;

/** The cover about the boss asked about: `open` backticks, `end` backticks, on a list or quote line `first`/`rest`. */
const his = (open: number, end: number, first = "", rest = "", gap = `\n${rest}`) =>
  `${first}${ticks(open)}bonsai-spoiler\n${rest}Grimthak falls.${gap}${ticks(end)}`;

/** The whole answers as the plugin saves them: a sentence beside an end mark has its own line by then. */
const SAVED: [string, string][] = [];
for (const open of [3, 4, 6]) {
  for (const end of [4, 5, 6, 7, 9]) {
    if (end < open) continue;
    const one = his(open, end);
    SAVED.push(
      [`${open} and ${end}, a sentence below`, `${one}\nThen heal.\n\n${OTHER}\nEnd.`],
      [`${open} and ${end}, the next cover right below`, `${one}\n${OTHER}`],
      [`${open} and ${end}, a sentence and the next cover right below`, `${one}\nThen heal.\n${OTHER}`],
      [`${open} and ${end}, stuck to a word`, `${his(open, end, "", "", "")}\nThen heal.\n\n${OTHER}`],
      [`${open} and ${end}, a tilde cover below`, `${one}\nThen heal.\n\n~~~bonsai-spoiler\nShe zqc dies.\n~~~`],
    );
  }
}
for (const [what, first, rest] of [["bullet", "- ", "  "], ["step 10", "10. ", "    "], ["quote", "> ", "> "]] as const) {
  SAVED.push([`six in a ${what}`, `${his(3, 6, first, rest)}\n${rest}Then heal.\n\n${OTHER}\nEnd.`]);
}
const SIX = `${his(3, 6)}\nThen heal.`;
SAVED.push(
  ["his cover last", `${OTHER}\n\n${SIX}\n\nEnd.`],
  ["his cover in the middle", `${OTHER}\n\n${SIX}\n\n${F}bonsai-spoiler\nHe zqc wakes.\n${F}`],
  ["two of his", `${SIX}\n\n${SIX}\n\n${OTHER}`],
  ["a code box, then the other cover", `${SIX}\n\n${F}\nfps 60\n${F}\n\n${OTHER}`],
  ["the safety line at the foot", `${SIX}\n\n${OTHER}\n\n\u2014\n**bonsAI safety check:** Back up your saves.`],
  ["the other cover on one line", `${SIX}\n${F}bonsai-spoiler She zqc dies.${F}`],
  ["opened with six, ended with three", `${his(6, 3)}\nThen heal.\n\n${OTHER}`],
  ["opened with four, ended with three", `${his(4, 3)}\nThen heal.\n\n${OTHER}`],
  ["the next cover's mark glued to his end mark", `${his(3, 3)}${OTHER}`],
);

function draw(body: string, streaming: boolean) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "long-marks",
    askQuestion: ASKED,
  });
  return el ? render(el).container : document.createElement("div");
}

describe("an end mark longer than three backticks", () => {
  afterEach(cleanup);

  for (const [name, saved] of SAVED) {
    it(`keeps the next cover shut in the finished answer and in Copy (${name})`, () => {
      expect(draw(saved, false).textContent).not.toContain("zqc");
      expect(buildAnswerCopyText({ body: saved, askQuestion: ASKED })).not.toContain("zqc");
    });
  }

  it("keeps the next cover shut at every letter, as the AI writes it", () => {
    for (const written of [
      `${his(3, 6)} Then heal.\n\n${OTHER}\nEnd.`,
      `${his(3, 6)} Then heal.\n${OTHER}`,
      `${his(4, 9)}\n${OTHER}`,
      `${his(3, 6, "- ", "  ")} Then heal.\n\n${OTHER}`,
      `${his(3, 3)}${OTHER}`,
    ]) {
      for (let end = 1; end <= written.length; end++) {
        const soFar = written.slice(0, end);
        expect(draw(soFar, true).textContent, soFar).not.toContain("zqc");
      }
    }
  });

  it("still opens a tidy cover about the boss asked about, and every cover still opens on a press", () => {
    expect(draw(`${his(3, 3)}\nThen heal.\n\n${OTHER}`, false).textContent).toContain("Grimthak falls.");
    const box = draw(`${SIX}\n\n${OTHER}`, false);
    box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
    expect(box.textContent).toContain("Grimthak falls.");
    expect(box.textContent).toContain("She zqc dies.");
  });
});

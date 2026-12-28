/**
 * Copy says what the screen shows. The screen cuts an answer into parts and reads each one; Copy reads it in one
 * piece. In an oddly marked answer the two differed, and Copy left the safety line under a hidden part although the
 * screen showed it. It never says more of the AI's words than before.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "./answerCopyText";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const ASKED = "where do i go";

function draw(body: string) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming: false,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "copy-lines",
    askQuestion: ASKED,
  });
  return el ? render(el).container : document.createElement("div");
}

const copy = (body: string) => buildAnswerCopyText({ body, askQuestion: ASKED });

/* An earlier step with a tidy part, then a part opened on step 10 whose end mark stands too far in to close it. The
   screen cuts the plugin's line off into a part of its own; Copy read the answer whole and left the line covered. */
describe("Copy keeps the safety line the screen shows", () => {
  const SAFETY =
    "**bonsAI safety check:** Back up your saves and files before you delete or reset anything, because you may not " +
    "get them back.";
  afterEach(cleanup);
  const odd = (first: string, mark: string) =>
    `${first}${F}bonsai-spoiler\n  He waits.\n  ${F}\n10. ${mark}bonsai-spoiler She falls.\n\n    She dies.\n    ${mark}` +
    `\n\nDelete your save files to start again.\n\n—\n${SAFETY}`;

  for (const [first, mark] of [["- ", F], ["- ", `${F}\``], ["1. ", `${F}\``], ["9. ", `${F}\`\``]] as const) {
    it(`with ${mark.length} backticks under "${first}"`, () => {
      const saved = odd(first, mark);
      expect(draw(saved).textContent).toContain("Back up your saves");
      const copied = copy(saved);
      expect(copied).toContain(SAFETY);
      expect(copied.split(SAFETY)).toHaveLength(2);
      expect(copied).not.toContain("She falls");
      expect(copied).not.toContain("She dies");
      expect(copied).not.toContain("He waits");
    });
  }
});

/* Another shape a random run found: a part behind a list number, then an unended row of tildes. */
describe("Copy keeps the safety line under another oddly marked part", () => {
  const saved =
    `2. ${F}bonsai-spoiler\n   He waits.\n   ${F}\n\n~~~~~~~bonsai-spoiler\n  She falls.\n\n  She dies.\n  ` +
    "\n\n—\n**bonsAI safety check:** Back up your saves and files before you delete or reset anything, because you may " +
    "not get them back.";
  afterEach(cleanup);

  it("says the line once and nothing from under the parts", () => {
    expect(draw(saved).textContent).toContain("Back up your saves");
    const copied = copy(saved);
    expect(copied.split("Back up your saves")).toHaveLength(2);
    for (const hidden of ["He waits", "She falls", "She dies"]) expect(copied).not.toContain(hidden);
  });
});

describe("Copy says nothing of words the screen never draws", () => {
  afterEach(cleanup);

  for (const lead of ["> ", "- ", "> - "]) {
    it(`for a one-line answer that is a tilde cover behind "${lead}"`, () => {
      const saved = `${lead}~~~bonsai-spoiler She dies.~~~`;
      expect(draw(saved).textContent).not.toContain("She dies");
      expect(copy(saved)).not.toContain("She dies");
    });
  }
});

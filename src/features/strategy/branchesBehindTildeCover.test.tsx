/**
 * The Strategy follow-up choice waits for a hidden part that opens the answer whatever it is marked with. Its words
 * can give away what the part hides. It waited for three backticks only.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { strategyBranchesCoverState } from "./strategyBranchesBehindCover";

const QUESTION = "where do i go";
const FACTS = {
  askQuestion: QUESTION,
  appId: null,
  appName: null,
  askedEntity: null,
  spoilerConsentEffective: false,
  protectedNames: [],
};
const F = "`".repeat(3);

const OPENS_WITH_A_PART: [string, string][] = [
  ["tildes", "~~~bonsai-spoiler\nShe dies.\n~~~"],
  ["tildes, words below", "~~~bonsai-spoiler\nShe dies.\n~~~\n\nThen rest."],
  ["tildes, no closing mark", "~~~bonsai-spoiler\nShe dies."],
  ["words beside the tildes", "~~~bonsai-spoiler She dies.~~~"],
  ["four tildes", "~~~~bonsai-spoiler\nShe dies.\n~~~~"],
  ["four backticks", `${F}\`bonsai-spoiler\nShe dies.\n${F}\``],
  ["an empty part, then tildes", `${F}bonsai-spoiler\n${F}\n\n~~~bonsai-spoiler\nShe dies.\n~~~`],
];

describe("the follow-up choice behind a hidden part that opens the answer", () => {
  afterEach(() => {
    cleanup();
    resetSpoilerFenceOpenCountForTests();
    resetAnswerStopRegistry();
  });

  for (const [name, answer] of OPENS_WITH_A_PART) {
    it(`waits while the part is shut, and comes once it is opened (${name})`, () => {
      expect(strategyBranchesCoverState(answer, true, FACTS)).toBe("shut");
      const el = buildAnswerBubbleElement({
        body: answer,
        streaming: false,
        spoilerMaskingEnabled: true,
        maxWidthCss: "100%",
        answerKey: "branches-tilde",
        askQuestion: QUESTION,
      });
      const box = render(el!).container;
      box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
      expect(strategyBranchesCoverState(answer, true, FACTS)).toBe("open");
    });
  }

  it("does not wait where covers are switched off, or where words come first", () => {
    expect(strategyBranchesCoverState("~~~bonsai-spoiler\nShe dies.\n~~~", false, FACTS)).toBe("none");
    expect(strategyBranchesCoverState("Go north.\n\n~~~bonsai-spoiler\nShe dies.\n~~~", true, FACTS)).toBe("none");
  });
});

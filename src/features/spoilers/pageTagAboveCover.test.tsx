/**
 * A page tag above a cover does not take the cover with it: after the plugin's own copied status sentence the AI
 * wrote "</stats>", which the page read as the start of raw page code, down to the next empty line.
 *
 * HANDED is what the back end hands over for that answer (tests/test_a_copied_status_example_is_a_status.py).
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const HANDED = `</stats>\n1. ${F}bonsai-spoiler\n   Your father.\n   ${F}`;

function reset() {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
}

function drawn(body: string, streaming: boolean): string {
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "page-tag",
  });
  return el ? (render(el).container.textContent ?? "") : "";
}

describe("a page tag above a cover", () => {
  afterEach(reset);

  it("never shows the hidden words, at any letter or at the end", () => {
    for (let end = 1; end <= HANDED.length; end++) {
      expect(drawn(HANDED.slice(0, end), true), HANDED.slice(0, end)).not.toContain("Your");
      reset();
    }
    expect(drawn(HANDED, false)).not.toContain("Your");
  });
});

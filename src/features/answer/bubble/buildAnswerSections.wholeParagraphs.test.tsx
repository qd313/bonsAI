/**
 * Title: On screen, a short paragraph is never split between two parts of an answer
 * Purpose: Draws the finished answer the Deck showed a stray line break in and reads each part's words:
 *   every paragraph must stand whole inside one part.
 * Used for: nothing -- these are tests, of splitResponseIntoChunks.ts as buildAnswerSections.tsx draws it.
 * Does not: Walk the D-pad over the parts (answerBubbleNavigation's own tests do).
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { orderedAnswerStops, resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { registerAnswerBubbleEl } from "../../../shared/dpad/answerBubbleElRegistry";
import { PORTAL_FUNNEL_ANSWER, PORTAL_FUNNEL_PARAGRAPHS } from "../../../test-harness/portalFunnelAnswer";

const ANSWER_KEY = "live";

describe("a long answer's parts on screen", () => {
  beforeEach(() => {
    resetAnswerStopRegistry();
    registerAnswerBubbleEl(ANSWER_KEY, null);
  });

  afterEach(cleanup);

  it("keeps every paragraph of the 24 December answer whole inside one part", () => {
    const { container } = render(
      buildAnswerBubbleElement({
        body: PORTAL_FUNNEL_ANSWER,
        streaming: false,
        spoilerMaskingEnabled: true,
        maxWidthCss: "100%",
        answerKey: ANSWER_KEY,
      })!
    );
    const bubble = container.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
    const parts = orderedAnswerStops(ANSWER_KEY, bubble).map((stop) => stop.textContent ?? "");

    expect(parts.length).toBeGreaterThan(1);
    for (const paragraph of PORTAL_FUNNEL_PARAGRAPHS) {
      expect(parts.filter((part) => part.includes(paragraph)), paragraph.slice(0, 40)).toHaveLength(1);
    }
  });
});

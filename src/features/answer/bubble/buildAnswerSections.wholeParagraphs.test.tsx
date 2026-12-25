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
import { SECTION_FULL_CHARS } from "../markdown/splitResponseIntoChunks";
import { PORTAL_FUNNEL_ANSWER, PORTAL_FUNNEL_PARAGRAPHS } from "../../../test-harness/portalFunnelAnswer";

const ANSWER_KEY = "live";

/** The words of each part of the finished answer, as drawn. */
function drawnParts(body: string): string[] {
  const { container } = render(
    buildAnswerBubbleElement({
      body,
      streaming: false,
      spoilerMaskingEnabled: true,
      maxWidthCss: "100%",
      answerKey: ANSWER_KEY,
    })!
  );
  const bubble = container.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
  return orderedAnswerStops(ANSWER_KEY, bubble).map((stop) => stop.textContent ?? "");
}

describe("a long answer's parts on screen", () => {
  beforeEach(() => {
    resetAnswerStopRegistry();
    registerAnswerBubbleEl(ANSWER_KEY, null);
  });

  afterEach(cleanup);

  it("keeps every paragraph of the 24 December answer whole inside one part", () => {
    const parts = drawnParts(PORTAL_FUNNEL_ANSWER);

    expect(parts.length).toBeGreaterThan(1);
    for (const paragraph of PORTAL_FUNNEL_PARAGRAPHS) {
      expect(parts.filter((part) => part.includes(paragraph)), paragraph.slice(0, 40)).toHaveLength(1);
    }
  });

  /* The screen draws a single line break as a space, so the two lines are one paragraph there. */
  it("keeps a short paragraph written over two lines inside one part", () => {
    const lead = PORTAL_FUNNEL_PARAGRAPHS.slice(0, 2).join("\n\n");
    const first = "Timing matters less than placement, so look for the white wall first.";
    const second = "Then wait a moment before stepping in.";
    expect(lead.length + first.length).toBeGreaterThan(SECTION_FULL_CHARS);

    const parts = drawnParts(`${lead}\n\n${first}\n${second}`);

    expect(parts.filter((part) => part.includes(first) && part.includes(second))).toHaveLength(1);
  });
});

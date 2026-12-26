/**
 * Title: The ring on a tall answer section stops where the chat stops
 * Purpose: Plan 109, Deck block A3 (workshop:test-evidence/plan109-M-NAMES-2.json, pictures stop2 and stop4):
 *          with the ring on an answer section taller than the chat (245 x 379 at x 63), the text faded out
 *          under the bottom bar but a pale frame ran on down over "Show details" and boxed the question box.
 *          That frame was Steam's own ring: Steam draws it on a layer of its own over the whole section's box,
 *          above the bottom bar, and nothing in the plugin can clip it. So Steam's ring is switched off on a
 *          section and the section draws the same frame itself: then the chat's scroll box clips it like the
 *          text, and the bottom bar (sticky, stacked above the transcript) covers it.
 * Used for: The answer sections in buildAnswerSections.tsx and their focus rule in answerBubble.ts.
 * Does not: Measure pixels; jsdom has no layout. It checks the things that decide what a person sees:
 *           which layer draws the frame, that the section is not lifted above the bar, and that the
 *           wrapper flush around the sections does not cut the frame's sides off.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { buildAnswerBubbleSection } from "./answerBubble";
import { buildAnswerMarkdownFormattingSection } from "../markdown/answerMarkdownFormatting";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { registerAnswerBubbleEl } from "../../../shared/dpad/answerBubbleElRegistry";

const KEY = "live";
/* Four long parts, like the Deck's Q-LONG answer: every section is taller than the chat. */
const PART = "A roguelike fundamentally revolves around a cycle: explore, fight, loot, upgrade, repeat. ".repeat(8);
const BODY = [1, 2, 3, 4].map((n) => `${n}. **Part ${n}**\n\n${PART}`).join("\n\n");

/** The Main tab's shape: the scroll box, the transcript with the answer, and the sticky dock below it. */
function renderTallAnswerAboveDock() {
  const style = document.createElement("style");
  /* Both sheets, in the order section-6.ts joins them: the markdown one styles the wrapper around the sections. */
  style.textContent = buildAnswerMarkdownFormattingSection() + buildAnswerBubbleSection();
  document.head.appendChild(style);
  const el = buildAnswerBubbleElement({ body: BODY, streaming: false, spoilerMaskingEnabled: false, maxWidthCss: "100%", answerKey: KEY });
  const view = render(
    <div className="bonsai-scope">
      <div className="bonsai-scroll" style={{ overflowY: "auto" }}>
        <div className="bonsai-chat-transcript">{el}</div>
        <div className="bonsai-main-tab-dock">question box</div>
      </div>
    </div>,
  );
  return { ...view, style };
}

describe("the ring on a tall answer section (plan 109, block A3)", () => {
  let style: HTMLStyleElement | null = null;
  beforeEach(() => {
    resetAnswerStopRegistry();
    registerAnswerBubbleEl(KEY, null);
  });
  afterEach(() => {
    style?.remove();
    style = null;
    document.querySelectorAll(".gpfocus").forEach((e) => e.classList.remove("gpfocus"));
    cleanup();
  });

  it("is never Steam's own frame, which Steam draws over the bottom bar and the question box", () => {
    const view = renderTallAnswerAboveDock();
    style = view.style;
    const stops = Array.from(view.container.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
    expect(stops.length).toBeGreaterThan(1);
    for (const stop of stops) expect(stop.getAttribute("data-no-focus-ring")).toBe("true");
  });

  it("is drawn by the section itself, the same thin frame, so the chat's own box clips it under the bar", () => {
    const view = renderTallAnswerAboveDock();
    style = view.style;
    const stop = view.container.querySelector<HTMLElement>(".bonsai-answer-stop")!;
    stop.classList.add("gpfocus");
    const ringed = getComputedStyle(stop);
    /* Measured from the Deck's picture: 2 px of white at about half strength, 2 px outside the section. */
    /* jsdom keeps the outline as one shorthand value and does not split it into its parts. */
    expect(ringed.getPropertyValue("outline").replace(/\s/g, "")).toBe("2pxsolidrgba(255,255,255,0.5)");
    expect(ringed.outlineOffset).toBe("2px");
    /* Never lifted onto a layer of its own, which would put the frame back above the sticky bar. */
    expect(["", "auto"]).toContain(ringed.zIndex);
    expect(["", "static"]).toContain(ringed.position);
    /* The wrapper right around the sections sits flush against them: if it clipped, the frame drawn
       2 px outside a section would lose its sides (auditor, 2026-12-01). The bubble clips instead; it
       has 8 px above and below and 10 px at the sides, room for the 4 px frame. */
    const stack = stop.closest<HTMLElement>(".bonsai-ai-response-stack")!;
    expect(getComputedStyle(stack).overflow).toBe("visible");
    const bubble = stop.closest<HTMLElement>(".bonsai-chat-ai-bubble")!;
    expect(getComputedStyle(bubble).overflow).toBe("hidden");
    stop.classList.remove("gpfocus");
    expect(getComputedStyle(stop).getPropertyValue("outline")).not.toMatch(/solid/);
  });
});

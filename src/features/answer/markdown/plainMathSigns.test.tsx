/**
 * Title: Maths written as code reads as plain words and signs
 * Purpose: "$35/6$" and "$\text{...} \rightarrow \text{...}$" showed as typed. These read the bubble the screen draws,
 *   while the answer is written and finished, and what Copy gives. Money, code and hidden blocks stay as written.
 * Used for: plainMathSigns.ts, through stripAssistantDisplayTags.
 * Does not: check the toast; it takes the same first step.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../bubble/buildAnswerBubbleElement";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { StreamScrambleContext } from "../stream/streamScrambleContext";
import { resetLiveScrambleMemoForTests } from "../stream/liveScrambleMemo";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { stripAssistantDisplayTags } from "./stripAssistantDisplayTags";

afterEach(() => {
  cleanup();
  resetAnswerStopRegistry();
  resetLiveScrambleMemoForTests();
});

const onScreen = (body: string, streaming = false) => {
  const { container } = render(
    <StreamScrambleContext.Provider value={{ enabled: false, settleMs: 0, stopped: false }}>
      {buildAnswerBubbleElement({
        body,
        streaming,
        spoilerMaskingEnabled: true,
        maxWidthCss: "100%",
        answerKey: "live",
      })}
    </StreamScrambleContext.Provider>,
  );
  const words = container.textContent ?? "";
  cleanup();
  resetLiveScrambleMemoForTests();
  return words;
};

/* As the Deck showed them (plan 118). */
const POWER = "Each cell costs $35/6$ watts.";
const MENU = "Open $\\text{Quick Access Menu} \\rightarrow \\text{Performance}$ and set it.";

describe("simple maths in an answer", () => {
  it.each([
    [POWER, "Each cell costs 35/6 watts."],
    [MENU, "Open Quick Access Menu \u2192 Performance and set it."],
    ["That is $3 \\times 4 \\approx 12$ here.", "That is 3 \u00d7 4 \u2248 12 here."],
    ["Keep it $\\le 10$ W, or $\\geq 3$ W, $a \\cdot b$.", "Keep it \u2264 10 W, or \u2265 3 W, a \u00b7 b."],
    ["Charge to $80\\%$ only.", "Charge to 80% only."],
    ["About $\\frac{35}{6}$ or $\\frac{a+b}{2}$ hours.", "About 35/6 or (a+b)/2 hours."],
    ["$$\\frac{\\text{40 Wh}}{\\text{8 W}} = 5$$", "(40 Wh)/(8 W) = 5"],
    ["Go to Settings $ \\rightarrow $ Display.", "Go to Settings \u2192 Display."],
  ])("reads case %# as words and signs, on screen and in Copy", (written, read) => {
    expect(onScreen(written)).toContain(read);
    expect(buildAnswerCopyText({ body: written })).toBe(read);
  });

  it.each([
    "It costs $5 and $10 more.",
    "Buy it for $5.",
    "Between $5-$10, or $5/$10, or ($5) and ($6).",
    "Prices: 5$ and 10$, US$5 and CA$7.",
    "$5 today \\times $2 tomorrow is money.",
    "Run `echo $HOME/$USER` or `$35/6$` as typed.",
    "```\n$35/6$ and $\\text{x}$\n```",
    "    printf '$35/6$'",
    "Set $PATH and $HOME first.",
    "A power like $x^2$ or $a_1$ is left as written.",
    "```bonsai-spoiler\nThe $\\text{Radiance}$ wakes $1/2$ way.\n```",
    "A glued mark ```bonsai-spoiler\nThe $\\text{Radiance}$ wakes.",
    "Words `left open and $35/6$ after it.",
  ])("leaves case %# as written", (written) => {
    expect(stripAssistantDisplayTags(written)).toBe(written.trim());
  });
});

it("keeps every line break where a box's mark is glued further down", () => {
  const written = "Use $1/2$ here.\nThen go.\nGo left. ```bonsai-spoiler\n$3/4$";
  expect(stripAssistantDisplayTags(written)).toBe(written.replace("$1/2$", "1/2"));
});

describe("while the answer is still written", () => {
  /* Every length the text passes through: nothing shown is ever taken back or changed. */
  it.each([POWER, MENU, "Then $3 \\times 4 = 12$ W.", "Roughly $\\frac{35}{6}$ hours.", "It costs $5 and $10 more."])(
    "only ever adds words as case %# arrives",
    (written) => {
      const finished = stripAssistantDisplayTags(written);
      let before = "";
      for (let end = 1; end <= written.length; end += 1) {
        const shown = stripAssistantDisplayTags(written.slice(0, end), true);
        expect(finished.startsWith(shown), `at ${end}: ${shown}`).toBe(true);
        expect(shown.startsWith(before), `at ${end}: ${shown} after ${before}`).toBe(true);
        before = shown;
      }
      expect(before).toBe(finished);
    },
  );

  it("holds a dollar sign back for a few letters only", () => {
    expect(stripAssistantDisplayTags("It costs $5", true)).toBe("It costs");
    expect(stripAssistantDisplayTags("It costs $5 and", true)).toBe("It costs $5 and");
    expect(stripAssistantDisplayTags("It costs $5")).toBe("It costs $5");
    expect(onScreen("Each cell costs $35/", true)).not.toContain("$");
    expect(onScreen("Open $\\text{Quick Acc", true)).toContain("Open Quick Acc");
  });
});

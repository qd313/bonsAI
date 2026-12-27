/**
 * Title: Left from the question while its answer is being written
 *
 * Purpose: The round arrow left of the question is greyed then, so Left has nowhere to go. One Left jumped out to Steam's
 * side bar. It is held twice and the third one in a row leaves, as at every other dead end. Drawn with the real
 * transcript, the panel's page focused and not.
 *
 * Used for: buildTurnHeaderElement.tsx (`leftIntoRetry`).
 *
 * Does not: Say where Steam's own Left ends once bonsAI lets it go: the stand-in steps onto the greyed arrow first, the
 * Deck went straight to its menu.
 */
import { expect, it, vi } from "vitest";

import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const QUESTION = "how do I prepare for the eye of cthulhu";
const names = (el: HTMLElement) => (el.matches(".bonsai-chat-turn-row-body") ? "question" : null);
const draw = (isAsking: boolean) => {
  resetLeftEdgeForTests();
  return panel.draw(
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking,
          isStreamingPreview: isAsking,
          streamDisplayText: isAsking ? "Build an arena." : "",
          ollamaResponse: isAsking ? "" : "Build an arena.",
          askThreadDisplayQuestion: QUESTION,
          lastExchange: isAsking ? null : { question: QUESTION, answer: "Build an arena." },
          onRetryLastResponse: () => {},
        },
        [turn("saved-1", "where do I find life crystals")],
        "live",
      )}
    />,
    ".bonsai-chat-turn-row-body, .bonsai-answer-stop",
    names,
  );
};

it.each([["with the page's focus", true], ["with the page's focus gone", false]])("holds two Lefts and lets the third go, %s", (_f, focused) => {
  const s = draw(true);
  s.put("question");
  const page = panel.page();
  page.setFocused(focused);
  const lefts = leftsAt(page.ring()!, { ring: () => page.ring(), move: (el) => page.steamMove(el) });
  expect(lefts.slice(0, 2)).toEqual(["held", "held"]);
  expect(lefts).toHaveLength(3);
  expect(lefts[2]).not.toBe("held");
});

it.each([["with the page's focus", true], ["with the page's focus gone", false]])("reaches the arrow at once when no answer is being written, %s", async (_f, focused) => {
  const s = draw(false);
  s.put("question");
  panel.page().setFocused(focused);
  await s.press("onMoveLeft");
  expect(s.nameOf(panel.page().ring())).toBe("Retry same prompt");
});

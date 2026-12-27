/**
 * Title: A finished chat opened while another chat's answer is being written
 * Purpose: Its newest answer keeps "Was this helpful?" and both thumbs work, since a rating asks the AI nothing.
 *          The row belongs to the chat on screen. In the chat that is asking, the row still waits for the answer.
 * Used for: MainTabChatTranscript.tsx and buildReplyActionsElement.tsx. The props are the ones the hook hands over
 *           then (useBonsaiAskOrchestration.stopElsewhere.test.ts): asking, a foreign ask, this chat's own last
 *           exchange read back from its file.
 * Does not: Walk the D-pad.
 */
import { fireEvent } from "@testing-library/react";
import { expect, it, vi } from "vitest";

import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const QUESTION = "where do I find life crystals";

const draw = (isForeignPendingAsk: boolean, onReplyFeedback = vi.fn()) => {
  const answered = turn("saved-1", QUESTION);
  panel.draw(
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: true,
          isForeignPendingAsk,
          askThreadDisplayQuestion: "",
          lastExchange: { question: QUESTION, answer: answered.answer },
          onReplyFeedback,
          onReplyMicroAction: () => {},
          onRetryLastResponse: () => {},
          liveReplyFeedbackRating: null,
        },
        [answered],
        "saved-1",
      )}
    />,
    ".bonsai-chat-turn-row-body",
    () => null,
  );
  return onReplyFeedback;
};
const thumb = (name: string) => panel.page().host.querySelector<HTMLButtonElement>(`[aria-label="${name}"]`);

it("draws the row under this chat's answer, and Helpful can be pressed", () => {
  const rated = draw(true);
  expect(panel.page().host.textContent).toContain("Was this helpful?");
  const helpful = thumb("Mark reply helpful")!;
  expect(helpful.getAttribute("data-bonsai-greyed")).toBeNull();
  fireEvent.click(helpful);
  expect(rated).toHaveBeenCalledWith("up");
});

it("draws no row while this chat's own answer is being written", () => {
  draw(false);
  expect(panel.page().host.textContent).not.toContain("Was this helpful?");
  expect(thumb("Mark reply helpful")).toBeNull();
});

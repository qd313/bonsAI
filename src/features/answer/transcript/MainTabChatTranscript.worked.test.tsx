/**
 * Title: An answer that worked, in the chat
 *
 * Purpose: Pin what stands there after "I beat Soul Master", read from the saved chat alone, so that it is the same after
 * closing the panel, after a chat change and after a plugin reload: the green line, no steps, no choice buttons, and no
 * question whether the answer was helpful. Also that an older answer keeps its line, and that a new answer's steps show.
 *
 * Used for: MainTabChatTranscript.tsx, buildAnswerBubbleElement.tsx.
 *
 * Does not: Press the button (useDidItWork.test.tsx does), or measure the colours.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import type { StrategyChecklistState } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());
afterEach(cleanup);

const LIST: StrategyChecklistState = { title: "Beat Soul Master", items: [{ id: "1", label: "Learn his moves." }, { id: "2", label: "Hit him from below." }], checkedIds: ["1"] };
const STRATEGY: Partial<MainTabChatTranscriptProps> = {
  askMode: "strategy", strategyChecklist: LIST, onStrategyChecklistToggle: () => {},
  strategyGuideBranches: { question: "Where are you at?", options: [{ id: "a", label: "Phase one" }] }, onStrategyBranchPick: () => {},
  lastExchange: { question: "a", answer: "First paragraph of the answer." }, liveReplyFeedbackRating: null,
};
const words = (turns: ReturnType<typeof turn>[], open: string, over: Partial<MainTabChatTranscriptProps> = {}) =>
  render(<MainTabChatTranscript {...chatProps({ ...STRATEGY, ...over }, turns, open)} />).container.textContent ?? "";
const WORKED = { ...turn("w", "w"), worked: true };

describe("the newest answer worked", () => {
  it("shows the green line, and neither steps, choices nor the rating question", () => {
    const text = words([WORKED], "w");
    expect(text).toContain("✓ Worked for you");
    for (const gone of ["Beat Soul Master", "Where are you at?", "Was this helpful?", "Not really"]) expect(text).not.toContain(gone);
  });

  it("without the mark all of them stand there", () => {
    const text = words([turn("w", "w")], "w");
    expect(text).not.toContain("Worked for you");
    for (const there of ["Beat Soul Master", "Where are you at?", "Was this helpful?"]) expect(text).toContain(there);
  });
});

describe("an older answer worked", () => {
  it("keeps its line, and the newest answer keeps its own steps and rating", () => {
    expect(words([WORKED, turn("n", "n")], "w")).toContain("✓ Worked for you");
    cleanup();
    const text = words([WORKED, turn("n", "n")], "n");
    expect(text).not.toContain("Worked for you");
    expect(text).toContain("Beat Soul Master");
    expect(text).toContain("Was this helpful?");
  });
});

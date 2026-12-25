/**
 * Title: A saved answer about a boss, for the tests of "Did it work?"
 * Purpose: One turn as the back end saves it: the thing asked about, and the game note of kind "boss" that names it.
 * Used for: didItWork.test.ts, useDidItWork.test.tsx and the tests of the row above the question box.
 * Does not: Say when the panel was opened; each test does that (`openPanel`, `openPanelAfterTheFight`).
 */
import { renderHook } from "@testing-library/react";

import { resetReplySurfaceState, useBonsaiPanelVisibility } from "../features/answer/notices/bonsaiReplySurface";
import type { MainTabProps } from "../features/main-tab/MainTab";
import { resetDidItWorkForTests } from "../features/strategy/useDidItWork";
import type { AskThreadCollapsedTurn } from "../types/bonsaiUi";

/** "How do I beat Soul Master?", answered ten minutes ago. Question "boss", answer "boss-a". */
export function bossTurn(over: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn {
  return {
    id: "boss",
    answerId: "boss-a",
    question: "How do I beat Soul Master?",
    answer: "Hit him from below while he makes orbs.",
    askedEntity: "Soul Master",
    answeredAt: Date.now() / 1000 - 600,
    transparency: {
      route: "ollama", success: true, overflow_skips: [],
      context_chips: [{ id: "c1", rank: 1, label: "Reply style", attached: true, tier_class: "", body: { title: "Reply style", paths: [], bullets: [] } }],
      kb_attached_notes: [{ name: "Soul Master", kind: "boss" }],
    } as unknown as AskThreadCollapsedTurn["transparency"],
    ...over,
  };
}

/** A person opens the panel now. Out: closes it. */
export function openPanel(): () => void {
  return renderHook(() => useBonsaiPanelVisibility(true)).unmount;
}

/** Nothing remembered from the test before, and the panel opened now: a boss answer ten minutes old is asked about. */
export function openPanelAfterTheFight(): () => void {
  resetReplySurfaceState();
  resetDidItWorkForTests();
  return openPanel();
}

/** The Main tab's props for a chat whose newest answer is that boss answer: both buttons show. */
export const askingAboutTheBoss = (over: Partial<AskThreadCollapsedTurn> = {}): Partial<MainTabProps> => ({
  askThreadCollapsed: [bossTurn(over)],
  expandedTurnKey: "boss",
  activeChatSlotId: "chat",
});

/**
 * Title: The Proton folder card on the whole Ask tab
 *
 * Purpose: Pin that the card is wired into the real tab: it shows under the chat's newest answer, stays away while a
 * question runs, and "Look it up" changes the answer the tab draws.
 *
 * Used for: MainTab.tsx with useProtonFolderCard.tsx.
 */
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { turn } from "../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { confirmGap } from "../../shared/useConfirmGap";
import type { MainTabProps } from "../main-tab/MainTab";
import { resetProtonFolderForTests } from "./protonFolderCard";

const GENERAL = "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata. General words.";
const NONE = "**bonsAI safety check:** I found no Proton folder for Hollow Knight on this Deck.";
const TURNS = [
  {
    ...turn("b", "How do I reset the Proton prefix for this game?"),
    answer: `1. Verify the game files.\n\n—\n${GENERAL}`,
    answerId: "b-answer",
    answeredAt: 1000,
    appId: "367520",
    appName: "Hollow Knight",
  },
];
const card = () => document.querySelector(".bonsai-proton-card");
const words = () => document.body.textContent ?? "";
const tab = (overrides: Partial<MainTabProps> = {}) =>
  render(<MainTabHarness calls={newMainTabCalls()} overrides={{ askThreadCollapsed: TURNS, expandedTurnKey: "b", ...overrides }} />);

beforeEach(() => {
  resetProtonFolderForTests(900);
  resetFakeDeckyRpc();
  confirmGap.ms = 0;
  setRpcHandler("check_proton_folder_card", () => ({ app_id: "367520", name: "Hollow Knight", line_now: GENERAL }));
  setRpcHandler("look_up_proton_folder", () => ({ line: NONE }));
});
afterEach(cleanup);

describe("the Ask tab", () => {
  it("shows the card under the answer, and Look it up changes the answer's line", async () => {
    tab();
    await waitFor(() => expect(card()).not.toBeNull());
    expect(words()).toContain("General words.");
    const lookItUp = [...card()!.querySelectorAll("button, div")].find((el) => el.textContent === "Look it up")!;
    act(() => void fireEvent.click(lookItUp));
    await waitFor(() => expect(words()).toContain("I found no Proton folder for Hollow Knight"));
    expect(words()).not.toContain("General words.");
    await waitFor(() => expect(card()).toBeNull());
  });

  it("shows no card while a question runs", async () => {
    tab({ isAsking: true });
    await act(() => new Promise<void>((r) => setTimeout(r, 50)));
    expect(card()).toBeNull();
  });
});

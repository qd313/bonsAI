/**
 * Title: The Proton folder card on the whole Ask tab
 *
 * Purpose: Pin that the card is wired into the real tab: it shows under the chat's newest answer, stays away while a
 * question runs, and "Look it up" changes the answer the tab draws. A game number that is only the chat's starting game
 * (none was saved with the question) is not passed on.
 *
 * Used for: MainTab.tsx with useProtonFolderCard.tsx.
 */
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { turn } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { confirmGap } from "../../shared/useConfirmGap";
import type { ChatSlotTurn } from "../chats/slots/chatSlotsApi";
import { turnsToCollapsedTurns } from "../chats/slots/chatSlotTurns";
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

/* A chat started beside Elden Ring, its newest question saved with no game number: from an emulator, or with no game
   running at all. The screen shows it under the chat's starting game; the card must not take that for a fact. */
describe("a question saved with no game number, in a chat started beside Elden Ring", () => {
  const asked = "how do i reset the proton prefix";
  const answer = `1. Verify the game files.\n\n—\n${GENERAL}`;
  const saved = (appName: string): ChatSlotTurn[] => [
    { id: "q", role: "user", text: asked, app_id: "", app_name: appName, created_at: 1000 },
    { id: "a", role: "assistant", text: answer, app_id: "", app_name: appName, created_at: 1000 },
  ];

  it.each([["from an emulator", "Emerald Rogue"], ["with no game running", ""]])(
    "%s sends an empty number and gets no card",
    async (_label, appName) => {
      /* The back end, as far as it matters here: a number brings that game, none brings nothing. */
      setRpcHandler("check_proton_folder_card", (_q, appId) =>
        appId ? { app_id: String(appId), name: "ELDEN RING", line_now: GENERAL } : {},
      );
      const { collapsed } = turnsToCollapsedTurns(saved(appName), "1245620", "ELDEN RING");
      tab({ askThreadCollapsed: collapsed, expandedTurnKey: "q" });
      await act(() => new Promise<void>((r) => setTimeout(r, 100)));
      expect(getRpcCallLog().filter((c) => c.method === "check_proton_folder_card").map((c) => c.args)).toEqual([
        [asked, "", appName, answer],
      ]);
      expect(card()).toBeNull();
    },
  );

  it("still shows under the chat's starting game, for everything else that reads it", () => {
    const { collapsed } = turnsToCollapsedTurns(saved(""), "1245620", "ELDEN RING");
    expect([collapsed[0]!.appId, collapsed[0]!.appName]).toEqual(["1245620", "ELDEN RING"]);
  });
});

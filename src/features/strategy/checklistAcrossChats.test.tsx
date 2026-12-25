/**
 * Title: The list of steps after going to another chat and back
 *
 * Purpose: Pin that a list with a tick is there again at once when a person comes back to its chat, that no other chat
 * shows it, and that going there and back loses no tick in the saved file, also when a new answer brings its list
 * afterwards. The real Ask hook, the real chat switch and the real transcript run together over a stand-in saved file.
 *
 * Used for: useAskSessionSnapshotActions.ts (what a chat switch blanks), strategyChecklist.ts (whose list it is).
 *
 * Does not: Close the panel (strategyChecklistReopen.test.ts), or judge lists without a switch (checklistOfAnotherChat.test.tsx).
 */
import { useLayoutEffect, useRef } from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../chats/slots/chatSlotsApi", async () => (await import("../../test-harness/fakeChatSlotsStore")).fakeChatSlotsApi);

import { chatProps } from "../../test-harness/earlierListTestKit";
import { seedFakeChats } from "../../test-harness/fakeChatSlotsStore";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../ask/flow/useBonsaiAskOrchestration";
import type { ChatSlotTurn } from "../chats/slots/chatSlotsApi";
import { useChatSlots } from "../chats/slots/useChatSlots";

const HADES = "1145360";
const FROM_0_6_0 = {
  app_name: "Hades", title: "Beat the Bone Hydra", checked_ids: ["1"], updated_at: 1791000000,
  items: [{ id: "1", label: "Keep moving" }, { id: "2", label: "Take the heads one at a time" }],
};
const OF_A = { ...FROM_0_6_0, chat_slot_id: "chat-a", turn_id: "a-0" };

let file: { [appId: string]: Record<string, unknown> | undefined } = {};
let hook: ReturnType<typeof useBonsaiAskOrchestration>;
let slots: ReturnType<typeof useChatSlots>;
const fixed = {
  desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: false, askMode: "auto",
  unifiedInput: "", setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434",
  selectedAttachment: null, setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined),
  unifiedInputFieldLayerRef: { current: null }, unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(),
  saveIp: vi.fn(), useLocalKnowledgeBase: false,
};
/** The two hooks wired as index.tsx wires them. */
function Screen() {
  const activeSlotIdRef = useRef<string | null>("chat-a");
  hook = useBonsaiAskOrchestration({ ...fixed, activeSlotIdRef } as unknown as UseBonsaiAskOrchestrationArgs);
  slots = useChatSlots({
    activeSlotIdRef, initialActiveSlotId: "chat-a",
    setAskThreadCollapsed: hook.setAskThreadCollapsed, setAskThreadDisplayQuestion: hook.setAskThreadDisplayQuestion,
    setExpandedTurnKey: hook.setExpandedTurnKey, resetLiveAskPresentation: hook.resetLiveAskPresentation,
    restoreLastExchange: hook.restoreLastExchangeFromSavedChat,
  });
  /* As the panel opens (useSessionRestoreAfterRemount.ts): the remembered chat, before the saved list is asked for. */
  useLayoutEffect(() => void slots.restoreRememberedSlot("chat-a"), []);
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          askMode: "auto", lastExchange: hook.lastExchange, activeChatSlotId: slots.activeSlotId, isAsking: hook.isAsking,
          askThreadDisplayQuestion: hook.askThreadDisplayQuestion, strategyChecklist: hook.strategyChecklist,
          onStrategyChecklistToggle: hook.onStrategyChecklistToggle,
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}
/** Chats "A" and "B", each with one answer in the given mode about the given game. */
function chats(b: { mode: "strategy" | "speed"; appId: string }) {
  const [a, other] = seedFakeChats(["A", "B"]);
  const about = (turns: ChatSlotTurn[], mode: string, app_id: string) =>
    turns.forEach((t) => Object.assign(t, { app_id }, t.role === "assistant" ? { auto_pick: { mode, reason_key: "boss", reason: "" } } : {}));
  about(a!.turns, "strategy", HADES);
  about(other!.turns, b.mode, b.appId);
}
const go = (id: string) => act(async () => void (await slots.selectSlot(id)));
const ticks = () => document.querySelectorAll('[role="checkbox"][aria-checked="true"]').length;
const drawn = (title = FROM_0_6_0.title) => (document.body.textContent ?? "").includes(title);
async function openOnA(list: Record<string, unknown>) {
  file = { [HADES]: list };
  render(<Screen />);
  await waitFor(() => expect(drawn()).toBe(true));
  expect(ticks()).toBe(1);
}
/** A choice button's question in this chat, whose answer brings a list with the same first step. */
async function askForANewList(slot: string) {
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(), status: "completed", success: true, request_id: 7, question: "q", response: "Try this.", ask_mode: "strategy",
    app_id: HADES, app_name: "Hades", chat_slot_id: slot, turn_id: "new-answer",
    strategy_checklist: { title: "A new way", items: [{ id: "1", label: "Keep moving" }, { id: "2", label: "Bring the bow" }] },
  }));
  await act(async () => void (await hook.onAskOllama("[Strategy follow-up] I'm at: the heads.", { threadQuestionDisplay: "I'm at: the heads" })));
  await waitFor(() => expect(file[HADES]?.title).toBe("A new way"), { timeout: 4000 });
}

beforeEach(() => {
  resetFakeDeckyRpc();
  window.localStorage.clear();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: Number(HADES), display_name: "Hades" };
  setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 7, ask_mode: "strategy" }));
  setRpcHandler("get_strategy_checklist_session", (appId: unknown) => (file[String(appId)] ? { app_id: appId, ...file[String(appId)] } : null));
  setRpcHandler("save_strategy_checklist_session", (list: unknown) => {
    file[(list as { app_id: string }).app_id] = list as Record<string, unknown>;
    return { ok: true };
  });
  setRpcHandler("clear_strategy_checklist_session", (appId: unknown) => {
    delete file[String(appId)];
    return { ok: true };
  });
});
afterEach(() => {
  cleanup();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
});

describe("from chat A with a ticked step to chat B and back", () => {
  it.each<[string, Record<string, unknown>, { mode: "strategy" | "speed"; appId: string }, boolean]>([
    ["B is of the same game", OF_A, { mode: "strategy", appId: HADES }, false],
    ["B is of another game", OF_A, { mode: "strategy", appId: "367520" }, false],
    ["a 0.6.0 list, B is of another game", FROM_0_6_0, { mode: "strategy", appId: "367520" }, false],
    ["a 0.6.0 list, B holds a quick answer", FROM_0_6_0, { mode: "speed", appId: HADES }, false],
    /* It names no chat, so nothing tells the two chats apart; it is the same after closing and opening the panel. */
    ["a 0.6.0 list, B is of the same game", FROM_0_6_0, { mode: "strategy", appId: HADES }, true],
  ])("%s: the steps and the tick are back at once", async (_l, list, b, shownInB) => {
    chats(b);
    await openOnA(list);
    await go("chat-b");
    expect(drawn("Question in B")).toBe(true);
    expect(drawn()).toBe(shownInB);
    await go("chat-a");
    expect(drawn()).toBe(true);
    expect(ticks()).toBe(1);
    expect(file[HADES]).toBe(list);
  });

  it("a step ticked just before leaving is saved, and is there on the way back", async () => {
    chats({ mode: "strategy", appId: HADES });
    await openOnA(OF_A);
    act(() => hook.onStrategyChecklistToggle("2", true));
    await go("chat-b");
    await waitFor(() => expect(file[HADES]?.checked_ids).toEqual(["1", "2"]));
    await go("chat-a");
    expect(ticks()).toBe(2);
  });

  it("back in A, a new list from a choice button keeps the tick, on screen and in the saved file", async () => {
    chats({ mode: "strategy", appId: HADES });
    await openOnA(OF_A);
    await go("chat-b");
    await go("chat-a");
    await askForANewList("chat-a");
    expect(file[HADES]?.checked_ids).toEqual(["1"]);
    expect(hook.strategyChecklist?.checkedIds).toEqual(["1"]);
  });

  it("a new list in B takes the one place the game has: A shows none of its own and none of B's", async () => {
    chats({ mode: "strategy", appId: HADES });
    await openOnA(OF_A);
    await go("chat-b");
    await askForANewList("chat-b");
    expect(file[HADES]).toMatchObject({ chat_slot_id: "chat-b", checked_ids: [] });
    await go("chat-a");
    expect(drawn()).toBe(false);
    expect(drawn("A new way")).toBe(false);
  });
});

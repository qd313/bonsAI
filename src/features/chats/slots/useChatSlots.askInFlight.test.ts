/**
 * Title: A chat an Ask was just sent from is not swept (plan 111 lane AQ)
 * Purpose: Pin the gap between pressing Ask and the first status read: the chat has no saved turn yet and
 *          is not "being written into" yet, so switching chats (LT or RT) in that moment saw an empty
 *          "New chat", deleted it and stopped the answer. The chat now counts as in use from the Ask until
 *          the Ask is over (the screen's own "asking" flag), and an Ask that failed leaves it sweepable.
 * Used for: useChatSlots.ts (`ensureActiveSlotForAsk`, the sweep, the `isAskInFlight` argument).
 * Does not: Send anything; the Ask itself is the orchestration's, and `isAskInFlight` stands in for its flag.
 */
import { act, renderHook } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useChatSlots } from "./useChatSlots";

vi.mock("./chatSlotsApi", () => ({
  listChatSlots: vi.fn(async () => []),
  getChatSlot: vi.fn(async () => null),
  createChatSlot: vi.fn(async () => null),
  deleteChatSlot: vi.fn(async () => true),
  renameChatSlot: vi.fn(async () => null),
  keepChatTitle: vi.fn(async () => true),
}));

import * as chatSlotsApi from "./chatSlotsApi";

type Row = { id: string; label: string; created_at: number; updated_at: number; turns: unknown[] };

describe.each([
  ["a game running", true],
  ["no game", false],
])("Ask sent from a new chat, the first status read not back yet (%s)", (_name, game) => {
  let rows: Row[];
  let asking: boolean;

  function mount() {
    const activeSlotIdRef = { current: null as string | null };
    const hook = renderHook(() =>
      useChatSlots({
        activeSlotIdRef,
        setAskThreadCollapsed: vi.fn(),
        setAskThreadDisplayQuestion: vi.fn(),
        setExpandedTurnKey: vi.fn(),
        /* The status read has not come back: nothing is "generating" yet. */
        isSlotGenerating: () => false,
        isAskInFlight: () => asking,
      }),
    );
    return { ...hook, activeSlotIdRef };
  }

  beforeEach(() => {
    asking = false;
    (Router as { MainRunningApp: unknown }).MainRunningApp = game ? { appid: 570, display_name: "Dota 2" } : undefined;
    rows = [{ id: "other", label: "Real chat", created_at: 0, updated_at: 0, turns: [{ role: "user", text: "q" }] }];
    vi.mocked(chatSlotsApi.deleteChatSlot).mockReset().mockImplementation(async (id: string) => {
      rows = rows.filter((r) => r.id !== id);
      return true;
    });
    vi.mocked(chatSlotsApi.listChatSlots).mockReset().mockImplementation(async () => rows.map((r) => ({ ...r })) as never);
    vi.mocked(chatSlotsApi.getChatSlot)
      .mockReset()
      .mockImplementation(async (id: string) => (rows.find((r) => r.id === id) as never) ?? null);
    vi.mocked(chatSlotsApi.createChatSlot)
      .mockReset()
      .mockImplementation((async (args: { label?: string }) => {
        const row: Row = { id: "made", label: args.label || "New chat", created_at: 0, updated_at: 0, turns: [] };
        rows = [row, ...rows];
        return row;
      }) as never);
  });

  afterEach(() => {
    (Router as { MainRunningApp: unknown }).MainRunningApp = { appid: 570, display_name: "Dota 2" };
  });

  async function askFromNewChat(result: { current: ReturnType<typeof useChatSlots> }) {
    await act(async () => {
      await result.current.refreshSummaries();
      await result.current.createSlot();
    });
    /* Ask pressed: the screen is asking and the question goes into the open chat. */
    asking = true;
    await act(async () => {
      await result.current.ensureActiveSlotForAsk("How do I beat Roshan?");
    });
  }

  it("switching to another chat does not delete the chat the question was sent from", async () => {
    const { result } = mount();
    await askFromNewChat(result);

    await act(async () => {
      await result.current.selectSlot("other");
    });

    expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
    expect(rows.some((r) => r.id === "made")).toBe(true);
  });

  it("an Ask that failed before anything was saved leaves the chat sweepable again", async () => {
    const { result } = mount();
    await askFromNewChat(result);
    asking = false; /* blocked, invalid or an error: the screen stops asking. */

    await act(async () => {
      await result.current.selectSlot("other");
    });

    expect(chatSlotsApi.deleteChatSlot).toHaveBeenCalledWith("made");
  });

  it("a new chat nobody asked in, left while another chat's question is on its way, is still swept", async () => {
    const { result } = mount();
    await act(async () => {
      await result.current.refreshSummaries();
      await result.current.createSlot();
    });
    asking = true; /* an answer is being written, but into the chat the question was sent from, not this one */
    await act(async () => {
      await result.current.selectSlot("other");
    });
    expect(chatSlotsApi.deleteChatSlot).toHaveBeenCalledWith("made");
  });
});

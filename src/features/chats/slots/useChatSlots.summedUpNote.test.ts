/**
 * Title: Which chat shows that it is being summed up, and how long its note stays
 * Purpose: Pin, at the chat list hook, the facts the chat's end is drawn from: the line belongs to the chat being summed
 *          up and to no other, the note waits for the person's return to that chat, and it goes with the next question
 *          there or when they leave.
 * Used for: useChatSlots.ts, useChatSumUpJob.ts.
 * Does not: Draw anything (MainTabChatTranscript.sumUpEnd.test.tsx).
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { SUM_UP_POLL_MS, resetJustSummedUpForTests } from "../sum-up/useChatSumUpJob";
import { useChatSlots } from "./useChatSlots";

const rows = ["slot-a", "slot-b"].map((id) => ({ id, label: id, created_at: 0, updated_at: 0 }));
const full = (id: string) => ({ ...rows.find((r) => r.id === id)!, turns: [{ id: `q-${id}`, role: "user", text: "q" }, { id: `a-${id}`, role: "assistant", text: "a" }] });

vi.mock("./chatSlotsApi", () => ({
  listChatSlots: vi.fn(async () => rows),
  getChatSlot: vi.fn(async (id: string) => full(id)),
  createChatSlot: vi.fn(async () => null),
  deleteChatSlot: vi.fn(async () => true),
  renameChatSlot: vi.fn(async () => null),
  keepChatTitle: vi.fn(async () => true),
  sumUpChatSlot: vi.fn(async () => ({ accepted: true, status: "pending" })),
}));

let status: Record<string, unknown> = {};
const job = (over: Record<string, unknown>) => ({ ...idleBackgroundStatusFixture(), kind: "sum_up", chat_slot_id: "slot-a", request_id: 7, started_at: 70, ...over });

const flush = () => act(async () => void (await vi.advanceTimersByTimeAsync(0)));
const poll = () => act(async () => void (await vi.advanceTimersByTimeAsync(SUM_UP_POLL_MS)));

async function panel(activeId = "slot-a") {
  const activeSlotIdRef = { current: activeId as string | null };
  const hook = renderHook(() =>
    useChatSlots({ activeSlotIdRef, setAskThreadCollapsed: vi.fn(), setAskThreadDisplayQuestion: vi.fn(), setExpandedTurnKey: vi.fn() }),
  );
  await act(async () => void (await hook.result.current.refreshSummaries()));
  await flush();
  const sumUp = () => hook.result.current.summaries.find((r) => r.id === activeSlotIdRef.current)!.sumUp!;
  const go = (id: string) => act(async () => hook.result.current.selectSlot(id));
  return { hook, sumUp, go };
}
async function startAndRun(p: Awaited<ReturnType<typeof panel>>) {
  await act(async () => p.sumUp().startSumUp());
  status = job({ status: "pending", summing_up_seconds: 3 });
  await poll();
}

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  resetJustSummedUpForTests();
  status = idleBackgroundStatusFixture() as unknown as Record<string, unknown>;
  setRpcHandler("get_background_game_ai_status", () => status);
});
afterEach(() => vi.useRealTimers());

describe("the note after Sum up this chat", () => {
  it("comes when the summary is written, and goes with the next question", async () => {
    const p = await panel();
    await startAndRun(p);
    expect(p.sumUp()).toMatchObject({ summingUp: true, summingUpSeconds: 3, justSummedUp: false });
    status = job({ status: "completed" });
    await poll();
    expect(p.sumUp()).toMatchObject({ summingUp: false, justSummedUp: true });
    await act(async () => void (await p.hook.result.current.ensureActiveSlotForAsk("next")));
    expect(p.sumUp().justSummedUp).toBe(false);
  });

  it.each(["failed", "cancelled"])("does not come when the summary %s", async (end) => {
    const p = await panel();
    await startAndRun(p);
    status = job({ status: end });
    await poll();
    expect(p.sumUp()).toMatchObject({ summingUp: false, justSummedUp: false });
  });

  it("never shows in another chat; it waits for the return, and goes when the person leaves again", async () => {
    const p = await panel();
    await startAndRun(p);
    await p.go("slot-b");
    expect(p.sumUp()).toMatchObject({ summingUp: false, summingUpSeconds: null, otherJobRunning: true });
    await p.go("slot-a");
    expect(p.sumUp()).toMatchObject({ summingUp: true, summingUpSeconds: 3 });
    await p.go("slot-b");
    status = job({ status: "completed" });
    await poll();
    expect(p.sumUp().justSummedUp).toBe(false);
    await p.go("slot-a");
    expect(p.sumUp().justSummedUp).toBe(true);
    await p.go("slot-b");
    await p.go("slot-a");
    expect(p.sumUp().justSummedUp).toBe(false);
  });

  it("survives a closed panel, whether the summary ended before or while it was closed, and comes once", async () => {
    const first = await panel();
    await startAndRun(first);
    first.hook.unmount();
    const second = await panel();
    expect(second.sumUp()).toMatchObject({ summingUp: true, summingUpSeconds: 3 });
    second.hook.unmount();
    status = job({ status: "completed" });
    const third = await panel();
    expect(third.sumUp().justSummedUp).toBe(true);
    third.hook.unmount();
    const fourth = await panel();
    expect(fourth.sumUp().justSummedUp).toBe(true);
    await fourth.go("slot-b");
    await fourth.go("slot-a");
    fourth.hook.unmount();
    expect((await panel()).sumUp().justSummedUp).toBe(false);
  });
});

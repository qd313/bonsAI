/**
 * Title: A summary that failed says the real error too
 * Purpose: The pop-up after Sum up this chat keeps plain words as its title and carries the real error under
 *          them: what the job ended on, what the start call threw, or why the back end refused to start.
 * Used for: useChatSumUpJob.ts over the real chatSlotsApi.ts and the fake back end.
 * Does not: Run the back end (tests/test_chat_sum_up_job.py).
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toaster } from "@decky/api";

import { SUM_UP_POLL_MS, useChatSumUpJob } from "./useChatSumUpJob";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

let current: Record<string, unknown> = idleBackgroundStatusFixture();

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
  current = idleBackgroundStatusFixture();
  setRpcHandler("get_background_game_ai_status", () => current);
});

afterEach(() => {
  vi.useRealTimers();
});

async function flush() {
  await act(async () => {
    for (let i = 0; i < 4; i += 1) await Promise.resolve();
  });
}

async function pressSumUp() {
  const hook = renderHook(() => useChatSumUpJob(() => undefined));
  await flush();
  await act(async () => {
    hook.result.current.start("chat-1");
  });
  await flush();
}

function toasts() {
  return vi.mocked(toaster.toast).mock.calls.map(([t]) => [String(t.title), String(t.body)]);
}

const TITLE = "Couldn't sum up the chat this time";

describe("Sum up this chat, when it fails", () => {
  it("shows the job's own error", async () => {
    setRpcHandler("sum_up_chat_slot", () => ({ accepted: true, status: "pending" }));
    await pressSumUp();
    current = {
      ...idleBackgroundStatusFixture(),
      status: "failed",
      kind: "sum_up",
      chat_slot_id: "chat-1",
      error: "HTTP 500: model runner died",
    };
    await act(async () => {
      vi.advanceTimersByTime(SUM_UP_POLL_MS);
    });
    await flush();
    expect(toasts()).toContainEqual([TITLE, "HTTP 500: model runner died"]);
  });

  it("shows what the start call threw", async () => {
    setRpcHandler("sum_up_chat_slot", () => {
      throw new Error("RPC timeout after 13000ms: sum_up_chat_slot");
    });
    await pressSumUp();
    expect(toasts()).toContainEqual([TITLE, "RPC timeout after 13000ms: sum_up_chat_slot"]);
  });

  it("says why the back end would not start, when it gave a reason", async () => {
    setRpcHandler("sum_up_chat_slot", () => ({ accepted: false, status: "invalid", error: "HTTPS is not supported." }));
    await pressSumUp();
    expect(toasts()).toContainEqual([TITLE, "HTTPS is not supported."]);
  });
});

/**
 * Title: Tests for the Kids lock told to the back end from load
 * Purpose: Pin plan 110d call d5-A: every clear answer from Steam (locked or not) reaches the back end,
 *          "not known yet" never does, the first report is retried while the back end starts, and stop
 *          ends both the Steam subscription and any retry still waiting.
 * Used for: `npx vitest run src/features/permissions/kidsLockAtLoad.test.ts`.
 * Does not: load the plugin entry (src/index.screenshotNotice.test.tsx does that).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { callDeckyWithTimeout } from "../../shared/deckyCall";
import type { SteamParentalSnapshot } from "./steamParental";
import { FIRST_REPORT_RETRY_DELAYS_MS, kidsLockReadAtLoad, startKidsLockReport } from "./kidsLockAtLoad";

vi.mock("../../shared/deckyCall", () => ({
  callDeckyWithTimeout: vi.fn(async () => ({ ok: true })),
}));

type Listener = (snapshot: SteamParentalSnapshot | undefined) => void;
const steam = vi.hoisted(() => ({ listener: undefined as Listener | undefined, unsubs: 0 }));

vi.mock("./steamParental", () => ({
  subscribeSteamParental: (onChange: Listener) => {
    steam.listener = onChange;
    return () => {
      steam.unsubs += 1;
      steam.listener = undefined;
    };
  },
}));

const call = vi.mocked(callDeckyWithTimeout);
const lockCalls = () => call.mock.calls.filter((c) => c[0] === "set_kids_lock_state").map((c) => c[1]);
const answer = (locked: boolean) => steam.listener?.({ everEnabled: true, locked });
async function flush() {
  for (let i = 0; i < 6; i++) await Promise.resolve();
}

describe("startKidsLockReport", () => {
  let stop: () => void = () => {};
  beforeEach(() => {
    vi.useFakeTimers();
    vi.spyOn(console, "error").mockImplementation(() => {});
    steam.listener = undefined;
    steam.unsubs = 0;
    call.mockReset();
    call.mockResolvedValue({ ok: true });
  });
  afterEach(() => {
    stop();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("tells the back end 'off' when Steam answers unlocked", async () => {
    stop = startKidsLockReport();
    answer(false);
    await flush();
    expect(lockCalls()).toEqual([[false]]);
    expect(kidsLockReadAtLoad()).toBe(false);
  });

  it("tells the back end 'on' when Steam answers locked, and every change after", async () => {
    stop = startKidsLockReport();
    answer(true);
    await flush();
    answer(false);
    await flush();
    answer(true);
    await flush();
    expect(lockCalls()).toEqual([[true], [false], [true]]);
    expect(kidsLockReadAtLoad()).toBe(true);
  });

  it("sends nothing while Steam has not answered", async () => {
    stop = startKidsLockReport();
    steam.listener?.(undefined);
    await flush();
    expect(lockCalls()).toEqual([]);
    expect(kidsLockReadAtLoad()).toBeUndefined();
  });

  it("'not known' after a locked answer leaves the lock read locked and sends nothing", async () => {
    stop = startKidsLockReport();
    answer(true);
    await flush();
    steam.listener?.(undefined);
    await flush();
    expect(lockCalls()).toEqual([[true]]);
    expect(kidsLockReadAtLoad()).toBe(true);
  });

  it("retries the first report while the back end is still starting, then stops at its answer", async () => {
    call.mockRejectedValueOnce(new Error("not up")).mockRejectedValueOnce(new Error("not up"));
    stop = startKidsLockReport();
    answer(false);
    await flush();
    expect(lockCalls()).toHaveLength(2); // the first try and its own one retry both failed
    await vi.advanceTimersByTimeAsync(FIRST_REPORT_RETRY_DELAYS_MS[0]);
    expect(lockCalls()).toHaveLength(3); // the second try landed
    await vi.advanceTimersByTimeAsync(60_000);
    expect(lockCalls()).toHaveLength(3);
  });

  it("gives up the first report after four tries", async () => {
    call.mockRejectedValue(new Error("never up"));
    stop = startKidsLockReport();
    answer(false);
    await vi.advanceTimersByTimeAsync(120_000);
    expect(lockCalls()).toHaveLength(8); // four tries, each with its own one retry
  });

  it("a later report waits for the first, so the back end hears Steam's order", async () => {
    call.mockRejectedValueOnce(new Error("not up")).mockRejectedValueOnce(new Error("not up"));
    stop = startKidsLockReport();
    answer(false);
    await flush();
    answer(true);
    await flush();
    expect(lockCalls()).toEqual([[false], [false]]);
    await vi.advanceTimersByTimeAsync(FIRST_REPORT_RETRY_DELAYS_MS[0]);
    expect(lockCalls()).toEqual([[false], [false], [true]]);
  });

  it("back end slow, the lock turns on during the retries: no stale 'off' is sent after the 'on'", async () => {
    call.mockRejectedValue(new Error("not up"));
    stop = startKidsLockReport();
    answer(false);
    await flush();
    expect(lockCalls()).toEqual([[false], [false]]);
    answer(true); // the lock goes on while the first report waits to retry
    const sentBeforeOn = lockCalls().length;
    await vi.advanceTimersByTimeAsync(FIRST_REPORT_RETRY_DELAYS_MS[0]);
    call.mockResolvedValue({ ok: true });
    await vi.advanceTimersByTimeAsync(120_000);
    const sentAfterOn = lockCalls().slice(sentBeforeOn).map((c) => c[0]);
    expect(sentAfterOn).not.toContain(false);
    expect(sentAfterOn[sentAfterOn.length - 1]).toBe(true);
  });

  it("stop ends the Steam subscription and any waiting retry", async () => {
    call.mockRejectedValue(new Error("not up"));
    stop = startKidsLockReport();
    answer(false);
    await flush();
    const before = lockCalls().length;
    stop();
    expect(steam.unsubs).toBe(1);
    expect(kidsLockReadAtLoad()).toBeUndefined();
    await vi.advanceTimersByTimeAsync(120_000);
    expect(lockCalls()).toHaveLength(before);
    stop();
    expect(steam.unsubs).toBe(1);
  });
});

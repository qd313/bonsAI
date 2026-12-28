import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS, formatDeckyRpcError } from "./deckyCall";
import { deckyThrows, dispatchFakeRpc, resetFakeDeckyRpc, setRpcHandler } from "../test-harness/fakeDeckyRpc";

describe("deckyCall", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) =>
      dispatchFakeRpc(method, args) as ReturnType<typeof call>
    );
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("resolves when RPC completes before timeout", async () => {
    setRpcHandler("get_deck_ip", () => "10.0.0.5");
    const ip = await callDeckyWithTimeout<[], string>("get_deck_ip", [], 5000);
    expect(ip).toBe("10.0.0.5");
  });

  it(
    "rejects when RPC exceeds timeout",
    async () => {
      setRpcHandler("get_deck_ip", () => new Promise<string>(() => {}));
      await expect(callDeckyWithTimeout<[], string>("get_deck_ip", [], 80)).rejects.toThrow(
        /RPC timeout after 80ms: get_deck_ip/
      );
    },
    200
  );

  it("formatDeckyRpcError returns message for Error", () => {
    expect(formatDeckyRpcError(new Error("boom"))).toBe("boom");
  });

  it("formatDeckyRpcError does not surface traceback in UI string", () => {
    const err = new Error("rpc failed") as Error & { traceback?: string };
    err.traceback = "Traceback (most recent call last):\n  File main.py";
    expect(formatDeckyRpcError(err)).toBe("rpc failed");
  });

  it("formatDeckyRpcError finds the words of an error thrown in Python, which Decky puts in the traceback alone", async () => {
    const thrown = (said: string) => formatDeckyRpcError(deckyThrows(said));
    expect(thrown("[Errno 28] No space left on device")).toBe("[Errno 28] No space left on device");
    expect(thrown("two lines\n  of words")).toBe("two lines of words");
    expect(thrown("")).toBe("Python Exception");
    setRpcHandler("get_deck_ip", () => {
      throw new Error("no network");
    });
    const caught = await callDeckyWithTimeout<[], string>("get_deck_ip", []).catch((e: unknown) => e);
    expect((caught as Error).message, "the stand-in throws as Decky does").toBe("");
    expect(formatDeckyRpcError(caught)).toBe("no network");
  });

  it("exports default RPC timeout constant", () => {
    expect(DECKY_RPC_TIMEOUT_MS).toBe(15_000);
  });
});

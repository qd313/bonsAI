/**
 * Title: The extra search words for settings fail quietly, into the log
 * Purpose: When the list of other words for settings cannot be read, nothing on screen says so (the tab still
 *          finds settings by their own names) and the real error is written to the log.
 * Used for: useIntentPacks.ts (mock-up board 28, tab 3, "also decided").
 * Does not: Match any words (intentPackSearch.test.ts).
 */
import { act, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { useIntentPacks } from "./useIntentPacks";

beforeEach(() => {
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
});

describe("the extra words for settings", () => {
  it("writes the real error to the log and shows nothing", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    setRpcHandler("get_intent_packs", () => {
      throw new Error("OSError: the pack file could not be read");
    });
    const hook = renderHook(() => useIntentPacks());
    await act(async () => {
      for (let i = 0; i < 6; i += 1) await Promise.resolve();
    });
    expect(log.mock.calls.map((c) => c.join(" ")).join("\n")).toContain("OSError: the pack file could not be read");
    expect(toaster.toast).not.toHaveBeenCalled();
    expect(hook.result.current.index).toEqual({ aliasSynonym: [], expansion: [] });
    log.mockRestore();
  });
});

/**
 * Title: The real plugin opens with the suggestions on Two, One and Off
 * Purpose: The saved choice arrives after the first drawing, so the row changes its count while it is on screen. That
 *          must never take the whole plugin down: a person could then not even reach Settings to change it back.
 * Used for: `npx vitest run src/index.oneSuggestion.test.tsx`; index.tsx with the real, moving row (presetDecodeSlots.tsx).
 */
import type React from "react";
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { defaultSettingsFixture } from "./test-harness/rpcFixtures";
import { dispatchFakeRpc, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("./shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./shared/deckyCall")>()),
  callDeckyWithTimeout: callMock,
}));

beforeEach(() => {
  resetFakeDeckyRpc();
  window.localStorage.clear();
  window.localStorage.setItem("bonsai:plugin-help-dismissed", "1"); // else the first-time help button has the row
  callMock.mockImplementation(async (method: string, args: unknown[]) => dispatchFakeRpc(method, args));
});
afterEach(() => {
  cleanup();
  callMock.mockReset();
});

it.each([
  ["two", { suggestion_chips: "two" }, 2],
  ["one", { suggestion_chips: "one" }, 1],
  ["off", { suggestion_chips: "off" }, 0],
  ["one, saved by 0.6.0", { suggestion_chips: undefined, preset_single_chip: true }, 1],
])("opens with the suggestions on %s, twice", async (_name, saved, chips) => {
  setRpcHandler("load_settings", () => ({ ...(defaultSettingsFixture() as object), ...saved }));
  vi.resetModules();
  const plugin = (await import("./index")).default as { content?: unknown };
  for (let opening = 0; opening < 2; opening++) {
    const { container, unmount } = render(plugin.content as React.ReactElement);
    await waitFor(() => expect(container.querySelector(".bonsai-unified-input-host")).not.toBeNull());
    await act(async () => void (await new Promise((r) => setTimeout(r, 400))));
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(chips);
    unmount();
  }
});

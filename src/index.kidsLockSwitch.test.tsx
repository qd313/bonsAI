/**
 * Title: The real plugin greys the screenshot notice switch under Steam's Kids lock
 * Purpose: Mount the whole plugin the way Decky does, with the screenshot notice saved on, "Read game & screenshot
 *          context" saved on and Steam's Kids lock on (plan 111, board 10 tab 6, card k4-A), open the Settings tab and
 *          look at the switch the way the Deck check does: greyed, showing off, with "Parental controls keep
 *          screenshot notices off." under it, and a press changing nothing. Then the lock ends (Steam's own message)
 *          and the saved "on" shows again.
 * Used for: `npx vitest run src/index.kidsLockSwitch.test.tsx`.
 * Solves: The row's own tests publish the lock themselves, so they pass even if src/index.tsx never tells the
 *         signal; this one fails if that effect is missing.
 * Does not: Switch Steam's real Kids lock (the rig cannot; the maintainer's hands do that on the Deck).
 */
import type { ReactElement } from "react";
import { act, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { saveLastTab } from "./features/plugin-shell/pluginStorage";
import { defaultSettingsFixture } from "./test-harness/rpcFixtures";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("./shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./shared/deckyCall")>()),
  callDeckyWithTimeout: callMock,
}));

/* Steam's switch row, as the row's own test models it: it shows `checked`, and a click is A with the flipped value. */
vi.mock("@decky/ui", async () => {
  const stubs = await import("./test-harness/fakeDeckyUi");
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked, onChange } = p;
    return (
      <div
        data-decky-ui="ToggleField"
        aria-label={stubs.wordsOf(label)}
        aria-checked={checked ? "true" : "false"}
        onClick={() => (onChange as (v: boolean) => void)?.(!checked)}
      />
    );
  };
  return { ...stubs, ToggleField };
});

const SWITCH = "Offer to ask about new screenshots";
const LOCKED = "Parental controls keep screenshot notices off.";

type ParentalCb = (p: { ever_enabled: boolean; locked: boolean }) => void;

function installSteamStub(locked: boolean) {
  let parental: ParentalCb | undefined;
  Object.defineProperty(globalThis, "SteamClient", {
    value: {
      URL: { ExecuteSteamURL: vi.fn() },
      Parental: {
        RegisterForParentalSettingsChanges: (cb: ParentalCb) => {
          parental = cb;
          cb({ ever_enabled: locked, locked });
          return { unregister: vi.fn() };
        },
      },
    },
    writable: true,
    configurable: true,
  });
  return { change: (next: boolean) => parental?.({ ever_enabled: true, locked: next }) };
}

describe("the real plugin, Settings tab, under Steam's Kids lock", () => {
  afterEach(() => {
    callMock.mockReset();
  });

  it("greys the switch and shows it off while the lock is on; A changes nothing; the lock ending shows the saved on", async () => {
    resetFakeDeckyRpc();
    const settings = defaultSettingsFixture();
    setRpcHandler("load_settings", () => ({
      ...settings,
      screenshot_notice_enabled: true,
      capabilities: { ...settings.capabilities, media_library_access: true },
    }));
    callMock.mockImplementation(async (method: string, args: unknown[]) => dispatchFakeRpc(method, args));
    const steam = installSteamStub(true);
    vi.resetModules();
    const plugin = (await import("./index")).default as { content?: unknown };
    /* The Settings tab is the one the plugin reopens on (its own "resume the last tab" memory). */
    saveLastTab("settings");
    const { container } = render(plugin.content as ReactElement);
    await waitFor(() => expect(getRpcCallLog().some((c) => c.method === "load_settings")).toBe(true));

    const rowOf = () => container.querySelector<HTMLElement>('[data-bonsai-screenshot-notice-row="true"]');
    const switchOf = () => container.querySelector<HTMLElement>(`[aria-label="${SWITCH}"]`)!;
    const line = () => container.querySelector<HTMLElement>('[data-bonsai-fold-line="screenshot"]');
    await waitFor(() => expect(line()).not.toBeNull());
    fireEvent.click(line()!);
    await waitFor(() => expect(rowOf()).not.toBeNull());
    /* Let the saved settings (notice on, permission on) reach the switch before looking at it. */
    await act(async () => {
      await new Promise((r) => setTimeout(r, 200));
    });

    expect(rowOf()!.getAttribute("data-greyed")).toBe("true");
    expect(container.textContent).toContain(LOCKED);
    expect(switchOf().getAttribute("aria-checked")).toBe("false");
    const saves = () => getRpcCallLog().filter((c) => c.method === "save_settings").length;
    const before = saves();
    fireEvent.click(switchOf());
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(switchOf().getAttribute("aria-checked")).toBe("false");
    expect(saves()).toBe(before);

    act(() => steam.change(false));
    await waitFor(() => expect(rowOf()!.getAttribute("data-greyed")).toBeNull());
    expect(switchOf().getAttribute("aria-checked")).toBe("true");
    expect(container.textContent).not.toContain(LOCKED);
  });
});

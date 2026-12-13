/**
 * Title: Tests for the plugin entry: the Kids lock told at load, and the notice after a screenshot
 * Purpose: Pin plan 110d on the plugin Decky actually loads. Loading it tells the back end what Steam's
 *          Kids lock says, with the panel never opened (call d5-A), and unloading stops listening. The back
 *          end's "new screenshot" message, with the panel closed and the lock read off, brings bonsAI's
 *          notice ("Ask about this screenshot", call d1-B); its tap opens Quick Access, and the panel that
 *          then opens shows that picture attached under the question box, with its Remove button (call
 *          d3-B; board 9 tab 9, e1-A), the way the Deck's row P110D-TAP-01 looks at it.
 * Used for: `npx vitest run src/index.screenshotNotice.test.tsx`.
 * Solves: The lock report's and the notice's own tests pass even if `definePlugin` never starts them,
 *         which would leave the whole feature dead on the Deck while every test stayed green.
 * Does not: Prove where Steam puts the ring when Quick Access opens (a Deck reading, P110D-S0-TAP), or
 *           that Decky delivers the message on the Deck (rows P110D-NOTICE-01/-02).
 */
import type { ReactElement } from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { defaultSettingsFixture } from "./test-harness/rpcFixtures";
import { dispatchFakeRpc, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("./shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./shared/deckyCall")>()),
  callDeckyWithTimeout: callMock,
}));

type ParentalCb = (p: { ever_enabled: boolean; locked: boolean }) => void;

/** Steam with a parental subscription that answers at once with `locked`. */
function installSteamStub(locked: boolean) {
  let parental: ParentalCb | undefined;
  const unregister = vi.fn();
  const register = vi.fn((cb: ParentalCb) => {
    parental = cb;
    cb({ ever_enabled: locked, locked });
    return { unregister };
  });
  Object.defineProperty(globalThis, "SteamClient", {
    value: { URL: { ExecuteSteamURL: vi.fn() }, Parental: { RegisterForParentalSettingsChanges: register } },
    writable: true,
    configurable: true,
  });
  return { register, unregister, change: (next: boolean) => parental?.({ ever_enabled: true, locked: next }) };
}

type LoadedPlugin = { onDismount?: () => void; content?: unknown };

async function freshPlugin(): Promise<LoadedPlugin> {
  vi.resetModules();
  return (await import("./index")).default as LoadedPlugin;
}

const lockCalls = () => callMock.mock.calls.filter((c) => c[0] === "set_kids_lock_state").map((c) => c[1]);

describe("plugin entry and the Kids lock", () => {
  afterEach(() => {
    callMock.mockReset();
    Object.defineProperty(globalThis, "SteamClient", {
      value: { URL: { ExecuteSteamURL: vi.fn() } },
      writable: true,
      configurable: true,
    });
  });

  it("loading the plugin tells the back end the lock is off, with the panel never opened", async () => {
    callMock.mockResolvedValue({ ok: true });
    installSteamStub(false);
    await freshPlugin();
    await Promise.resolve();
    expect(lockCalls()).toEqual([[false]]);
  });

  it("a lock turned on with the panel closed reaches the back end at once", async () => {
    callMock.mockResolvedValue({ ok: true });
    const steam = installSteamStub(false);
    await freshPlugin();
    steam.change(true);
    await vi.waitFor(() => expect(lockCalls()).toEqual([[false], [true]]));
  });

  it("unloading the plugin stops listening to Steam's lock", async () => {
    callMock.mockResolvedValue({ ok: true });
    const steam = installSteamStub(false);
    const plugin = await freshPlugin();
    plugin.onDismount?.();
    expect(steam.unregister).toHaveBeenCalledTimes(1);
  });
});

const SHOT_NAME = "20261212101500_1.jpg";
const SHOT_PATH = `/home/deck/.local/share/Steam/userdata/<user>/760/remote/2321470/screenshots/${SHOT_NAME}`;

/** Steam's folder answer and saved settings with "Read game & screenshot context" on. */
function backEndWithOneFreshPicture() {
  resetFakeDeckyRpc();
  const settings = defaultSettingsFixture();
  setRpcHandler("load_settings", () => ({
    ...settings,
    screenshot_notice_enabled: true,
    capabilities: { ...settings.capabilities, media_library_access: true, steam_logs_read: true },
  }));
  setRpcHandler("list_recent_screenshots", () => ({
    success: true,
    items: [
      {
        path: SHOT_PATH,
        name: SHOT_NAME,
        mtime: Date.now() / 1000 - 3,
        source: "steam_recent",
        app_id: "2321470",
        size_bytes: 412_000,
        preview_data_uri: "data:image/jpeg;base64,/9j/4AAQSkZJRg==",
      },
    ],
  }));
}

/** The modules the freshly loaded plugin uses (vi.resetModules gives each test its own). */
async function deckyApis() {
  const api = await import("@decky/api");
  const ui = await import("@decky/ui");
  const listenerFor = (event: string) => {
    const calls = vi.mocked(api.addEventListener).mock.calls.filter((c) => c[0] === event);
    return calls[calls.length - 1]?.[1] as ((payload: unknown) => void) | undefined;
  };
  return { toast: vi.mocked(api.toaster.toast), openQam: vi.mocked(ui.Navigation.OpenQuickAccessMenu), listenerFor };
}

type ShownToast = { title?: string; body?: string; onClick?: () => void };

describe("plugin entry and the notice after a Steam screenshot", () => {
  afterEach(() => {
    callMock.mockReset();
    Object.defineProperty(globalThis, "SteamClient", {
      value: { URL: { ExecuteSteamURL: vi.fn() } },
      writable: true,
      configurable: true,
    });
  });

  it("a new screenshot brings the notice; its tap opens bonsAI with that picture attached and its Remove button", async () => {
    callMock.mockResolvedValue({ ok: true });
    installSteamStub(false);
    const plugin = await freshPlugin();
    const decky = await deckyApis();
    await vi.waitFor(() => expect(lockCalls()).toEqual([[false]]));

    decky.toast.mockClear();
    decky.listenerFor("bonsai_new_screenshot")?.({ seq: 1, mtime: Date.now() / 1000 });
    expect(decky.toast).toHaveBeenCalledTimes(1);
    const notice = decky.toast.mock.calls[0][0] as ShownToast;
    expect(notice.title).toBe("bonsAI");
    expect(notice.body).toBe("Ask about this screenshot");

    notice.onClick?.();
    expect(decky.openQam).toHaveBeenCalledTimes(1);

    // The person picks bonsAI in Decky's list: the panel is built now, after the tap.
    backEndWithOneFreshPicture();
    callMock.mockImplementation(async (method: string, args: unknown[]) => dispatchFakeRpc(method, args));
    render(plugin.content as ReactElement);
    await waitFor(() => expect(screen.getByText(SHOT_NAME)).toBeTruthy(), { timeout: 4000 });
    expect(screen.getByLabelText("Remove attachment")).toBeTruthy();
    expect(screen.queryByLabelText("Attach the screenshot you just took")).toBeNull();
  });

  it("without the tap, opening bonsAI attaches nothing (the offer waits, as today)", async () => {
    callMock.mockResolvedValue({ ok: true });
    installSteamStub(false);
    const plugin = await freshPlugin();
    const decky = await deckyApis();
    decky.listenerFor("bonsai_new_screenshot")?.({ seq: 1, mtime: Date.now() / 1000 });
    backEndWithOneFreshPicture();
    callMock.mockImplementation(async (method: string, args: unknown[]) => dispatchFakeRpc(method, args));
    render(plugin.content as ReactElement);
    await waitFor(() => expect(callMock.mock.calls.some((c) => c[0] === "list_recent_screenshots")).toBe(true), {
      timeout: 4000,
    });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(screen.queryByLabelText("Remove attachment")).toBeNull();
  });

  it("with Steam's Kids lock on, a new screenshot brings no notice", async () => {
    callMock.mockResolvedValue({ ok: true });
    installSteamStub(true);
    await freshPlugin();
    const decky = await deckyApis();
    decky.toast.mockClear();
    decky.listenerFor("bonsai_new_screenshot")?.({ seq: 1, mtime: Date.now() / 1000 });
    expect(decky.toast).not.toHaveBeenCalled();
  });

  it("unloading the plugin stops the listener", async () => {
    callMock.mockResolvedValue({ ok: true });
    installSteamStub(false);
    const plugin = await freshPlugin();
    const api = await import("@decky/api");
    plugin.onDismount?.();
    expect(vi.mocked(api.removeEventListener)).toHaveBeenCalledWith("bonsai_new_screenshot", expect.any(Function));
  });
});

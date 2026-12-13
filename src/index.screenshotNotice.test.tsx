/**
 * Title: Tests for the plugin entry: the Kids lock told at load
 * Purpose: Pin plan 110d on the plugin Decky actually loads. Loading it tells the back end what Steam's
 *          Kids lock says, with the panel never opened (call d5-A), and unloading stops listening.
 * Used for: `npx vitest run src/index.screenshotNotice.test.tsx`.
 * Solves: The lock report's own tests pass even if `definePlugin` never starts it, which would leave the
 *         back end believing the lock is off whenever the panel has not been opened.
 * Does not: mount the panel; the report's own rules are in kidsLockAtLoad.test.ts.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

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

async function freshPlugin(): Promise<{ onDismount?: () => void }> {
  vi.resetModules();
  return (await import("./index")).default as { onDismount?: () => void };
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

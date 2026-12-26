/**
 * Title: Tests for the plugin entry starting the game watch
 * Purpose: Pin plan 108b lane A on the plugin Decky actually loads: loading it starts listening for
 *          Steam's game notices (so they arrive with the panel closed), and unloading it stops.
 * Used for: `npx vitest run src/index.gameSessionWatch.test.tsx`.
 * Solves: The watch's own tests pass even if `definePlugin` never starts it, which would leave the
 *         whole feature dead on the Deck while every test stayed green.
 * Does not: mount the panel; the watch's own behaviour is in gameSessionWatch.test.ts.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("./shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./shared/deckyCall")>()),
  callDeckyWithTimeout: callMock,
}));

type Notice = { unAppID: number; nInstanceID: number; bRunning: boolean };

function installSteamStub() {
  let listener: ((n: Notice) => void) | undefined;
  const unregister = vi.fn();
  const register = vi.fn((cb: (n: Notice) => void) => {
    listener = cb;
    return { unregister };
  });
  Object.defineProperty(globalThis, "SteamClient", {
    value: { URL: { ExecuteSteamURL: vi.fn() }, GameSessions: { RegisterForAppLifetimeNotifications: register } },
    writable: true,
    configurable: true,
  });
  return { register, unregister, fire: (n: Notice) => listener?.(n) };
}

async function freshPlugin(): Promise<{ onDismount?: () => void }> {
  vi.resetModules();
  return (await import("./index")).default as { onDismount?: () => void };
}

describe("plugin entry and the game watch", () => {
  afterEach(() => {
    Object.defineProperty(globalThis, "SteamClient", {
      value: { URL: { ExecuteSteamURL: vi.fn() } },
      writable: true,
      configurable: true,
    });
  });

  it("loading the plugin starts the watch, so a game start reaches the back end with the panel closed", async () => {
    const steam = installSteamStub();
    callMock.mockResolvedValue({ acted: "scheduled" });
    await freshPlugin();
    expect(steam.register).toHaveBeenCalledTimes(1);
    steam.fire({ unAppID: 2321470, nInstanceID: 1, bRunning: true });
    expect(callMock).toHaveBeenCalledWith("note_ollama_game_session", ["2321470", true, true]);
  });

  it("unloading the plugin stops the watch", async () => {
    const steam = installSteamStub();
    const plugin = await freshPlugin();
    expect(steam.unregister).not.toHaveBeenCalled();
    plugin.onDismount?.();
    expect(steam.unregister).toHaveBeenCalledTimes(1);
  });
});

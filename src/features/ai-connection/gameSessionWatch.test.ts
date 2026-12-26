/**
 * Title: Tests for the game start and end watch
 * Purpose: Pin plan 108b lane A's screen half: Steam's game notice reaches the back end with the
 *          right three values, even with no Steam function to listen to, and stops when told.
 * Used for: `npx vitest run src/features/ai-connection/gameSessionWatch.test.ts`.
 * Solves: Nothing else would notice the watch quietly sending the wrong game id, sending a stop
 *         before Steam had dropped the game, or throwing on a Deck whose Steam lacks the function.
 * Does not: Prove the notice fires with the panel closed on a real Deck (row P108B-GAME-START-01).
 */
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("../../shared/deckyCall", () => ({ callDeckyWithTimeout: callMock }));

import { startGameSessionWatch } from "./gameSessionWatch";

type Notice = { unAppID: number; nInstanceID: number; bRunning: boolean };

function installSteamStub(opts?: { throwOnRegister?: boolean }) {
  let listener: ((n: Notice) => void) | undefined;
  const unregister = vi.fn();
  const register = vi.fn((cb: (n: Notice) => void) => {
    if (opts?.throwOnRegister) throw new Error("register failed");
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

function removeSteamFunction(): void {
  Object.defineProperty(globalThis, "SteamClient", {
    value: { URL: { ExecuteSteamURL: vi.fn() } },
    writable: true,
    configurable: true,
  });
}

const router = Router as unknown as { MainRunningApp: { appid: number } | undefined };
const DRG = 2321470;

describe("startGameSessionWatch", () => {
  const savedApp = router.MainRunningApp;

  beforeEach(() => {
    vi.useFakeTimers();
    callMock.mockReset();
    callMock.mockResolvedValue({ acted: "noted" });
  });

  afterEach(() => {
    removeSteamFunction();
    router.MainRunningApp = savedApp;
    vi.useRealTimers();
  });

  it("sends nothing when the watch starts", () => {
    const steam = installSteamStub();
    startGameSessionWatch();
    expect(steam.register).toHaveBeenCalledTimes(1);
    expect(callMock).not.toHaveBeenCalled();
  });

  it("a start notice makes the call at once with the game's own id, true and true", () => {
    const steam = installSteamStub();
    startGameSessionWatch();
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: true });
    expect(callMock).toHaveBeenCalledTimes(1);
    expect(callMock).toHaveBeenCalledWith("note_ollama_game_session", [String(DRG), true, true]);
  });

  it("a stop notice makes the call only after one second, with what Steam still says is running", async () => {
    const steam = installSteamStub();
    startGameSessionWatch();
    router.MainRunningApp = undefined;
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: false });
    expect(callMock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(999);
    expect(callMock).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(1);
    expect(callMock).toHaveBeenCalledWith("note_ollama_game_session", [String(DRG), false, false]);
  });

  it("a stop notice with another game still running says so", async () => {
    const steam = installSteamStub();
    startGameSessionWatch();
    router.MainRunningApp = { appid: 570 };
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: false });
    await vi.advanceTimersByTimeAsync(1000);
    expect(callMock).toHaveBeenCalledWith("note_ollama_game_session", [String(DRG), false, true]);
  });

  it("a missing Steam function neither throws nor calls, and its stop function does nothing", () => {
    removeSteamFunction();
    let stop: (() => void) | undefined;
    expect(() => {
      stop = startGameSessionWatch();
    }).not.toThrow();
    expect(typeof stop).toBe("function");
    expect(() => stop?.()).not.toThrow();
    expect(callMock).not.toHaveBeenCalled();
  });

  it("a Steam function that throws when registering is treated as missing", () => {
    installSteamStub({ throwOnRegister: true });
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    let stop: (() => void) | undefined;
    expect(() => {
      stop = startGameSessionWatch();
    }).not.toThrow();
    expect(() => stop?.()).not.toThrow();
    debug.mockRestore();
  });

  it("the stop function unregisters, once", () => {
    const steam = installSteamStub();
    const stop = startGameSessionWatch();
    stop();
    stop();
    expect(steam.unregister).toHaveBeenCalledTimes(1);
  });

  it("a stop notice still waiting when the watch is stopped sends nothing", async () => {
    const steam = installSteamStub();
    const stop = startGameSessionWatch();
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: false });
    stop();
    await vi.advanceTimersByTimeAsync(5000);
    expect(callMock).not.toHaveBeenCalled();
  });

  it("a notice that arrives after the watch was stopped sends nothing", () => {
    const steam = installSteamStub();
    const stop = startGameSessionWatch();
    stop();
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: true });
    expect(callMock).not.toHaveBeenCalled();
  });

  it("a failed call is swallowed: no throw, no retry", async () => {
    const steam = installSteamStub();
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    callMock.mockRejectedValue(new Error("RPC timeout after 15000ms"));
    startGameSessionWatch();
    steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: true });
    await vi.advanceTimersByTimeAsync(60_000);
    expect(callMock).toHaveBeenCalledTimes(1);
    expect(debug).toHaveBeenCalled();
    debug.mockRestore();
  });

  it("a call that throws at once (not a rejected promise) is swallowed too", () => {
    const steam = installSteamStub();
    const debug = vi.spyOn(console, "debug").mockImplementation(() => {});
    callMock.mockImplementation(() => {
      throw new Error("no Decky here");
    });
    startGameSessionWatch();
    expect(() => steam.fire({ unAppID: DRG, nInstanceID: 1, bRunning: true })).not.toThrow();
    debug.mockRestore();
  });
});

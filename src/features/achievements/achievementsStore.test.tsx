/**
 * Title: The achievements store
 * Purpose: The count the game's name button reads (and keeps while the list is read again), the list that opens in
 *          the Search tab, and the way back: B closes it, goes to Main and hands the ring to the game's name once
 *          it is drawn, else to the question box.
 * Used for: achievementsStore.ts.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { entry, hollowKnightAnswer, removeSteamAchievements, stubSteamAchievements, type SteamEntry } from "./achievementsTestKit";
import {
  backFromAchievements,
  closeAchievements,
  openAchievements,
  resetAchievementsStore,
  useGameAchievements,
  useOpenAchievements,
} from "./achievementsStore";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";

beforeEach(() => {
  resetAchievementsStore();
  resetNavFocusRegistry();
  resetSearchJump();
});

afterEach(() => {
  removeSteamAchievements();
  vi.useRealTimers();
});

const game = (appId: string | null) => renderHook((id: string | null) => useGameAchievements(id), { initialProps: appId });

describe("useGameAchievements", () => {
  it("has nothing with no game, and asks Steam nothing", () => {
    const call = stubSteamAchievements(hollowKnightAnswer());
    const { result } = game(null);
    expect(result.current).toMatchObject({ state: "none", missing: 0 });
    expect(call).not.toHaveBeenCalled();
  });

  it("says it is reading, then how many are missing", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    const { result } = game("367520");
    expect(result.current).toMatchObject({ state: "loading", missing: 0 });
    await waitFor(() => expect(result.current.state).toBe("ready"));
    expect(result.current.missing).toBe(61);
    expect(result.current.list).toHaveLength(61);
  });

  it.each([
    ["a game without achievements", [] as SteamEntry[]],
    ["no answer from Steam", () => Promise.reject(new Error("no"))],
  ])("has nothing for %s", async (_name, answer) => {
    const call = stubSteamAchievements(answer as SteamEntry[]);
    const { result } = game("1");
    await waitFor(() => expect(result.current.state).toBe("none"));
    expect(call).toHaveBeenCalledTimes(1);
    expect(result.current).toMatchObject({ missing: 0, list: [] });
  });

  it("is ready with nothing missing when every one is won", async () => {
    stubSteamAchievements([entry({ strName: "Won", bAchieved: true })]);
    const { result } = game("1");
    await waitFor(() => expect(result.current).toMatchObject({ state: "ready", missing: 0 }));
  });

  it("keeps the last count while it reads again, and when the second read gets no answer", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    const first = game("367520");
    await waitFor(() => expect(first.result.current.missing).toBe(61));
    first.unmount();
    let fail!: () => void;
    const call = stubSteamAchievements(() => new Promise((_ok, reject) => (fail = () => reject(new Error("no")))));
    const seen: number[] = [];
    const again = renderHook(() => {
      const got = useGameAchievements("367520");
      seen.push(got.missing);
      return got;
    });
    expect(call).toHaveBeenCalledTimes(1);
    await act(async () => fail());
    expect(again.result.current).toMatchObject({ state: "ready", missing: 61 });
    expect(seen.every((n) => n === 61)).toBe(true);
  });

  it("gives each game its own count", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    const { result, rerender } = game("367520");
    await waitFor(() => expect(result.current.missing).toBe(61));
    stubSteamAchievements([entry({ strName: "Only one" })]);
    rerender("620");
    expect(result.current.missing).toBe(0);
    await waitFor(() => expect(result.current.missing).toBe(1));
  });
});

describe("opening and leaving the list", () => {
  let tabs: string[];
  beforeEach(() => {
    tabs = [];
    registerSearchTabSwitch((id) => tabs.push(id));
  });

  it("opens in the Search tab, covering the hidden ones unless told not to", () => {
    const { result } = renderHook(() => useOpenAchievements());
    expect(result.current).toBeNull();
    act(() => void openAchievements("367520", "Hollow Knight"));
    expect(tabs).toEqual(["search"]);
    expect(result.current).toEqual({ appId: "367520", name: "Hollow Knight", hideSpoilers: true });
    act(() => void openAchievements("367520", "Hollow Knight", { hideSpoilers: false }));
    expect(result.current?.hideSpoilers).toBe(false);
  });

  it("closes without changing tabs, for LB and RB", () => {
    const { result } = renderHook(() => useOpenAchievements());
    act(() => void openAchievements("367520", "Hollow Knight"));
    act(() => closeAchievements());
    expect(result.current).toBeNull();
    expect(tabs).toEqual(["search"]);
  });

  it("does not open where there is no way to switch tabs", () => {
    resetSearchJump();
    const { result } = renderHook(() => useOpenAchievements());
    act(() => expect(openAchievements("1", "x")).toBe(false));
    expect(result.current).toBeNull();
  });

  it("goes back to Main and puts the ring on the game's name once it is drawn", () => {
    vi.useFakeTimers();
    const name = { TakeFocus: vi.fn(() => true) };
    const box = { TakeFocus: vi.fn(() => true) };
    registerNavFocus("unified-input", { current: box });
    openAchievements("367520", "Hollow Knight");
    backFromAchievements();
    expect(tabs).toEqual(["search", "main"]);
    vi.advanceTimersByTime(120);
    expect(name.TakeFocus).not.toHaveBeenCalled();
    registerNavFocus("ask-game", { current: name });
    vi.advanceTimersByTime(2000);
    expect(name.TakeFocus).toHaveBeenCalledTimes(1);
    expect(box.TakeFocus).not.toHaveBeenCalled();
  });

  it("settles for the question box when the name never comes", () => {
    vi.useFakeTimers();
    const box = { TakeFocus: vi.fn(() => true) };
    registerNavFocus("unified-input", { current: box });
    openAchievements("367520", "Hollow Knight");
    backFromAchievements();
    vi.advanceTimersByTime(3000);
    expect(box.TakeFocus).toHaveBeenCalledTimes(1);
  });
});

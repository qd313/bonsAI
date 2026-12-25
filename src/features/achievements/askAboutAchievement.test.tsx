/**
 * How it works: pressing a row of the missing achievements asks bonsAI how to get it.
 *
 * The real Ask hook on the fake Decky, with the running game's achievements answered by the Steam stand-in. What
 * is checked is what goes to the back end: the question names the achievement and nothing else, Steam's words go
 * beside it, a question asked again takes them along and the next question does not.
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../ask/flow/useBonsaiAskOrchestration";
import { registerSearchTabSwitch } from "../search-tab/searchJumpStore";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { achievementForQuestion, useAskAboutAchievement } from "./askedAchievement";
import { openAchievements, resetAchievementsStore, useGameAchievements, useOpenAchievements } from "./achievementsStore";
import { entry, removeSteamAchievements, stubSteamAchievements } from "./achievementsTestKit";

const GRUB = entry({ strName: "Grubfriend", strDescription: "Rescue half of the imprisoned grubs" });
const HIDDEN = entry({ strName: "Passing of the Age", strDescription: "Kill your teacher", bHidden: true });
const ASKED = "How do I get “Grubfriend”?";

function makeArgs(overrides: Partial<UseBonsaiAskOrchestrationArgs> = {}): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: true,
    askMode: "speed",
    unifiedInput: "half typed",
    setUnifiedInput: vi.fn(),
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: { path: "/shot.png", name: "shot.png", source: "screenshot", app_id: "570" },
    setSelectedAttachment: vi.fn(),
    syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: vi.fn(),
    saveIp: vi.fn(),
    useLocalKnowledgeBase: false,
    achievementForQuestion,
    ...overrides,
  } as UseBonsaiAskOrchestrationArgs;
}

const sent = () =>
  getRpcCallLog()
    .filter((c) => c.method === "start_background_game_ai")
    .map((c) => c.args[0] as Record<string, unknown>);

const settle = () =>
  act(async () => {
    await vi.advanceTimersByTimeAsync(2000);
  });

async function mountHooks(isAsking = false) {
  const args = makeArgs();
  const hooks = renderHook(() => {
    const ask = useBonsaiAskOrchestration(args);
    useGameAchievements("570");
    return { ...ask, pressRow: useAskAboutAchievement(ask.onAskOllama, isAsking), open: useOpenAchievements() };
  });
  await settle();
  return { ...hooks, args };
}

describe("asking about an achievement", () => {
  const selectTab = vi.fn();
  let unregister = () => {};

  beforeEach(() => {
    resetFakeDeckyRpc();
    resetAchievementsStore();
    vi.useFakeTimers();
    stubSteamAchievements([GRUB, HIDDEN]);
    selectTab.mockClear();
    unregister = registerSearchTabSwitch(selectTab);
    setRpcHandler("start_background_game_ai", () => ({ accepted: false, status: "failed", response: "no" }));
  });
  afterEach(() => {
    unregister();
    removeSteamAchievements();
    vi.useRealTimers();
  });

  it("closes the list, shows Main and asks by name, with Steam's words beside the question", async () => {
    const { result, args } = await mountHooks();
    act(() => void openAchievements("570", "Dota 2"));
    selectTab.mockClear();

    act(() => result.current.pressRow({ name: "Grubfriend", description: GRUB.strDescription }));
    await settle();

    expect(selectTab).toHaveBeenCalledWith("main");
    expect(result.current.open).toBeNull();
    expect(sent()).toHaveLength(1);
    expect(sent()[0]!.question).toBe(ASKED);
    expect(sent()[0]!.achievement).toEqual({ name: "Grubfriend", description: GRUB.strDescription });
    /* What the person had typed, and their picture, stay for their own next question. */
    expect(sent()[0]!.attachments).toEqual([]);
    expect(args.setUnifiedInput).not.toHaveBeenCalled();
    expect(args.setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("asks about an uncovered hidden one the same way", async () => {
    const { result } = await mountHooks();
    act(() => result.current.pressRow({ name: HIDDEN.strName, description: HIDDEN.strDescription }));
    await settle();
    expect(sent()[0]!.question).toBe("How do I get “Passing of the Age”?");
    expect(sent()[0]!.achievement).toEqual({ name: HIDDEN.strName, description: "Kill your teacher" });
  });

  it("takes the words along when asked again, and leaves them off the next question", async () => {
    const { result } = await mountHooks();
    act(() => void result.current.onAskOllama(ASKED));
    await settle();
    act(() => void result.current.onAskOllama("What is a good charm?"));
    await settle();
    act(() => void result.current.onAskOllama(ASKED, { keepQuestionBox: true }));
    await settle();

    expect(sent().map((s) => "achievement" in s)).toEqual([true, false, true]);
    expect(sent()[2]!.achievement).toEqual({ name: "Grubfriend", description: GRUB.strDescription });
  });

  it("knows only the exact question about one that is in the running game's list", async () => {
    await mountHooks();
    expect(achievementForQuestion(ASKED)).toEqual({ name: "Grubfriend", description: GRUB.strDescription });
    for (const other of ["How do I get “Nothing Here”?", "How do I get Grubfriend?", `${ASKED} please`, ""]) {
      expect(achievementForQuestion(other)).toBeNull();
    }
  });

  it("asks nothing while an answer is being written; the press still shows Main", async () => {
    const { result } = await mountHooks(true);
    act(() => result.current.pressRow({ name: "Grubfriend", description: GRUB.strDescription }));
    await settle();
    expect(sent()).toHaveLength(0);
    expect(selectTab).toHaveBeenCalledWith("main");
  });
});

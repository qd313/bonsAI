/**
 * Title: A suggestion that wants steps or the full answer is asked on Auto, that once
 * Purpose: With Quick or Deep chosen, tapping such a suggestion and sending it asks on Auto; the next question, and
 *          changed words, go with what the person chose. The same one-time choice can be handed to the Ask.
 * Used for: useBonsaiAskOrchestration.ts, the suggestion chips and sessionRagChipCandidates.ts.
 * Does not: Test what Auto makes of the question; the back end's own tests do.
 */
import { createElement } from "react";
import { act, fireEvent, render, renderHook } from "@testing-library/react";
import { Router } from "@decky/ui";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { MainTabPresetAnimatedChips } from "../../preset-carousel/MainTabPresetAnimatedChips";
import { fetchSessionRagChipCandidates } from "../../preset-carousel/sessionRagChipCandidates";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const BOSS = "Help me beat this boss or encounter";

function makeArgs(extra: Partial<UseBonsaiAskOrchestrationArgs>): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "auto",
    answerControl: "quick",
    unifiedInput: "",
    setUnifiedInput: vi.fn(),
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: vi.fn(),
    syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: vi.fn(),
    saveIp: vi.fn(),
    ...extra,
  };
}

/** Taps the first suggestion and gives back the words it put in the question box. */
function tap(animationMode: "static" | "decode", wantsAuto: boolean, text = BOSS): string {
  const setUnifiedInput = vi.fn();
  const { container, unmount } = render(
    createElement(MainTabPresetAnimatedChips, {
      seeds: [
        { text, category: "strategy", wantsAuto },
        { text: "bravo", category: "general" },
        { text: "charlie", category: "general" },
      ],
      setUnifiedInput,
      animationMode,
    }),
  );
  fireEvent.click(container.querySelector("button")!);
  unmount();
  return setUnifiedInput.mock.calls[0]![0] as string;
}

type Sent = { answer_control?: string };

/** Sends the box (or `again`, as a question asked again) and gives back the choice that went with it. */
async function sent(box: string, again?: string, extra: Partial<UseBonsaiAskOrchestrationArgs> = {}): Promise<Sent> {
  const { result, unmount } = renderHook(() => useBonsaiAskOrchestration(makeArgs({ unifiedInput: box, ...extra })));
  await act(async () => {
    await result.current.onAskOllama(again, again ? { keepQuestionBox: true } : undefined);
  });
  unmount();
  return getRpcCallLog().filter((c) => c.method === "start_background_game_ai").slice(-1)[0]?.args[0] as Sent;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
  setRpcHandler("start_background_game_ai", () => ({ accepted: false, status: "invalid", response: "" }));
});

describe("a suggestion that wants steps or the full answer", () => {
  it.each(["static", "decode"] as const)("is asked on Auto once (%s row)", async (row) => {
    const words = tap(row, true);
    expect((await sent(words)).answer_control).toBe("auto");
    expect((await sent(words)).answer_control).toBe("quick");
  });

  it("is an ordinary question once the words in the box are changed", async () => {
    const words = tap("static", true);
    expect((await sent(`${words} on my own`)).answer_control).toBe("quick");
    expect((await sent(words)).answer_control).toBe("quick");
  });

  it("an ordinary suggestion changes nothing", async () => {
    expect((await sent(tap("static", false))).answer_control).toBe("quick");
  });

  it("keeps Auto while the question waits for room among the chats", async () => {
    const holdAskAtChatLimit = vi.fn(() => true);
    await sent(tap("static", true), undefined, { holdAskAtChatLimit });
    expect(holdAskAtChatLimit).toHaveBeenCalledWith(expect.any(String), { answerControl: "auto" });
  });

  it("keeps Auto when that list is closed again, and is an ordinary question once it went out from there", async () => {
    const words = tap("static", true);
    await sent(words, undefined, { holdAskAtChatLimit: () => true });
    expect((await sent(words)).answer_control).toBe("auto");
    const next = tap("static", true);
    await sent(next, undefined, { holdAskAtChatLimit: () => true });
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs({})));
    await act(async () => void (await result.current.onAskOllama(next, { answerControl: "auto" })));
    expect((await sent(next)).answer_control).toBe("quick");
  });

  it("keeps Auto when Ask is pressed twice while the back end is asked about the game's log", async () => {
    (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 367520, display_name: "Hollow Knight" };
    const answers: Array<() => void> = [];
    setRpcHandler("check_ask_log_permission", () => new Promise((r) => answers.push(() => r({ ask: false }))));
    const words = tap("static", true);
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs({ unifiedInput: words })));
    const press = () => act(async () => {
      void result.current.onAskOllama();
      await new Promise((r) => setTimeout(r, 80));
    });
    await press();
    await press();
    await act(async () => answers.forEach((say) => say()));
    (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
    const out = getRpcCallLog().filter((c) => c.method === "start_background_game_ai");
    expect(out.map((c) => (c.args[0] as Sent).answer_control)).toEqual(["auto"]);
  });

  it("can be handed to the Ask for one question", async () => {
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs({})));
    await act(async () => {
      await result.current.onAskOllama("Tell me about the second phase", { keepQuestionBox: true, answerControl: "deep" });
    });
    const call = getRpcCallLog().find((c) => c.method === "start_background_game_ai");
    expect((call!.args[0] as Sent).answer_control).toBe("deep");
  });

  it("is what a game-note suggestion is", async () => {
    setRpcHandler("get_session_rag_chip_candidates", () => ({
      ok: true,
      candidates: [
        { text: "How do I beat Soul Master?", category: "strategy", prefer_ask_mode: "strategy" },
        { text: "Does it run well?", category: "general", prefer_ask_mode: null },
      ],
    }));
    const got = await fetchSessionRagChipCandidates({ appId: "367520", appName: "Hollow Knight" });
    expect(got.map((c) => c.wantsAuto === true)).toEqual([true, false]);
  });
});

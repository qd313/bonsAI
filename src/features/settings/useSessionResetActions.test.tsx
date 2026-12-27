/**
 * Title: The two clear buttons show exactly one notice each
 *
 * Purpose: Pins what a person sees on screen after the Settings tab's two clear buttons:
 * *Clear session* shows "Session cleared", and *Clear all plugin data* shows "Plugin data
 * cleared" and nothing else. The notice is the toaster call, so the test counts those calls.
 *
 * Used for: Guarding the fix for plan 110e BG2. Clear all data used to fire "Session cleared"
 * (from the session reset it runs inside) a moment before "Plugin data cleared", and Steam
 * showed only the first one.
 *
 * Solves: A test one step from the screen (did the reset run) would pass with both notices
 * still fired. This one reads the notices themselves.
 *
 * Also here: what the two buttons do to a crash question that waits on its card (heldLogQuestion.ts).
 *
 * Does not: Cover the confirmation boxes (the SettingsTab clear-box tests do) or the Deck's
 * own notice timing, which only the device check can show.
 */
import { useState } from "react";
import { describe, expect, it, vi, beforeEach } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";

import { setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import {
  holdLogQuestion,
  resetHeldLogQuestionForTests,
  useHeldLogQuestion,
  useQuestionBoxForHeldQuestion,
} from "../ask/flow/heldLogQuestion";
import { fillQuestionBox } from "../ask/flow/questionBox";
import { useSessionResetActions, type UseSessionResetActionsArgs } from "./useSessionResetActions";

function makeArgs(): UseSessionResetActionsArgs {
  return {
    chatSlots: { setActiveSlot: vi.fn() },
    resetAskSessionSlice: vi.fn(),
    reseedSuggestedPrompts: vi.fn(async () => undefined),
    uiT: ((key: string) => {
      const words: Record<string, string> = {
        "toast.sessionCleared.title": "Session cleared",
        "toast.sessionCleared.body": "Chat history on this tab was reset.",
        "toast.clearFailed.title": "Clear failed",
      };
      return words[key] ?? key;
    }) as UseSessionResetActionsArgs["uiT"],
    setUnifiedInput: vi.fn(),
    setNavigationMessage: vi.fn(),
    setSelectedAttachment: vi.fn(),
    setLastConnectionStatus: vi.fn(),
    resetOllamaTab: vi.fn(),
    pauseDebouncedSettingsSave: vi.fn(async () => undefined),
    syncSettingsFromDisk: vi.fn(async () => undefined),
    setOllamaIp: vi.fn(),
    localRuntimeBetaPromptIssuedRef: { current: true },
    ollamaLocalOnDeckPrevRef: { current: null },
    resetPluginHelpDismissed: vi.fn(),
    intentPacks: { refresh: vi.fn(async () => undefined) },
    showDisclaimerModalAgain: vi.fn(),
  } as unknown as UseSessionResetActionsArgs;
}

function toastTitles(): string[] {
  const calls = vi.mocked(toaster.toast).mock.calls as unknown as Array<[{ title: string }]>;
  return calls.map((c) => c[0].title);
}

describe("useSessionResetActions notices", () => {
  beforeEach(() => {
    vi.mocked(toaster.toast).mockClear();
    setRpcHandler("forget_background_game_ai", () => ({ ok: true }));
  });

  it("Clear all plugin data shows only 'Plugin data cleared'", async () => {
    const { result } = renderHook(() => useSessionResetActions(makeArgs()));
    await act(async () => {
      await result.current.onClearAllPluginData();
    });
    expect(toastTitles()).toEqual(["Plugin data cleared"]);
  });

  it("Clear all plugin data still resets the session and re-asks the first-time popup", async () => {
    const args = makeArgs();
    const { result } = renderHook(() => useSessionResetActions(args));
    await act(async () => {
      await result.current.onClearAllPluginData();
    });
    expect(args.resetAskSessionSlice).toHaveBeenCalledTimes(1);
    expect(args.chatSlots.setActiveSlot).toHaveBeenCalledWith(null);
    expect(args.showDisclaimerModalAgain).toHaveBeenCalledTimes(1);
  });

  it("Clear session on its own shows 'Session cleared' once", () => {
    const { result } = renderHook(() => useSessionResetActions(makeArgs()));
    act(() => {
      result.current.resetPluginSession();
    });
    expect(toastTitles()).toEqual(["Session cleared"]);
  });
});

describe("a crash question that still waits on its card", () => {
  /** The question box and the clear buttons, as index.tsx holds them. */
  const setPicture = vi.fn();
  function useBoxAndClear() {
    const [box, setBox] = useState("");
    const [shows, setShows] = useState(true);
    useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture: null, setPicture }, true, shows);
    const [args] = useState(() => ({ ...makeArgs(), setUnifiedInput: setBox }));
    return { box, setBox, setShows, waits: useHeldLogQuestion() !== null, ...useSessionResetActions(args) };
  }
  beforeEach(() => {
    resetHeldLogQuestionForTests();
    setRpcHandler("forget_background_game_ai", () => ({ ok: true }));
  });

  it("is back in the box after Clear session, which empties the box while its pop-up has the panel closed", () => {
    const { result } = renderHook(useBoxAndClear);
    act(() => holdLogQuestion({ question: "Why did my game crash?", picture: null }));
    expect(result.current.waits).toBe(true);
    act(() => result.current.setShows(false));
    act(() => result.current.resetPluginSession());
    act(() => result.current.setShows(true));
    expect(result.current).toMatchObject({ box: "Why did my game crash?", waits: false });
  });

  it("typed words that a button wrote over go with Clear session, as words in the box do", () => {
    const { result } = renderHook(useBoxAndClear);
    act(() => result.current.setBox("is there a shorter way"));
    act(() => fillQuestionBox(result.current.setBox, "How do I save battery?"));
    act(() => result.current.resetPluginSession());
    expect(result.current.box).toBe("");
  });

  it.each([true, false])("goes with everything else after Clear all plugin data (panel open: %s)", async (open) => {
    const { result } = renderHook(useBoxAndClear);
    act(() => holdLogQuestion({ question: "Why did my game crash?", picture: null }));
    act(() => result.current.setShows(open));
    await act(async () => void (await result.current.onClearAllPluginData()));
    act(() => result.current.setShows(true));
    expect(result.current).toMatchObject({ box: "", waits: false });
  });
});

describe.each([
  ["RPC timeout after 15000ms: load_settings\n  at /home/deck/x", "RPC timeout after 15000ms: load_settings at ~/x"],
  ["Traceback (most recent call last):\n  File y\nOSError: gone at /home/deck/x", "OSError: gone at ~/x"],
])("Clear all data that fails", (error, shown) => {
  it("puts the real error under the title on one line, with no home folder", async () => {
    setRpcHandler("clear_plugin_data", () => {
      throw new Error(error);
    });
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.mocked(toaster.toast).mockClear();
    const { result } = renderHook(() => useSessionResetActions(makeArgs()));
    await act(async () => {
      await result.current.onClearAllPluginData();
    });
    expect(vi.mocked(toaster.toast).mock.calls.map((c) => c[0])).toEqual([expect.objectContaining({ body: shown })]);
    vi.restoreAllMocks();
  });
});

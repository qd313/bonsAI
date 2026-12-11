/**
 * How it works: the plugin is reloaded and the panel opens on the chat it remembers, by itself (plan 110,
 * seen on the Deck 2026-12-11, build 928f0c438). Before the reload the newest answer, a Strategy answer,
 * showed two choice buttons; after it, none. Nothing in memory survives a reload, so the only thing the
 * reopened chat has is its saved file.
 *
 * These tests build that moment the way index.tsx does on a plain mount: the open chat's id is in the
 * panel's storage, no session note is waiting, the real restore hook reads the chat back through the real
 * chat list hook, and the real Ask hook takes the newest answer. Its output is drawn in the real transcript
 * and the buttons are counted, under Auto (the answer carries Auto's pick of Strategy) and under Strategy
 * picked by hand (no pick). A restored button is also pressed, through the real press handler, to check
 * the question it sends quotes the reopened chat's own question. The saved answer is written the way the back end writes it
 * (`tests/test_strategy_choices_saved_with_answer.py` proves that half).
 */
import { act, fireEvent, render } from "@testing-library/react";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../../ask/flow/useBonsaiAskOrchestration";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../../answer/transcript/MainTabChatTranscript";
import { useSessionRestoreAfterRemount } from "../../plugin-shell/useSessionRestoreAfterRemount";
import { saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { useChatSlotActivityState } from "./useChatSlotActivityState";
import { useChatSlots } from "./useChatSlots";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import type { AskModeChoice } from "../../ask/bar/askMode";

vi.mock("@decky/ui", async () => import("../../../test-harness/fakeDeckyUi"));

const SLOT_ID = "a3c1d2e4-reopen";
const CHOICES = {
  question: "Where are you in the fight?",
  options: [
    { id: "a", label: "First phase" },
    { id: "b", label: "Second phase" },
  ],
};
const AUTO_PICK = { mode: "strategy", reason_key: "boss", reason: "A boss question." };

/** The chat file as the back end gives it back after the reload: one question, one finished answer. */
function savedChat(withAutoPick: boolean) {
  return {
    id: SLOT_ID,
    label: "How do I beat the Dreadnought?",
    created_at: 1,
    updated_at: 2,
    origin_app_id: "",
    origin_app_name: "",
    turns: [
      { id: "u1", role: "user", text: "How do I beat the Dreadnought?", created_at: 1 },
      {
        id: "a1",
        role: "assistant",
        text: "Hit the weak spot on its back.",
        created_at: 2,
        strategy_guide_branches: CHOICES,
        ...(withAutoPick ? { auto_pick: AUTO_PICK } : {}),
      },
    ],
  };
}

function askArgs(askMode: AskModeChoice, activeSlotIdRef: { current: string | null }): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode,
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
    useLocalKnowledgeBase: false,
    activeSlotIdRef,
  } as unknown as UseBonsaiAskOrchestrationArgs;
}

const noop = () => undefined;

/** The plugin's screen right after the reload, wired as index.tsx wires these four hooks. */
function ReopenedPanel({ askMode }: { askMode: AskModeChoice }) {
  const { activeSlotIdRef } = useChatSlotActivityState();
  const ask = useBonsaiAskOrchestration(askArgs(askMode, activeSlotIdRef));
  const chatSlots = useChatSlots({
    activeSlotIdRef,
    initialActiveSlotId: activeSlotIdRef.current,
    setAskThreadCollapsed: ask.setAskThreadCollapsed,
    setAskThreadDisplayQuestion: ask.setAskThreadDisplayQuestion,
    setExpandedTurnKey: ask.setExpandedTurnKey,
    resetLiveAskPresentation: ask.resetLiveAskPresentation,
    restoreLastExchange: ask.restoreLastExchangeFromSavedChat,
  });
  useSessionRestoreAfterRemount({
    pluginDataClearSeenRef: useRef(0),
    pendingSessionRestoreFinalizeRef: useRef(false),
    activeSlotIdRef,
    chatSlots,
    setCurrentTab: noop,
    setUnifiedInput: noop,
    setNavigationMessage: noop,
    restoreScreenshotBrowserSnapshot: noop,
    restorePluginHelpDismissed: noop,
    setOllamaIp: noop,
    hydrateFromSettings: noop,
    restoreSessionSnapshot: ask.restoreSessionSnapshot,
  } as never);
  const props = {
    fullBleedRowStyle: {},
    isAsking: ask.isAsking,
    selectedAttachment: null,
    ollamaContext: ask.ollamaContext,
    unifiedInput: "",
    showSlowWarning: false,
    latencyWarningSeconds: 30,
    ollamaResponse: ask.ollamaResponse,
    elapsedSeconds: null,
    lastApplied: null,
    canSaveDesktopNote: false,
    onOpenDesktopNoteSave: noop,
    askMode,
    strategyGuideBranches: ask.strategyGuideBranches,
    onStrategyBranchPick: ask.onStrategyBranchPick,
    askThreadCollapsed: ask.askThreadCollapsed,
    askThreadDisplayQuestion: ask.askThreadDisplayQuestion,
    expandedTurnKey: ask.expandedTurnKey,
    lastExchange: ask.lastExchange,
    activeChatSlotId: chatSlots.activeSlotId,
  } as unknown as MainTabChatTranscriptProps;
  return <MainTabChatTranscript {...props} />;
}

async function reopenAfterReload(askMode: AskModeChoice, withAutoPick: boolean) {
  setRpcHandler("get_chat_slot", () => ({ ok: true, slot: savedChat(withAutoPick) }));
  saveActiveChatSlotId(SLOT_ID);
  const view = render(<ReopenedPanel askMode={askMode} />);
  await act(async () => {
    await vi.advanceTimersByTimeAsync(500);
  });
  return view.container;
}

describe("the newest answer's choice buttons after a reload reopens its chat by itself", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    window.localStorage.clear();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
    window.localStorage.clear();
  });

  it("are drawn again under Auto, for the answer Auto ran in Strategy", async () => {
    const c = await reopenAfterReload("auto", true);
    expect(c.textContent).toContain("Hit the weak spot on its back.");
    const buttons = Array.from(c.querySelectorAll(".bonsai-strategy-branch-btn"));
    expect(buttons.map((b) => b.textContent)).toEqual(["A. First phase", "B. Second phase"]);
  });

  it("are drawn again under Strategy picked by hand", async () => {
    const c = await reopenAfterReload("strategy", false);
    expect(c.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(2);
  });

  it("stay off for an answer saved with none", async () => {
    setRpcHandler("get_chat_slot", () => {
      const slot = savedChat(true);
      delete (slot.turns[1] as { strategy_guide_branches?: unknown }).strategy_guide_branches;
      return { ok: true, slot };
    });
    saveActiveChatSlotId(SLOT_ID);
    const c = render(<ReopenedPanel askMode="auto" />).container;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(c.textContent).toContain("Hit the weak spot on its back.");
    expect(c.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(0);
  });

  it("send a question that quotes the reopened chat's own question when pressed", async () => {
    const c = await reopenAfterReload("auto", true);
    const first = c.querySelector(".bonsai-strategy-branch-btn") as HTMLElement;
    await act(async () => {
      fireEvent.click(first);
      await vi.advanceTimersByTimeAsync(100);
    });
    const starts = getRpcCallLog().filter((call) => call.method === "start_background_game_ai");
    expect(starts).toHaveLength(1);
    const sent = (starts[0]!.args[0] as { question: string }).question;
    expect(sent).toContain("I'm at: First phase.");
    expect(sent).toContain("Earlier I asked: How do I beat the Dreadnought?");
  });

  it("stay off when an older answer had buttons and the newest finished answer has none", async () => {
    setRpcHandler("get_chat_slot", () => {
      const slot = savedChat(true);
      const newest = { id: "a2", role: "assistant", text: "It has two phases.", created_at: 4 };
      return { ok: true, slot: { ...slot, turns: [...slot.turns, { id: "u2", role: "user", text: "How many phases?", created_at: 3 }, newest] } };
    });
    saveActiveChatSlotId(SLOT_ID);
    const c = render(<ReopenedPanel askMode="auto" />).container;
    await act(async () => {
      await vi.advanceTimersByTimeAsync(500);
    });
    expect(c.textContent).toContain("It has two phases.");
    expect(c.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(0);
  });
});

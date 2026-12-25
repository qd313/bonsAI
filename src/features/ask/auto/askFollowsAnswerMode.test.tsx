/**
 * How it works: with the panel on Auto, the screen follows each answer's own mode (plan 110b, lane AK).
 *
 * The back end picks Speed, Strategy or Expert for an Auto question and names the pick in its accept reply
 * and its status. These tests mount the real Ask hook, the real transcript, the real checklist session and
 * the real suggestion chips on the fake Decky, and check what a person sees: the checklist painted under a
 * Strategy answer, the choice buttons' question carrying the ticks, a new Strategy question clearing the old
 * list, and a chip's mode going with its own question only. The panel's saved mode is "auto" unless a test says otherwise.
 */
import { act, fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  useBonsaiAskOrchestration,
  type UseBonsaiAskOrchestrationArgs,
} from "../flow/useBonsaiAskOrchestration";
import { useStrategyChecklistSession } from "../../strategy/useStrategyChecklistSession";
import { useTabAndModeGuardEffects } from "../../plugin-shell/useTabAndModeGuardEffects";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../../answer/transcript/MainTabChatTranscript";
import { MainTabPresetAnimatedChips } from "../../preset-carousel/MainTabPresetAnimatedChips";
import { holdChipMode } from "./effectiveAskMode";
import { lastExchangeFromSavedTurn, turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { AskModeChoice, AskModeId } from "../bar/askMode";
import type { AskThreadCollapsedTurn, StrategyChecklistState, StrategyGuideBranchesPayload } from "../../../types/bonsaiUi";

const CHECKLIST = {
  title: "Dealing with Exploders",
  items: [
    { id: "1", label: "Maintain distance from immediate explosions" },
    { id: "2", label: "Use kiting movement to avoid direct contact" },
  ],
};

function makeArgs(overrides: Partial<UseBonsaiAskOrchestrationArgs> = {}): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "auto",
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
    ...overrides,
  } as UseBonsaiAskOrchestrationArgs;
}

/** The accept reply says which mode Auto picked; the question finishes on the second status read. */
function autoAnswerIn(mode: "speed" | "strategy" | "expert", requestId: number, question: string) {
  setRpcHandler("start_background_game_ai", () => ({
    accepted: true,
    status: "pending",
    request_id: requestId,
    ask_mode: mode,
    auto_pick: { mode, reason_key: "boss", reason: "A boss question." },
  }));
  let polls = 0;
  setRpcHandler("get_background_game_ai_status", () => {
    polls += 1;
    const base = {
      ...idleBackgroundStatusFixture(),
      question,
      request_id: requestId,
      app_id: "570",
      ask_mode: mode,
      auto_pick: { mode, reason_key: "boss", reason: "A boss question." },
    };
    if (polls < 2) return { ...base, status: "pending" };
    return {
      ...base,
      status: "completed",
      success: true,
      response: "Keep your distance and let them come to you.",
      strategy_checklist: mode === "strategy" ? CHECKLIST : null,
    };
  });
}

async function ask(result: { current: { onAskOllama: (q: string) => Promise<void> } }, question: string) {
  let pending: Promise<void> | undefined;
  act(() => {
    pending = result.current.onAskOllama(question);
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(100);
  });
  await act(async () => {
    await pending;
  });
  await act(async () => {
    await vi.advanceTimersByTimeAsync(5000);
  });
}

const startCalls = () => getRpcCallLog().filter((c) => c.method === "start_background_game_ai");
const clearCalls = () => getRpcCallLog().filter((c) => c.method === "clear_strategy_checklist_session");

describe("the Ask hook on Auto follows the mode the answer ran in", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("paints the checklist of an Auto question the back end answered in Strategy", async () => {
    autoAnswerIn("strategy", 81, "how do i deal with the exploders");
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs()));
    await ask(result, "how do i deal with the exploders");

    expect(startCalls()[0].args[0]).toMatchObject({ ask_mode: "auto" });
    expect(result.current.lastExchange?.askMode).toBe("strategy");
    expect(result.current.strategyChecklist?.title).toBe("Dealing with Exploders");
  });

  it("sends the ticked steps with a choice button's question, though the panel says Auto", async () => {
    autoAnswerIn("strategy", 82, "how do i deal with the exploders");
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs()));
    await ask(result, "how do i deal with the exploders");
    expect(result.current.strategyChecklist).not.toBeNull();

    autoAnswerIn("strategy", 83, "[Strategy follow-up] I'm at: the tunnels.");
    await ask(result, "[Strategy follow-up] I'm at: the tunnels.");

    const second = startCalls()[1].args[0] as { strategy_checklist_state?: { items?: unknown[] } };
    expect(second.strategy_checklist_state?.items).toHaveLength(2);
  });

  it("does not send ticks with an ordinary Auto question", async () => {
    autoAnswerIn("strategy", 84, "how do i deal with the exploders");
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs()));
    await ask(result, "how do i deal with the exploders");

    autoAnswerIn("strategy", 85, "and the next boss");
    await ask(result, "and the next boss");

    expect(startCalls()[1].args[0]).not.toHaveProperty("strategy_checklist_state");
  });

  it("starts a new list when Auto's accept reply says Strategy, and keeps the old one when it says Speed", async () => {
    autoAnswerIn("strategy", 86, "how do i deal with the exploders");
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs()));
    await ask(result, "how do i deal with the exploders");
    const before = clearCalls().length;

    // Auto picks Speed: nothing about the Strategy list is touched.
    autoAnswerIn("speed", 87, "what time is it in game");
    await ask(result, "what time is it in game");
    expect(clearCalls()).toHaveLength(before);

    // Auto picks Strategy for a fresh question: the saved list is cleared once.
    autoAnswerIn("strategy", 88, "how do i beat the second boss");
    await ask(result, "how do i beat the second boss");
    expect(clearCalls()).toHaveLength(before + 1);
  });

  it("leaves a choice button's question's list alone", async () => {
    autoAnswerIn("strategy", 89, "[Strategy follow-up] I'm at: the tunnels.");
    const { result } = renderHook(() => useBonsaiAskOrchestration(makeArgs()));
    await ask(result, "[Strategy follow-up] I'm at: the tunnels.");
    expect(clearCalls()).toHaveLength(0);
  });
});

describe("the transcript on Auto draws Strategy's extras from the answer's own mode", () => {
  const BRANCHES: StrategyGuideBranchesPayload = {
    question: "Which exploder problem are you hitting?",
    options: [{ id: "swarm", label: "They swarm me in tunnels" }],
  };
  const LIST: StrategyChecklistState = {
    title: "Before the next dive",
    items: [{ id: "kite", label: "Kite them into a corridor" }],
    checkedIds: [],
  };
  const TURN: AskThreadCollapsedTurn = {
    id: "53780637-0d91-46bc-b29c-4eb56427ee11",
    question: "how do i deal with the exploders",
    answer: "Keep your distance and let them come to you.",
    transparency: null,
  };
  function drawn(answerMode: AskModeId | undefined, panelMode: AskModeChoice = "auto") {
    const props = {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: panelMode,
      strategyGuideBranches: BRANCHES,
      onStrategyBranchPick: () => {},
      strategyChecklist: LIST,
      onStrategyChecklistToggle: () => {},
      askThreadCollapsed: [TURN],
      expandedTurnKey: TURN.id,
      lastExchange: {
        question: TURN.question,
        answer: TURN.answer,
        askMode: answerMode,
      } as MainTabChatTranscriptProps["lastExchange"],
    } as MainTabChatTranscriptProps;
    return render(<MainTabChatTranscript {...props} />).container;
  }

  it("draws the checklist and the choice buttons under a Strategy answer", () => {
    const c = drawn("strategy");
    expect(c.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
    expect(c.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(1);
  });

  it("draws them again for a chat opened from its saved file, from the pick saved with the answer", () => {
    const saved = turnsToCollapsedTurns([
      { id: "u1", role: "user", text: "how do i deal with the exploders" },
      {
        id: "a1",
        role: "assistant",
        text: "Keep your distance.",
        auto_pick: { mode: "strategy", reason_key: "boss", reason: "A boss question." },
      },
    ]).collapsed;
    const c = drawn(lastExchangeFromSavedTurn(saved[0])!.askMode);
    expect(c.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
  });

  it("draws no checklist under a Speed answer or an answer whose mode is unknown", () => {
    expect(drawn("speed").querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(0);
    expect(drawn(undefined).querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(0);
  });

  it("draws no old list under a Speed or Expert answer when the panel is set to Strategy by hand", () => {
    expect(drawn("speed", "strategy").querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(0);
    expect(drawn("expert", "strategy").querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(0);
  });

  it("still draws a Strategy answer's own list with the panel on Strategy or Auto", () => {
    for (const panel of ["strategy", "auto"] as const) {
      expect(drawn("strategy", panel).querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
    }
  });

  it("follows the panel's own mode when the answer's mode is not known (a list restored from disk)", () => {
    expect(drawn(undefined, "strategy").querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
  });
});

describe("moving the panel between Strategy and Auto", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
  });

  function session(initial: AskModeChoice) {
    return renderHook(({ mode }: { mode: AskModeChoice }) => useStrategyChecklistSession(mode), {
      initialProps: { mode: initial },
    });
  }

  it("keeps the checklist from Strategy to Auto and back", () => {
    const { rerender } = session("strategy");
    rerender({ mode: "auto" });
    rerender({ mode: "strategy" });
    expect(clearCalls()).toHaveLength(0);
  });

  it("clears it when Strategy or Auto is left for Speed or Expert", () => {
    const a = session("strategy");
    a.rerender({ mode: "speed" });
    expect(clearCalls()).toHaveLength(1);
    const b = session("auto");
    b.rerender({ mode: "expert" });
    expect(clearCalls()).toHaveLength(2);
  });

  it("keeps the choice buttons from Strategy to Auto and drops them for Speed", () => {
    const setBranches = vi.fn();
    const args = (askMode: string) => ({
      settingsLoaded: true,
      showDeveloperTab: true,
      currentTab: "main",
      setCurrentTab: vi.fn(),
      askMode,
      setStrategyGuideBranches: setBranches,
    });
    const { rerender } = renderHook((p: { mode: string }) => useTabAndModeGuardEffects(args(p.mode) as never), {
      initialProps: { mode: "strategy" },
    });
    rerender({ mode: "auto" });
    expect(setBranches).not.toHaveBeenCalled();
    rerender({ mode: "speed" });
    expect(setBranches).toHaveBeenCalledWith(null);
  });
});

describe("a suggestion that wants Strategy", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
    setRpcHandler("start_background_game_ai", () => ({ accepted: false, status: "invalid", response: "" }));
  });

  /** Taps the suggestion and gives back the words it put in the question box. */
  function tapChip(): string {
    const setUnifiedInput = vi.fn();
    const { getByText, unmount } = render(
      <MainTabPresetAnimatedChips
        seeds={[
          { text: "How do I beat boss number 1?", category: "strategy", preferAskMode: "strategy" },
          { text: "bravo", category: "general" },
          { text: "charlie", category: "general" },
        ]}
        setUnifiedInput={setUnifiedInput}
        animationMode="static"
        onPreferAskMode={holdChipMode}
      />,
    );
    fireEvent.click(getByText("How do I beat boss number 1?"));
    unmount();
    return setUnifiedInput.mock.calls[0]![0] as string;
  }

  /** Sends one question with the panel saved on `askMode` and says which mode went to the back end. */
  async function modeSent(askMode: AskModeChoice, box: string, again?: string): Promise<unknown> {
    const { result, unmount } = renderHook(() => useBonsaiAskOrchestration(makeArgs({ askMode, unifiedInput: box })));
    await act(async () => {
      await result.current.onAskOllama(again, again ? { keepQuestionBox: true } : undefined);
    });
    unmount();
    return (startCalls().slice(-1)[0]!.args[0] as { ask_mode: unknown }).ask_mode;
  }

  it("is asked in Strategy, and the next question is back in the saved mode", async () => {
    const words = tapChip();
    expect(await modeSent("speed", words)).toBe("strategy");
    expect(await modeSent("speed", "what are the best settings")).toBe("speed");
    /* The same words again, typed by hand after another question: an ordinary question now. */
    expect(await modeSent("speed", words)).toBe("speed");
  });

  it("stays in Strategy when words are added to it, asked again, or carried on from a choice", async () => {
    const words = tapChip();
    expect(await modeSent("speed", `${words} I keep dying`)).toBe("strategy");
    expect(await modeSent("speed", "", words)).toBe("strategy");
    expect(await modeSent("speed", "", "[Strategy follow-up] I'm at: the tunnels.")).toBe("strategy");
  });

  it("changes nothing for a different question typed instead", async () => {
    tapChip();
    expect(await modeSent("expert", "why is my game crashing")).toBe("expert");
  });

  it("leaves Auto on Auto", async () => {
    const words = tapChip();
    expect(await modeSent("auto", words)).toBe("auto");
  });
});

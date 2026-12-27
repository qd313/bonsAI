/**
 * Title: A question of another chat is stopped, and the chat on screen stays as it was
 * Purpose: While chat A's answer is written, a person can open chat B. Ask rests there and Stop works. The stop,
 *          and the words kept from A's answer, belong to A: chat B gets no "Stopped" line, none of A's words, and
 *          keeps what it knows of its own newest answer. The same when Stop was pressed in A and the person changed
 *          chats before the back end had said so. The X on words typed in chat B clears them and leaves A's answer
 *          alone. A's answer that had ended just before the Stop is still counted as ended: the chat list drops its
 *          "being written" mark, and a finished one gets "new answer".
 * Used for: useBonsaiAskOrchestration.ts (`onCancelAsk`, `clearUnifiedInput`) and applyBackgroundStatus.ts.
 * Does not: Check what chat A shows on the way back; its stopped answer is read from the saved chat.
 */
import { renderHook, act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { keepChatList } from "../../chats/slots/keptChatList";

const DRAFT = "Half an answer about the boss";

function makeArgs(overrides: Partial<UseBonsaiAskOrchestrationArgs>): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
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
  };
}

/** Chat A's question is being answered; the back end says "cancelled" once Stop reached it. `typed` is in the box. */
async function chatAIsAnswering(typed = "") {
  let stopped = false;
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    question: "how do I beat it",
    request_id: 7,
    chat_slot_id: "slot-a",
    ...(stopped
      ? { status: "cancelled", cancelled: true, response: DRAFT }
      : { status: "pending", streaming: true, partial_response: DRAFT }),
  }));
  setRpcHandler("abort_background_game_ai", () => {
    stopped = true;
    return { ok: true };
  });
  const activeSlotIdRef = { current: "slot-a" as string | null };
  const onGeneratingSlotChange = vi.fn();
  const setUnifiedInput = vi.fn();
  const onSlotAnswerFinished = vi.fn();
  const { result } = renderHook(() =>
    useBonsaiAskOrchestration(
      makeArgs({ activeSlotIdRef, onGeneratingSlotChange, onSlotAnswerFinished, setUnifiedInput, unifiedInput: typed }),
    ),
  );
  await pass(400);
  expect(result.current.ollamaResponse).toBe(DRAFT);
  /* What a chat switch does (useChatSlots): the live answer goes, the other chat's own newest answer comes. */
  const openChatB = () => {
    act(() => {
      activeSlotIdRef.current = "slot-b";
      result.current.resetLiveAskPresentation();
      result.current.setAskThreadDisplayQuestion("");
    });
  };
  return { result, openChatB, onGeneratingSlotChange, onSlotAnswerFinished, setUnifiedInput };
}

const pass = async (ms: number) => {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(ms);
  });
};

describe("Stop, with another chat on screen than the one being answered", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetFakeDeckyRpc();
    keepChatList(["slot-a", "slot-b"].map((id) => ({ id, label: id, created_at: 0, updated_at: 0 })));
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it("leaves this chat's own answer to be rated as it is when the other chat's answer ends", async () => {
    const { result, openChatB } = await chatAIsAnswering();
    openChatB();
    act(() => result.current.restoreLastExchangeFromSavedChat({ question: "where is it", answer: "By the lake." }));
    await pass(400);
    /* What the transcript is handed while chat A is still being answered. */
    expect([result.current.isAsking, result.current.isForeignPendingAsk, result.current.lastExchange?.answer]).toEqual([
      true,
      true,
      "By the lake.",
    ]);
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(),
      status: "completed",
      success: true,
      question: "how do I beat it",
      response: "Hit it.",
      request_id: 7,
      chat_slot_id: "slot-a",
    }));
    await pass(3000);
    expect(result.current.isAsking).toBe(false);
    expect(result.current.lastExchange?.answer).toBe("By the lake.");
    /* A rating is kept under this number: the other chat's would wipe the thumb just pressed. */
    expect(result.current.lastRequestId).toBeNull();
  });

  it("stops the other chat's answer and marks nothing on this one, not for a moment", async () => {
    const { result, openChatB, onGeneratingSlotChange, setUnifiedInput } = await chatAIsAnswering();
    openChatB();
    await pass(400);
    expect([result.current.isAsking, result.current.isForeignPendingAsk]).toEqual([true, true]);

    act(() => result.current.onCancelAsk());
    expect(result.current.askStopped).toBe(false);
    await pass(3000);

    expect(getRpcCallLog().some((c) => c.method === "abort_background_game_ai")).toBe(true);
    expect([result.current.isAsking, result.current.isForeignPendingAsk]).toEqual([false, false]);
    expect(result.current.askStopped).toBe(false);
    expect(result.current.ollamaResponse).toBe("");
    expect(setUnifiedInput).not.toHaveBeenCalled();
    expect(onGeneratingSlotChange).toHaveBeenLastCalledWith(null);
  });

  it("marks nothing here either when Stop was pressed there and the chat was changed at once", async () => {
    const { result, openChatB } = await chatAIsAnswering();
    act(() => result.current.onCancelAsk());
    expect(result.current.askStopped).toBe(true);
    openChatB();
    await pass(3000);

    expect(result.current.isAsking).toBe(false);
    expect(result.current.askStopped).toBe(false);
    expect(result.current.ollamaResponse).toBe("");
  });

  it("still marks the chat on screen when the stopped question is its own", async () => {
    const { result } = await chatAIsAnswering();
    act(() => result.current.onCancelAsk());
    await pass(3000);
    expect([result.current.askStopped, result.current.ollamaResponse]).toEqual([true, DRAFT]);
  });

  it.each([
    ["finished", { status: "completed", success: true, response: "Hit it." }, [["slot-a"]]],
    ["failed", { status: "failed", success: false, response: "Could not reach the AI." }, []],
  ])("takes the other chat for no longer being written when its answer had %s before the Stop", async (_how, ending, newAnswer) => {
    const { result, openChatB, onGeneratingSlotChange, onSlotAnswerFinished } = await chatAIsAnswering();
    openChatB();
    act(() => result.current.restoreLastExchangeFromSavedChat({ question: "where is it", answer: "By the lake." }));
    await pass(400);
    /* The answer ended, and the Stop came before the screen had heard: the back end stops nothing. */
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(),
      question: "how do I beat it",
      request_id: 7,
      chat_slot_id: "slot-a",
      ...ending,
    }));
    setRpcHandler("abort_background_game_ai", () => ({ ok: true }));
    act(() => result.current.onCancelAsk());
    await pass(6000);

    expect(onGeneratingSlotChange).toHaveBeenLastCalledWith(null);
    expect(onSlotAnswerFinished.mock.calls).toEqual(newAnswer);
    expect([result.current.isAsking, result.current.askStopped, result.current.ollamaResponse]).toEqual([false, false, ""]);
    expect(result.current.lastExchange?.answer).toBe("By the lake.");
  });

  it("clears words typed here with the X, and leaves the other chat's answer being written", async () => {
    const { result, openChatB, setUnifiedInput } = await chatAIsAnswering("is there a shorter way");
    openChatB();
    await pass(400);

    act(() => result.current.clearUnifiedInput());
    await pass(3000);

    expect(setUnifiedInput).toHaveBeenLastCalledWith("");
    expect(getRpcCallLog().some((c) => c.method === "abort_background_game_ai")).toBe(false);
    expect([result.current.isAsking, result.current.isForeignPendingAsk]).toEqual([true, true]);

    /* Stop is still the way to end it from here. */
    act(() => result.current.onCancelAsk());
    await pass(3000);
    expect(getRpcCallLog().some((c) => c.method === "abort_background_game_ai")).toBe(true);
    expect(result.current.isAsking).toBe(false);
  });

  it("still ends this chat's own answer with the X, words typed or not", async () => {
    const { result } = await chatAIsAnswering("is there a shorter way");
    act(() => result.current.clearUnifiedInput());
    await pass(400);
    expect(getRpcCallLog().some((c) => c.method === "abort_background_game_ai")).toBe(true);
    expect(result.current.isAsking).toBe(false);
  });

  it("knows a new question as this chat's own from the press on, after the X ended the other chat's", async () => {
    const { result, openChatB } = await chatAIsAnswering();
    openChatB();
    await pass(400);
    act(() => result.current.clearUnifiedInput());
    setRpcHandler("get_background_game_ai_status", () => new Promise(() => undefined));
    setRpcHandler("start_background_game_ai", () => new Promise(() => undefined));
    act(() => void result.current.onAskOllama("what weapon is best"));
    await pass(200);
    expect([result.current.isAsking, result.current.isForeignPendingAsk]).toEqual([true, false]);

    act(() => result.current.onCancelAsk());
    expect(result.current.askStopped).toBe(true);
  });
});

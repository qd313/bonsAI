// Title: Stop pressed just after the answer was finished
// Purpose: The AI had finished while its words were still typing out, and Stop came a few thousandths of a second
//          later. "Stopped — partial answer kept." then stood over the whole answer, with the choice buttons, "Was this
//          helpful?" and "Show details" gone until the panel was opened again (workshop:test-evidence/
//          plan118-T6-ONCE-MORE.json). The real Ask hook and the real transcript are drawn together. A Stop in the
//          middle of an answer still leaves the words that were read, marked as stopped.
// Used for: applyBackgroundStatus.ts, which useBonsaiAskOrchestration.ts feeds every status to.
// Does not: Play the back end's own side. What it answers here is what it does: a Stop that comes after the end
//           changes nothing, and the status stays "completed" (background_ask_rpc.py, abort_background_game_ai).
import { useState } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { MainTabChatTranscript } from "../../answer/transcript/MainTabChatTranscript";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const QUESTION = "How do I beat the False Knight?";
const ANSWER = "Hit the armour until it falls.\n\nThen strike the maggot inside.";
const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "At the gate" }, { id: "b", label: "Past it" }] };

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
const screen = { hook: null as unknown as Hook };
const onGeneratingSlotChange = vi.fn();

function Screen() {
  const [args] = useState<UseBonsaiAskOrchestrationArgs>(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
    unifiedInput: "",
    setUnifiedInput: () => {},
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: () => {},
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
    activeSlotIdRef: { current: "slot-a" },
    onGeneratingSlotChange,
  }));
  const hook = useBonsaiAskOrchestration(args);
  screen.hook = hook;
  /* What index.tsx hands the transcript. */
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: hook.isAsking,
          askStopped: hook.askStopped,
          isStreamingPreview: hook.isStreamingPreview,
          ollamaResponse: hook.isStreamingPreview || hook.isStreamSettling ? hook.streamDisplayText : hook.ollamaResponse,
          ollamaContext: (hook.ollamaContext ?? {}) as never,
          askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
          lastExchange: hook.lastExchange,
          transparencySnapshot: hook.lastTransparency,
          liveReplyFeedbackRating: hook.liveReplyFeedbackRating,
          strategyGuideBranches: hook.strategyGuideBranches,
          onStrategyBranchPick: hook.onStrategyBranchPick,
          onRetryLastResponse: hook.onRetryLastResponse,
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}

/** The back end with one question: still writing, with every word already out, until `finished` is set. */
const backEnd = { finished: false, stopped: false };

const pass = async (ms: number) => {
  for (let t = 0; t < ms; t += 50) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
  }
};

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  onGeneratingSlotChange.mockClear();
  Object.assign(backEnd, { finished: false, stopped: false });
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 7 }));
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(backEnd.finished
      ? { status: "completed", success: true, response: ANSWER, strategy_guide_branches: CHOICES }
      : backEnd.stopped
        ? { status: "cancelled", cancelled: true, response: "Hit the armour" }
        : { status: "pending", streaming: true, partial_response: ANSWER }),
    question: QUESTION,
    request_id: 7,
    chat_slot_id: "slot-a",
  }));
  /* A Stop after the end finds nothing to stop. */
  setRpcHandler("abort_background_game_ai", () => {
    backEnd.stopped = !backEnd.finished;
    return { ok: true };
  });
  setRpcHandler("get_input_transparency", () => ({ available: true, snapshot: turn("t", QUESTION).transparency }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

async function askAndWaitForTheWords() {
  const out = render(<Screen />);
  act(() => void screen.hook.onAskOllama(QUESTION));
  await pass(2000);
  expect(screen.hook.ollamaResponse).toBe(ANSWER);
  expect(screen.hook.isAsking).toBe(true);
  return out.container;
}

it("after the AI had finished, the screen shows a normal finished answer", async () => {
  const chat = await askAndWaitForTheWords();
  backEnd.finished = true;
  act(() => screen.hook.onCancelAsk());
  await pass(6000); // past the four seconds Stop goes on asking for

  expect(chat.textContent).not.toContain("Stopped");
  expect(chat.textContent).toContain("Then strike the maggot inside.");
  expect(chat.textContent).toContain("At the gate");
  expect(chat.textContent).toContain("Was this helpful?");
  expect(chat.textContent).toContain("Show details");
  expect([screen.hook.isAsking, screen.hook.askStopped]).toEqual([false, false]);
  expect(onGeneratingSlotChange).toHaveBeenLastCalledWith(null);
});

it("in the middle of an answer, Stop keeps what was read and marks it stopped", async () => {
  const chat = await askAndWaitForTheWords();
  act(() => screen.hook.onCancelAsk());
  expect(chat.textContent).toContain("Stopped — partial answer kept.");
  await pass(6000);

  expect(chat.textContent).toContain("Stopped — partial answer kept.");
  expect(chat.textContent).toContain("Hit the armour");
  expect(chat.textContent).not.toContain("Was this helpful?");
  expect([screen.hook.isAsking, screen.hook.askStopped]).toEqual([false, true]);
});

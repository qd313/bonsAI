// Title: Stop pressed just after the answer was finished
// Purpose: The AI had finished while its words were still typing out, and Stop came a few thousandths of a second
//          later. "Stopped — partial answer kept." then stood over the whole answer, with the choice buttons, "Was this
//          helpful?" and "Show details" gone until the panel was opened again (workshop:test-evidence/
//          plan118-T6-ONCE-MORE.json). The real Ask hook and the real transcript are drawn together. A Stop in the
//          middle of an answer still leaves the words that were read, marked as stopped.
// Used for: applyBackgroundStatus.ts, which useBonsaiAskOrchestration.ts feeds every status to.
// Does not: Play the back end's own side. What it answers here is what it does: a Stop that comes after the end
//           changes nothing, and the status stays "completed" (background_ask_rpc.py, abort_background_game_ai).
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AskScreen, askScreen as screen, pass } from "../../../test-harness/askScreen";
import { turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const QUESTION = "How do I beat the False Knight?";
const ANSWER = "Hit the armour until it falls.\n\nThen strike the maggot inside.";
const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "At the gate" }, { id: "b", label: "Past it" }] };

const onGeneratingSlotChange = vi.fn();

/** The back end with one question: still writing, with every word already out, until `finished` is set. */
const backEnd = { finished: false, stopped: false };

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
  const out = render(<AskScreen args={{ activeSlotIdRef: { current: "slot-a" }, onGeneratingSlotChange }} />);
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

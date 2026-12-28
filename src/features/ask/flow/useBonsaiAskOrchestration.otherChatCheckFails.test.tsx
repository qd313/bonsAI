// Title: A check on an answer fails while another chat is open
// Purpose: The screen asks the back end how far an answer is, and that question itself can fail. With chat B open while
//          chat A was answered, the failure was written into B and B lost its rating row. It belongs to A: B stays as it
//          was, and A says it when it is on screen again. The real Ask hook and the real transcript are drawn together.
// Used for: useBonsaiAskOrchestration.ts (onBackgroundPollError), useBackgroundGameAi.ts and useAskMountRestore.ts.
// Does not: Cover the first question the screen asks the back end when the panel opens; that one stays quiet.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AskScreen, askScreen as screen, pass } from "../../../test-harness/askScreen";
import { turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { keepChatList } from "../../chats/slots/keptChatList";

const SAVED_B = turn("saved-b", "where do I find the cube");
const QUESTION_A = "how do I beat it";
const SAID = "bonsAI stopped with an error.";

const activeSlotIdRef = { current: "slot-a" as string | null };
const onGeneratingSlotChange = vi.fn();
const onSlotAnswerFinished = vi.fn();
const args = { activeSlotIdRef, onGeneratingSlotChange, onSlotAnswerFinished };

const statusOfA = (more: Record<string, unknown>) => ({
  ...idleBackgroundStatusFixture(),
  question: QUESTION_A,
  request_id: 7,
  chat_slot_id: "slot-a",
  ...more,
});
const stillWriting = () => statusOfA({ status: "pending", streaming: true, partial_response: "Half an answer" });
const checkAnswers = (reply: () => unknown) => setRpcHandler("get_background_game_ai_status", reply);
const checksFail = () => checkAnswers(() => Promise.reject(new Error("the back end fell over")));

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  keepChatList(["slot-a", "slot-b"].map((id) => ({ id, label: id, created_at: 0, updated_at: 0 })));
  activeSlotIdRef.current = "slot-a";
  onGeneratingSlotChange.mockClear();
  onSlotAnswerFinished.mockClear();
  checkAnswers(stillWriting);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/* What a chat change does (useChatSlots): the live answer goes, the other chat's saved rows come. */
function openChatB() {
  act(() => {
    activeSlotIdRef.current = "slot-b";
    screen.hook.resetLiveAskPresentation();
    screen.hook.setAskThreadDisplayQuestion("");
    screen.hook.setAskThreadCollapsed([SAVED_B]);
    screen.hook.setExpandedTurnKey(SAVED_B.id);
    screen.hook.restoreLastExchangeFromSavedChat({ question: SAVED_B.question, answer: SAVED_B.answer });
  });
}
/* Chat A, whose saved newest question has no answer yet. */
function openChatA() {
  act(() => {
    activeSlotIdRef.current = "slot-a";
    screen.hook.resetLiveAskPresentation();
    screen.hook.setAskThreadCollapsed([]);
    screen.hook.setAskThreadDisplayQuestion(QUESTION_A);
    screen.hook.setExpandedTurnKey("live");
  });
}

function expectChatBAsItWas(chat: HTMLElement) {
  expect(chat.textContent).not.toContain(SAID);
  expect(chat.textContent).toContain("Was this helpful?");
  expect(screen.hook.lastExchange?.answer).toBe(SAVED_B.answer);
}

async function expectSaidInChatA(chat: HTMLElement) {
  openChatA();
  await pass(3000);
  expect(chat.textContent).toContain(QUESTION_A);
  expect(chat.textContent).toContain(SAID);
  expect(screen.hook.isAsking).toBe(false);
  expect(onGeneratingSlotChange).toHaveBeenLastCalledWith(null);
}

/** Chat A is being answered and chat B, finished, has been opened. */
async function inChatB() {
  const chat = render(<AskScreen args={args} />).container;
  await pass(400);
  openChatB();
  await pass(400);
  return chat;
}

describe("a check that fails while chat B is open", () => {
  it("leaves B as it was, and is said in chat A when A is opened", async () => {
    const chat = await inChatB();
    checksFail();
    await pass(4000);
    expectChatBAsItWas(chat);
    await expectSaidInChatA(chat);
  });

  it("still stands when the back end comes back knowing nothing of the question", async () => {
    const chat = await inChatB();
    checksFail();
    await pass(2000);
    checkAnswers(idleBackgroundStatusFixture);
    await pass(4000);
    expectChatBAsItWas(chat);
    await expectSaidInChatA(chat);
  });

  it("is no failure when the next check works: A's answer ends as it would have", async () => {
    const chat = await inChatB();
    checksFail();
    await pass(2000);
    checkAnswers(() => statusOfA({ status: "completed", success: true, response: "Hit it." }));
    await pass(3000);
    expectChatBAsItWas(chat);
    expect(screen.hook.isAsking).toBe(false);
    expect(onSlotAnswerFinished).toHaveBeenCalledWith("slot-a");
  });

  it("is A's also when the panel was opened on B and A has been looked after only once", async () => {
    activeSlotIdRef.current = "slot-b";
    let checks = 0;
    checkAnswers(() => (++checks === 1 ? stillWriting() : Promise.reject(new Error("the back end fell over"))));
    const chat = render(<AskScreen args={args} />).container;
    act(() => {
      screen.hook.setAskThreadCollapsed([SAVED_B]);
      screen.hook.setExpandedTurnKey(SAVED_B.id);
      screen.hook.restoreLastExchangeFromSavedChat({ question: SAVED_B.question, answer: SAVED_B.answer });
    });
    await pass(4000);
    expectChatBAsItWas(chat);
    await expectSaidInChatA(chat);
  });

  it("is A's also when A was left before the back end had taken the question", async () => {
    checkAnswers(idleBackgroundStatusFixture);
    let accept = () => {};
    setRpcHandler(
      "start_background_game_ai",
      () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 7 }))),
    );
    const chat = render(<AskScreen args={args} />).container;
    await pass(200);
    act(() => void screen.hook.onAskOllama(QUESTION_A));
    await pass(200);
    openChatB();
    checksFail();
    await act(async () => accept());
    await pass(4000);
    expectChatBAsItWas(chat);
    await expectSaidInChatA(chat);
  });
});

it("with chat A on screen, a failed check is said at once, and A is no longer counted as being written", async () => {
  const chat = render(<AskScreen args={args} />).container;
  await pass(400);
  checksFail();
  await pass(2000);
  expect(chat.textContent).toContain(SAID);
  expect(screen.hook.isAsking).toBe(false);
  expect(onGeneratingSlotChange).toHaveBeenLastCalledWith(null);
});

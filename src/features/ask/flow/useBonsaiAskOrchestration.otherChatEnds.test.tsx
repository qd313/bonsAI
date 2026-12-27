// Title: Another chat's answer ends badly, and the finished chat on screen stays as it was
// Purpose: While chat A's answer is written, a person can open chat B and read its finished answer. When A's answer
//          then failed, B lost "Was this helpful?" until it was opened again. The real Ask hook and the real transcript
//          are drawn together.
// Used for: applyBackgroundStatus.ts, which useBonsaiAskOrchestration.ts feeds every status to.
// Does not: Check what chat A shows on the way back; its failed answer is read from the saved chat. Nor that B's
//           choice buttons last while A is still being written: every check of A's progress blanks them.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AskScreen, askScreen as screen, pass } from "../../../test-harness/askScreen";
import { turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { keepChatList } from "../../chats/slots/keptChatList";

const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "At the gate" }, { id: "b", label: "Past it" }] };
const SAVED_B = turn("saved-b", "where do I find the cube");

/** What the back end says of chat A's question. */
let ofChatA: Record<string, unknown>;
const activeSlotIdRef = { current: "slot-a" as string | null };

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  keepChatList(["slot-a", "slot-b"].map((id) => ({ id, label: id, created_at: 0, updated_at: 0 })));
  activeSlotIdRef.current = "slot-a";
  ofChatA = { status: "pending", streaming: true, partial_response: "Half an answer" };
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    question: "how do I beat it",
    request_id: 7,
    chat_slot_id: "slot-a",
    ...ofChatA,
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/**
 * Chat A is being answered; then chat B, finished, is opened and its saved newest answer read in. With `endedBy`,
 * A's answer ends before the screen has asked after it again.
 */
async function openChatBWhileAIsAnswered(endedBy?: Record<string, unknown>) {
  const out = render(<AskScreen args={{ activeSlotIdRef }} />);
  await pass(400);
  /* What a chat switch does (useChatSlots). */
  act(() => {
    if (endedBy) ofChatA = endedBy;
    activeSlotIdRef.current = "slot-b";
    screen.hook.resetLiveAskPresentation();
    screen.hook.setAskThreadDisplayQuestion("");
    screen.hook.setAskThreadCollapsed([SAVED_B]);
    screen.hook.setExpandedTurnKey(SAVED_B.id);
    screen.hook.restoreLastExchangeFromSavedChat({
      question: SAVED_B.question,
      answer: SAVED_B.answer,
      strategyGuideBranches: CHOICES,
    });
  });
  await pass(1600);
  if (!endedBy) expect(screen.hook.isForeignPendingAsk).toBe(true);
  return out.container;
}

it.each([
  ["failed", { status: "failed", success: false, response: "Could not reach the AI." }],
  ["finished unsuccessfully", { status: "completed", success: false, response: "It did not work." }],
  ["broke off in a later part", { status: "cancelled", success: false, response: "The first part.", rest_missing: "lost" }],
])("chat A's answer %s: chat B keeps its rating row", async (_how, ending) => {
  const chat = await openChatBWhileAIsAnswered();
  expect(chat.textContent).toContain("Was this helpful?");
  ofChatA = ending;
  await pass(3000);

  expect(screen.hook.isAsking).toBe(false);
  expect(chat.textContent).toContain("Was this helpful?");
  expect(chat.textContent).not.toContain(ending.response);
  expect(screen.hook.lastExchange?.answer).toBe(SAVED_B.answer);
});

it("chat A fails just as chat B is opened: B's rating row and its choice buttons are there", async () => {
  const chat = await openChatBWhileAIsAnswered({ status: "failed", success: false, response: "Could not reach the AI." });
  expect(screen.hook.isAsking).toBe(false);
  expect(chat.textContent).toContain("Was this helpful?");
  expect(chat.textContent).toContain("At the gate");
});

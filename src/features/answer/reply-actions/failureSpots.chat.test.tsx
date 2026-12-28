/**
 * Title: The chat's smaller spots say what did not work, then the real error
 *
 * Purpose: Feedback, the tip, a note marked down, a new chat and the character pick: a call that times out and one
 * that throws.
 */
import { act, render, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { FAILING_WAYS, passTheTime, popUps } from "../../../test-harness/failingCalls";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { suggestRagCorpusTip } from "../../knowledge-library/suggestTipApi";
import { FailureLines } from "../../../shared/failureWords";
import { createChatSlot } from "../../chats/slots/chatSlotsApi";
import { useStartNewChat } from "../../chats/slots/useStartNewChat";
import { resetRememberedReplyFeedbackForTests, useReplyFeedbackChips } from "./useReplyFeedbackChips";

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  resetRememberedReplyFeedbackForTests();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const REPLY = { question: "how do i beat the hydra", answer: "Keep moving.", model: "m", askMode: "strategy" as const };

const feedback = () =>
  renderHook(() =>
    useReplyFeedbackChips({
      lastExchange: REPLY,
      lastRequestId: 1,
      askMode: "strategy",
      setUnifiedInput: () => {},
      pendingReplyFollowUpRef: { current: null },
    } as never),
  );

describe.each(FAILING_WAYS)("a call that $way", ({ handler, error }) => {
  it("a thumb that is not saved", async () => {
    setRpcHandler("save_ask_feedback", handler);
    const { result } = feedback();
    act(() => void result.current.onReplyFeedback("up"));
    await passTheTime();
    expect(popUps()).toEqual([expect.objectContaining({ title: "Your feedback was not saved" })]);
    expect(popUps()[0]?.body).toMatch(error);
  });

  it("a follow-up chip that is not saved: the line under the answer", async () => {
    setRpcHandler("save_ask_feedback", handler);
    const { result } = feedback();
    act(() => void result.current.onReplyMicroAction("too_long" as never));
    await passTheTime();
    const [plain, real] = String(result.current.liveReplyChipError).split("\n\n");
    expect(plain).toBe("Your feedback was not saved.");
    expect(real).toMatch(error);
  });

  it("a tip that is not saved: plain words, then the real error", async () => {
    setRpcHandler("suggest_rag_corpus_tip", handler);
    const saving = suggestRagCorpusTip({ question: "q", answer: "a", appId: "1", appName: "g", kind: "mechanic" });
    await passTheTime();
    const out = await saving;
    const [plain, real] = (out.ok ? "" : out.error).split("\n\n");
    expect(plain).toBe("Could not save the tip.");
    expect(real).toMatch(error);
    const drawn = render(<FailureLines text={`${plain}\n\n${real}`} />);
    expect(drawn.container.querySelector(".bonsai-real-error")?.textContent).toBe(real);
  });

  it("a new chat that is not made", async () => {
    setRpcHandler("create_chat_slot", handler);
    const { result } = renderHook(() =>
      useStartNewChat({ chats: [], createSlot: () => createChatSlot({}), deleteSlot: async () => true }),
    );
    act(() => void result.current(null));
    await passTheTime();
    expect(popUps()).toEqual([expect.objectContaining({ title: "The new chat could not be made" })]);
    expect(popUps()[0]?.body).toMatch(error);
  });
});

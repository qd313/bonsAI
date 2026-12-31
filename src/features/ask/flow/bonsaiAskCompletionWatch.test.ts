import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { toaster } from "@decky/api";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { setRpcHandler, resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { dismissPhaseToast } from "../../answer/notices/bonsaiPhaseToast";
import {
  getAskCompletionWatchSeq,
  startAskCompletionWatch,
  stopAskCompletionWatch,
} from "./bonsaiAskCompletionWatch";
import { resetReplySurfaceState, setReplySurfaceVisible } from "../../answer/notices/bonsaiReplySurface";
import { resetReplyReadyToastState } from "../../answer/notices/bonsaiReplyReadyToast";

function idleStatus(): BackgroundRequestStatus {
  return {
    status: "idle",
    request_id: null,
    question: "",
    app_id: "",
    app_context: "none",
    success: null,
    response: "",
    applied: null,
    elapsed_seconds: 0,
    error: null,
    started_at: null,
    completed_at: null,
  };
}

/* The back end's own sentence for a dropped answer. On a failure it fills `response` and `error` alike. */
const TECHNICAL =
  "Ollama stream ended before completion for model 'gemma4:e2b-it-qat'. Partial output was not used as the final answer.";

/** A later part of a long answer failed: ends like a Stop, with `rest_missing` saying why. */
const SOME_ARRIVED: Partial<BackgroundRequestStatus> = {
  status: "cancelled",
  success: false,
  cancelled: true,
  response: "The first part of the answer.",
  error: TECHNICAL,
  rest_missing: "lost",
  kept_in_chat: true,
};

/** The first part failed, or the whole call did: nothing is kept. */
const NOTHING_ARRIVED: Partial<BackgroundRequestStatus> = {
  status: "failed",
  success: false,
  cancelled: false,
  response: TECHNICAL,
  error: TECHNICAL,
  rest_missing: null,
};

/** A Stop: the same "cancelled", with no error and no `rest_missing`. */
const STOPPED: Partial<BackgroundRequestStatus> = {
  status: "cancelled",
  success: false,
  cancelled: true,
  response: "The first part of the answer.",
  error: null,
  rest_missing: null,
};

function ended(overrides: Partial<BackgroundRequestStatus>): BackgroundRequestStatus {
  return { ...idleStatus(), request_id: 11, question: "hi", chat_slot_id: "chat-1", ...overrides };
}

/** Run one watch against whatever the status call now answers. */
async function watchOnce(): Promise<void> {
  startAskCompletionWatch();
  await vi.runOnlyPendingTimersAsync();
}

function popUps(): [unknown, unknown][] {
  return vi.mocked(toaster.toast).mock.calls.map(([data]) => [data.title, data.body]);
}

const SOME_WORDS = ["The answer stopped early", "The part that arrived is kept in the chat."];
const NOTHING_WORDS = ["The answer did not come through", "Open bonsAI to ask again."];
const NOT_KEPT_WORDS = ["The answer stopped early", "Open bonsAI to ask again."];
const UNKNOWN_WORDS = ["bonsAI lost track of your answer", "It may still arrive. Open bonsAI to look."];

describe("bonsaiAskCompletionWatch", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    setReplySurfaceVisible(false);
    setRpcHandler("get_background_game_ai_status", () => idleStatus());
  });

  afterEach(() => {
    stopAskCompletionWatch();
    dismissPhaseToast();
    resetReplySurfaceState();
    resetReplyReadyToastState();
    resetFakeDeckyRpc();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it("toasts on completed status after polling", async () => {
    let polls = 0;
    setRpcHandler("get_background_game_ai_status", () => {
      polls += 1;
      if (polls < 2) {
        return { ...idleStatus(), status: "pending", request_id: 9, question: "hi" };
      }
      return {
        ...idleStatus(),
        status: "completed",
        request_id: 9,
        success: true,
        response: "done",
        question: "hi",
      };
    });

    const seqBefore = getAskCompletionWatchSeq();
    startAskCompletionWatch();
    await vi.runOnlyPendingTimersAsync();
    await vi.runOnlyPendingTimersAsync();

    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "done", body: "Tap to open" }),
    );
    expect(getAskCompletionWatchSeq()).toBeGreaterThan(seqBefore);
  });

  it("stops without toast on cancelled status", async () => {
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleStatus(),
      status: "cancelled",
      request_id: 3,
      question: "hi",
    }));

    startAskCompletionWatch();
    await vi.runOnlyPendingTimersAsync();

    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it("says the part that arrived is kept when a later part of a long answer failed", async () => {
    setRpcHandler("get_background_game_ai_status", () => ended(SOME_ARRIVED));
    await watchOnce();
    expect(popUps()).toEqual([SOME_WORDS]);
  });

  it("does not say kept when the part that arrived did not get into a chat", async () => {
    setRpcHandler("get_background_game_ai_status", () => ended({ ...SOME_ARRIVED, kept_in_chat: false }));
    await watchOnce();
    expect(popUps()).toEqual([NOT_KEPT_WORDS]);
  });

  it("says the answer did not come through when nothing of it is kept", async () => {
    setRpcHandler("get_background_game_ai_status", () => ended(NOTHING_ARRIVED));
    await watchOnce();
    expect(popUps()).toEqual([NOTHING_WORDS]);
  });

  it("says it lost track when the plugin cannot ask how the answer is going", async () => {
    setRpcHandler("get_background_game_ai_status", () => {
      throw new Error("RPC timeout after 15000ms: get_background_game_ai_status");
    });
    await watchOnce();
    expect(popUps()).toEqual([UNKNOWN_WORDS]);
  });

  it("shows the broke-off pop-up once for one answer", async () => {
    setRpcHandler("get_background_game_ai_status", () => ended(SOME_ARRIVED));
    await watchOnce();
    await watchOnce();
    expect(popUps()).toEqual([SOME_WORDS]);
  });

  it.each([
    ["some arrived", () => ended(SOME_ARRIVED)],
    ["nothing arrived", () => ended(NOTHING_ARRIVED)],
    [
      "not known",
      () => {
        throw new Error("RPC timeout");
      },
    ],
  ])("shows no pop-up while the panel is open (%s)", async (_case, answer) => {
    setReplySurfaceVisible(true);
    setRpcHandler("get_background_game_ai_status", answer);
    await watchOnce();
    expect(popUps()).toEqual([]);
  });

  it("shows no pop-up for an answer somebody stopped, words and all", async () => {
    setRpcHandler("get_background_game_ai_status", () => ended(STOPPED));
    await watchOnce();
    expect(popUps()).toEqual([]);
  });

  it("tells of an offer found in place of an answer, and stops watching", async () => {
    let polls = 0;
    const wish = { kind: "change" as const, setting: "textSize", value: "Large" };
    setRpcHandler("get_background_game_ai_status", () => {
      polls += 1;
      return ended({ status: "setting_offer", request_id: 12, setting_offer: { wish, chat_id: "chat-1", chat_gone: false } });
    });
    await watchOnce();
    await vi.runOnlyPendingTimersAsync();
    expect(popUps().map(([title]) => title)).toEqual(["Change Text size to Large?"]);
    expect(polls).toBe(1);
  });

  it("stopAskCompletionWatch invalidates in-flight polls", async () => {
    let polls = 0;
    setRpcHandler("get_background_game_ai_status", () => {
      polls += 1;
      return { ...idleStatus(), status: "pending", request_id: 1, question: "q" };
    });

    startAskCompletionWatch();
    stopAskCompletionWatch();
    await vi.runOnlyPendingTimersAsync();

    expect(polls).toBeLessThanOrEqual(1);
  });
});

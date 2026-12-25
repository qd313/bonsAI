/**
 * Title: A question asked again, and a choice under an answer, keep the way that answer was asked
 * Purpose: With Quick chosen, a suggestion can be asked on Auto once. The arrow beside it, "Ask anyway" and a choice
 *          button under its answer then go on Auto too, so its steps come. "Too short" goes on Auto, once, because the
 *          length of Quick would win over it.
 * Used for: useBonsaiAskOrchestration.ts, answerWay.ts, useStrategyBranchActions.ts, chatSlotTurns.ts.
 * Does not: Test what Auto or Quick makes of a question; tests/test_answer_plan_whole_ask.py does.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { isQuickAnswer, readAnswerWay, wayAskedWith } from "./answerWay";
import { lastExchangeFromSavedTurn, turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const BOSS = "Help me beat this boss or encounter";
const PLAN = { auto: { control: "auto", length: "balanced" }, quick: { control: "quick", length: "glance" } };
const NOBODY = { attachments: null, askMode: null, rawQuestion: "", shownAs: "" };

let status: Record<string, unknown> = {};
beforeEach(() => {
  resetFakeDeckyRpc();
  status = {};
  let n = 0;
  setRpcHandler("start_background_game_ai", (p) => {
    status = { status: "pending", question: (p as { question: string }).question, request_id: (n += 1) };
    return { accepted: true, status: "pending", request_id: n };
  });
  setRpcHandler("get_background_game_ai_status", () => ({ ...idleBackgroundStatusFixture(), ...status }));
});

function draw() {
  const args = {
    desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: false, askMode: "auto", answerControl: "quick",
    unifiedInput: "", setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null, setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null }, unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(), saveIp: vi.fn(),
  } as unknown as UseBonsaiAskOrchestrationArgs;
  const { result, rerender } = renderHook((p: { box: string }) => useBonsaiAskOrchestration({ ...args, unifiedInput: p.box }), {
    initialProps: { box: "" },
  });
  const ways = () =>
    getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { answer_control?: string }).answer_control);
  const press = async (what: () => unknown) => {
    const before = ways().length;
    await act(async () => {
      void what();
      await vi.waitFor(() => expect(ways()).toHaveLength(before + 1));
    });
    return ways().at(-1);
  };
  const answered = async (control: "auto" | "quick", over: Record<string, unknown> = {}) => {
    Object.assign(status, { status: "completed", success: true, response: "Hit him.", answer_plan: PLAN[control], ...over });
    for (let i = 0; i < 160 && result.current.isAsking; i += 1) await act(async () => void (await new Promise((r) => setTimeout(r, 50))));
    expect(result.current.isAsking).toBe(false);
  };
  return { hook: () => result.current, press, answered, type: (box: string) => rerender({ box }) };
}

describe("with Quick chosen, under an answer that was asked on Auto once", () => {
  it("the arrow asks it on Auto again, also after a Stop", async () => {
    const s = draw();
    expect(await s.press(() => s.hook().onAskOllama(BOSS, { answerControl: "auto" }))).toBe("auto");
    await s.answered("auto");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("auto");
    await act(async () => s.hook().onCancelAsk());
    expect(await s.press(() => s.hook().onAskOllama(BOSS, { keepQuestionBox: true }))).toBe("auto");
  });

  it("Ask anyway asks it on Auto", async () => {
    const s = draw();
    await s.press(() => s.hook().onAskOllama(BOSS, { answerControl: "auto" }));
    await s.answered("auto", { success: false, response: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." });
    expect(await s.press(() => s.hook().onAskOllama(BOSS, { keepQuestionBox: true }))).toBe("auto");
  });

  it("a choice button goes on Auto, and the next typed question is Quick", async () => {
    const s = draw();
    await s.press(() => s.hook().onAskOllama(BOSS, { answerControl: "auto" }));
    await s.answered("auto");
    expect(await s.press(() => s.hook().onStrategyBranchPick({ id: "a", label: "The gate" }))).toBe("auto");
    await s.answered("auto");
    s.type("what next");
    expect(await s.press(() => s.hook().onAskOllama())).toBe("quick");
  });
});

describe("under a Quick answer", () => {
  it.each([["too_short", "auto"], ["too_long", "quick"]] as const)("%s is asked as %s, and only that once", async (chip, way) => {
    const s = draw();
    await s.press(() => s.hook().onAskOllama(BOSS));
    await s.answered("quick");
    await act(async () => void (await s.hook().onReplyMicroAction(chip)));
    s.type("Expand the answer. Original question: ...");
    expect(await s.press(() => s.hook().onAskOllama())).toBe(way);
    await s.answered(way);
    s.type("what next");
    expect(await s.press(() => s.hook().onAskOllama())).toBe("quick");
  });

  it("the arrow stays Quick", async () => {
    const s = draw();
    await s.press(() => s.hook().onAskOllama(BOSS));
    await s.answered("quick");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("quick");
  });
});

describe("the way read back from a saved chat", () => {
  const { collapsed } = turnsToCollapsedTurns([
    { id: "q1", role: "user", text: BOSS },
    { id: "a1", role: "assistant", text: "Hit him.", answer_plan: PLAN.auto },
    { id: "q2", role: "user", text: "[Strategy follow-up] I'm at: The gate.", display_text: "I'm at: The gate" },
    { id: "a2", role: "assistant", text: "Go left.", answer_plan: PLAN.quick },
    { id: "q3", role: "user", text: "an old one" },
    { id: "a3", role: "assistant", text: "Yes." },
  ]);

  it("is on the turn and on the exchange, and is found by either wording of the question", () => {
    expect(collapsed.map((t) => t.way?.control)).toEqual(["auto", "quick", undefined]);
    expect(lastExchangeFromSavedTurn(collapsed[0])?.way).toEqual(PLAN.auto);
    expect([BOSS, "I'm at: The gate", "an old one", "never asked"].map((q) => wayAskedWith(q, NOBODY, collapsed))).toEqual(["auto", "quick", undefined, undefined]);
  });

  it("a damaged or older plan is no way at all, and only the short answer is a Quick one", () => {
    for (const odd of [null, "quick", {}, { control: "deep", length: "balanced" }, { control: "quick" }]) expect(readAnswerWay(odd)).toBeUndefined();
    expect([PLAN.quick, PLAN.auto, { control: "quick", length: "detailed" }, null].map((p) => isQuickAnswer(readAnswerWay(p)))).toEqual([true, false, false, false]);
  });
});

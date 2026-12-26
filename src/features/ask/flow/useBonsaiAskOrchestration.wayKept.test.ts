/**
 * Title: A question asked again keeps a way that was picked for it alone, and else follows the choice of now
 * Purpose: With Quick chosen, a suggestion can be asked on Auto once. The arrow beside it, "Ask anyway" and a choice
 *          button under its answer then go on Auto too, so its steps come. "Too short" goes on Auto, once, because the
 *          length of Quick would win over it. An answer asked with the saved choice binds nothing: what the person
 *          picked last wins, both ways round.
 * Used for: useBonsaiAskOrchestration.ts, answerWay.ts, useStrategyBranchActions.ts, chatSlotTurns.ts.
 * Does not: Test what Auto or Quick makes of a question; tests/test_answer_plan_whole_ask.py does.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { hasMoreToTell, readAnswerWay, wayAskedWith } from "./answerWay";
import { lastExchangeFromSavedTurn, turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const BOSS = "Help me beat this boss or encounter";
const PLAN = { auto: { control: "auto", length: "balanced", this_once: true }, quick: { control: "quick", length: "glance" } };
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

function draw(chosen: "auto" | "quick" = "quick") {
  const args = {
    desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: false, askMode: "auto",
    unifiedInput: "", setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null, setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null }, unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(), saveIp: vi.fn(),
  } as unknown as UseBonsaiAskOrchestrationArgs;
  const { result, rerender } = renderHook((p: { box: string; now: "auto" | "quick" }) => useBonsaiAskOrchestration({ ...args, unifiedInput: p.box, answerControl: p.now }), {
    initialProps: { box: "", now: chosen },
  });
  const ways = () =>
    getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { answer_control?: string }).answer_control);
  const marks = () =>
    getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { answer_control_once?: boolean }).answer_control_once);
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
  return { hook: () => result.current, press, answered, type: (box: string) => rerender({ box, now: chosen }), pick: (now: "auto" | "quick") => rerender({ box: "", now }), marks };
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

  it("the arrow stays Quick while Quick is chosen", async () => {
    const s = draw();
    await s.press(() => s.hook().onAskOllama(BOSS));
    await s.answered("quick");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("quick");
    expect(s.marks()).toEqual([undefined, undefined]);
  });
});

describe("what the person picked last wins", () => {
  it.each([["quick", "auto"], ["auto", "quick"]] as const)("an answer given on the choice of %s, then a switch to %s", async (then, now) => {
    const s = draw(then);
    const plan = { answer_plan: { ...PLAN[then], this_once: false } };
    await s.press(() => s.hook().onAskOllama(BOSS));
    await s.answered(then, plan);
    s.pick(now);
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe(now);
    await s.answered(now, plan);
    expect(await s.press(() => s.hook().onAskOllama(BOSS, { keepQuestionBox: true }))).toBe(now); // "Ask anyway"
    await s.answered(now, plan);
    expect(await s.press(() => s.hook().onStrategyBranchPick({ id: "a", label: "The gate" }))).toBe(now);
  });

  it("also over a suggestion that wanted Auto while Auto was the choice anyway", async () => {
    const s = draw("auto");
    await s.press(() => s.hook().onAskOllama(BOSS, { answerControl: "auto" }));
    expect(s.marks()).toEqual([undefined]);
    await s.answered("auto", { answer_plan: { ...PLAN.auto, this_once: false } });
    s.pick("quick");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("quick");
  });

  it("also over Too short while Auto was the choice", async () => {
    const s = draw("auto");
    await s.press(() => s.hook().onAskOllama(BOSS));
    await s.answered("auto", { answer_plan: { ...PLAN.auto, this_once: false } });
    await act(async () => void (await s.hook().onReplyMicroAction("too_short")));
    s.type("Expand the answer. Original question: ...");
    expect(await s.press(() => s.hook().onAskOllama())).toBe("auto");
    expect(s.marks()).toEqual([undefined, undefined]);
    await s.answered("auto", { answer_plan: { ...PLAN.auto, this_once: false } });
    s.pick("quick");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("quick");
  });

  it("but not over a way that was picked for that question alone, and that way is marked as such", async () => {
    const s = draw("quick");
    await s.press(() => s.hook().onAskOllama(BOSS, { answerControl: "auto" }));
    await s.answered("auto");
    s.pick("quick");
    expect(await s.press(() => s.hook().onRetryLastResponse())).toBe("auto");
    expect(s.marks()).toEqual([true, true]);
  });
});

describe("the way read back from a saved chat", () => {
  const { collapsed } = turnsToCollapsedTurns([
    { id: "q1", role: "user", text: BOSS },
    { id: "a1", role: "assistant", text: "Hit him.", answer_plan: PLAN.auto },
    { id: "q2", role: "user", text: "[Strategy follow-up] I'm at: The gate.", display_text: "I'm at: The gate" },
    { id: "a2", role: "assistant", text: "Go left.", answer_plan: PLAN.quick },
    { id: "q3", role: "user", text: "an old one" },
    { id: "a3", role: "assistant", text: "Yes.", answer_plan: { control: "auto", length: "balanced" } },
  ]);

  it("is on the turn and on the exchange, and only one with the mark is kept for asking again", () => {
    expect(collapsed.map((t) => t.way?.control)).toEqual(["auto", "quick", "auto"]);
    expect(lastExchangeFromSavedTurn(collapsed[0])?.way).toEqual({ control: "auto", length: "balanced", thisOnce: true });
    expect([BOSS, "I'm at: The gate", "an old one", "never asked"].map((q) => wayAskedWith(q, NOBODY, collapsed))).toEqual(["auto", undefined, undefined, undefined]);
  });

  it("a damaged or older plan is no way at all, and a Quick answer to small talk has no more to tell", () => {
    for (const odd of [null, "quick", {}, { control: "deep", length: "balanced" }, { control: "quick" }]) expect(readAnswerWay(odd)).toBeUndefined();
    expect([PLAN.quick, PLAN.auto, { control: "quick", length: "detailed" }, { ...PLAN.quick, small_talk: true }, null].map((p) => hasMoreToTell(readAnswerWay(p)))).toEqual([true, false, false, false, false]);
  });
});

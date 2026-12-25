/**
 * Title: What a question carries about how to answer it
 * Purpose: A screen that sets none of the three newer values sends exactly the fields it sent before. Each value
 *          that is set goes along under the name the back end reads, and nothing else changes.
 * Used for: useBonsaiAskOrchestration.ts, answerControlFields.ts.
 * Does not: Test what the back end does with them; tests/test_answer_plan_whole_ask.py does.
 */
import { renderHook, act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "./useBonsaiAskOrchestration";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";

const QUESTION = "How do I get True Hunter?";
const TRUE_HUNTER = { name: "True Hunter", description: "Complete the Hunter's Journal" };

async function sentWith(extra: Partial<UseBonsaiAskOrchestrationArgs>): Promise<Record<string, unknown>> {
  const args: UseBonsaiAskOrchestrationArgs = {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "auto",
    unifiedInput: QUESTION,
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
    ...extra,
  };
  const { result, unmount } = renderHook(() => useBonsaiAskOrchestration(args));
  await act(async () => {
    await result.current.onAskOllama();
  });
  unmount();
  const call = getRpcCallLog().find((c) => c.method === "start_background_game_ai");
  return call!.args[0] as Record<string, unknown>;
}

describe("the answer control fields of a question", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
    setRpcHandler("start_background_game_ai", () => ({ accepted: false, status: "invalid", response: "" }));
  });

  it("nothing set: the question is sent exactly as before", async () => {
    expect(await sentWith({})).toEqual({
      question: QUESTION,
      PcIp: "127.0.0.1:11434",
      appId: "570",
      appName: "Dota 2",
      attachments: [],
      ask_mode: "auto",
      spoiler_consent: false,
    });
  });

  it("no yes to thinking and no achievement: neither name is in the question", async () => {
    const sent = await sentWith({ thinkingOk: false, achievementForQuestion: () => null });
    expect(Object.keys(sent)).not.toContain("thinking_ok");
    expect(Object.keys(sent)).not.toContain("achievement");
    expect(Object.keys(sent)).not.toContain("answer_control");
  });

  it.each(["auto", "quick", "deep"] as const)("%s goes along, with the yes and the achievement", async (answerControl) => {
    const achievementForQuestion = vi.fn(() => TRUE_HUNTER);
    const sent = await sentWith({ answerControl, thinkingOk: true, achievementForQuestion });
    expect(sent).toMatchObject({ answer_control: answerControl, thinking_ok: true, achievement: TRUE_HUNTER });
    expect(achievementForQuestion).toHaveBeenCalledWith(QUESTION);
  });
});

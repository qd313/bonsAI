/**
 * Title: A list of steps stays with the answer it came with
 *
 * Purpose: There is one saved list per game. Pin that another chat's list, or an older answer's, is neither drawn under the
 * newest answer nor sent with its choice buttons, that the answer's own list is, and that a list saved by 0.6.0, which
 * names no chat and no answer, is drawn and sent as before. The real Ask hook and the real transcript are drawn together.
 *
 * Used for: strategyChecklist.ts (`checklistIsOfAnotherAnswer`), MainTabChatTranscript.tsx, useBonsaiAskOrchestration.ts.
 *
 * Does not: Save or tick a step (strategyChecklistReopen.test.ts does).
 */
import { act, cleanup, render, waitFor } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import type { AskThreadCollapsedTurn } from "../../types/bonsaiUi";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../ask/flow/useBonsaiAskOrchestration";
import { checklistIsOfAnotherAnswer } from "./strategyChecklist";

const HADES = "1145360";
/** One game's list exactly as 0.6.0 writes it (its strategy_checklist_session_service.py), and as the back end hands it over. */
const FROM_0_6_0 = {
  app_name: "Hades",
  title: "Beat the Bone Hydra",
  items: [{ id: "1", label: "Keep moving" }, { id: "2", label: "Take the heads one at a time" }],
  checked_ids: ["1"],
  updated_at: 1791000000,
};
const saved = (chat_slot_id: string, turn_id: string) => ({ ...FROM_0_6_0, chat_slot_id, turn_id });
const answered = (id: string): AskThreadCollapsedTurn => ({ ...turn(id, id), answerId: `${id}-answer` });

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
let hook: Hook;
let args: UseBonsaiAskOrchestrationArgs;
function Screen() {
  hook = useBonsaiAskOrchestration(args);
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          askMode: "strategy", activeChatSlotId: "here", isAsking: hook.isAsking, askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
          strategyChecklist: hook.strategyChecklist, onStrategyChecklistToggle: hook.onStrategyChecklistToggle,
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}
/** The panel opened on chat "here" (questions "a", then "b"), with this list in the game's saved file. */
async function open(list: object) {
  setRpcHandler("get_strategy_checklist_session", (appId: unknown) => ({ app_id: String(appId), ...list }));
  render(<Screen />);
  await waitFor(() => expect(hook.strategyChecklist).not.toBeNull());
  act(() => {
    hook.setAskThreadCollapsed([answered("a"), answered("b")]);
    hook.setExpandedTurnKey("b");
  });
}
const drawn = () => (document.body.textContent ?? "").includes(FROM_0_6_0.title);
async function sentTicks() {
  await act(async () => void (await hook.onAskOllama("[Strategy follow-up] Still stuck on the Bone Hydra.", { threadQuestionDisplay: "Still stuck", keepQuestionBox: true })));
  const start = getRpcCallLog().find((c) => c.method === "start_background_game_ai")!.args[0] as { strategy_checklist_state?: { checked_ids: string[] } };
  return start.strategy_checklist_state?.checked_ids;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: Number(HADES), display_name: "Hades" };
  setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 7, ask_mode: "strategy" }));
  args = {
    desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: false, askMode: "strategy",
    unifiedInput: "", setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null, setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined),
    unifiedInputFieldLayerRef: { current: null }, unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(),
    saveIp: vi.fn(), useLocalKnowledgeBase: false, activeSlotIdRef: { current: "here" },
  } as unknown as UseBonsaiAskOrchestrationArgs;
});
afterEach(() => {
  cleanup();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
});

describe("the saved list of the running game", () => {
  it.each<[string, object, boolean]>([
    ["one saved by 0.6.0", FROM_0_6_0, true],
    ["the newest answer's own", saved("here", "b-answer"), true],
    ["another chat's", saved("other", "x-answer"), false],
    ["an older answer's", saved("here", "a-answer"), false],
  ])("%s: drawn and sent as it should be", async (_l, list, belongs) => {
    await open(list);
    expect(drawn()).toBe(belongs);
    expect(await sentTicks()).toEqual(belongs ? ["1"] : undefined);
  });
});

describe("checklistIsOfAnotherAnswer", () => {
  const list = { title: "t", items: [], chatSlotId: "here", turnId: "c-answer" };
  it("an answer that has just finished and is not read back yet keeps the list it brought", () => {
    expect(checklistIsOfAnotherAnswer(list, "here", [answered("a")], true)).toBe(false);
    expect(checklistIsOfAnotherAnswer({ ...list, turnId: "a-answer" }, "here", [answered("a")], true)).toBe(true);
  });

  it("a newest turn whose answer has no id yet holds nothing back, and a chat that is not saved holds a named list back", () => {
    expect(checklistIsOfAnotherAnswer(list, "here", [turn("m", "m")], false)).toBe(false);
    expect(checklistIsOfAnotherAnswer(list, null, [], true)).toBe(true);
  });
});

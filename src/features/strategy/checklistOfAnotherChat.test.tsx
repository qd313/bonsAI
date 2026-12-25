/**
 * Title: A list of steps stays in the chat it came with
 *
 * Purpose: There is one saved list per game. Pin that another chat's list is not drawn, not sent with a choice button, and
 * gives none of its ticks to a new list. That a half-ticked list saved by 0.6.0 is still there after the update, when the
 * panel stands on Auto or Quick, and never under an answer that was not Strategy or was about another game. Within its own chat a list stays, also under a later answer that brought none,
 * and one saved by 0.6.0, which names no chat, is drawn, sent and carried over as before. The real Ask hook and the real
 * transcript are drawn together.
 *
 * Used for: strategyChecklist.ts, MainTabChatTranscript.tsx, useBonsaiAskOrchestration.ts.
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
import type { ChatSlotTurn } from "../chats/slots/chatSlotsApi";
import { lastExchangeFromSavedTurn, turnsToCollapsedTurns } from "../chats/slots/chatSlotTurns";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../ask/flow/useBonsaiAskOrchestration";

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
const answered = (id: string): AskThreadCollapsedTurn => ({ ...turn(id, id), answerId: `${id}-answer`, appId: HADES });

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
let hook: Hook;
let args: UseBonsaiAskOrchestrationArgs;
function Screen() {
  hook = useBonsaiAskOrchestration(args);
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          askMode: args.askMode, lastExchange: hook.lastExchange, activeChatSlotId: "here", isAsking: hook.isAsking, askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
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
    ["an older answer's of this chat", saved("here", "a-answer"), true],
  ])("%s: drawn and sent as it should be", async (_l, list, belongs) => {
    await open(list);
    expect(drawn()).toBe(belongs);
    expect(await sentTicks()).toEqual(belongs ? ["1"] : undefined);
  });
});

/** A question and its answer exactly as 0.6.0 saves them; the only word on the mode is in the spoiler chip's own lines. */
function chatFrom060(question: string, mode: "strategy" | "speed", appId: string) {
  const at = { request_id: 1, app_id: appId, app_name: "", asked_entity: "", spoiler_consent: false, display_text: "", attachment_refs: [], created_at: 1791000000 };
  const chip = {
    id: "spoiler_risk", rank: 2, label: "Spoiler risk: high", attached: true, tier_class: "",
    body: {
      title: "Spoiler likelihood estimate", paths: [],
      bullets: ["Estimated band: high", `Ask mode: ${mode}`, "Title profile: protect_progression", "Transparency only \u2014 does not change spoiler masking."],
    },
  };
  const transparency = { route: "ollama", success: true, context_chips: [chip], overflow_skips: [], kb_attached_notes: [] };
  return turnsToCollapsedTurns([
    { ...at, id: "q", role: "user", text: question, transparency: null },
    { ...at, id: "a", role: "assistant", text: "Keep moving.", transparency },
  ] as unknown as ChatSlotTurn[]).collapsed;
}

describe.each(["auto", "quick"] as const)("after the update from 0.6.0, with the panel on %s", (answerControl) => {
  it.each<[string, string, "strategy" | "speed", string, boolean]>([
    ["a choice button's answer", "[Strategy follow-up] I'm at: the second head.", "strategy", HADES, true],
    ["a first answer that brought the list itself", "How do I beat the Bone Hydra?", "strategy", HADES, true],
    ["a Speed answer", "How do I beat the Bone Hydra?", "speed", HADES, false],
    ["a Strategy answer about another game", "[Strategy follow-up] I'm at: the Mantis Lords.", "strategy", "367520", false],
  ])("%s", async (_l, question, mode, appId, drawnThere) => {
    args = { ...args, askMode: "auto", answerControl };
    await open(FROM_0_6_0);
    const turns = chatFrom060(question, mode, appId);
    act(() => {
      hook.setAskThreadCollapsed(turns);
      hook.setExpandedTurnKey("q");
      hook.setLastExchange(lastExchangeFromSavedTurn(turns[0]));
    });
    expect(drawn()).toBe(drawnThere);
    expect(document.querySelectorAll('[role="checkbox"][aria-checked="true"]')).toHaveLength(drawnThere ? 1 : 0);
    if (appId !== HADES) expect(await sentTicks()).toBeUndefined();
    else if (drawnThere) expect(await sentTicks()).toEqual(["1"]);
  });
});

describe("a new list that a choice button's answer brings", () => {
  it.each<[string, object, string[]]>([
    ["takes no tick from another chat's list", saved("other", "x-answer"), []],
    ["keeps the ticks of this chat's list", saved("here", "a-answer"), ["1"]],
    ["keeps the ticks of a list saved by 0.6.0", FROM_0_6_0, ["1"]],
  ])("%s", async (_l, list, ticked) => {
    await open(list);
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(), status: "completed", success: true, request_id: 7, question: "q", response: "Try this.", ask_mode: "strategy",
      app_id: HADES, app_name: "Hades", chat_slot_id: "here", turn_id: "c-answer",
      strategy_checklist: { title: "A new way", items: [{ id: "1", label: "Bring the bow" }, { id: "2", label: "Stay far away" }] },
    }));
    await sentTicks();
    await waitFor(() => expect(hook.strategyChecklist?.title).toBe("A new way"), { timeout: 4000 });
    expect(hook.strategyChecklist?.checkedIds).toEqual(ticked);
  });
});

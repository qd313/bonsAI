/**
 * Title: After a story question, the buttons are about the game
 * Purpose: Pin the picked design of mock-up board 17, tab 1, option B: with a game running and a
 *          question whose words name no topic, the first two buttons are about playing the game, the
 *          third asks how well it runs on the Deck, and after that the row goes on as before.
 * Used for: the Ask hook's after-answer reseed, through to what the chip row deals.
 * Solves: "Who is Wheatley?" was answered about the story and the buttons then offered frame rate
 *         and battery settings, because a question with no topic word took the general set.
 */
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Router } from "@decky/ui";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../ask/flow/useBonsaiAskOrchestration";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import { setSessionRagCarouselCandidates } from "./composePresetSeedsWithSessionRag";
import { nextSlotPreset, startSlotRotation } from "./presetSlotRotation";
import type { PresetPrompt } from "./presets";

/** The ready-made buttons about playing a game. "How do I get steps for a boss?" is about the plugin. */
const GAME_BUTTONS = [
  "What's ahead (without spoilers)?",
  "How do I get past this part?",
  "I'm stuck — what should I try next?",
  "Help me beat this boss or encounter",
];
const RUNS = "How well does this game run on Deck?";

const router = Router as { MainRunningApp: unknown };
const originalApp = router.MainRunningApp;

function args(useLocalKnowledgeBase: boolean): UseBonsaiAskOrchestrationArgs {
  return {
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
    unifiedInput: "",
    setUnifiedInput: () => undefined,
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: () => undefined,
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => undefined,
    saveIp: () => undefined,
    useLocalKnowledgeBase,
  };
}

/** The buttons as they stand once an answer to `question` has finished. */
async function buttonsAfter(question: string, notes?: { names: string[]; closest: number }): Promise<PresetPrompt[]> {
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    status: "completed",
    success: true,
    request_id: 7,
    question,
    response: "Wheatley is a small robot.",
    app_id: "620",
    app_context: "active",
    app_name: "Portal 2",
  }));
  setRpcHandler("get_session_rag_chip_candidates", () => ({
    ok: true,
    closest_count: notes?.closest ?? 0,
    candidates: (notes?.names ?? []).map((text) => ({
      text,
      category: "strategy",
      domain: "strategy",
      prefer_ask_mode: "strategy",
    })),
  }));
  const hook = renderHook(() => useBonsaiAskOrchestration(args(notes !== undefined)));
  await act(async () => {
    for (let i = 0; i < 30; i += 1) await Promise.resolve();
  });
  const shown = hook.result.current.suggestedPrompts;
  hook.unmount();
  return shown;
}

/** What the row deals: the buttons it opens with, then the ones the next changes bring. */
function dealt(seeds: PresetPrompt[], slots: number, changes: number): string[] {
  const start = startSlotRotation(seeds, slots);
  const onScreen = [...start.first];
  const order = onScreen.map((p) => p.text);
  let rotation = start.rotation;
  for (let i = 0; i < changes; i += 1) {
    const slot = i % slots;
    const step = nextSlotPreset(onScreen[slot]!, new Set(onScreen.map((p) => p.text)), rotation);
    rotation = step.rotation;
    onScreen[slot] = step.next;
    order.push(step.next.text);
  }
  return order;
}

const NOTES = ["What should I know about Gels?", "What should I know about Funnels?", "What should I know about Plates?"];

beforeEach(() => {
  resetFakeDeckyRpc();
  router.MainRunningApp = { appid: 620, display_name: "Portal 2" };
});
afterEach(() => {
  router.MainRunningApp = originalApp;
  setSessionRagCarouselCandidates([]);
});

describe("buttons after a story question, game running", () => {
  it("opens on two game buttons and brings the run question third", async () => {
    for (let i = 0; i < 10; i += 1) {
      const [a, b, c] = dealt(await buttonsAfter("Who is Wheatley?"), 2, 1);
      expect(GAME_BUTTONS).toContain(a);
      expect(GAME_BUTTONS).toContain(b);
      expect(a).not.toBe(b);
      expect(c).toBe(RUNS);
    }
  });

  it("treats a power word that is a thing in the game the same way", async () => {
    const [a, b, c] = dealt(await buttonsAfter("In Portal 2 what is the thermal discouragement beam"), 2, 1);
    expect(GAME_BUTTONS).toContain(a);
    expect(GAME_BUTTONS).toContain(b);
    expect(c).toBe(RUNS);
  });

  it("with notes, two note buttons lead, the run question is third and the next note follows", async () => {
    for (let i = 0; i < 10; i += 1) {
      const order = dealt(await buttonsAfter("Who is Wheatley?", { names: NOTES, closest: 3 }), 2, 2);
      expect(order).toEqual([NOTES[0], NOTES[1], RUNS, NOTES[2]]);
    }
  });

  it("with one chip showing, the same order, and no note comes twice", async () => {
    const order = dealt(await buttonsAfter("Who is Wheatley?", { names: NOTES, closest: 3 }), 1, 3);
    expect(order).toEqual([NOTES[0], NOTES[1], RUNS, NOTES[2]]);
  });

  it.each([1, 0])("with %i close note, a ready game button fills the other place", async (closest) => {
    for (let i = 0; i < 10; i += 1) {
      for (const slots of [1, 2]) {
        const [a, b, c] = dealt(await buttonsAfter("Who is Wheatley?", { names: NOTES, closest }), slots, 3 - slots);
        expect(a).toBe(NOTES[0]);
        expect(GAME_BUTTONS).toContain(b);
        expect(c).toBe(RUNS);
      }
    }
  });

  it("with the knowledge base on and no notes for the game, two ready game buttons", async () => {
    const [a, b, c] = dealt(await buttonsAfter("Who is Wheatley?", { names: [], closest: 0 }), 2, 1);
    expect(GAME_BUTTONS).toContain(a);
    expect(GAME_BUTTONS).toContain(b);
    expect(c).toBe(RUNS);
  });
});

describe("a question with no word about the Deck", () => {
  it.each(["where do I go now", "Who is Wheatley?"])("gets the game buttons: %s", async (question) => {
    const [a, b, c] = dealt(await buttonsAfter(question), 2, 1);
    expect(GAME_BUTTONS).toContain(a);
    expect(GAME_BUTTONS).toContain(b);
    expect(c).toBe(RUNS);
  });
});

describe("questions that keep their own buttons", () => {
  const categories = (buttons: PresetPrompt[]) => buttons.map((p) => p.category);

  it.each([
    ["How do I save battery life?", "battery"],
    ["Is my Deck thermal throttling?", "thermal"],
    ["Why does the fps drop in the city?", "performance"],
    ["Why is my game crashing?", "troubleshooting"],
  ])("%s", async (question, first) => {
    expect(categories(await buttonsAfter(question))[0]).toBe(first);
  });

  it("a question that names the Deck keeps the general set, with its frame rate button", async () => {
    expect(categories(await buttonsAfter("My Deck runs hot in Portal 2"))).toEqual(["general", "performance", "battery"]);
  });

  it.each(["why is it so hot", "it keeps freezing", "black screen after the intro"])(
    "a word that may be about the Deck keeps the general set: %s",
    async (question) => {
      expect(categories(await buttonsAfter(question))).toEqual(["general", "performance", "battery"]);
    },
  );

  // A power word that reads as a thing in the game, beside one that may not be: its set stays as it was.
  it("an unsure power question keeps its set, with no run question pushed in", async () => {
    const shown = await buttonsAfter("why is it charging so slowly");
    expect(categories(shown)).toEqual(["general", "strategy", "troubleshooting"]);
    expect(shown.some((p) => p.comesThird)).toBe(false);
  });

  it("with no game running nothing changes", async () => {
    router.MainRunningApp = undefined;
    expect(categories(await buttonsAfter("Who is Wheatley?"))).toEqual(["general", "performance", "battery"]);
  });
});

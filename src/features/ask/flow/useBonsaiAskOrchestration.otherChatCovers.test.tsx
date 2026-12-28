// Title: Another chat's game, boss and yes open no hidden part of the chat on screen
// Purpose: While chat A is answered, or as it finishes, the screen holds A's facts: its game (perhaps one with no
//          story), the boss it asked about, and that the person allowed spoilers there. Chat B, on screen, keeps its
//          hidden words by its own facts.
// Used for: applyBackgroundStatus.ts and MainTabChatTranscript.tsx, drawn together.
// Does not: Check chat A's own covers.
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { AskScreen, askScreen as screen, pass } from "../../../test-harness/askScreen";
import { turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { ASKED_FOR_THE_ENDING } from "../../spoilers/unwrapAskedEntitySpoilerFences";
import { keepChatList } from "../../chats/slots/keptChatList";

const HIDDEN = "Hornet stays behind alone.";
const RECORD = { route: "ollama", success: true, context_chips: [], overflow_skips: [], kb_attached_notes: [] };
/** Chat B asked about the story's end, and named somebody in it: no name opens that cover. */
const SAVED_B = {
  ...turn("saved-b", "How does it end if I beat Hornet?"),
  answer: `Quietly.\n\n\`\`\`bonsai-spoiler\n${HIDDEN}\n\`\`\`\n\nThen rest.`,
  askedEntity: ASKED_FOR_THE_ENDING,
  appId: "367520",
  appName: "Hollow Knight",
  transparency: RECORD,
} as unknown as ReturnType<typeof turn>;

let ofChatA: Record<string, unknown>;
const activeSlotIdRef = { current: "slot-a" as string | null };
/** Chat A: a game with no story, a boss named by the person, and spoilers allowed. */
const FACTS_OF_A = {
  app_id: "2321470", app_name: "Deep Rock Galactic: Survivor",
  strategy_spoiler_asked_entity: "Hornet", strategy_spoiler_consent_effective: true,
};

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  keepChatList(["slot-a", "slot-b"].map((id) => ({ id, label: id, created_at: 0, updated_at: 0 })));
  activeSlotIdRef.current = "slot-a";
  ofChatA = { status: "pending", streaming: true, partial_response: "Half an answer" };
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(), question: "how do I beat Hornet", request_id: 7, chat_slot_id: "slot-a", ...FACTS_OF_A, ...ofChatA,
  }));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

it("reads the hidden words where chat B's own question opens them, so the test below can fail", async () => {
  const askedAboutHer = { ...SAVED_B, question: "How do I beat Hornet?", askedEntity: "Hornet" };
  const out = render(<AskScreen args={{ activeSlotIdRef, strategySpoilerMaskingEnabled: true }} />);
  act(() => {
    activeSlotIdRef.current = "slot-b";
    screen.hook.resetLiveAskPresentation();
    screen.hook.setAskThreadCollapsed([askedAboutHer]);
    screen.hook.setExpandedTurnKey(askedAboutHer.id);
  });
  await pass(400);
  expect(out.container.textContent).toContain(HIDDEN);
});

it("chat B's hidden words stay hidden while chat A is answered, as it finishes, fails or is stopped", async () => {
  for (const ending of [
    { status: "completed", success: true, response: "Shoot its back." },
    { status: "failed", success: false, response: "Could not reach the AI." },
    { status: "cancelled", success: false, response: "The first part." },
  ]) {
    ofChatA = { status: "pending", streaming: true, partial_response: "Half an answer" };
    activeSlotIdRef.current = "slot-a";
    const seen: string[] = [];
    const out = render(<AskScreen args={{ activeSlotIdRef, strategySpoilerMaskingEnabled: true }} />);
    await pass(400);
    act(() => {
      activeSlotIdRef.current = "slot-b";
      screen.hook.resetLiveAskPresentation();
      screen.hook.setAskThreadDisplayQuestion("");
      screen.hook.setAskThreadCollapsed([SAVED_B]);
      screen.hook.setExpandedTurnKey(SAVED_B.id);
      screen.hook.restoreLastExchangeFromSavedChat({ question: SAVED_B.question, answer: SAVED_B.answer });
    });
    for (let step = 0; step < 60; step++) {
      if (step === 25) ofChatA = ending;
      await pass(100);
      seen.push(out.container.textContent ?? "");
    }
    expect(seen.every((text) => text.includes("Then rest."))).toBe(true);
    expect(seen.findIndex((text) => text.includes(HIDDEN)), ending.status).toBe(-1);
    cleanup();
  }
});

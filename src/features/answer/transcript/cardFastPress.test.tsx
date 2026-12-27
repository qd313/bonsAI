/**
 * Title: A fast second A when a card at the end of the chat takes the highlight
 *
 * Purpose: "Still stuck" brings "Which step goes wrong?", and a question about a crash brings "May bonsAI read this
 * game's log?". Both take the highlight at once, onto a button that sends a question, so a double press sent one that
 * nobody chose. For half a second after the highlight has come, A does nothing there. A walk onto the same button is
 * never held up. With the panel's page focused and not.
 *
 * Used for: landOnChatEndCard.ts, and ignoreFastA.ts under it.
 *
 * Does not: Test the walks through the cards (useDidItWork.test.tsx, AllowCard.walk.test.tsx).
 */
import { act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { askingAboutTheBoss, openPanelAfterTheFight } from "../../../test-harness/bossChat";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { Harness } from "../../../test-harness/freshScreenshotMain";
import { stubReducedMotion } from "../../../test-harness/reducedMotion";
import { hearButton } from "../../../test-harness/steamAPress";
import { drawDockUnder, QUESTION_BOX, transcriptPanelEachTest, type TranscriptWalk } from "../../../test-harness/transcriptPanelWalk";
import type { StrategyChecklistState } from "../../../types/bonsaiUi";
import { holdLogQuestion, resetHeldLogQuestionForTests } from "../../ask/flow/heldLogQuestion";
import { useLogQuestionCard } from "../../permissions/useLogQuestionCard";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { resetDidItWorkForTests } from "../../strategy/useDidItWork";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-note-card__btn";
const LIST: StrategyChecklistState = {
  title: "Beat Soul Master",
  items: [{ id: "1", label: "Learn his moves." }, { id: "2", label: "Hit him from below." }],
  checkedIds: ["1"], chatSlotId: "chat", turnId: "boss-a",
};
const ask = vi.fn(async (_q?: string, _o?: unknown) => {});
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const DOWN = 10;

function LogScreen() {
  return <MainTabChatTranscript {...chatProps({ chatEndCards: { heldQuestion: useLogQuestionCard(ask) } }, [turn("a", "a")], "a")} />;
}

/** Draws the chat and makes the press that brings the card; the highlight then comes onto `lands`, above or below `beside`. */
const CARDS: Array<[string, { bring: (focused: boolean) => Promise<TranscriptWalk>; lands: string }]> = [
  ["Which step goes wrong?", {
    lands: "Learn his moves.",
    bring: async (focused) => {
      const s = panel.draw(<Harness allowed={false} over={{ ...askingAboutTheBoss(), strategyChecklist: LIST, onAskOllama: ask }} />, STAMP, () => null);
      s.put("Still stuck");
      panel.page().setFocused(focused);
      act(() => s.byName("Still stuck").click());
      return s;
    },
  }],
  ["May bonsAI read this game's log?", {
    lands: "Not now",
    bring: async (focused) => {
      const s = panel.draw(<LogScreen />, STAMP, () => null);
      drawDockUnder(panel.page(), s, chipRowExitUp);
      s.put(QUESTION_BOX);
      panel.page().setFocused(focused);
      act(() => holdLogQuestion({ question: "Why did my game crash?", picture: null }));
      return s;
    },
  }],
];

beforeEach(() => {
  stubReducedMotion(true);
  resetFakeDeckyRpc();
  setRpcHandler("save_chat_slot_how_it_went", () => ({ ok: true }));
  resetDidItWorkForTests();
  resetHeldLogQuestionForTests();
  ask.mockClear();
  openPanelAfterTheFight();
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  describe.each(CARDS)("%s", (_card, { bring, lands }) => {
    const ring = (s: TranscriptWalk) => s.nameOf(panel.page().ring());

    it("a fast second A sends nothing, and one half a second later sends one question", async () => {
      const s = await bring(focused);
      await wait(150);
      expect(ring(s)).toBe(lands);
      expect(hearButton(panel.page())).toBe(false);
      expect(ask).not.toHaveBeenCalled();
      await wait(450);
      expect(ring(s)).toBe(lands);
      hearButton(panel.page());
      expect(ask).toHaveBeenCalledTimes(1);
    });

    it("a person who walks onto the button is not held up, also right after the card came", async () => {
      const s = await bring(focused);
      await wait(60);
      hearButton(panel.page(), DOWN);
      s.put("Copy reply text");
      s.put(lands);
      expect(hearButton(panel.page())).toBe(true);
      expect(ask).toHaveBeenCalledTimes(1);
    });
  });
});

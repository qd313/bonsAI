/**
 * Title: A question stopped before any words came
 *
 * Purpose: Pin what stands under such a question (the quiet line "Stopped." and nothing else), its round arrow, and the
 * D-pad's way past it, in the three moments a person meets it: right after Stop, after changing chats and back, and
 * after the plugin was closed and opened again. The saved chat holds the back end's words "Request cancelled.".
 *
 * Used for: stoppedLine.tsx, MainTabChatTranscript.tsx, buildTurnHeaderElement.tsx, liveTurnFocusGraph.ts.
 *
 * Does not: Walk down from the chat's name on such a chat; that goes to the question box (nameRowWayIn.test.tsx). An
 * answer stopped after some words is in MainTabChatTranscript.replyBlock.test.tsx and .stoppedAnswer.test.tsx; only its
 * live round arrow is here.
 */
import { describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import {
  CHAT_NAME,
  QUESTION_BOX,
  REOPENED_STOPPED,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
} from "../../../test-harness/transcriptPanelWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import type { ChatSlotTurn } from "../../chats/slots/chatSlotsApi";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "Best charms for Soul Master?";
const RETRY = "Retry same prompt";
const CHIPS = "suggestion chips";
const ASKED = `question:${QUESTION}`;

/** What the chat file holds after the Stop, read back as the screen reads it. */
const saved = (over: Partial<ChatSlotTurn> = {}): AskThreadCollapsedTurn =>
  turnsToCollapsedTurns([
    { id: "u1", role: "user", text: QUESTION, created_at: 1 } as ChatSlotTurn,
    { id: "a1", role: "assistant", text: "Request cancelled.", created_at: 2, outcome: "stopped", ...over } as ChatSlotTurn,
  ]).collapsed[0]!;
const STOPPED = saved();
const NEWER: AskThreadCollapsedTurn = { id: "newer", question: "where is Greenpath", answer: "To the west." };
/** Details of some question, which the newest saved turn borrows when it has none of its own. */
const DETAILS = {
  route: "ollama", success: false, context_chips: [{ id: "game", label: "Game", used: true }], overflow_skips: [],
} as unknown as MainTabChatTranscriptProps["transparencySnapshot"];

const RIGHT_AFTER: Partial<MainTabChatTranscriptProps> = { lastExchange: null, askStopped: true, transparencySnapshot: DETAILS };
const MOMENTS: Array<[string, Partial<MainTabChatTranscriptProps>, AskThreadCollapsedTurn]> = [
  ["right after Stop", RIGHT_AFTER, STOPPED],
  ["after changing chats and back", REOPENED_STOPPED, STOPPED],
  ["after the plugin was closed and opened again, from a chat saved before the stop was marked", REOPENED_STOPPED, saved({ outcome: undefined })],
];

const draw = (over: Partial<MainTabChatTranscriptProps>, turns: AskThreadCollapsedTurn[], open: string) =>
  render(<MainTabChatTranscript {...chatProps(over, turns, open)} />).container;
/** The words under the question of the open turn. */
const under = (root: HTMLElement) =>
  [...root.querySelectorAll(".bonsai-chat-turn-slot > *:not(.bonsai-chat-turn-row-header)")].map((n) => n.textContent).join("|");

describe("a question stopped before any words came", () => {
  describe.each(MOMENTS)("%s", (_moment, over, turn) => {
    it("has the quiet line under it and nothing else: no bubble, Copy, rating or details", () => {
      const root = draw(over, [turn], turn.id);
      expect(under(root)).toBe("Stopped.");
      expect(root.querySelector(".bonsai-chat-stopped-line")?.getAttribute("role")).toBe("status");
      expect(root.querySelector(".bonsai-chat-ai-bubble")).toBeNull();
      expect(root.textContent).not.toContain("Request cancelled");
    });

    it("has its round arrow, and a press asks the same words again", () => {
      const onAskOllama = vi.fn();
      const root = draw({ ...over, onAskOllama, unifiedInput: "something else typed since" }, [turn], turn.id);
      const arrow = root.querySelector(`[aria-label="${RETRY}"]`);
      expect(arrow, "no round arrow").not.toBeNull();
      fireEvent.click(arrow!);
      expect(onAskOllama).toHaveBeenCalledExactlyOnceWith(QUESTION, {
        threadQuestionDisplay: QUESTION,
        keepQuestionBox: true,
        attachments: [], // it had no picture, and takes none along from an older question
      });
    });
  });

  it("draws the same before the chat is read again, while the stopped question is still the live one", () => {
    const root = draw({ ...RIGHT_AFTER, askThreadDisplayQuestion: QUESTION, onRetryLastResponse: () => {} }, [], "live");
    expect(under(root)).toBe("Stopped.");
    expect(root.querySelector(`[aria-label="${RETRY}"]`)).not.toBeNull();
  });

  it("the live one's round arrow asks the question it stands on, not the words typed in the box since", () => {
    const onAskOllama = vi.fn();
    const onRetryLastResponse = vi.fn();
    const over = { ...RIGHT_AFTER, askThreadDisplayQuestion: QUESTION, unifiedInput: "something else typed since", onAskOllama, onRetryLastResponse };
    fireEvent.click(draw(over, [], "live").querySelector(`[aria-label="${RETRY}"]`)!);
    expect(onAskOllama).toHaveBeenCalledExactlyOnceWith(QUESTION, { threadQuestionDisplay: QUESTION, keepQuestionBox: true });
    expect(onRetryLastResponse, "this one asks what is in the box").not.toHaveBeenCalled();
  });

  it("stopped after some words, before the chat is read again: the arrow asks that question, not the box", () => {
    const onAskOllama = vi.fn();
    const onRetryLastResponse = vi.fn();
    const over = { ...RIGHT_AFTER, askThreadDisplayQuestion: QUESTION, ollamaResponse: "Take Shaman Stone.", unifiedInput: "something else typed since", onAskOllama, onRetryLastResponse };
    const root = draw(over, [], "live");
    expect(under(root)).toContain("Take Shaman Stone.");
    fireEvent.click(root.querySelector(`[aria-label="${RETRY}"]`)!);
    expect(onAskOllama).toHaveBeenCalledExactlyOnceWith(QUESTION, { threadQuestionDisplay: QUESTION, keepQuestionBox: true });
    expect(onRetryLastResponse, "this one asks what is in the box").not.toHaveBeenCalled();
  });

  it("an older one has the line and no arrow", () => {
    const root = draw(REOPENED_STOPPED, [STOPPED, NEWER], STOPPED.id);
    expect(root.querySelector(".bonsai-chat-stopped-line")?.textContent).toBe("Stopped.");
    expect(root.querySelector(`[aria-label="${RETRY}"]`)).toBeNull();
    expect(root.textContent).not.toContain("Request cancelled");
  });

  it("an answer that failed, timed out or broke off keeps its own words", () => {
    for (const own of [
      saved({ text: "Could not reach Ollama.", outcome: "failed" }),
      saved({ text: "The AI took too long to answer.", outcome: "failed" }),
      saved({ text: "Take Shaman Stone.", rest_missing: "lost" }),
    ]) {
      const { container, unmount } = render(<MainTabChatTranscript {...chatProps(REOPENED_STOPPED, [own], own.id)} />);
      expect(container.querySelector(".bonsai-chat-ai-bubble")?.textContent).toContain(own.answer);
      expect(container.querySelector(".bonsai-chat-stopped-line")).toBeNull();
      unmount();
    }
  });
});

describe("the D-pad past a question stopped before any words came", () => {
  const panel = transcriptPanelEachTest();
  const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-earlier-pill-row";
  const names = (el: HTMLElement) =>
    el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header") ? `question:${el.textContent}` : null;

  const screen = (over: Partial<MainTabChatTranscriptProps>, turns: AskThreadCollapsedTurn[], open: string) => {
    const s = panel.draw(<MainTabChatTranscript {...chatProps(over, turns, open)} />, STAMP, names);
    drawChatNameAbove(panel.page());
    drawDockUnder(panel.page(), s, chipRowExitUp);
    return s;
  };
  const RULES = ["top", "padded", "center"] as const;
  const LIVE: Partial<MainTabChatTranscriptProps> = { ...RIGHT_AFTER, askThreadDisplayQuestion: QUESTION, onRetryLastResponse: () => {} };
  const SHAPES: Array<[string, Partial<MainTabChatTranscriptProps>, AskThreadCollapsedTurn[], string]> = [
    ...MOMENTS.map(([m, over, turn]) => [m, over, [turn], turn.id] as [string, typeof over, AskThreadCollapsedTurn[], string]),
    ["still the live question", LIVE, [], "live"],
  ];

  describe.each(SHAPES)("%s", (_moment, over, turns, open) => {
    describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
      it.each(RULES)("%s glide: Up from the question box goes suggestions, question, chat's name, and Down retraces it", async (rule) => {
        const s = screen(over, turns, open);
        const { onScreen } = glideEveryPress(panel.page(), rule);
        panel.page().setFocused(true);
        s.put(QUESTION_BOX);
        panel.page().setFocused(focused);
        const up = await walkOnScreen(panel.page(), s, "onMoveUp", CHAT_NAME, onScreen);
        expect(up).toEqual([QUESTION_BOX, CHIPS, ASKED, CHAT_NAME]);
        s.put(ASKED);
        expect(await s.press("onMoveDown"), "Down from the question was left to Steam's own guess").toBe("claimed");
        expect(s.nameOf(panel.page().ring())).toBe(CHIPS);
        await s.press("onMoveDown");
        expect(s.nameOf(panel.page().ring())).toBe(QUESTION_BOX);
      });
    });

    /* With the page's focus: the Left onto the arrow is the same for every newest question, and is not this file's. */
    it("Left reaches the round arrow, Right comes back, and Down from the arrow goes on down", async () => {
      const s = screen(over, turns, open);
      panel.page().setFocused(true);
      s.put(ASKED);
      const at = () => s.nameOf(panel.page().ring());
      await s.press("onMoveLeft" as never);
      expect(at()).toBe(RETRY);
      await s.press("onMoveRight" as never);
      expect(at()).toBe(ASKED);
      await s.press("onMoveLeft" as never);
      await s.press("onMoveDown");
      expect(at()).toBe(CHIPS);
    });
  });

  it("an older one: Down goes to the next question, never to its round arrow", async () => {
    const s = screen(REOPENED_STOPPED, [STOPPED, NEWER], STOPPED.id);
    panel.page().setFocused(true);
    s.put(ASKED);
    expect(await s.press("onMoveDown")).toBe("claimed");
    expect(s.nameOf(panel.page().ring())).toBe(`question:${NEWER.question}`);
  });
});

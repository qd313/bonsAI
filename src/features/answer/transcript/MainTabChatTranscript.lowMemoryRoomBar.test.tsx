/**
 * Title: The room bar inside the low-memory warning, in the real transcript (plan 110c, lane MC)
 * Purpose: Pin the Deck check P110C-WARN-01 at its own level: the warning's bubble, just answered or reopened from a
 *          saved chat, carries the room bar under its words and above "Ask anyway", with the Deck's own numbers
 *          (6,601 free, 5,872 needed, 2,000 kept): an outline 78.4 percent of the line, a red stretch of 21.6 percent,
 *          and "Too big by 1.2 GB: needs 5.7, room for 4.5." A warning without numbers draws no bar. The bar adds no
 *          stop: Steam's glide runs after every press, each walk is bounded and visits no stop twice, and Up from
 *          "Ask anyway" still lands on the warning's words.
 * Used for: lowMemoryRoomBar.tsx and its one mount in buildAnswerBubbleElement.tsx.
 * Solves: Without the mount no bar is drawn in the bubble and the first three checks fail.
 * Does not: Prove real pixels (the Deck picture does) or the question box's own Up order (answerRowOrder test).
 */
import { describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX as BOX,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript } from "./MainTabChatTranscript";

const QUESTION = "How do I beat the Dreadnought?";
/* The Deck's own numbers (P110B-M-FOOT), in the words low_memory_words builds. */
const WARNING =
  "Not enough free memory to start the AI. The Deck has about 6,601 MB free and the AI needs about 5,872 MB, so loading it would leave only about 729 MB (bonsAI keeps at least 2,000 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
const NO_NUMBERS = "Not enough free memory to start the AI. Close the game, or use the AI on a PC.";
const ASK_ANYWAY = "Ask anyway";
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note";

type Turn = "live" | "reopened";
function props(text: string, turn: Turn): MainTabChatTranscriptProps {
  const onAskOllama = async () => {};
  if (turn === "live") {
    return chatProps(
      {
        ollamaResponse: text,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer: text },
        liveReplyFeedbackRating: null,
        onRetryLastResponse: () => {},
        onAskOllama,
      },
      [],
      "live",
    );
  }
  const turns: AskThreadCollapsedTurn[] = [{ id: "t1", question: QUESTION, answer: text }];
  return chatProps({ ollamaResponse: "", askThreadDisplayQuestion: "", lastExchange: null, onAskOllama }, turns, "t1");
}

const panel = transcriptPanelEachTest();
const page = () => panel.page();

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}

function drawScreen(text: string, turn: Turn): TranscriptWalk {
  const s = panel.draw(<MainTabChatTranscript {...props(text, turn)} />, STAMP, names);
  drawChatNameAbove(page());
  drawDockUnder(page(), s, chipRowExitUp);
  const box = s.byName(BOX) as HTMLElement & { __nav?: Record<string, unknown> };
  box.__nav!.onMoveUp = () => takeNavFocus("answer-row-button") || takeNavFocus("preset-carousel");
  return s;
}

/** What a person reads off the bubble: where the bar sits, its two lengths and its line. */
function roomBarOnScreen() {
  const host = page().host;
  const pic = host.querySelector<HTMLElement>(".bonsai-room-bar");
  if (!pic) return null;
  const bubble = pic.closest<HTMLElement>(".bonsai-chat-ai-bubble")!;
  const sections = Array.from(bubble.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
  const foot = bubble.querySelector<HTMLElement>(".bonsai-answer-foot");
  const lastWords = sections[sections.length - 1]!;
  return {
    inWarningBubble: bubble.textContent!.includes("Not enough free memory"),
    afterWords: Boolean(lastWords.compareDocumentPosition(pic) & Node.DOCUMENT_POSITION_FOLLOWING),
    beforeFoot: foot ? Boolean(pic.compareDocumentPosition(foot) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
    outline: parseFloat(pic.querySelector<HTMLElement>(".bonsai-room-bar__room")!.style.width),
    red: parseFloat(pic.querySelector<HTMLElement>(".bonsai-room-bar__over")!.style.width),
    line: pic.querySelector(".bonsai-room-bar__line")!.textContent,
  };
}

/** What each turn drew, compared at the end: the reopened turn must read the same as the live one. */
const seen: Partial<Record<Turn, ReturnType<typeof roomBarOnScreen>>> = {};

describe.each(["live", "reopened"] as Turn[])("the room bar in the warning, %s", (turn) => {
  it("sits under the warning's words and above Ask anyway, 78.4% outline, 21.6% red, the card's line", () => {
    drawScreen(WARNING, turn);
    const bar = roomBarOnScreen();
    seen[turn] = bar;
    expect(bar, "the room bar is drawn in the warning's bubble").not.toBeNull();
    expect(bar!.inWarningBubble).toBe(true);
    expect(bar!.afterWords).toBe(true);
    expect(bar!.beforeFoot, "Ask anyway is under the bar").toBe(true);
    expect(bar!.outline).toBeCloseTo(78.4, 1);
    expect(bar!.red).toBeCloseTo(21.6, 1);
    expect(bar!.line).toBe("Too big by 1.2 GB: needs 5.7, room for 4.5.");
  });

  it("a warning with no numbers draws no bar and no line, and still has Ask anyway", () => {
    drawScreen(NO_NUMBERS, turn);
    expect(roomBarOnScreen()).toBeNull();
    expect(page().host.textContent).not.toContain("Too big by");
    expect(Array.from(page().host.querySelectorAll("button")).some((b) => b.textContent === ASK_ANYWAY)).toBe(true);
  });

  it("adds no stop: nothing inside the bar is a Steam node", () => {
    const s = drawScreen(WARNING, turn);
    const pic = page().host.querySelector(".bonsai-room-bar")!;
    expect(s.stops().filter((el) => pic.contains(el))).toEqual([]);
    expect(pic.querySelector("button, [tabindex]")).toBeNull();
  });

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("%s", (_f, focused) => {
    it.each(["top", "padded", "center"] as SteamScrollRule[])(
      "%s glide: down to the box and back up visit no stop twice; Ask anyway comes right after the words both ways",
      async (rule) => {
        const s = drawScreen(WARNING, turn);
        const { onScreen, scrolled } = glideEveryPress(page(), rule);
        s.put(CHAT_NAME);
        page().setFocused(focused);
        const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
        const at = down.indexOf(ASK_ANYWAY);
        expect(at, down.join(" > ")).toBeGreaterThan(0);
        expect(down[at - 1], down.join(" > ")).toMatch(/^section /);
        expect(down[down.length - 1]).toBe(BOX);
        expect(scrolled(), "the glide was not tested").toBeGreaterThan(0);
        const up = await walkOnScreen(page(), s, "onMoveUp", CHAT_NAME, onScreen);
        expect(up[1], up.join(" > ")).toBe(ASK_ANYWAY);
        expect(up[2], up.join(" > ")).toMatch(/^section /);
        expect(up[up.length - 1]).toBe(CHAT_NAME);
      },
    );
  });
});

describe("the same warning, live and reopened from a saved chat", () => {
  it("draws the same bar and the same line both times", () => {
    expect(seen.live, "the live turn drew a bar").toBeTruthy();
    expect(seen.reopened).toEqual(seen.live);
  });
});

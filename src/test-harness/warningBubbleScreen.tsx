/**
 * Title: A warning answer drawn on the whole screen, and the walk through it
 *
 * Purpose: What the tests of the buttons and pictures inside a warning's bubble share (the low-memory warning and
 * "The AI is not set up"): the real transcript with the message as the live turn or as the newest saved turn, the
 * chat's name above it, the dock's chips and a question box under it (the box's Up asks for the warning's button
 * first, as useMainTabAskBarFocus does), the names of the stops, and the walk Down from the chat's name to the box and
 * back Up with Steam's glide after every press: bounded, no stop twice, every landing on screen, the button right
 * after the message's words both ways.
 *
 * Used for: MainTabChatTranscript.answerFootButton.test.tsx and MainTabChatTranscript.lowMemoryRoomBar.test.tsx.
 *
 * Solves: One copy of this screen and this walk, so the two tests cannot drift apart (they were copies).
 *
 * Does not: Mock `@decky/ui`: each test file mocks it with transcriptPanelWalk's `panelDeckyUi`, which also reaches
 * the transcript drawn here.
 */
import type React from "react";
import { expect } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  walkOnScreen,
  type TranscriptWalk,
} from "./transcriptPanelWalk";
import type { PanelPage } from "./lostFocusPanel";
import type { SteamScrollRule } from "./deckAnswerWalk";
import { chatProps } from "./earlierListTestKit";
import { chipRowExitUp } from "../features/preset-carousel/presetRowFocusNav";
import { takeNavFocus } from "../shared/dpad/navFocusRegistry";
import type { AskThreadCollapsedTurn, LowMemoryMarker } from "../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../features/answer/transcript/MainTabChatTranscript";

export const WARNING_QUESTION = "how do I get past the first troll fight";
export const WARNING_STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note";
/** The name of the "summed itself up" row above a reloaded turn (plan 107 T1). */
export const SUMMED_UP_ROW = "summed-up row";

/** Each walk runs with the page holding the browser's focus and without it (as on the Deck when it is lost). */
export const PAGE_FOCUS: [string, boolean][] = [
  ["with the page's focus", true],
  ["with the page's focus gone", false],
];
/** Steam's three ways of scrolling a stop into view (deckAnswerWalk.ts). */
export const GLIDE_RULES: SteamScrollRule[] = ["top", "padded", "center"];

/** The two ways the message is on screen: just answered (the live turn), or reloaded as the newest saved turn. */
export type WarningTurn = "live" | "reloaded";

type Panel = {
  page: () => PanelPage;
  draw: (element: React.ReactElement, stamp: string, names: (el: HTMLElement) => string | null) => TranscriptWalk;
};

/* In: the message, the turn, props to add, whether a reloaded turn carries the summed-up row, and the four numbers the
   back end sent with the warning (the finished status for the live turn, the saved turn for a reloaded one; none for a
   chat saved before they were kept). Out: the props. */
export function warningTurnProps(
  text: string,
  turn: WarningTurn,
  over: Partial<MainTabChatTranscriptProps> = {},
  summedUp = false,
  lowMemory?: unknown,
): MainTabChatTranscriptProps {
  if (turn === "live") {
    return chatProps(
      {
        ollamaResponse: text,
        askThreadDisplayQuestion: WARNING_QUESTION,
        lastExchange: { question: WARNING_QUESTION, answer: text },
        liveReplyFeedbackRating: null,
        onRetryLastResponse: () => {},
        ...(lowMemory === undefined ? {} : { ollamaContext: { app_id: "", app_context: "none", low_memory: lowMemory } as MainTabChatTranscriptProps["ollamaContext"] }),
        ...over,
      },
      [],
      "live",
    );
  }
  const turns: AskThreadCollapsedTurn[] = [
    {
      id: "t1", question: WARNING_QUESTION, answer: text,
      ...(summedUp ? { chatSummary: "written" } : {}),
      ...(lowMemory === undefined ? {} : { lowMemory: lowMemory as LowMemoryMarker }),
    },
  ];
  return chatProps({ ollamaResponse: "", askThreadDisplayQuestion: "", lastExchange: null, ...over }, turns, "t1");
}

/** A stop's name: the summed-up row, "section N" for the answer's words, "question" for the question row. */
export function warningStopName(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-chat-summary-note")) return SUMMED_UP_ROW;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}

/* In: the test's panel and the turn's props. Out: the walk, with the chat's name above and the dock and box under. */
export function drawWarningScreen(panel: Panel, props: MainTabChatTranscriptProps): TranscriptWalk {
  const s = panel.draw(<MainTabChatTranscript {...props} />, WARNING_STAMP, warningStopName);
  drawChatNameAbove(panel.page());
  drawDockUnder(panel.page(), s, chipRowExitUp);
  const box = s.byName(QUESTION_BOX) as HTMLElement & { __nav?: Record<string, unknown> };
  box.__nav!.onMoveUp = () => takeNavFocus("answer-row-button") || takeNavFocus("preset-carousel");
  return s;
}

/**
 * In: the drawn screen, a glide rule, whether the page holds the browser's focus, and the button's words.
 * Out: the Down walk from the chat's name to the box and the Up walk back, each already checked: bounded, no stop
 * twice, every landing on screen, the glide really scrolled, the button right after the message's words on the way
 * down and right after the box on the way up. `at` is where the button sits in the Down walk.
 */
export async function walkThroughWarning(
  page: PanelPage,
  s: TranscriptWalk,
  rule: SteamScrollRule,
  focused: boolean,
  button: string,
): Promise<{ down: string[]; up: string[]; at: number }> {
  const { onScreen, scrolled } = glideEveryPress(page, rule);
  s.put(CHAT_NAME);
  page.setFocused(focused);
  const down = await walkOnScreen(page, s, "onMoveDown", QUESTION_BOX, onScreen);
  const at = down.indexOf(button);
  expect(at, down.join(" > ")).toBeGreaterThan(0);
  expect(down[at - 1], down.join(" > ")).toMatch(/^section /);
  expect(down[down.length - 1], down.join(" > ")).toBe(QUESTION_BOX);
  expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);
  const up = await walkOnScreen(page, s, "onMoveUp", CHAT_NAME, onScreen);
  expect(up[1], up.join(" > ")).toBe(button);
  expect(up[2], up.join(" > ")).toMatch(/^section /);
  expect(up[up.length - 1], up.join(" > ")).toBe(CHAT_NAME);
  return { down, up, at };
}

/**
 * Title: A checklist alone stands alone: no answer bubble, and the D-pad walks straight onto its steps
 * Purpose: Pin board 11 tab 6's second pick (card f2-B, plan 111) at the level the Deck check looks at: what is
 *          drawn and where the ring goes. When the AI wrote only a checklist there is no answer bubble and so no
 *          Copy; the steps, the rating row and Show details are there. Down from the question lands on step 1, Up
 *          from step 1 goes back to it, no press is dead, no stop comes twice; with the lines that can stand
 *          between (Show reasoning, the summed-up row), in a reopened chat, with an older question above it, and
 *          where the list itself is not drawn: there an ordinary answer bubble says it was a checklist.
 * Used for: buildAnswerBubbleElement.tsx, liveTurnFocusGraph.ts (`focusIntoAnswerBody`), buildTurnHeaderElement.tsx
 *          (`focusAboveMissingAnswer`) and the checklist and rating row that call them. The answer's text is the
 *          back end's own mark (tests/contracts/no-words-answers.json).
 * Solves: "No response text." stood over a checklist that was fine.
 * Does not: Decide which answer is a checklist alone (tests/test_no_words_answers.py), or walk a checklist that
 *          has an answer over it (MainTabChatTranscript.checklistCopyWalk.test.tsx).
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { QUESTION_BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { buildToastAnswerLines } from "../notices/toastAnswerPreview";
import { CHECKLIST_ALONE_TEXT } from "./noWordsAnswer";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const MARK = (JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "no-words-answers.json"), "utf-8")) as { checklist_alone: string })
  .checklist_alone;
const SHOWN = "The answer is a checklist, with no other words.";
const ASKED = "give me the steps to reach the City of Tears";
const QUESTION = "question";
const STEPS = ["Take the lift down", "Cross the Fungal Wastes", "Go through the big door"];
const HELPFUL = "Mark reply helpful";
const DETAILS = "Show details";
const REASONING = "Show reasoning";
const NOTE = "summed-up row";
const DOCK = ["suggestion chips", QUESTION_BOX];
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header:not(.bonsai-chat-turn-row-header--with-retry), " +
  ".bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-chat-reasoning-fold";

const panel = transcriptPanelEachTest();
const host = () => panel.page().host;

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-summary-note")) return NOTE;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return QUESTION;
  if (el.classList.contains("bonsai-chat-turn-row-header")) return `row: ${el.textContent?.trim()}`;
  if (el.classList.contains("bonsai-strategy-checklist-step")) return el.textContent?.replace(/^✔/, "").trim() ?? null;
  if (el.textContent?.trim().startsWith(REASONING)) return REASONING;
  return null;
}

const LIST: Partial<MainTabChatTranscriptProps> = {
  lastExchange: { question: ASKED, answer: MARK, askMode: "strategy" },
  liveReplyFeedbackRating: null,
  strategyChecklist: {
    title: "Reach the City of Tears",
    items: STEPS.map((label, i) => ({ id: `s${i + 1}`, label })),
    checkedIds: [],
    revealedIds: STEPS.map((_, i) => `s${i + 1}`),
  },
  onStrategyChecklistToggle: () => {},
};
const savedTurn = (over: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({ id: "t-list", question: ASKED, answer: MARK, ...over });
/** The chat as it is read from its file: the newest turn open. */
const saved = (over: Partial<MainTabChatTranscriptProps> = {}, turn = savedTurn(), before: AskThreadCollapsedTurn[] = []) =>
  chatProps({ ...LIST, ...over }, [...before, turn], turn.id);
/** The same turn at the moment the answer finishes, before the reload. */
const justFinished = chatProps({ ...LIST, askThreadDisplayQuestion: ASKED, ollamaResponse: MARK, onRetryLastResponse: () => {} }, [], "live");
const draw = (props: MainTabChatTranscriptProps) => panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);

/** The list is not drawn, so the answer says so: one ordinary section, without the saved brackets. */
function expectTheSentence(): void {
  const sections = [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")];
  expect(sections.map((s) => s.textContent?.trim())).toEqual([SHOWN]);
  expect(host().textContent).not.toContain(MARK);
  expect(host().querySelector(".bonsai-strategy-checklist-panel")).toBeNull();
}

function expectNoAnswerBubble(): void {
  expect(host().querySelector(".bonsai-chat-ai-bubble")).toBeNull();
  expect(host().querySelector('[aria-label="Copy reply text"]')).toBeNull();
  expect(host().textContent).not.toContain(MARK);
  expect(host().textContent).not.toContain("No response text.");
}

describe.each([
  ["reopened from its file", () => saved()],
  ["just finished", () => justFinished],
])("a checklist alone, %s", (_name, props) => {
  it("draws the steps, the rating row and Show details, and no answer bubble", () => {
    expect(CHECKLIST_ALONE_TEXT).toBe(MARK);
    const s = draw(props());
    expectNoAnswerBubble();
    const drawn = s.stops().map(s.nameOf);
    for (const name of [...STEPS, HELPFUL, DETAILS]) expect(drawn.some((d) => d.startsWith(name)), name).toBe(true);
  });

  it.each([true, false])("Down from the question is step 1, Up from step 1 is the question (page focused: %s)", async (focused) => {
    const s = draw(props());
    for (let i = 0; i < 3; i++) {
      s.put(QUESTION);
      panel.page().setFocused(focused);
      expect(await s.press("onMoveDown")).toBe("claimed");
      expect(s.nameOf(panel.page().ring())).toBe(STEPS[0]);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(panel.page().ring())).toBe(QUESTION);
      panel.page().setFocused(true);
    }
  });
});

const THOUGHT = savedTurn({ reasoning: { text: "They want a route.", seconds: 12, tokens: 30 } });
const SUMMED = savedTurn({ chatSummary: "written" });

describe("the whole walk, with Steam's glide", () => {
  const cases: [string, MainTabChatTranscriptProps, string[]][] = [
    ["plain", saved(), []],
    ["with the model's thinking", saved({}, THOUGHT), [REASONING]],
    ["in a chat that summed itself up", saved({}, SUMMED), [NOTE]],
    ["with both", saved({}, { ...THOUGHT, chatSummary: "written" }), [REASONING, NOTE]],
  ];
  it.each(cases.flatMap((c) => (["top", "padded", "center"] as SteamScrollRule[]).map((rule) => [c[0], rule, c[1], c[2]] as const)))(
    "%s, %s: down to the question box and up again, no stop twice",
    async (_name, rule, props, between) => {
      const s = draw(props);
      drawDockUnder(panel.page(), s, chipRowExitUp);
      const { onScreen } = glideEveryPress(panel.page(), rule);
      s.put(QUESTION);
      const down = await walkOnScreen(panel.page(), s, "onMoveDown", QUESTION_BOX, onScreen);
      expect(down).toEqual([QUESTION, ...between, ...STEPS, HELPFUL, "Suggest as a tip", DETAILS, ...DOCK]);
      const up = await walkOnScreen(panel.page(), s, "onMoveUp", QUESTION, onScreen);
      expect(up).toEqual([...down].reverse());
    },
  );
});

describe("where the checklist is not drawn", () => {
  const newer: AskThreadCollapsedTurn = { id: "t-new", question: "and then?", answer: "Go on to the east." };

  it("an older turn opened again says so, and the walk is the question, the sentence, Show details, and back", async () => {
    const s = draw(chatProps({ ...LIST, lastExchange: { question: newer.question, answer: newer.answer, askMode: "strategy" } }, [
      { ...savedTurn(), transparency: chatProps({}, [], null).transparencySnapshot },
      newer,
    ], "t-list"));
    expectTheSentence();
    const row = `row: ${ASKED}`;
    s.put(row);
    expect(await s.walk("onMoveDown", DETAILS)).toEqual([row, "section 0", DETAILS]);
    expect(await s.walk("onMoveUp", row)).toEqual([DETAILS, "section 0", row]);
  });

  it.each([
    ["its game closed, saved", () => saved({ strategyChecklist: null })],
    ["its game closed, just finished", () => ({ ...justFinished, strategyChecklist: null })],
    ["another mode", () => saved({ askMode: "speed", lastExchange: { question: ASKED, answer: MARK, askMode: "speed" } })],
  ] as [string, () => MainTabChatTranscriptProps][])("the newest turn with its list gone (%s): the question, the sentence, Helpful, and back", async (_name, props) => {
    const s = draw(props());
    expectTheSentence();
    s.put(QUESTION);
    expect(await s.walk("onMoveDown", HELPFUL)).toEqual([QUESTION, "section 0", HELPFUL]);
    expect(await s.walk("onMoveUp", QUESTION)).toEqual([HELPFUL, "section 0", QUESTION]);
  });

  it("Copy gives the sentence as it is shown", () => {
    expect(buildAnswerCopyText({ body: MARK, askQuestion: ASKED })).toBe(SHOWN);
  });

  it("with an older folded question above it, the list still stands under the newest one", async () => {
    const s = draw(saved({}, savedTurn(), [{ id: "t-old", question: "who is Hornet", answer: "A rival." }]));
    expectNoAnswerBubble();
    s.put("row: who is Hornet");
    expect(await s.walk("onMoveDown", STEPS[0]!)).toEqual(["row: who is Hornet", QUESTION, STEPS[0]]);
  });
});

describe("at the finish", () => {
  const WRITING = '```bonsai-strategy-checklist\n{"title":"Reach';
  const streaming = (shown: string, over: Partial<MainTabChatTranscriptProps> = {}) =>
    chatProps({ ...LIST, strategyChecklist: null, lastExchange: null, isAsking: true, isStreamingPreview: true, streamDisplayText: shown, askThreadDisplayQuestion: ASKED, ...over }, [], "live");

  it("the ring on the waiting chip goes to step 1, and the mark never flashes by", async () => {
    let show: (next: MainTabChatTranscriptProps) => void = () => {};
    const Turn = () => {
      const [now, setNow] = React.useState(() => streaming(WRITING));
      show = setNow;
      return <MainTabChatTranscript {...now} />;
    };
    const s = panel.draw(<Turn />, STAMP, names);
    s.put("section 0");
    act(() => show(streaming(`${WRITING} the City`))); // the next letters land: the transcript notes where the ring is
    act(() => show(streaming(MARK.slice(0, 9), { ...LIST, isAsking: false })));
    expect(host().textContent).not.toContain(MARK.slice(0, 9));
    act(() => show(justFinished));
    expectNoAnswerBubble();
    expect(s.nameOf(panel.page().ring())).toBe(STEPS[0]);
  });

  it("the notification has no words to show, so it is the plain one", () => {
    expect(buildToastAnswerLines(MARK)).toBeNull();
  });
});

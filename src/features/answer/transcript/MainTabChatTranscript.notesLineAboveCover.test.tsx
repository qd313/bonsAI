/**
 * Title: The plugin's own notes line is drawn above a shut ending cover, readable before it is opened
 * Purpose: Pin board 10 tab 5's pick (card A, plan 111) at the level the Deck check looks at: what is on screen and
 *          where the ring goes. An ending question's whole answer sits behind one cover; the plugin's fixed line
 *          ("No close match in my notes, ...") stands above it, in italics with no dash, and nothing is under it.
 *          No word the AI wrote is outside the cover while the answer streams, at the finish, after the chat reloads
 *          it or in what Copy and the notification hold, and the AI's follow-up choice stays hidden with the cover.
 *          Down from the question meets the line, then the cover; Up is the mirror; no stop twice.
 * Used for: MainTabChatTranscript.tsx, strategyBranchesBehindCover.ts, notesLineAboveCover.ts. The strings are the
 *          back end's own (tests/contracts/ending-cover-answers.json, "notes_lines").
 * Solves: The line sat under the cover, so nothing said first that the answer is not from the notes.
 * Does not: Decide which line shows (the back end does), or walk an opened cover with a line above it (the
 *          coveredEndingChoice tests do).
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  QUESTION_BOX,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
} from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { toastSafeText } from "../notices/toastAnswerPreview";
import { SPOILER_HIDDEN_COPY_PLACEHOLDER, buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { strategyBranchesCoverState } from "../../strategy/strategyBranchesBehindCover";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

type Contract = {
  cases: { question: string; finished: string; streamed: [string, string][] }[];
  notes_lines: { name: string; line: string; finished: string }[];
};
const CONTRACT = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "ending-cover-answers.json"), "utf-8")) as Contract;
const { question, finished: coverOnly, streamed } = CONTRACT.cases[0]!;
/* Words of the AI's, in its answer and in its follow-up choice. */
const AI_WORDS = ["final boss", "ascending", "current focus", "final confrontation"];
const BRANCHES = {
  question: "What is your current focus in Hollow Knight?",
  options: [
    { id: "explore", label: "Exploring the kingdom" },
    { id: "final", label: "Preparing for the final confrontation" },
  ],
};
const COVER = "cover";
const LINE_STOP = "section 0";
const QUESTION = "question";
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider";

const panel = transcriptPanelEachTest();
const host = () => panel.page().host;
beforeEach(() => resetSpoilerFenceOpenCountForTests());

function names(el: HTMLElement): string | null {
  if (el.closest(".bonsai-spoiler-reveal-target")) return COVER;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return QUESTION;
  return null;
}

const withChoice: Partial<MainTabChatTranscriptProps> = {
  strategySpoilerMaskingEnabled: true,
  strategyGuideBranches: BRANCHES,
  onStrategyBranchPick: () => {},
};
/** The turn as the chat's file holds it. */
const saved = (answer: string) =>
  chatProps({ ...withChoice, lastExchange: { question, answer } }, [{ id: "t-end", question, answer }], "t-end");
/** The same turn at the moment the answer finishes, before the reload. */
const justFinished = (answer: string) =>
  chatProps({ ...withChoice, askThreadDisplayQuestion: question, ollamaResponse: answer, lastExchange: { question, answer } }, [], "live");
const streaming = (shown: string) =>
  chatProps(
    { ...withChoice, isAsking: true, isStreamingPreview: true, streamDisplayText: shown, askThreadDisplayQuestion: question, lastExchange: null },
    [],
    "live",
  );
const draw = (props: MainTabChatTranscriptProps) => panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);

function expectLineThenShutCover(line: string): void {
  const sections = [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")];
  expect(sections).toHaveLength(2);
  expect(sections[0]!.textContent?.trim()).toBe(line);
  expect(sections[0]!.querySelector("em")?.textContent).toBe(line);
  expect(sections[0]!.querySelector(".bonsai-spoiler-reveal-target, button, a")).toBeNull();
  expect(sections[1]!.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(1);
  expect(sections[1]!.textContent).toBe("Spoiler — tap to showHidden until you reveal (Strategy Guide).");
  expect(AI_WORDS.filter((w) => host().textContent?.includes(w))).toEqual([]);
  expect(host().querySelector(".bonsai-strategy-branch-picker")).toBeNull();
}

describe.each(CONTRACT.notes_lines)("the line above a shut ending cover: $name", ({ line, finished }) => {
  it("is drawn above the cover on the saved turn, with none of the AI's words and no follow-up choice", () => {
    draw(saved(finished));
    expectLineThenShutCover(line);
  });

  it("is drawn the same on the live turn at the moment the answer finishes", () => {
    draw(justFinished(finished));
    expectLineThenShutCover(line);
  });

  it("Copy and the reply-ready notification hold the line and none of the covered words", () => {
    expect(buildAnswerCopyText({ body: finished, askQuestion: question })).toBe(`*${line}*\n\n${SPOILER_HIDDEN_COPY_PLACEHOLDER}`);
    expect(toastSafeText(finished)).toBe(line);
  });
});

const { line, finished } = CONTRACT.notes_lines[0]!;

describe("around the finish", () => {
  it("streams behind the chip, and the finish keeps that same section (the ring's), now the line, with the cover next", () => {
    let show: (next: MainTabChatTranscriptProps) => void = () => {};
    const Turn = () => {
      const [now, setNow] = React.useState(() => streaming(streamed[2]![1]));
      show = setNow;
      return <MainTabChatTranscript {...now} />;
    };
    panel.draw(<Turn />, STAMP, names);
    const first = host().querySelector<HTMLElement>(".bonsai-answer-stop")!;
    expect(host().textContent).toContain("Spoiler hidden until complete");
    for (const props of [streaming(coverOnly), justFinished(finished), saved(finished)]) {
      act(() => show(props));
      expect(AI_WORDS.filter((w) => host().textContent?.includes(w))).toEqual([]);
      expect(host().querySelector(".bonsai-strategy-branch-picker")).toBeNull();
      expect(first.isConnected && first === host().querySelector(".bonsai-answer-stop")).toBe(true);
    }
    expectLineThenShutCover(line);
  });
});

describe("the D-pad past a line above a shut cover", () => {
  it.each<SteamScrollRule>(["top", "padded", "center"])("%s glide: Down meets the line then the cover, Up is the mirror", async (rule) => {
    const s = draw(saved(finished));
    drawDockUnder(panel.page(), s, chipRowExitUp);
    const { onScreen } = glideEveryPress(panel.page(), rule);
    s.put(QUESTION);
    const down = await walkOnScreen(panel.page(), s, "onMoveDown", QUESTION_BOX, onScreen);
    expect(down).toEqual([QUESTION, LINE_STOP, COVER, "Suggest as a tip", "Show details", "suggestion chips", QUESTION_BOX]);
    const up = await walkOnScreen(panel.page(), s, "onMoveUp", COVER, onScreen);
    for (let i = 0; i < 3 && s.nameOf(panel.page().ring()) === COVER; i++) await s.press("onMoveUp");
    up.push(s.nameOf(panel.page().ring()));
    onScreen();
    await s.press("onMoveUp");
    up.push(s.nameOf(panel.page().ring()));
    expect(up).toEqual([...down].reverse());
  });
});

describe("only the plugin's own line is looked past", () => {
  const facts = { askQuestion: question, appId: null, appName: null, askedEntity: null, spoilerConsentEffective: false, protectedNames: [] };
  it.each([
    ["the AI's own sentence above a cover", `Go left first.\n\n${coverOnly}`, "none"],
    ["the AI's own italic sentence above a cover", `*Go left first.*\n\n${coverOnly}`, "none"],
    ["the line with a plain answer after it", `*${line}*\n\nGo left.\n\n${coverOnly}`, "none"],
    ["the line right above the cover", finished, "shut"],
  ])("%s", (_name, answer, state) => {
    expect(strategyBranchesCoverState(answer, true, facts)).toBe(state);
  });
});

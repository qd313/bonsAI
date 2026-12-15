/**
 * Title: The plugin's notes line goes to the foot of the answer when its cover opens by itself
 * Purpose: Pin board 11 tab 7's pick (card A, plan 111) at the level the Deck check looks at: on a no-story game an
 *          ending question's cover opens by itself, and the line ("No close match in my notes, ...") is then the
 *          last thing in the answer, after a dash, exactly as an answer with no cover draws it. Live, saved and
 *          copied alike, with nothing written back to the chat's file. With "Hide more" in Settings, on a story
 *          game, and round a name the turn protects, the cover stays shut and the line stays above it, with none
 *          of the AI's words in view.
 * Used for: notesLineAboveCover.ts (`notesLineToFootWhenUncovered`), through buildAnswerBubbleElement.tsx and
 *          answerCopyText.ts. The strings are the back end's own (tests/contracts/ending-cover-answers.json).
 * Solves: The line stood first, above plain text, on the five no-story games.
 * Does not: Draw the line above a shut cover in detail (MainTabChatTranscript.notesLineAboveCover.test.tsx).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const { notes_lines: LINES } = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "ending-cover-answers.json"), "utf-8"),
) as { notes_lines: { name: string; line: string; finished: string }[] };
const ASKED = "Is there a secret ending?";
const DRG = { appId: "2321470", appName: "Deep Rock Galactic: Survivor" };
const HOLLOW = { appId: "367520", appName: "Hollow Knight" };
/* Words of the AI's, behind the cover. */
const AI_WORDS = ["final boss", "ascending"];

const panel = transcriptPanelEachTest();
const host = () => panel.page().host;
beforeEach(() => resetSpoilerFenceOpenCountForTests());

const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider";
function names(el: HTMLElement): string | null {
  if (el.closest(".bonsai-spoiler-reveal-target")) return "cover";
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}
type Game = { appId: string; appName: string };
const saved = (answer: string, game: Game, over: Partial<MainTabChatTranscriptProps> = {}) =>
  chatProps(
    { strategySpoilerMaskingEnabled: true, lastExchange: { question: ASKED, answer }, ...over },
    [{ id: "t-end", question: ASKED, answer, ...game }],
    "t-end",
  );
const justFinished = (answer: string) =>
  chatProps(
    {
      strategySpoilerMaskingEnabled: true, askThreadDisplayQuestion: ASKED, ollamaResponse: answer, lastExchange: { question: ASKED, answer },
      ollamaContext: { app_id: DRG.appId, app_name: DRG.appName, app_context: "active" } as MainTabChatTranscriptProps["ollamaContext"],
    },
    [],
    "live",
  );
const draw = (props: MainTabChatTranscriptProps) => panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);
/** What the answer says, top to bottom, one entry per block. */
const said = () => [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")].map((s) => s.textContent?.replace(/\s+/g, " ").trim()).join(" | ");
/** The same answer as the back end writes it with no cover: the line at the end, after a dash. */
const plain = (finished: string, line: string) =>
  `${/```bonsai-spoiler\n([\s\S]*?)\n```/.exec(finished)![1]}\n\n—\n*${line}*`;

describe.each(LINES)("a cover that opens by itself: $name", ({ line, finished }) => {
  it.each([
    ["saved", () => saved(finished, DRG)],
    ["just finished", () => justFinished(finished)],
    ["covers switched off in Settings", () => saved(finished, HOLLOW, { strategySpoilerMaskingEnabled: false })],
  ])("%s: the answer comes first and the line last, after a dash", (_name, props) => {
    draw(props());
    const now = said();
    for (const w of AI_WORDS) expect(now).toContain(w);
    expect(now.startsWith("The game ends")).toBe(true);
    expect(now.endsWith(`— ${line}`) || now.endsWith(`—${line}`)).toBe(true);
    expect(now.split(line)).toHaveLength(2);
    expect(host().querySelector(".bonsai-spoiler-reveal-target")).toBeNull();
  });

  it("is drawn and copied exactly as the same answer with no cover", () => {
    draw(saved(finished, DRG));
    const opened = said();
    const copied = buildAnswerCopyText({ body: finished, askQuestion: ASKED, ...DRG });
    expect(copied).toBe(plain(finished, line));
    draw(saved(plain(finished, line), DRG));
    const all = said();
    expect(all.endsWith(opened)).toBe(true);
  });

  it.each([
    ["Hide more on a no-story game", saved(finished, DRG, { spoilerTier: "strict" })],
    ["a story game", saved(finished, HOLLOW)],
  ])("%s: the cover stays shut, the line stays above it, and no word of the AI's shows", (_name, props) => {
    draw(props);
    const sections = [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")];
    expect(sections).toHaveLength(2);
    expect(sections[0]!.textContent?.trim()).toBe(line);
    expect(sections[1]!.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
    expect(AI_WORDS.filter((w) => host().textContent?.includes(w))).toEqual([]);
  });
});

const { line, finished } = LINES[0]!;

describe("what stays where it is", () => {
  it("Copy under Hide more, and round a protected name, keeps the line first and the hidden words out", () => {
    for (const over of [{ spoilerTier: "strict" as const }, { protectedNames: ["Hollow Knight"] }]) {
      const copied = buildAnswerCopyText({ body: finished, askQuestion: ASKED, ...DRG, ...over });
      expect(copied.startsWith(`*${line}*`)).toBe(true);
      expect(AI_WORDS.filter((w) => copied.includes(w))).toEqual([]);
    }
  });

  it("a warning under the cover comes before the line, as under an answer with no cover", () => {
    const warned = `${finished}\n\n—\n**bonsAI safety check:** back it up.`;
    expect(buildAnswerCopyText({ body: warned, askQuestion: ASKED, ...DRG }).endsWith(`**bonsAI safety check:** back it up.\n\n—\n*${line}*`)).toBe(true);
  });

  it("the AI's own italic sentence above an opened cover is not moved", () => {
    const own = finished.replace(line, "Go left first.");
    expect(buildAnswerCopyText({ body: own, askQuestion: ASKED, ...DRG }).startsWith("*Go left first.*")).toBe(true);
  });
});

describe("the D-pad through it", () => {
  it.each<SteamScrollRule>(["top", "padded", "center"])("%s glide: every section once, down and up", async (rule) => {
    const s = draw(saved(finished, DRG));
    drawDockUnder(panel.page(), s, chipRowExitUp);
    const { onScreen } = glideEveryPress(panel.page(), rule);
    const sections = [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")].map((el) => names(el)!);
    s.put("question");
    const down = await walkOnScreen(panel.page(), s, "onMoveDown", QUESTION_BOX, onScreen);
    expect(down).toEqual(["question", ...sections, "Suggest as a tip", "Show details", "suggestion chips", QUESTION_BOX]);
    expect(await walkOnScreen(panel.page(), s, "onMoveUp", "question", onScreen)).toEqual([...down].reverse());
  });
});

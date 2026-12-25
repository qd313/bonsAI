/**
 * Title: Where a long answer folds
 * Purpose: Pin that the start says something: whole paragraphs and whole list items up to about 300 letters, a shut cover,
 *          a title and an announcing line not counted. That no item, cover or code box is ever cut. And that the plugin's
 *          own lines at the end stay in sight. The empty first sentences are the Deck's AI's own (plan 117, test T4).
 * Used for: whereAnswerFolds.ts.
 * Does not: Draw anything (MainTabChatTranscript.answerFold.test.tsx does).
 */
import { describe, expect, it } from "vitest";
import { whereAnswerFolds } from "./whereAnswerFolds";

const SAFETY =
  "—\n**bonsAI safety check:** this reply describes deleting save data, a Wine/Proton prefix, or compatdata, without a clear backup step.";
const NO_MATCH = "—\n*No close match in my notes, this answer leans on the model's own knowledge.*";
const EMPTY = "To defeat the False Knight, you need to manage his armor and exploit his rage mechanic.";
const COVER = "```bonsai-spoiler\nHe comes back.\n\nThen he is faster.\n```";
const SENTENCE = "He teleports between every attack, so watch closely. "; // 53 letters
const words = (sentences: number) => SENTENCE.repeat(sentences).trim();
const REST = `${words(3)}\n\nWhen he gasps, he is dazed.`;
const item = (n: number, sentences: number) => `${n}. ${words(sentences)}`;

describe("where a long answer folds", () => {
  it("takes whole paragraphs until about 300 letters, not just an empty first sentence", () => {
    expect(whereAnswerFolds(`${EMPTY}\n\n${words(5)}\n\n${REST}`)).toEqual({ start: `${EMPTY}\n\n${words(5)}`, rest: REST, foot: "" });
    expect(whereAnswerFolds(`${words(6)}\n\n${REST}`)!.start).toBe(words(6));
  });

  it("takes whole items of a list, and cuts between two of them", () => {
    const list = [item(1, 2), item(2, 3), `${item(3, 2)}\n\n   Not three times.`, item(4, 2)].join("\n");
    const fold = whereAnswerFolds(`${EMPTY}\n\n${list}`)!;
    expect(fold.start).toBe(`${EMPTY}\n\n${item(1, 2)}\n${item(2, 3)}`);
    expect(fold.rest.startsWith("3. ")).toBe(true);
    expect(fold.rest).toContain("Not three times.");
  });

  it("does not end on a line that only announces the next one, or on a title", () => {
    const { start } = whereAnswerFolds(`${words(4)}\n\nHis attacks include:\n\n${words(7)}\n\n${REST}`)!;
    expect(start.startsWith(`${words(4)}\n\nHis attacks include:\n\n${SENTENCE.trim()}`)).toBe(true);
    for (const title of ["## His attacks", "**His attacks**", "**His attacks:**"]) {
      expect(whereAnswerFolds(`${words(5)}\n\n${title}\n\n- ${words(6)}\n- ${words(6)}`)!.start, title).toBe(words(5));
    }
  });

  it("does not count a shut cover, so two of them first are not the whole start", () => {
    expect(whereAnswerFolds(`${COVER}\n\n${COVER}\n\n${words(6)}\n\n${REST}`)!.start).toBe(`${COVER}\n\n${COVER}\n\n${words(6)}`);
  });

  it("leaves a piece behind that would make the start too long", () => {
    expect(whereAnswerFolds(`${EMPTY}\n\n${item(1, 8)}\n${item(2, 1)}`)!.start).toBe(EMPTY);
  });

  it("cuts only a paragraph that is too long, at a sentence end and never inside bold words", () => {
    expect(whereAnswerFolds(words(12))).toEqual({ start: words(6), rest: words(6), foot: "" });
    const bold = `${words(4)} **${words(3)}** ${words(5)}`;
    expect(whereAnswerFolds(bold)!.start.split("**").length % 2).toBe(1);
    const breathless = "and then he jumps ".repeat(40).trim();
    expect(whereAnswerFolds(`${breathless}\n\n${REST}`)!.start).toBe(breathless);
  });

  it.each([
    ["one item of a list", `- ${words(12)}`],
    ["a code box", `~~~\n${"PROTON_LOG=1\n\n".repeat(40)}~~~`],
  ])("never cuts %s that comes first, however long", (_name, block) => {
    expect(whereAnswerFolds(`${block}\n\n${REST}`)).toEqual({ start: block, rest: REST, foot: "" });
  });

  it("has nothing to fold when nothing would be hidden", () => {
    for (const whole of ["Hit him from below.", COVER, "", `Hit him.\n\n${SAFETY}`]) expect(whereAnswerFolds(whole), whole).toBeNull();
  });

  it("keeps the plugin's own lines at the end in sight, one or two of them", () => {
    expect(whereAnswerFolds(`${words(6)}\n\n${REST}\n\n${SAFETY}`)).toEqual({ start: words(6), rest: `${REST}\n\n${SAFETY}`, foot: SAFETY });
    expect(whereAnswerFolds(`${words(6)}\n\n- a\n- b\n\n${NO_MATCH}\n\n${SAFETY}`)!.foot).toBe(`${NO_MATCH}\n\n${SAFETY}`);
  });
});

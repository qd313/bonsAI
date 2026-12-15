/**
 * Title: The plugin's own sentence for an answer the AI wrote no sentences in, as drawn
 * Purpose: Pin board 11 tab 6's first pick (card f1-A, plan 111) at the level the Deck check looks at: the answer
 *          says what happened and which button helps, in plain view, on the live turn and after the chat reloads it,
 *          with the round arrow it speaks of beside the question.
 * Used for: MainTabChatTranscript.tsx and noWordsAnswer.ts. The sentence is the back end's own
 *          (tests/contracts/no-words-answers.json).
 * Solves: "No response text." said nothing had come back, when a set of choices had.
 * Does not: Decide which answer gets the sentence (the back end does, tests/test_no_words_answers.py).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { chatProps, renderChat } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { kbNotesUsedByAnswer } from "../../knowledge-library/kbNoteUsedByAnswer";
import type { KbAttachedNote } from "../../../types/inputTransparency";
import { UNREAD_CHOICES_TEXT } from "./noWordsAnswer";

vi.mock("@decky/ui", async () => await import("../../../test-harness/fakeDeckyUi"));

const CONTRACT = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "no-words-answers.json"), "utf-8")) as {
  unread_choices: string;
};
const QUESTION = "how do I get past the Mantis Lords";

afterEach(cleanup);

describe("only a set of choices, and bonsAI could not read it", () => {
  const answer = CONTRACT.unread_choices;
  const saved = chatProps({ lastExchange: { question: QUESTION, answer } }, [{ id: "t1", question: QUESTION, answer }], "t1");
  const live = chatProps(
    { ollamaResponse: answer, askThreadDisplayQuestion: QUESTION, lastExchange: { question: QUESTION, answer }, onRetryLastResponse: () => {} },
    [],
    "live",
  );

  it.each([
    ["saved", saved],
    ["just finished", live],
  ])("%s: the answer is that sentence, whole, with the round arrow on the question", (_name, props) => {
    const { container } = renderChat(props, props.askThreadCollapsed ?? [], props.expandedTurnKey ?? null);
    const words = [...container.querySelectorAll(".bonsai-answer-stop")].map((s) => s.textContent?.trim()).join(" ");
    expect(words).toBe(answer);
    expect(container.querySelector('[aria-label="Retry same prompt"]')).not.toBeNull();
    expect(container.textContent).not.toContain("No response text.");
  });

  it("is the sentence the screen knows, and no note counts as used by it", () => {
    expect(UNREAD_CHOICES_TEXT).toBe(answer);
    const arrow = { name: "Round Arrow", card: "A list of choices. Press the round arrow again." } as unknown as KbAttachedNote;
    expect(kbNotesUsedByAnswer([arrow], "The Round Arrow is the one to pick.", QUESTION)).toHaveLength(1);
    expect(kbNotesUsedByAnswer([arrow], answer, QUESTION)).toEqual([]);
  });
});

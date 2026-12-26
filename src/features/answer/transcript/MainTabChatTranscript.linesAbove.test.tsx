/**
 * Title: Nothing comes in above an answer when it ends
 *
 * Purpose: Draw one question through its whole life (waiting, first words, finished, read back from the chat) and read
 * what stands between the question and the answer each time. From the first word on it is the same lines in the same
 * order with the same words, so neither the question nor the answer is pushed.
 *
 * Used for: MainTabChatTranscript.tsx, buildChatSummaryNoteElement.tsx.
 *
 * Solves: On the Deck the line "The chat summed itself up before this answer" came in when the answer was finished, and
 * the page moved 37.5 points (workshop:test-evidence/plan117-B3-FO-RETRY.json). "Read 1 of your notes" came in the same
 * way.
 *
 * Does not: Measure pixels: a line that is there with the same words, in the same place, cannot push anything. How the
 * mark reaches the screen before the first word is tests/test_lines_above_answer_live.py.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import type { AskThreadCollapsedTurn, ChatSummaryMark, OllamaContextUi } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "how do I beat the Mantis Lords";
const ANSWER = "Fight them one at a time first.\n\nRest at the bench after.";

type Step = { over: Partial<MainTabChatTranscriptProps>; turns?: AskThreadCollapsedTurn[]; open?: string };

type NotesRead = NonNullable<OllamaContextUi>["notes_read"];

const context = (chat_summary?: ChatSummaryMark, notes_read?: NotesRead): OllamaContextUi => ({ app_id: "", app_context: "none", chat_summary, notes_read });
const live = (over: Partial<MainTabChatTranscriptProps>, mark?: ChatSummaryMark, notes?: NotesRead): Step => ({
  over: { askThreadDisplayQuestion: QUESTION, isAsking: true, lastExchange: null, ollamaContext: context(mark, notes), ...over },
});

/** Every row of the question's turn that stands above the answer's bubble, as class and words. */
function linesAbove(host: HTMLElement): string[] {
  const bubble = host.querySelector(".bonsai-answer-stop")!;
  let piece = bubble as Element;
  while (!piece.parentElement!.classList.contains("bonsai-chat-turn-slot")) piece = piece.parentElement!;
  const above: string[] = [];
  for (let el = piece.previousElementSibling; el; el = el.previousElementSibling) {
    if (!el.classList.contains("bonsai-chat-turn-row-header")) above.unshift(`${el.className.split(" ")[0]}: ${el.textContent}`);
  }
  return above;
}

function life(mark: ChatSummaryMark, how: "finished" | "stopped" = "finished", notes?: NotesRead) {
  const at = ({ over, turns = [], open = "live" }: Step) => <MainTabChatTranscript {...chatProps(over, turns, open)} />;
  const screen = render(at(live({ isStreamingPreview: false, streamDisplayText: "", ollamaResponse: "" }, mark, notes)));
  const waiting = screen.container.textContent ?? "";
  screen.rerender(at(live({ isStreamingPreview: true, streamDisplayText: "Fight them one" }, mark, notes)));
  const writing = linesAbove(screen.container);
  const stopped = how === "stopped";
  const lastExchange = stopped ? null : { question: QUESTION, answer: ANSWER, askMode: "speed" as const };
  screen.rerender(at(live({ isAsking: false, askStopped: stopped, ollamaResponse: ANSWER, lastExchange }, mark, notes)));
  const ended = linesAbove(screen.container);
  const saved: AskThreadCollapsedTurn = { id: "t1", question: QUESTION, answer: ANSWER, chatSummary: mark, transparency: notes as AskThreadCollapsedTurn["transparency"] };
  screen.rerender(at({ over: { askStopped: stopped, lastExchange }, turns: [saved], open: "t1" }));
  return { screen, waiting, writing, ended, readBack: linesAbove(screen.container) };
}

describe("what stands above an answer stays as it is from the first word to the saved chat", () => {
  it("the summed-up line is there while the AI is still waited for, and never comes in later", () => {
    const { waiting, writing, ended, readBack } = life("written");
    expect(waiting).toContain("The chat summed itself up before this answer.");
    expect(writing).toEqual(["bonsai-chat-summary-note: The chat summed itself up before this answer. Press to read what it kept."]);
    expect(ended).toEqual(writing);
    expect(readBack).toEqual(writing);
  });

  it("so is the warning when summing up failed", () => {
    const { writing, ended, readBack } = life("failed:timed_out");
    expect(writing).toHaveLength(1);
    expect(writing[0]).toContain("The AI took too long to sum up the chat");
    expect(ended).toEqual(writing);
    expect(readBack).toEqual(writing);
  });

  it("a stopped answer keeps the line too", () => {
    const { ended, readBack } = life("written", "stopped");
    expect(ended.filter((l) => l.startsWith("bonsai-chat-summary-note"))).toHaveLength(1);
    expect(readBack).toEqual(ended);
  });

  it("so does the line about your notes, with the summed-up line under it", () => {
    const notes = { user_notes_attached: [{ id: "n1", text: "I play on easy", game_title: "" }], user_notes_off_count: 0 };
    const { writing, ended, readBack } = life("written", "finished", notes);
    expect(writing.map((l) => l.split(":")[0])).toEqual(["bonsai-notes-line", "bonsai-chat-summary-note"]);
    expect(writing[0]).toBe("bonsai-notes-line: Read 1 of your notes▸");
    expect(ended).toEqual(writing);
    expect(readBack).toEqual(writing);
  });

  it("offers no press while the answer is written: the words about pressing are unseen and only keep their room", () => {
    const { container, rerender } = render(<MainTabChatTranscript {...chatProps(live({ isStreamingPreview: true, streamDisplayText: "Fight" }, "written").over, [], "live")} />);
    const press = () => container.querySelector<HTMLElement>(".bonsai-chat-summary-note [aria-hidden=true][style]");
    expect(press()?.style.visibility).toBe("hidden");
    rerender(<MainTabChatTranscript {...chatProps(live({ isAsking: false, ollamaResponse: ANSWER }, "written").over, [], "live")} />);
    expect(press()).toBeNull();
  });
});

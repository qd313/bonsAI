/**
 * Title: The words of the wait
 *
 * Purpose: Turn what the back end says about a wait into the words of the one line: the step it is at,
 * and how long is left.
 *
 * Used for: AnswerWaitLine.tsx, the line under a question that waits for its first word. timeLeftWords
 * is also for any other line that counts down.
 *
 * Solves: One place for the words, so two lines cannot say a time in two ways.
 *
 * Does not: Count the seconds or draw anything.
 */
import type { AnswerWaitStatus } from "../../../types/backgroundAsk";

/** The time part: null with nothing to go by. The time is the whole wait's, so it says "about". */
export function timeLeftWords(expectedMs: number | null, elapsedMs: number): string | null {
  if (expectedMs === null) return null;
  const leftMs = expectedMs - elapsedMs;
  return leftMs > 0 ? `about ${Math.max(1, Math.round(leftMs / 1000))} s left` : "longer than usual";
}

function stageWords(stage: AnswerWaitStatus["stage"], hasNotes: boolean): string {
  if (stage === "notes") return "Looking in the knowledge base";
  if (stage === "log") return "Reading the log";
  if (stage === "waking") return "Waking the AI";
  return hasNotes ? "Reading the notes" : "Reading your question";
}

/** The line's two parts: the step in bold, then what follows it, or nothing. */
export function waitLineWords(
  wait: AnswerWaitStatus,
  elapsedMs: number,
  hasNotes: boolean,
): { stage: string; after: string | null } {
  // No time on file also means a game not timed yet, so only the back end can say "first".
  const firstTime = wait.stage === "waking" && wait.expected_ms === null && wait.first_ever === true;
  return {
    stage: stageWords(wait.stage, hasNotes),
    after: firstTime ? "the first time takes a minute or two" : timeLeftWords(wait.expected_ms, elapsedMs),
  };
}

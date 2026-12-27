/**
 * Title: The answer that never came, as the screen recognises it
 *
 * Purpose: Say whether an answer's text is the pair the back end gives when nothing of an answer arrived, and take its
 * plain words and its real error apart. Also makes that pair for a question that never reached the back end.
 *
 * Used for: buildAnswerBubbleElement.tsx (the error's small letters), ChatTranscriptHintRows.tsx ("Ask again") and
 * useBonsaiAskOrchestration.ts (a call to the back end that failed).
 *
 * Solves: The answer travels as plain text and is saved that way, so the pair is found by its opening words, live and in
 * a chat opened later. tests/test_no_answer_arrived.py reads this file to prove they match
 * py_modules/backend/core/failure_words.py (NO_ANSWER, BROKE_OFF).
 *
 * Does not: Draw anything. The pair itself is made and drawn by src/shared/failureWords.tsx.
 */
import { failureText, isCallTimeout, splitFailure } from "../../../shared/failureWords";

const NO_ANSWER = "No answer arrived.";
const BROKE_OFF = "The answer broke off.";

/* In: an answer's text. Out: its two parts, or null when it is any other answer (an AI's own text has more to it). */
export function splitNoAnswer(text: string | null | undefined): { plain: string; error: string } | null {
  if (typeof text !== "string") return null;
  const words = text.trim();
  if (!words.startsWith(NO_ANSWER) && !words.startsWith(BROKE_OFF)) return null;
  const parts = splitFailure(words);
  return /\n/.test(parts.plain) || /\n/.test(parts.error) || parts.plain.length > 120 ? null : parts;
}

/* In: the error of a call to bonsAI's own back end. Out: the same pair, for a question that did not get through it. */
export function ownFailureAnswer(error: string): string {
  const why = isCallTimeout(error) ? "bonsAI took too long to start." : "bonsAI stopped with an error.";
  return failureText(`${NO_ANSWER} ${why}`, error);
}

/**
 * Title: The whole question behind the words shown for it
 *
 * Purpose: A suggested reply shows short words ("I'm at: The vault") and sends a longer question. When a question
 * already in the chat is sent again (the arrow beside it, or "Ask anyway"), say which question that was.
 *
 * Used for: useBonsaiAskOrchestration.ts (onAskOllama), only for a question asked again.
 *
 * Solves: Asked again, a suggested reply sent its short words, and the AI got a few words with nothing to go on.
 *
 * Does not: Change words it cannot place, or say which pictures go along (picturesAskedWith.ts does that).
 */
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { LastAskContext } from "./applyBackgroundStatus";

/*
 * In: the words handed over to be asked again (the whole question or its short words), what this open of the panel
 * asked last, and the chat's turns.
 * Out: the question to send and the words to show for it. This panel's own last ask is read first, since a stopped
 * question may not be in the chat yet; a panel opened since then finds it in the chat, newest first.
 */
export function wordsAskedWith(
  words: string,
  lastAsk: LastAskContext,
  turns: readonly AskThreadCollapsedTurn[],
): { question: string; shownAs: string } {
  if (lastAsk.rawQuestion && (lastAsk.rawQuestion === words || lastAsk.shownAs === words)) {
    return { question: lastAsk.rawQuestion, shownAs: lastAsk.shownAs };
  }
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i]!;
    const question = turn.question.trim();
    const shownAs = turn.questionDisplay?.trim() || question;
    if (question === words || shownAs === words) return { question, shownAs };
  }
  return { question: words, shownAs: words };
}

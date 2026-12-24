/**
 * Title: Which pictures a question was first asked with
 *
 * Purpose: Say what goes along when a question already in the chat is sent again (the arrow beside it, or "Ask
 * anyway" under the low-memory warning) and the button did not hand its pictures over itself.
 *
 * Used for: useBonsaiAskOrchestration.ts (onAskOllama), only for a question asked again.
 *
 * Solves: Asked again, a question went out without its picture, and the AI answered from the game's name alone.
 *
 * Does not: Look at the picture in the question box now, which belongs to the next question, or check that a file
 * is still there: the back end does that and says so in the answer.
 */
import type { AskAttachmentSnapshot } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { LastAskContext } from "./applyBackgroundStatus";

/*
 * In: the question sent again, what this open of the panel asked last, and the chat's turns.
 * Out: its pictures. This panel's own last ask is read first: a failed or stopped question may not be in the chat
 * yet. A panel opened since then finds it in the chat, newest first. Empty when neither knows the question.
 */
export function picturesAskedWith(
  question: string,
  lastAsk: LastAskContext,
  turns: readonly AskThreadCollapsedTurn[],
): AskAttachmentSnapshot[] {
  if (lastAsk.attachments && (lastAsk.rawQuestion === question || lastAsk.shownAs === question)) {
    return lastAsk.attachments;
  }
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i]!;
    if (turn.question.trim() === question || turn.questionDisplay?.trim() === question) return turn.attachments ?? [];
  }
  return [];
}

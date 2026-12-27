/**
 * Title: Which pictures a question was first asked with
 *
 * Purpose: Say what goes along when a question already in the chat is sent again (the arrow beside it, or "Ask
 * anyway" under the low-memory warning) and the button did not hand its pictures over itself. And what goes along with
 * a button under an answer that asks something new: a choice, or a tapped word's "Explain".
 *
 * Used for: useBonsaiAskOrchestration.ts (onAskOllama), only for those two.
 *
 * Solves: Asked again, a question went out without its picture, and the AI answered from the game's name alone. A choice
 * took the picture that stood in the question box, and not the one its answer was about.
 *
 * Does not: Look at the picture in the question box now, which belongs to the next question, or check that a file
 * is still there: the back end does that and says so in the answer.
 */
import type { AskAttachmentSnapshot, LastExchangeSnapshot } from "../../../types/backgroundAsk";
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

/*
 * In: which answer is open, the newest answer, what this open of the panel asked last, and the chat's earlier turns.
 * Out: the pictures a button under the open answer sends along (a choice, a tapped word's "Explain"): the ones that
 * answer's own question went out with. Never the one in the question box, which is for the next question.
 */
export function picturesUnderTheAnswer(
  openTurn: string | null,
  newest: LastExchangeSnapshot | null,
  lastAsk: LastAskContext,
  turns: readonly AskThreadCollapsedTurn[],
): AskAttachmentSnapshot[] {
  const open = turns.find((turn) => turn.id === openTurn);
  if (open) return open.attachments ?? [];
  if (!newest) return turns[turns.length - 1]?.attachments ?? [];
  return newest.attachments ?? picturesAskedWith(newest.originalQuestion || newest.question, lastAsk, turns);
}

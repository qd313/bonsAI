/**
 * Title: Which way an answer was given: Auto or Quick
 *
 * Purpose: Reads that off an answer, and says which way a question goes when it is asked again.
 *
 *     the back end's plan for an answer  > { control: "quick", length: "glance" }  > kept on the turn
 *     asked again (the arrow, "Ask anyway"), or a choice under it                  > the same way as that answer
 *     "Too short" on a Quick answer, or "Tell me more"                             > Auto, for that one question
 *
 * Used for: chatSlotTurns.ts and applyBackgroundStatus.ts keep it with the answer. The Ask hook, the choice buttons and
 * "Tell me more" (tellMeMore.ts) read it.
 *
 * Solves: With Quick chosen, a suggestion asked on Auto once gave a boss's choices, and a press on one of them went out
 * as Quick, so no steps came.
 *
 * Does not: Change the person's saved choice, or decide what Auto or Quick means (the back end's answer_plan.py does).
 */
import type { AnswerWay, AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { LastAskContext } from "./applyBackgroundStatus";

/** In: an answer's plan as the back end sent or saved it. Out: its way, or undefined for an answer that had none. */
export function readAnswerWay(plan: unknown): AnswerWay | undefined {
  if (!plan || typeof plan !== "object") return undefined;
  const { control, length } = plan as Record<string, unknown>;
  if ((control !== "auto" && control !== "quick") || typeof length !== "string") return undefined;
  return { control, length };
}

/** Whether it really was the short answer: the Developer tab's length can overrule Quick, and is then in the plan. */
export function isQuickAnswer(way: AnswerWay | undefined): boolean {
  return way?.control === "quick" && way.length === "glance";
}

/*
 * In: the question sent again, what this open of the panel asked last, and the chat's turns.
 * Out: the way it was asked, or undefined when nobody knows: it then goes with the person's choice. This panel's own
 * last ask is read first, as in picturesAskedWith.ts: a stopped question may not be in the chat yet.
 */
export function wayAskedWith(
  question: string,
  lastAsk: LastAskContext,
  turns: readonly AskThreadCollapsedTurn[],
): AnswerWay["control"] | undefined {
  if (lastAsk.rawQuestion && (lastAsk.rawQuestion === question || lastAsk.shownAs === question)) return lastAsk.control;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i]!;
    if (turn.question.trim() === question || turn.questionDisplay?.trim() === question) return turn.way?.control;
  }
  return undefined;
}

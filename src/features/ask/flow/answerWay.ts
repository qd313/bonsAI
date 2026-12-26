/**
 * Title: Which way an answer was given: Auto or Quick
 *
 * Purpose: Reads that off an answer, and says which way a question goes when it is asked again.
 *
 *     a suggestion that wants steps, "Tell me more", "Too short"     > Auto for that question alone, marked `thisOnce`
 *     asked again (the arrow, "Ask anyway"), or a choice under it    > marked: the same way as that answer
 *                                                                      not marked: the person's choice of now
 *
 * Used for: chatSlotTurns.ts and applyBackgroundStatus.ts keep it with the answer. The Ask hook, the choice buttons and
 * "Tell me more" (tellMeMore.ts) read it.
 *
 * Solves: With Quick chosen, a suggestion asked on Auto once gave a boss's choices, and a press on one of them went out
 * as Quick, so no steps came.
 *
 * What the person picked last wins: after a switch from Quick to Auto the arrow under a Quick answer asks on Auto.
 *
 * Does not: Change the person's saved choice, or decide what Auto or Quick means (the back end's answer_plan.py does).
 */
import type { AnswerWay, AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

/** In: an answer's plan as the back end sent or saved it. Out: its way, or undefined for an answer that had none. */
export function readAnswerWay(plan: unknown): AnswerWay | undefined {
  if (!plan || typeof plan !== "object") return undefined;
  const { control, length, this_once: once, small_talk: chat } = plan as Record<string, unknown>;
  if ((control !== "auto" && control !== "quick") || typeof length !== "string") return undefined;
  return { control, length, ...(once === true ? { thisOnce: true as const } : {}), ...(chat === true ? { smallTalk: true as const } : {}) };
}

/**
 * Whether it really was the short answer to a real question: the Developer tab's length can overrule Quick, and is then
 * in the plan, and a reply to "thanks" has no more to tell.
 */
export function hasMoreToTell(way: AnswerWay | undefined): boolean {
  return way?.control === "quick" && way.length === "glance" && !way.smallTalk;
}

/** The way that a question asked again, or a choice under this answer, keeps; undefined: the person's choice of now. */
export function wayToKeep(way: AnswerWay | undefined): AnswerWay["control"] | undefined {
  return way?.thisOnce ? way.control : undefined;
}

/*
 * In: the question sent again, what this open of the panel asked last, and the chat's turns.
 * Out: the way that was picked for it alone, or undefined: it then goes with the person's choice of now. This panel's own
 * last ask is read first, as in picturesAskedWith.ts: a stopped question may not be in the chat yet.
 */
export function wayAskedWith(
  question: string,
  lastAsk: { rawQuestion: string; shownAs: string; control?: AnswerWay["control"] },
  turns: readonly AskThreadCollapsedTurn[],
): AnswerWay["control"] | undefined {
  if (lastAsk.rawQuestion && (lastAsk.rawQuestion === question || lastAsk.shownAs === question)) return lastAsk.control;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    const turn = turns[i]!;
    if (turn.question.trim() === question || turn.questionDisplay?.trim() === question) return wayToKeep(turn.way);
  }
  return undefined;
}

/**
 * Title: The newer fields a question can carry
 *
 * Purpose: Builds the part of a question that says how the person wants it answered (Auto or Quick), whether
 * they once said yes to the notice about thinking, and which achievement the question is about.
 *
 * Used for: useBonsaiAskOrchestration.ts spreads the result into what it sends with each question.
 *
 * Solves: The back end reads a question without `answer_control` the older way, with its mode, style and thinking
 * apart. So a field that is not set must not be sent at all, not even empty.
 *
 * Does not: Decide what Auto or Quick means (the back end's answer_plan.py does), or read any saved value.
 */
import type { AskAchievement, UseBonsaiAskOrchestrationArgs } from "./askOrchestrationArgs";

/** The names the back end reads, `parse_answer_options` in ask_payload.py. */
export type AnswerControlFields = {
  answer_control?: "auto" | "quick";
  /** `answer_control` was picked for this question alone, and is not the saved choice. */
  answer_control_once?: true;
  thinking_ok?: true;
  achievement?: AskAchievement;
};

export function answerControlFields(
  args: Pick<UseBonsaiAskOrchestrationArgs, "answerControl" | "thinkingOk" | "achievementForQuestion">,
  question: string,
  thisOne?: AnswerControlFields["answer_control"],
): AnswerControlFields {
  const achievement = args.achievementForQuestion?.(question);
  const control = thisOne ?? args.answerControl;
  return {
    ...(control ? { answer_control: control } : {}),
    ...(thisOne ? { answer_control_once: true as const } : {}),
    ...(args.thinkingOk === true ? { thinking_ok: true as const } : {}),
    ...(achievement ? { achievement } : {}),
  };
}

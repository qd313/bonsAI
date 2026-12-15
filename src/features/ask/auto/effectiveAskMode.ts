/**
 * Title: Which mode a screen decision follows when the panel is on Auto
 *
 * Purpose: With the panel on Auto, a question is answered in Speed, Strategy or Expert, and the back end
 * says which one the moment it accepts the question. The Strategy parts of the screen (the checklist, the
 * choice buttons, the "start a new list" rule) have to follow that answer's own mode, not the word "auto".
 * This file holds those small decisions as plain functions, so the Ask hook, the transcript, the checklist
 * session and the suggestion chips all read one rule.
 *
 * Used for: useBonsaiAskOrchestration, MainTabChatTranscript, useStrategyChecklistSession,
 * useTabAndModeGuardEffects and the suggestion chips wired in index.tsx.
 *
 * Solves: Strategy's extras kept working only when the panel itself said "strategy", so an Auto question the
 * back end answered in Strategy showed no checklist and its choice buttons sent no ticks.
 *
 * Does not: pick the mode (the back end does, plan 110b lane AJ), draw anything, or change what the panel's
 * saved mode is.
 */
import { STRATEGY_FOLLOWUP_PREFIX } from "../../strategy/strategyGuideFollowup";
import type { AskModeChoice, AskModeId } from "../bar/askMode";

const isFollowUpQuestion = (question: string): boolean => question.trim().startsWith(STRATEGY_FOLLOWUP_PREFIX);

/**
 * The mode a finished answer counts as. The answer's own mode wins whenever it is known, by hand or under
 * Auto, so an old Strategy list is never drawn under a Speed or Expert answer. The panel's mode is used only
 * while the answer's mode is not known (a list restored from disk); under Auto that stays "auto" and nothing
 * then counts as Strategy.
 */
export function effectiveModeForTurn(
  choice: AskModeChoice,
  answerMode: AskModeId | null | undefined,
): AskModeChoice {
  return answerMode ?? choice;
}

/**
 * Whether a question carries the ticked-steps state with it: a Strategy question, or one under Auto, that
 * a choice button sent (it starts with the follow-up prefix), while a checklist is on screen.
 */
export function shouldSendChecklistState(choice: AskModeChoice, question: string, hasChecklist: boolean): boolean {
  return (choice === "strategy" || choice === "auto") && hasChecklist && isFollowUpQuestion(question);
}

/**
 * Whether a question starts a fresh checklist: it runs in Strategy and no choice button sent it. Given
 * "auto" it says no, because the mode is not known yet; the accept reply's mode is asked again.
 */
export function shouldResetChecklist(mode: string | null | undefined, question: string): boolean {
  return mode === "strategy" && !isFollowUpQuestion(question);
}

/**
 * Whether switching the panel from one mode to another throws the checklist away: leaving Strategy (or Auto,
 * which may be holding a Strategy answer's list) for Speed or Expert does. Moving between Strategy and Auto
 * keeps it.
 */
export function modeChangeClearsChecklist(prev: AskModeChoice, next: AskModeChoice): boolean {
  return (prev === "strategy" || prev === "auto") && (next === "speed" || next === "expert");
}

/** Whether the choice buttons under an answer stay when the panel's mode is this one. */
export function modeKeepsChoiceButtons(choice: string): boolean {
  return choice === "strategy" || choice === "auto";
}

/**
 * What tapping a suggestion chip does to the panel's mode. A chip that prefers a mode switches to it, except
 * under Auto, where the person has already let the back end choose: Auto stays on.
 */
export function chipModeHandler(
  choice: AskModeChoice,
  setMode: (mode: AskModeId) => void,
): (mode: AskModeId) => void {
  return (mode) => {
    if (choice !== "auto") setMode(mode);
  };
}

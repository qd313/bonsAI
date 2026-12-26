/**
 * Title: An answer's text as a Desktop note saves it
 * Purpose: A checklist-only answer is kept in the chat as a short mark, not as words. This gives a note the steps
 *   instead when they are at hand, else the sentence the screen shows; every other answer goes in as it is.
 * Used for: useDesktopNoteSaveModal.tsx (Save to Desktop) and saveReplyToDesktopNote.ts (the auto-save).
 * Solves: Without this the note would hold the plugin's own mark, brackets and all.
 * Does not: Write out a step the screen still covers: it is saved as "Covered", so a note cannot spoil one.
 */
import { CHECKLIST_ALONE_SHOWN, isChecklistAloneAnswer } from "../answer/transcript/noWordsAnswer";
import { strategyRouteCoveredIds } from "../strategy/strategyChecklist";
import type { StrategyChecklistState } from "../../types/bonsaiUi";

export function desktopNoteAnswer(answer: string, checklist?: StrategyChecklistState | null): string {
  if (!isChecklistAloneAnswer(answer)) return answer;
  if (!checklist?.items.length) return CHECKLIST_ALONE_SHOWN;
  const covered = strategyRouteCoveredIds(checklist, checklist.revealedIds ?? []);
  const steps = checklist.items.map(
    (step, i) => `${i + 1}. [${checklist.checkedIds.includes(step.id) ? "x" : " "}] ${covered.has(step.id) ? "Covered" : step.label}`,
  );
  return `${checklist.title}\n\n${steps.join("\n")}`;
}

/**
 * Title: When bonsAI asks "Did it work?", and the words that go out after "Still stuck"
 *
 * Purpose: The rules, with no screen in them. Whether the newest answer of a chat was advice about a boss that is to be
 * asked about now, whether the checklist on hand belongs to that answer, and the question that "Still stuck" sends.
 *
 * Used for: useDidItWork.tsx.
 *
 * Solves: bonsAI must ask once, at a good moment, and only about a boss. That it was a boss is known from the game
 * notes alone: a note of kind "boss" with the name of the thing asked about. Without the notes it never asks.
 *
 * Does not: Draw or save anything, or remember what was pressed.
 *
 * How it works: One comparison covers "not in the first five minutes" and "the panel was closed since": the panel must
 * have been opened at least five minutes after the answer was saved. And at most two days after it: looking at an old
 * chat asks nothing and writes nothing into it. An answer with no time, or one from the future, is never asked about.
 */
import type { AskThreadCollapsedTurn, StrategyChecklistState } from "../../types/bonsaiUi";
import { strategyRouteCoveredIds, splitStrategyStepNeeds } from "./strategyChecklist";
import { STRATEGY_FOLLOWUP_PREFIX } from "./strategyGuideFollowup";

const TIME_TO_FIGHT_MS = 5 * 60_000;
const TOO_LONG_AGO_MS = 48 * 60 * 60_000;

const sameName = (a = "", b = "") => a.trim() !== "" && a.trim().toLowerCase() === b.trim().toLowerCase();

/** The boss a finished answer was about, by its note's own name; "" for any other answer. */
function bossOf(turn: AskThreadCollapsedTurn): string {
  if (turn.outcome || turn.restMissing) return "";
  const notes = turn.transparency?.kb_attached_notes ?? [];
  return notes.find((note) => note.kind === "boss" && sameName(note.name, turn.askedEntity))?.name.trim() ?? "";
}

export type BossAdvice = { answerId: string; boss: string };

/**
 * In: the open chat's turns as saved, when the panel was opened (0: not known), and the answer that is being asked about
 *     since then, whose own mark "asked" does not count.
 * Out: the newest answer and its boss, when it is to be asked about now; else null.
 */
export function bossAdviceToAskAbout(
  turns: readonly AskThreadCollapsedTurn[],
  panelOpenedAt: number,
  askingAbout: string | null,
): BossAdvice | null {
  const turn = turns[turns.length - 1];
  if (!turn?.answerId || !turn.answeredAt) return null;
  const since = panelOpenedAt - turn.answeredAt * 1000;
  if (since < TIME_TO_FIGHT_MS || since > TOO_LONG_AGO_MS) return null;
  const boss = bossOf(turn);
  const askedBefore = (t: AskThreadCollapsedTurn) =>
    (t.worked || (t.askedHowItWent && t.answerId !== askingAbout)) && sameName(bossOf(t), boss);
  return boss && !turns.some(askedBefore) ? { answerId: turn.answerId, boss } : null;
}

/** Whether the checklist came with this answer of this chat. One that names no answer belongs to none. */
export function checklistIsOf(
  list: StrategyChecklistState | null | undefined,
  slotId: string | null | undefined,
  answerId: string | undefined,
): list is StrategyChecklistState {
  return Boolean(list && slotId && answerId && list.chatSlotId === slotId && list.turnId === answerId);
}

/** One choice on the card "Which step goes wrong?": what it says, and what the AI is told. */
export type StuckStep = { id: string; words: string; forTheAi: string };

/** The checklist's steps. One that is still covered there says "Step 3" here too, so the card spoils nothing. */
export function stuckSteps(list: StrategyChecklistState): StuckStep[] {
  const covered = strategyRouteCoveredIds(list, list.revealedIds ?? []);
  return [
    ...list.items.map((item, i) => ({
      id: item.id,
      words: covered.has(item.id) ? `Step ${i + 1}` : splitStrategyStepNeeds(item.label).text,
      forTheAi: item.label,
    })),
    { id: "something-else", words: "Something else", forTheAi: "something else, not one of the steps" },
  ];
}

const LEAVE_OUT = "Leave out what I already tried.";

/**
 * In: the boss, the step that was picked (null: there was no list to pick from), and whether a step is ticked.
 * Out: what is sent, and the shorter words shown in the chat. The ticked steps travel beside it, as after every choice
 *      button (useBonsaiAskOrchestration.ts); the first words make it a Strategy question.
 */
export function stillStuckQuestion(boss: string, step: StuckStep | null, somethingTicked: boolean): { sent: string; shown: string } {
  const stuck = `Still stuck on ${boss}.`;
  const says = [
    `${STRATEGY_FOLLOWUP_PREFIX} ${stuck}`,
    step ? `This goes wrong: ${step.forTheAi.replace(/[.\s]+$/, "")}.` : "I did what you told me.",
    ...(somethingTicked ? [LEAVE_OUT] : []),
  ].join(" ");
  return {
    sent: `${says}\n\nGive me a different way to get past this, then end with **If you want to cheat…** as instructed.`,
    shown: step ? `${stuck} ${step.words.split(/[.?!]/)[0]}.` : stuck,
  };
}

/** Whether this answer was asked to leave out the ticked steps. */
export function leftOutWhatWasTried(turn: AskThreadCollapsedTurn): boolean {
  return !turn.outcome && turn.question.startsWith(`${STRATEGY_FOLLOWUP_PREFIX} Still stuck on `) && turn.question.includes(LEAVE_OUT);
}

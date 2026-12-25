/**
 * Title: How much the AI thinks before answering
 *
 * Purpose: A row on the Developer tab (Answer tuning) lets a person choose how much reasoning
 * the AI does before it writes a reply: Off, Brief, Balanced, or Deep. More
 * thinking can give a better answer to a hard question, but Deep is
 * noticeably slower on a Deck. Above Off, the reasoning itself shows on
 * screen live as it happens, and only after the one-time notice has been
 * accepted -- see `useThinkingNoticeGate.tsx`. This file holds the four
 * choices and their labels.
 *
 * Used for: the Thinking row's labels on the Developer tab, the thinking
 * notice, and the settings clean-up file that reads a saved choice back.
 *
 * Solves: one shared list of the four choices and their wording, so the row
 * and the settings clean-up file agree on what "Balanced" means.
 *
 * Does not: decide exactly how long the AI reasons for. Off tells the AI not
 * to think at all; Brief, Balanced, and Deep all send the same plain "think
 * first" instruction, but each reserves a bigger separate allowance of extra
 * room for that thinking on top of the normal reply length — that reserved
 * room, not a different instruction, is what actually makes Deep slower.
 * That is a deliberate choice, not a gap in this file.
 */
export type AskThinkEffortId = "off" | "low" | "medium" | "high";

export const ASK_THINK_EFFORT_IDS: readonly AskThinkEffortId[] = [
  "off",
  "low",
  "medium",
  "high",
] as const;

/** Off by default: thinking costs latency and tokens, so it is opt-in. */
export const DEFAULT_ASK_THINK_EFFORT: AskThinkEffortId = "off";

/** Named for what the user gets, not the token count behind it. */
export const ASK_THINK_EFFORT_LABELS: Record<AskThinkEffortId, string> = {
  off: "Off",
  low: "Brief",
  medium: "Balanced",
  high: "Deep",
};

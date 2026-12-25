/**
 * Title: The three answer modes (Speed, Strategy, Expert) and Auto
 *
 * Purpose: Every answer is written in one of three modes: Speed for a fast plain answer, Strategy for a walkthrough,
 * Expert for a crash or full detail. This file holds the three names.
 *
 * Used for: The files that ask which mode an answer had, and the settings clean-up that reads the older saved mode.
 *
 * Does not: Name what the person picks. That is Auto, Quick or Deep (`AnswerControl` in bonsaiSettingsSchema.ts,
 * its looks in answerControlLook.ts), and the back end picks the mode from it (answer_plan.py).
 */
export type AskModeId = "speed" | "strategy" | "expert";

export const ASK_MODE_IDS: readonly AskModeId[] = ["speed", "strategy", "expert"];

/**
 * An answer mode, or "auto" for "the back end picks one per question". The panel works in "auto" unless the
 * Developer tab's tuning names a mode. Also what the older saved `ask_mode` may hold.
 */
export type AskModeChoice = AskModeId | "auto";

export const ASK_MODE_CHOICES: readonly AskModeChoice[] = [...ASK_MODE_IDS, "auto"];

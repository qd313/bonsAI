/**
 * Title: Choices that took over from older settings
 *
 * Purpose: Three saved settings replace, or depend on, something an older version already saved.
 * `answer_control` (Auto, Quick, Deep) takes over from the Ask mode, the reply style and the
 * thinking level. `suggestion_chips` (two, one, off) takes over from the one-button switch.
 * `log_question_off` only means something while the logs permission is off.
 *
 * Used for: `normalizeSettings` in bonsaiSettingsNormalizers.ts, on every load.
 *
 * Solves: A person who updates keeps what they had picked. The old values are read only while the
 * new setting is missing from the file, and they stay in the file, so going back to the older
 * version loses nothing.
 *
 * Does not: Write anything, or remove an old value. A new setting that is in the file but holds
 * something unusable is its default, not a second reading of the old ones.
 *
 * Gotchas: settings_service.py holds the same three rules and decides what reaches disk. The cases
 * in tests/contracts/settings-hostile-inputs.json run against both.
 */
import type { AskModeChoice } from "../ask/bar/askMode";
import type { AskThinkEffortId } from "./askThinkEffort";
import type { ReplyVerbosityId } from "./replyVerbosity";
import {
  ANSWER_CONTROL_OPTIONS,
  SUGGESTION_CHIPS_OPTIONS,
  type AnswerControl,
  type BonsaiCapabilities,
  type SuggestionChips,
} from "./bonsaiSettingsSchema";

/** The saved value when it is one of the choices, else `fallback`. */
function oneOf<T extends string>(value: unknown, options: readonly T[], fallback: T): T {
  if (typeof value !== "string") return fallback;
  const candidate = value.trim() as T;
  return options.includes(candidate) ? candidate : fallback;
}

/**
 * `saved` is what the file holds under `answer_control`; `undefined` means it holds nothing, and
 * only then are the three old settings (already cleaned up) read: Terse is Quick, else Expert,
 * Detailed or thinking on is Deep.
 */
export function readAnswerControl(
  saved: unknown,
  askMode: AskModeChoice,
  replyVerbosity: ReplyVerbosityId,
  thinkEffort: AskThinkEffortId,
): AnswerControl {
  if (saved !== undefined) return oneOf(saved, ANSWER_CONTROL_OPTIONS, "auto");
  if (replyVerbosity === "terse") return "quick";
  if (askMode === "expert" || replyVerbosity === "detailed" || thinkEffort !== "off") return "deep";
  return "auto";
}

/** `saved` is what the file holds under `suggestion_chips`; while missing, the old one-button switch decides. */
export function readSuggestionChips(saved: unknown, oldSingleChip: unknown): SuggestionChips {
  if (saved !== undefined) return oneOf(saved, SUGGESTION_CHIPS_OPTIONS, "two");
  return oldSingleChip === true ? "one" : "two";
}

/** "Not now" is only kept while the logs permission is off, so turning the permission on clears it. */
export function readLogQuestionOff(saved: unknown, capabilities: BonsaiCapabilities): boolean {
  return saved === true && !capabilities.steam_logs_read;
}

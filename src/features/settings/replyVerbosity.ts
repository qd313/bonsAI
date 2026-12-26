/**
 * Title: How long the AI's replies are
 *
 * Purpose: The saved reply style: Terse (about 40 words and a menu of choices, in
 * every Ask mode), Caveman (short, blunt, key points only), Balanced (the
 * default, no particular instruction either way), or Detailed (more
 * explanation, examples, and steps). Nothing on screen changes it: the value a
 * person picked earlier stays in the settings file and is still read. A saved
 * file from before may hold a separate `terse_mode` switch, which the settings
 * clean-up file reads as Terse.
 *
 * Used for: the settings clean-up file that reads a saved choice back.
 *
 * Solves: one shared list of the four values, so the reader and the types agree.
 *
 * Does not: change the wording the AI is actually given. That happens on the computer or Deck
 * side, when a question is sent.
 */
export type ReplyVerbosityId = "terse" | "caveman" | "balanced" | "detailed";

const REPLY_VERBOSITY_ORDER: readonly ReplyVerbosityId[] = [
  "terse",
  "caveman",
  "balanced",
  "detailed",
] as const;

export const DEFAULT_REPLY_VERBOSITY: ReplyVerbosityId = "balanced";

const _set = new Set<string>(REPLY_VERBOSITY_ORDER);

export function isReplyVerbosityId(value: string): value is ReplyVerbosityId {
  return _set.has(value);
}

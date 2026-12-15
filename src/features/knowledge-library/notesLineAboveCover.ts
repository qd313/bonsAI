/**
 * Title: The plugin's own notes line above a covered answer
 * Purpose: An ending question's whole answer sits behind one cover. When the turn earned one of the plugin's three
 *   fixed lines about the notes ("No close match in my notes, ..."), that line stands above the cover since plan 111
 *   (board 10 tab 5, card A). This takes it off again for code that asks what the AI's answer itself starts with.
 * Used for: strategyBranchesBehindCover.ts (does the answer open with a cover?) and kbNoteUsedByAnswer.ts (the line's
 *   own words must never make a note count as used).
 * Solves: both read the line as the answer's first sentence; the follow-up choice, whose words can hint at the
 *   ending, then showed under a shut cover.
 * Does not: change what is drawn or copied, or take off anything else: only these exact lines, in italics, with a
 *   cover right after. Any other words above a cover are the AI's own and stay.
 * Gotcha: the wording is the back end's (kb_not_in_notes_notice.py, put_notes_line_above_cover). Both sides are
 *   checked against tests/contracts/ending-cover-answers.json ("notes_lines").
 */
const NOTES_LINE_ABOVE_COVER_RE = new RegExp(
  "^\\s*\\*(?:" +
    [
      "Not in my notes — this answer is from the model's own knowledge\\.",
      "No close match in my notes, this answer leans on the model's own knowledge\\.",
      "No notes for this game — this answer is from the model's own knowledge\\.",
    ].join("|") +
    ")\\*\\s*\\n(?=```bonsai-spoiler)"
);

/** `answer` from its cover on when one of the plugin's fixed lines stands above it; else `answer` as it is. */
export function withoutNotesLineAboveCover(answer: string): string {
  return answer.replace(NOTES_LINE_ABOVE_COVER_RE, "");
}

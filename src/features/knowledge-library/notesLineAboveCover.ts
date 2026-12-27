/**
 * Title: The plugin's own notes line above a covered answer
 * Purpose: An ending question's whole answer sits behind one cover. When the turn earned one of the plugin's
 *   four fixed lines about the notes ("No close match in my notes, ..."), that line stands above the cover. This takes
 *   it off again for code that asks what the AI's answer itself starts with, and puts it at the foot of the answer,
 *   after a dash, when no closed cover is drawn.
 * Used for: strategyBranchesBehindCover.ts (does the answer open with a cover?) and kbNoteUsedByAnswer.ts (the line's
 *   own words must never make a note count as used); buildAnswerBubbleElement.tsx and answerCopyText.ts (the foot).
 * Solves: both would read the line as the answer's first sentence, and the follow-up choice, whose words can hint at
 *   the ending, would then show under a shut cover. And on a no-story game, whose covers open by themselves, the line
 *   would stand first, above plain text.
 * Does not: change the chat's file (where the line is drawn is worked out each time, so an older saved chat
 *   reads the same way), move the line when the person opens the cover by hand, or take off anything else: only these exact lines, in italics, with a
 *   cover right after. Any other words above a cover are the AI's own and stay.
 * Gotcha: the wording is the back end's (kb_not_in_notes_notice.py, put_notes_line_above_cover). Both sides are
 *   checked against tests/contracts/ending-cover-answers.json ("notes_lines").
 */
const NOTES_LINE_ABOVE_COVER_RE = new RegExp(
  "^\\s*\\*(?:" +
    [
      "Not in my notes — this answer is from the model's own knowledge\\.",
      "Not in my notes\\. What it asks for comes from Steam\\. How to get it is from the model's own knowledge\\.",
      "No close match in my notes, this answer leans on the model's own knowledge\\.",
      "No notes for this game — this answer is from the model's own knowledge\\.",
    ].join("|") +
    ")\\*\\s*\\n(?=```bonsai-spoiler)"
);

/** `answer` from its cover on when one of the plugin's fixed lines stands above it; else `answer` as it is. */
export function withoutNotesLineAboveCover(answer: string): string {
  return answer.replace(NOTES_LINE_ABOVE_COVER_RE, "");
}

/**
 * In: the answer with every cover this turn opens by itself already opened, and whether covers are drawn at all
 * (Settings). Out: the same text, with a notes line that stands first put at the foot after a dash, as under every
 * answer with no cover. Unchanged while the cover under the line is still a cover, and for any other answer.
 * `asSaved` is the answer before its covers were opened: only there is it certain that the line stood above a cover.
 */
export function notesLineToFootWhenUncovered(opened: string, asSaved: string, coversDrawn: boolean): string {
  const line = NOTES_LINE_ABOVE_COVER_RE.exec(asSaved)?.[0];
  if (!line || !opened.startsWith(line)) return opened;
  const rest = opened.slice(line.length);
  if (coversDrawn && rest.startsWith("```bonsai-spoiler")) return opened;
  return `${rest.trimEnd()}\n\n—\n${line.trim()}`;
}

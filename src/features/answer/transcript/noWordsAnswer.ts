/**
 * Title: An answer whose words are the plugin's, as the screen recognises it
 *
 * Purpose: Name the fixed sentence the back end puts in an answer when the AI wrote only a set of choices and
 * bonsAI could not read it, and say whether a piece of answer text is that sentence.
 *
 * Used for: kbNoteUsedByAnswer.ts, which looks for a note's words in what the AI wrote.
 *
 * Solves: The sentence speaks of a list, choices and a round arrow, so a note about an arrow could have been
 * shown as used by an answer that used nothing.
 *
 * Does not: Draw the sentence (it is drawn as any answer is) or decide when it is used (the back end does:
 * backend/answer/no_words_answers.py). Both sides are checked against tests/contracts/no-words-answers.json.
 */

export const UNREAD_CHOICES_TEXT =
  "The AI wrote only a list of choices, and bonsAI could not read it. Press the round arrow on your question to ask again.";

/* In: an answer's text, with or without the plugin's lines under it. Out: true when the answer is that sentence. */
export function isUnreadChoicesAnswer(text: string | null | undefined): boolean {
  return (text ?? "").trimStart().startsWith(UNREAD_CHOICES_TEXT);
}

/**
 * Title: An answer whose words are the plugin's, as the screen recognises it
 *
 * Purpose: Name the two fixed sentences the back end puts in an answer the AI wrote no sentences in: only a set of
 * choices bonsAI could not read, and only a checklist. Say whether a piece of answer text is one of them.
 *
 * Used for: buildAnswerBubbleElement.tsx and toastAnswerPreview.ts (a checklist alone has no answer bubble while
 * its list is drawn, and no words for the notification), answerCopyText.ts, and kbNoteUsedByAnswer.ts, which looks for a note's words in what the AI wrote.
 *
 * Solves: "No response text." stood over a good checklist (board 11 tab 6, card f2-B, plan 111). And the sentence
 * about choices speaks of a round arrow, so a note about an arrow could have counted as used.
 *
 * Does not: Draw the sentence about choices (it is drawn as any answer is) or decide when it is used (the back end does:
 * backend/answer/no_words_answers.py). Both sides are checked against tests/contracts/no-words-answers.json.
 */

export const UNREAD_CHOICES_TEXT =
  "The AI wrote only a list of choices, and bonsAI could not read it. Press the round arrow on your question to ask again.";

/* A mark in the chat's file. The screen shows it only where the list is not drawn, without its brackets. */
export const CHECKLIST_ALONE_TEXT = "(The answer is a checklist, with no other words.)";

/*
 * In: an answer's text. Out: true when the whole answer is the checklist drawn under it. `streaming`: the text is
 * still being revealed letter by letter at the finish, so the start of the mark counts too and never flashes by.
 */
export function isChecklistAloneAnswer(text: string | null | undefined, streaming = false): boolean {
  const said = (text ?? "").trim();
  return streaming ? said !== "" && CHECKLIST_ALONE_TEXT.startsWith(said) : said === CHECKLIST_ALONE_TEXT;
}

/** What the answer says where its checklist is not drawn (an older question, another mode, the game closed). */
export const CHECKLIST_ALONE_SHOWN = CHECKLIST_ALONE_TEXT.slice(1, -1);

/* In: an answer's text, with or without the plugin's lines under it. Out: true when the answer is that sentence. */
export function isUnreadChoicesAnswer(text: string | null | undefined): boolean {
  return (text ?? "").trimStart().startsWith(UNREAD_CHOICES_TEXT);
}

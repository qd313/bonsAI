/**
 * Title: A question as one short row of the Session list
 *
 * Purpose: The list under Show details names each question of the chat. A long one is cut between two words and ends
 * with "…", so the list never stops in the middle of a word with nothing to say there was more.
 * Used for: SessionContextStrip.tsx, which draws the rows.
 * Does not: Change the saved question, or how the two copies of one turn are told apart.
 */

const MOST_LETTERS = 48;

/**
 * In: the question. Out: the whole of it, or at most 48 letters ending at a word, then "…". Writing with no spaces
 * (Japanese), and one very long word, are cut at the 48th letter.
 */
export function sessionRowLabel(question: string): string {
  const text = question.replace(/\s+/g, " ").trim();
  const letters = Array.from(text);
  if (letters.length <= MOST_LETTERS) return text;
  const head = letters.slice(0, MOST_LETTERS + 1).join("");
  const space = head.lastIndexOf(" ");
  const cut = space > MOST_LETTERS / 2 ? head.slice(0, space) : letters.slice(0, MOST_LETTERS).join("");
  return `${cut.replace(/[\s,;:.!?-]+$/, "")}…`;
}

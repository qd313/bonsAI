/**
 * Title: The Search tab's words while it is still reading
 *
 * Purpose: The lines that stand where the matches or the notes will be before every read has answered, word
 * for word as mock-up board 28 draws them (docs/demos/mockup-board-28, tab 3).
 *
 * Used for: SearchTab.tsx.
 *
 * Solves: An unfinished read looked like an empty one: "Nothing has …", "You have not kept any notes yet."
 *
 * Does not: Know whether a read is under way (the tab does), or draw anything.
 */

/** In place of "N matches for 'word'" while something has not answered. */
export function searchingLine(count: number): string {
  if (count === 0) return "Searching…";
  return `${count} ${count === 1 ? "match" : "matches"} so far. Searching…`;
}

/** Under the hint, before a word is picked, while the chats and the notes are being read. */
export const LOADING_LINE = "Loading your chats and notes…";

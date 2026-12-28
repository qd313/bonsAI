/**
 * Title: The Search tab's words while it reads, and when a read fails
 *
 * Purpose: The lines that stand where the matches or the notes will be before every read has answered, or
 * after one has failed, word for word as mock-up board 28 draws them (docs/demos/mockup-board-28, tab 3), and
 * the one line of the real error that goes under them. The board draws the case where the chats and the notes
 * both fail; the other lines name what was not searched in the same words.
 *
 * Used for: SearchTab.tsx, and the notes sheet's UserNotesNotRead.tsx.
 *
 * Solves: An unfinished or failed read looked like an empty one: "Nothing has …", "You have not kept any notes
 * yet."
 *
 * Does not: Know what was read (the tab does), or draw anything.
 */

import { errorLine } from "../../shared/failureWords";

/** Which of the things that are searched could not be read. */
export type Unread = { chats: boolean; notes: boolean; library: boolean };

/** In place of "N matches for 'word'" while something has not answered. */
export function searchingLine(count: number): string {
  if (count === 0) return "Searching…";
  return `${count} ${count === 1 ? "match" : "matches"} so far. Searching…`;
}

/* "chats", "notes" or "chats and notes". */
function lists(chats: boolean, notes: boolean): string {
  return chats && notes ? "chats and notes" : chats ? "chats" : "notes";
}

/** Under the hint, before a word is picked, while the chats or the notes are being read. */
export function loadingLine(chats: boolean, notes: boolean): string {
  return `Loading your ${lists(chats, notes)}…`;
}

/** Before a word is picked, when the chats or the notes could not be read. */
export function notLoadedLine(chats: boolean, notes: boolean): string {
  return `Your ${lists(chats, notes)} did not load.`;
}

/**
 * In: what could not be read, how many matches are showing and whether the knowledge base was really searched.
 * Out: the line in place of "N matches for 'word'". "The search did not work." only when nothing of the
 * person's or the knowledge base's was searched and nothing is showing; otherwise it names what was left out.
 */
export function notSearchedLine(unread: Unread, matches: number, librarySearched: boolean): string {
  const { chats, notes, library } = unread;
  if (matches === 0 && chats && notes && !librarySearched) return "The search did not work.";
  if (!chats && !notes) return "The knowledge base was not searched.";
  if (!library) return `Your ${lists(chats, notes)} were not searched.`;
  const own = chats && notes ? "chats, notes" : lists(chats, notes);
  return `Your ${own} and the knowledge base were not searched.`;
}

/* A quoted path, then a bare one: each gives way to the file's own name. */
const QUOTED_PATH = /(['"])(?:~|[A-Za-z]:)?[\\/][^'"]*[\\/]([^'"\\/]*)\1/g;
const BARE_PATH = /(^|[\s(=:])(?:~|[A-Za-z]:)?[\\/](?:[^\\/\s'"]+[\\/])+/g;

/** The real error as the tab shows it: one line, and no folder path. The whole text is in the log. */
export function shownError(raw: string): string {
  return errorLine(raw).replace(QUOTED_PATH, "$1$2$1").replace(BARE_PATH, "$1");
}

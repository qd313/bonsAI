/**
 * Title: Whether an opened cover still hides the words it was opened on
 *
 * Purpose: While an answer is written the words of a cover change under the reader. Opening one gives leave for the
 * words that stood there and what is written on from them, never for others that turn up in the same place.
 *
 * Used for: BonsaiSpoilerFence (MainTabBonsaiAiMarkdownChunk.tsx), on every drawing of an opened cover.
 *
 * Solves: The back end can cover an earlier sentence, and that cover then stands where the opened one stood. With
 * only a word in common it stayed open while its other words came.
 *
 * Does not: Know who is named. When in doubt it says no: the cover shuts and one press opens it again.
 */

/** Fewer letters than this in common ("The Hollow") say nothing about it being the same sentence. */
const LETTERS_IN_COMMON = 12;

/** In: the cover's words when it was opened, and its words now. Out: whether it may stay open. */
export function mayStayOpen(openedOn: string, now: string): boolean {
  if (now === openedOn) return true;
  const before = openedOn.trimEnd();
  const words = now.trimEnd();
  const common = Math.min(before.length, words.length);
  if (words.slice(0, common) !== before.slice(0, common)) return false;
  if (words.slice(0, common).replace(/\s/g, "").length < LETTERS_IN_COMMON) return false;
  /* Shorter: the back end takes back at most the last word, which could still become a name. */
  if (words.length < before.length) return words.length >= before.replace(/\s*\S+$/, "").length;
  return true;
}

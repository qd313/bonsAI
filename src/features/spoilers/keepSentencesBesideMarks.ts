/**
 * Title: A mark with a sentence beside it, inside an opened cover
 *
 * Purpose: The AI sometimes puts a second mark of three backticks inside a cover with a sentence right beside it
 * ("``` Phase two. Watch out."). Markdown reads that as the start of a code box and the sentence as the box's
 * language, which is never shown. This takes the mark out and keeps the sentence.
 *
 * Used for: MainTabBonsaiAiMarkdownChunk.tsx, on a cover's words before they are drawn.
 * Solves: A sentence missing from an opened cover.
 * Does not: Decide where a cover starts or ends, or touch a real code box inside a cover and its language's name.
 */
import { stepFence, type OpenFence } from "../answer/markdown/markdownFenceReader";

/** What may stand before a mark on its line: indent, quote marks, a list marker. */
const LEAD = String.raw`[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?`;
/** A mark with a sentence beside it: two words or more, or one that starts with a capital and ends like a
 *  sentence. A language's name is neither. Group 1 is what stands before the mark, group 2 the sentence. */
const SENTENCE_BESIDE_MARK_RE = new RegExp(
  "^(" + LEAD + String.raw`)(?:\`{3,}|~{3,})[ \t]*(?![ \t{]|bonsai-)([^\s\`]+[ \t]+\S[^\`]*|[A-Z][^\s\`]*[.!?:])[ \t]*$`
);
const LEAD_RE = new RegExp("^" + LEAD);

/** `words`, a cover's own words, with every sentence that stood beside a mark left as a line of words. */
export function keepSentencesBesideMarks(words: string): string {
  if (!/`{3}|~{3}/.test(words)) return words;
  let open: OpenFence | null = null; // a real code box inside the cover, which stays as it is
  return words
    .split("\n")
    .map((line) => {
      const beside = open ? null : SENTENCE_BESIDE_MARK_RE.exec(line);
      if (beside) return beside[1]! + beside[2]!;
      open = stepFence(line.replace(LEAD_RE, ""), open).open;
      return line;
    })
    .join("\n");
}

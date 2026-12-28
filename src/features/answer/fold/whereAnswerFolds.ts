/**
 * Title: Where a long answer folds
 *
 * Purpose: Splits a finished answer into the start, which stays on screen, and what waits behind "Show the rest".
 *
 * Used for: FoldableAnswer.tsx, which draws the two halves.
 *
 * Solves: The start has to say something. About half of the AI's long answers open with an empty sentence ("To defeat
 * the False Knight, you need to manage his armor"), and one opened with two shut covers. So the start is not just the
 * first paragraph.
 *
 * Does not: Decide whether or when an answer folds (useAnswerFold.ts), or draw anything.
 *
 * How it works: the text is read with the panel's own markdown reader, so a list, a code box and a cover are one piece
 * here exactly when they are one on screen.
 * 1. The start takes whole pieces, a paragraph or one item of a list, until it holds START_LETTERS. A shut cover, a title
 *    and a line that only announces the next one ("His attacks include:") say nothing. They count no letters, and the
 *    start never ends on one.
 * 2. A piece that would take it past START_MOST stays behind. Only a paragraph that long is cut, at a sentence end.
 * 3. The plugin's own lines at the end of an answer ("bonsAI safety check: ...", "No close match in my notes, ...")
 *    each start with a dash on a line of its own. They are the foot, and stay in sight under the start.
 *
 * Gotcha: a cover that the AI never closed runs to the end of the text, and a line of the plugin behind it is inside
 * that cover, here as on screen.
 */
import { parseLikeThePanel, type MdNode } from "../markdown/markdownFenceReader";
import { sentenceEndNear } from "../markdown/splitResponseIntoChunks";
import { drawsNothing } from "../../spoilers/emptyCovers";

/** About how many letters the start holds. */
const START_LETTERS = 300;
/** The most it grows to: about 200 of the 295 points an answer has on the Deck's own screen. */
const START_MOST = 500;

/** The dash line the back end puts over each of its own lines at the end of an answer. */
const PLUGIN_LINE = /^—\n/;

type AnswerFold = {
  /** What stays on screen. */
  start: string;
  /** All that comes after it, the foot too. */
  rest: string;
  /** The plugin's own lines at the end, or "". */
  foot: string;
};

type Piece = { node: MdNode; from: number; to: number };

const piecesOf = (nodes: MdNode[] | undefined): Piece[] =>
  (nodes ?? []).flatMap((node) => {
    if (node.type === "list") return piecesOf(node.children);
    const from = node.position?.start.offset;
    const to = node.position?.end.offset;
    return from == null || to == null ? [] : [{ node, from, to }];
  });

/** A shut cover, a title (a heading, or a line that is only bold), or a line that ends in a colon. */
function saysNothing({ type, lang, children }: MdNode, words: string): boolean {
  if (type === "heading" || (type === "code" && lang?.toLowerCase() === "bonsai-spoiler")) return true;
  return type === "paragraph" && (/:\**$/.test(words) || (children?.length === 1 && children[0]!.type === "strong"));
}

/** In: a finished answer as the bubble draws it. Out: where it folds, or null when nothing would be hidden. */
export function whereAnswerFolds(text: string): AnswerFold | null {
  const pieces = piecesOf(parseLikeThePanel(text).children);
  let footAt = text.length;
  while (pieces.length && PLUGIN_LINE.test(text.slice(pieces[pieces.length - 1]!.from))) footAt = pieces.pop()!.from;

  let end = 0;
  let letters = 0;
  for (const { node, from, to } of pieces) {
    if (letters >= START_LETTERS) break;
    const words = text.slice(from, to);
    if (saysNothing(node, words)) continue;
    let upTo = to;
    if (to > START_MOST) {
      if (node.type === "paragraph") upTo = from + sentenceEndNear(words, START_LETTERS - letters);
      if (upTo === to && end > 0) break;
    }
    letters += upTo - from;
    end = upTo;
    if (upTo < to) break;
  }
  const behind = text.slice(end, footAt).trim();
  if (!end || !behind || drawsNothing(behind)) return null;
  return { start: text.slice(0, end).trim(), rest: text.slice(end).trim(), foot: text.slice(footAt).trim() };
}

/**
 * Title: A cover that holds no words is not there
 *
 * Purpose: The AI sometimes opens a hidden part and closes it with nothing between. The screen drew no box for it, but
 * the D-pad stopped on the empty spot, Copy said a spoiler was hidden and the notes waited for it to be opened. These
 * answer what else has to know about such a part.
 *
 * Used for: buildAnswerSections.tsx and whereAnswerFolds.ts (no stop and no "Show the rest" for it),
 * answerKeepsAShutCover (the notes), and strategyBranchesBehindCover.ts (the follow-up choice).
 *
 * Solves: An empty D-pad stop, and chats saved with such a part before the back end took it out (empty_covers.py).
 *
 * Does not: Change a word or a mark of the answer, or judge one that is still arriving: its words may be on the way.
 * What holds no words is coverHasNoWords (markdownFenceReader.ts), which Copy asks too.
 *
 * How it works: the panel's own markdown reader says which covers there are and what stands in each.
 */
import { coverHasNoWords, coverWords, parseLikeThePanel, type MdNode } from "../answer/markdown/markdownFenceReader";
import { cutAnswerSections } from "../answer/markdown/splitResponseIntoChunks";

const isCover = (node: MdNode): boolean => node.type === "code" && node.lang?.toLowerCase() === "bonsai-spoiler";
const isEmpty = (cover: MdNode): boolean => coverHasNoWords(coverWords(cover.meta, cover.value ?? ""));

/** What only holds other pieces: with nothing in them, a bare bullet or quote bar is all there is to see. */
const HOLDERS = new Set(["root", "list", "listItem", "blockquote"]);

function coversIn(node: MdNode): MdNode[] {
  return isCover(node) ? [node] : (node.children ?? []).flatMap(coversIn);
}

/** Whether `text` holds an empty cover and nothing else to show. */
export function drawsNothing(text: string): boolean {
  if (!/bonsai-spoiler/i.test(text)) return false;
  let found = false;
  const nothing = (node: MdNode): boolean => {
    if (isCover(node)) {
      found = true;
      return isEmpty(node);
    }
    return HOLDERS.has(node.type) && (node.children ?? []).every(nothing);
  };
  return nothing(parseLikeThePanel(text)) && found;
}

/**
 * Whether every cover's mark in `text` opens a cover that holds no words, read whole and in the parts the screen draws
 * one by one. A mark the reader cannot place counts as a cover with words.
 */
export function keepsNoCover(text: string): boolean {
  const marks = text.match(/(?:`{3,}|~{3,})[ \t]*bonsai-spoiler/gi)?.length ?? 0;
  const whole = coversIn(parseLikeThePanel(text));
  const inParts = cutAnswerSections(text).flatMap((part) => coversIn(parseLikeThePanel(part)));
  return whole.length === marks && [...whole, ...inParts].every(isEmpty);
}

/** `text` from the first thing on it that is not an empty cover. */
export function withoutLeadingEmptyCovers(text: string): string {
  let rest = text;
  for (;;) {
    const first = /bonsai-spoiler/i.test(rest) ? parseLikeThePanel(rest).children?.[0] : undefined;
    const end = first?.position?.end.offset;
    if (!first || end == null || !isCover(first) || !isEmpty(first)) return rest;
    rest = rest.slice(end).trimStart();
  }
}

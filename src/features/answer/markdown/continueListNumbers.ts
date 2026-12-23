/**
 * Title: A "1." list that goes on into the next part of an answer
 *
 * Purpose: Some models write "1." before every item and leave the counting to markdown. An answer is
 * drawn part by part (cutAnswerSections), each part on its own, so a part that begins inside such a
 * list would count from 1 again. This writes the number the whole answer gives that item into the
 * part's first "1." of the list; markdown counts on from there.
 *
 * Used for: answerSectionBodies (buildAnswerSections.tsx), for what is drawn only. Copy and Save to
 * Desktop keep the AI's own text.
 *
 * Solves: ten items drawn 1 2 3, 1 2 3 4, 1 2 3. A list the AI numbered itself needs nothing here:
 * its parts begin "4.", and the drawing keeps that number.
 *
 * Does not: join lists that markdown reads as separate ones. "1." items with a paragraph or a cover
 * between them that is not indented under an item are separate lists in the whole answer too, and
 * nothing says they were meant as one, so each stays as written.
 *
 * How it works: each part after the first that has a "1." line is read the way the panel reads it.
 * For each of its numbered lists that starts at 1, the answer up to that item is read the same way,
 * and if that reading counts the item as the Nth, the part's "1" becomes N.
 *
 * The cost while an answer is written: reading the answer up to an item is the long read, and the
 * number it gives depends only on the text before the item's marker. So the number is kept under that
 * text, and each list is counted once, however many words follow. A part that has closed also keeps
 * where its lists begin, so it is not read again. Only the growing part is, and it is short.
 */
import { parseLikeThePanel, type MdNode } from "./markdownFenceReader";

const ONE_MARKER_LINE = /^[ \t]*1[.)](\s|$)/m;
const MAX_KEPT = 100;
/** The number an item gets, by the text before its marker, which is all the number depends on. */
const numbers = new Map<string, number>();
/** Where the lists starting at 1 have their first items in a closed part, by the part's text. */
const places = new Map<string, number[]>();

function keep<T>(store: Map<string, T>, key: string, value: T): T {
  if (store.size >= MAX_KEPT) store.clear();
  store.set(key, value);
  return value;
}

/** Every numbered list in the tree. */
function numberedLists(node: MdNode, out: MdNode[] = []): MdNode[] {
  if (node.type === "list" && node.ordered) out.push(node);
  for (const child of node.children ?? []) numberedLists(child, out);
  return out;
}

/** The number the whole answer gives the item whose marker follows `before`, or 1 when it is no item there. */
function readNumber(before: string): number {
  const at = before.length;
  const lineStart = before.lastIndexOf("\n") + 1;
  /* A stand-in item: the number does not depend on the item's words, which may still be arriving. */
  for (const list of numberedLists(parseLikeThePanel(`${before}1. x`))) {
    const index = (list.children ?? []).findIndex((item) => {
      const from = item.position?.start.offset;
      return from != null && from >= lineStart && from <= at;
    });
    if (index >= 0) return (list.start ?? 1) + index;
  }
  return 1;
}

/** Where each numbered list of `part` that starts at 1 has its first item, the last one first. */
function firstItems(part: string): number[] {
  return numberedLists(parseLikeThePanel(part))
    .filter((list) => list.start === 1)
    .map((list) => list.children?.[0]?.position?.start.offset)
    .filter((at): at is number => at != null)
    .sort((a, b) => b - a); // last first, so an earlier place is not moved by a later change
}

/** `part`, which begins at `partStart` of `text`, with its lists' first "1." counted on. */
function countOn(text: string, part: string, partStart: number, closed: boolean): string {
  let out = part;
  for (const at of places.get(part) ?? (closed ? keep(places, part, firstItems(part)) : firstItems(part))) {
    const before = text.slice(0, partStart + at);
    const number = numbers.get(before) ?? keep(numbers, before, readNumber(before));
    if (number <= 1) continue;
    const head = out.slice(0, at);
    /* A list that does not start at 1 cannot break into a paragraph: it needs an empty line first. */
    const gap = /\S[^\n]*\n[ \t]*$/.test(head) ? "\n" : "";
    out = head + gap + out.slice(at).replace(/^(\s*)0*1(?=[.)])/, `$1${number}`);
  }
  return out;
}

/** The parts of `text` (cutAnswerSections), with "1." lists counted on across the cuts. */
export function continueListNumbers(text: string, parts: string[]): string[] {
  let from = 0;
  return parts.map((part, i) => {
    const partStart = text.indexOf(part, from);
    from = partStart + part.length;
    if (i === 0 || partStart < 0 || !ONE_MARKER_LINE.test(part)) return part;
    return countOn(text, part, partStart, i < parts.length - 1);
  });
}

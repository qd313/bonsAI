/**
 * Title: Words a cover's broken marks left in view are covered
 *
 * Purpose: Two faults in an answer put words in view that a cover should hold. The AI writes one mark of three
 * backticks too many after a cover: it opens a plain code box that nothing closes, and the words that follow stand
 * in it. Or it starts a cover behind a list number where Markdown can start no list ("10." under a line of words):
 * the mark is read as words and so are the hidden ones. From either place on, the answer is one cover.
 *
 * Used for: withLeftOpenBlocksShut (unwrapAskedEntitySpoilerFences.ts), for the bubble and Copy, on turns that keep
 * covers shut, and toastAnswerPreview.ts, for the pop-up, always. Copy also asks which of the plugin's lines the
 * screen shows (withPluginLinesShown).
 *
 * Solves: Seen on the Deck with a Quick answer, where no name is protected and so nothing else covered those words.
 *
 * Does not: Change the words above that place. A code box that was closed, has a language's name, or has no cover
 * before it is left alone. The plugin's own lines at the end of the answer (pluginLines.ts) are never covered.
 *
 * How it works: the panel's own markdown reader says which covers and boxes there are. The plugin's lines come off
 * the end first. Everything from the fault to the end of the words goes under one cover at the edge, without its
 * marks, so neither reader can end that cover early. It, and every cover above it, is marked "shut": naming the
 * thing asked about opens none of them. It has a closing mark only where the plugin's lines follow below. Where the
 * cut into the screen's parts would still go through that cover, it starts at the first cover instead, and failing
 * that the whole answer goes under it. While the answer writes, the words from the fault on only wait, as any code
 * box's do: a cover put up then would have to come down again if a closing mark arrived.
 */
import { hasBalancedFenceMarkers } from "../answer/markdown/markdownFenceReader";
import { splitPluginLines } from "../answer/markdown/pluginLines";
import { cutAnswerSections } from "../answer/markdown/splitResponseIntoChunks";
import { aCutGoesThroughACover, blocksIn, everyBlockIsInOrder, hasWords, lineStart, type Block } from "./setCoversApart";

/** A mark, with the cover's name when it has one. */
const MARK_RE = /(?:`{3,}|~{3,})(?:[ \t]*bonsai-spoiler)?/gi;

/** A list number, and whatever stands before it, with a cover's mark behind it. */
const NUMBERED_COVER_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*\d+[.)][ \t]+(?=(?:`{3,}|~{3,})[ \t]*bonsai-spoiler)/gm;

/** The second word of this rule's cover: it never opens for naming the thing asked about, closing mark or not. */
const KEPT_SHUT = "shut";
export const isKeptShutCover = (fenceText: string): boolean =>
  new RegExp(`^\\s*\`{3}bonsai-spoiler ${KEPT_SHUT}\\b`).test(fenceText);

/**
 * `head` with no cover in it that opens for naming the thing asked about. On an answer whose marks went wrong none
 * does: opening one takes its marks away, the rest is then read otherwise, and the cover below it can end up as
 * words in a code box.
 */
const noneOpensByName = (head: string) => head.replace(/```bonsai-spoiler(?=\s*\n)/gi, `$& ${KEPT_SHUT}`);

/** `tail` without its marks, and `lead` off the start of its lines. */
function withoutMarks(tail: string, lead: string): string {
  const rows = tail.split("\n").map((row) => (row.startsWith(lead) ? row.slice(lead.length) : row));
  return rows.join("\n").replace(MARK_RE, "").replace(/^\s*\n/, "");
}

/** `head`, then `tail` under one cover, and under that the plugin's `lines`, outside it. */
function coveredFrom(head: string, tail: string, lead: string, lines: string): string {
  const words = withoutMarks(tail, lead);
  const above = noneOpensByName(head);
  const cover = `${above}\`\`\`bonsai-spoiler ${KEPT_SHUT}\n${words}`;
  if (!lines) return cover;
  return words.trim() ? `${cover.trimEnd()}\n\`\`\`${lines}` : `${above.trimEnd()}${lines}`;
}

/**
 * The first box with words that an extra mark after a cover opened and nothing closes. An extra closing mark is one
 * of the cover's own kind and no longer than it, or a row of six and more. A longer one belongs to a code box that
 * setCoversApart ended early, and what follows it is not the cover's. `evenEmpty`: a box with nothing in it counts
 * too, where the plugin's lines stood in it.
 */
function firstLeftOpen(blocks: Block[], evenEmpty: boolean): Block | undefined {
  let cover: Block | undefined;
  return blocks.find((block) => {
    if (block.cover) cover = block;
    if (block.cover || !cover || block.closed || block.opener.trim() !== block.mark) return false;
    const extra = block.mark[0] === cover.mark[0] && (block.mark.length <= cover.mark.length || block.mark.length >= 6);
    return extra && (evenEmpty || hasWords(block.rows));
  });
}

/** Where the first cover's mark stands that the reader takes for words, or -1. */
function firstUnreadCover(text: string, blocks: Block[]): number {
  for (const found of text.matchAll(NUMBERED_COVER_RE)) {
    const at = found.index + found[0].length;
    if (!blocks.some((block) => block.cover && block.from <= at && at < block.to)) return at;
  }
  return -1;
}

/** Where the words to cover start, the text kept above them, and what comes off the start of their lines. */
type Fault = { at: number; head: string; lead: string };

/** The first fault: a cover the reader takes for words (kept on a line of its own), or a box an extra mark opened. */
function firstFault(text: string, blocks: Block[], evenEmpty: boolean): Fault | undefined {
  const box = firstLeftOpen(blocks, evenEmpty);
  const start = box ? lineStart(text, box.from) : text.length;
  const unread = firstUnreadCover(text, blocks);
  if (unread >= 0 && unread < start) return { at: unread, head: `${text.slice(0, unread)}\n`, lead: "" };
  if (!box) return undefined;
  // The box may stand in a list or a quote: what stood before its mark comes off its lines, so the words read well.
  return { at: start, head: text.slice(0, start), lead: text.slice(start, box.from).replace(/[^\s>]/g, " ") };
}

const letters = (text: string): number => text.replace(/\s/g, "").length;

/**
 * Of `text` as the screen cuts and reads it: how many of `own`, the plugin's lines, stand in a box or cover, how many
 * letters of them are covered, and how many letters are covered in all.
 */
function readInParts(text: string, own: string[]): { held: number; ownCovered: number; covered: number } {
  const blocks = cutAnswerSections(text).flatMap((part) => blocksIn(part));
  const holds = (block: Block, line: string) => block.rows.join("\n").includes(line);
  const covers = blocks.filter((block) => block.cover);
  return {
    held: own.filter((line) => blocks.some((block) => holds(block, line))).length,
    ownCovered: own.reduce((sum, line) => sum + (covers.some((block) => holds(block, line)) ? letters(line) : 0), 0),
    covered: covers.reduce((sum, block) => sum + letters(block.rows.join("\n")), 0),
  };
}

/** The lines of `lines` (splitPluginLines) that are words: a picture's sentence stands with no dash over it. */
const worded = (lines: string): string[] => lines.split("\n").filter((each) => each !== "" && each !== "\u2014");

/**
 * `copied`, what Copy made of `text` by reading it in one piece, with the plugin's lines the screen shows. The screen
 * reads `text` in parts, and can show those lines under no cover where the one-piece reading left them inside one. Then
 * the AI's words go through `read` as before and the lines follow, so no word of the AI's is added.
 */
export function withPluginLinesShown(copied: string, text: string, read: (words: string) => string): string {
  const { words, lines } = splitPluginLines(text);
  const own = worded(lines);
  if (own.every((line) => copied.includes(line)) || readInParts(text, own).ownCovered) return copied;
  return `${read(words).trimEnd()}${lines}`;
}

/**
 * `text` with the plugin's lines at its end outside a code box the words above left open: the box is closed above
 * them, with the first mark that does it for both readers. Asked last, once every cover that opens by itself has lost
 * its marks (buildAnswerBubbleElement.tsx). For turns this rule leaves alone (covers switched off, a
 * game with no story) and boxes it does not count. Where every mark would uncover something, `text` stays.
 */
export function linesBelowAnOpenBox(text: string): string {
  const { words, lines } = splitPluginLines(text);
  const rows = lines.split("\n").filter((each) => each !== "");
  const own = worded(lines);
  if (!own.length || !/`{3}|~{3}/.test(words)) return text;
  const before = readInParts(text, own);
  if (!before.held) return text;
  /* What may leave the covers: these lines and their dashes, and not one letter of the answer's own words. */
  const mayLeave = before.ownCovered + (rows.length - own.length);
  /* The words' own longer marks too: a block opened with six is ended by six, and by none of the short ones. */
  for (const mark of ["```", "````", "`````", "~~~", "~~~~", ...(words.match(/`{6,}|~{5,}/g) ?? [])]) {
    const out = `${words.trimEnd()}\n${mark}${lines}`;
    const after = readInParts(out, own);
    if (!after.held && after.covered >= before.covered - mayLeave) return out;
  }
  return text;
}

export function shutLeftOpenBlocks(text: string, streaming: boolean): string {
  if (!/bonsai-spoiler/i.test(text)) return text;
  // With every mark written the usual way both readers agree: while the answer writes a box still open is already
  // held back, and after that there is nothing to do without one. This spares reading the whole answer.
  if (everyBlockIsInOrder(text) && (streaming || hasBalancedFenceMarkers(text))) return text;
  const { words, lines } = splitPluginLines(text);
  const blocks = blocksIn(words);
  const fault = firstFault(words, blocks, lines !== "");
  if (!fault) return text;
  const { at, head, lead } = fault;
  // The words wait under the box for a code block, whether or not the line reader saw one open.
  if (streaming) return noneOpensByName(hasBalancedFenceMarkers(head) ? `${head}\`\`\`\n` : head);
  let out = coveredFrom(head, words.slice(at), lead, lines);
  const first = blocks.find((block) => block.cover && block.from < at);
  if (first && aCutGoesThroughACover(out)) {
    const from = lineStart(words, first.from);
    out = coveredFrom(words.slice(0, from), words.slice(from), "", lines);
  }
  return aCutGoesThroughACover(out) ? coveredFrom("", words, "", lines) : out;
}

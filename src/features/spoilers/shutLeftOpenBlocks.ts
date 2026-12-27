/**
 * Title: Words a cover's broken marks left in view are covered
 *
 * Purpose: Two faults in an answer put words in view that a cover should hold. The AI writes one mark of three
 * backticks too many after a cover: it opens a plain code box that nothing closes, and the words that follow stand
 * in it. Or it starts a cover behind a list number where Markdown can start no list ("10." under a line of words):
 * the mark is read as words and so are the hidden ones. From either place on, the answer is one cover.
 *
 * Used for: withLeftOpenBlocksShut (unwrapAskedEntitySpoilerFences.ts), for the bubble and Copy, on turns that keep
 * covers shut.
 *
 * Solves: Seen on the Deck with a Quick answer, where no name is protected and so nothing else covered those words.
 *
 * Does not: Change anything above that place. A code box that was closed, has a language's name, or has no cover
 * before it is left alone.
 *
 * How it works: the panel's own markdown reader says which covers and boxes there are. Everything from the fault to
 * the end goes under one cover at the edge, without its marks: with no mark left below it, neither reader can end the
 * cover early, and nothing that was covered can open. Where the cut into the screen's parts would still go through
 * that cover, the whole answer goes under it (or, for an extra mark, first from the first cover on). While the answer
 * writes, the words under an extra mark only wait, as any code box's do: a cover put up then would have to come down
 * again if a closing mark arrived.
 */
import { hasBalancedFenceMarkers } from "../answer/markdown/markdownFenceReader";
import { aCutGoesThroughACover, blocksIn, everyBlockIsInOrder, hasWords, lineStart, type Block } from "./setCoversApart";

/** A mark, with the cover's name when it has one. */
const MARK_RE = /(?:`{3,}|~{3,})(?:[ \t]*bonsai-spoiler)?/gi;

/** A list number, and whatever stands before it, with a cover's mark behind it. */
const NUMBERED_COVER_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+[ \t>]*)*\d+[.)][ \t]+(?=(?:`{3,}|~{3,})[ \t]*bonsai-spoiler)/gm;

/** `text` with everything from `at` on under one cover, its marks gone and `lead` off the start of its lines. */
function coveredFrom(text: string, at: number, lead: string): string {
  const lines = text.slice(at).split("\n");
  const words = lines.map((line) => (line.startsWith(lead) ? line.slice(lead.length) : line)).join("\n");
  return `${text.slice(0, at)}\`\`\`bonsai-spoiler\n${words.replace(MARK_RE, "").replace(/^\s*\n/, "")}`;
}

/**
 * The first box with words that an extra mark after a cover opened and nothing closes. An extra closing mark is one
 * of the cover's own kind and no longer than it, or a row of six and more. A longer one belongs to a code box that
 * setCoversApart ended early, and what follows it is not the cover's.
 */
function firstLeftOpen(blocks: Block[]): Block | undefined {
  let cover: Block | undefined;
  return blocks.find((block) => {
    if (block.cover) cover = block;
    if (block.cover || !cover || block.closed || block.opener.trim() !== block.mark) return false;
    const extra = block.mark[0] === cover.mark[0] && (block.mark.length <= cover.mark.length || block.mark.length >= 6);
    return extra && hasWords(block.rows);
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

/** The answer from the cover's mark at `at` on as that cover, on a line of its own. It is the AI's own cover, so a
 *  finished one is closed and opens by the same rules as any. */
function coveredFromMark(text: string, at: number, streaming: boolean): string {
  const close = streaming ? "" : "\n```";
  const out = coveredFrom(`${text.slice(0, at)}\n${text.slice(at)}`, at + 1, "") + close;
  return aCutGoesThroughACover(out, !streaming) ? coveredFrom(text, 0, "") + close : out;
}

export function shutLeftOpenBlocks(text: string, streaming: boolean): string {
  if (!/bonsai-spoiler/i.test(text)) return text;
  // With every mark written the usual way both readers agree: while the answer writes a box still open is already
  // held back, and after that there is nothing to do without one. This spares reading the whole answer.
  if (everyBlockIsInOrder(text) && (streaming || hasBalancedFenceMarkers(text))) return text;
  const blocks = blocksIn(text);
  const box = firstLeftOpen(blocks);
  const start = box ? lineStart(text, box.from) : text.length;
  const unread = firstUnreadCover(text, blocks);
  if (unread >= 0 && unread < start) return coveredFromMark(text, unread, streaming);
  if (!box) return text;
  if (streaming) {
    // The words wait under the box for a code block, whether or not the line reader saw this one open.
    const before = text.slice(0, start);
    return hasBalancedFenceMarkers(before) ? `${before}\`\`\`\n` : before;
  }
  // The box may stand in a list or a quote: what stood before its mark comes off its lines, so the words read well.
  let out = coveredFrom(text, start, text.slice(start, box.from).replace(/[^\s>]/g, " "));
  if (aCutGoesThroughACover(out)) out = coveredFrom(text, lineStart(text, blocks.find((b) => b.cover)!.from), "");
  if (aCutGoesThroughACover(out)) out = coveredFrom(text, 0, "");
  return out;
}

/**
 * Title: Where a cover starts and ends when the marks beside it are broken
 *
 * Purpose: The AI sometimes opens a code block and never closes it, or writes a stray mark or a long row of
 * backticks, and then a cover. Read by the rules, the cover is more code, and its words can be read. This closes
 * the code block in front of the cover, so the cover is a cover. The AI also writes on beside a cover's closing
 * mark ("``` Then heal."), which closes nothing by the rules; that sentence gets a line of its own.
 *
 * Used for: expandOneLineSpoilerFences.ts, once every cover's mark has its own line.
 *
 * Solves: hidden words in plain view inside a code box, and the rest of an answer swallowed by a cover.
 *
 * Does not: decide what is a spoiler, look inside a cover, or touch a code block with no cover in it. The back end
 * has the same rule in py_modules/backend/spoilers/set_covers_apart.py, and
 * tests/contracts/covers-beside-broken-marks.json holds the two together.
 *
 * How it works: the panel's own markdown reader says which code blocks there are, so quotes and lists are read
 * exactly as they are drawn. A cover's opening mark inside a code block gets that block's closing mark in front of
 * it. A code block with nothing in it was no block: its mark goes, and words written beside the mark stay as words.
 * Words beside a cover's closing mark count only when they are a whole sentence and the cover already holds words:
 * anything less may open a code block inside the cover, and stays hidden. A cover on a bullet or in a quote whose
 * words stand outside it is moved out to the edge, up to its mark.
 * An answer with every block in order is not read at all, since this runs on every new word.
 */
import { parseLikeThePanel, type MdNode } from "../answer/markdown/markdownFenceReader";
import { cutAnswerSections } from "../answer/markdown/splitResponseIntoChunks";

/** A cover's mark at the start of a line, after nothing but indent, quote marks and list marks. */
const COVER_MARK_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+[ \t>]*)*(`{3,}|~{3,})[ \t]*bonsai-spoiler/i;
const LANGUAGE_RE = /^[\w+#.-]*\s*$/;

/** Whether every block in the text is written the usual way: each mark at the very start of its line, each block
 *  closed before the next one opens. Nothing is broken then. */
function everyBlockIsInOrder(text: string): boolean {
  let open: string | null = null;
  for (const line of text.split("\n")) {
    if (!/`{3}|~{3}/.test(line)) continue;
    const found = /^(`{3,}|~{3,})([^`~]*)$/.exec(line);
    if (!found || (open !== null && (found[2]!.trim() || !found[1]!.startsWith(open)))) return false;
    open = open === null ? found[1]! : null;
  }
  return true;
}

/** A sentence beside a mark: a space, a start that is no small letter (a language's name is), and a full stop. */
const MARK_AND_SENTENCE_RE = /^([ \t>]*)(`{3,}|~{3,})([ \t]+[^\sa-z{][^\n]*?[.!?]["')\]*_]*(?:\s.*)?)$/;
const hasWords = (rows: string[]): boolean => rows.some((row) => /[^\s>]/.test(row));

/** Each fenced block the panel draws: where it is, its lines, its mark, its kind, and whether its own mark closed it. */
type Block = { from: number; to: number; opener: string; rows: string[]; mark: string; cover: boolean; closed: boolean };

function blocksIn(text: string, node: MdNode = parseLikeThePanel(text), out: Block[] = []): Block[] {
  for (const child of node.children ?? []) {
    const from = child.position?.start.offset;
    const to = child.position?.end.offset;
    if (child.type !== "code") blocksIn(text, child, out);
    else if (from != null && to != null) {
      const [opener, ...rows] = text.slice(from, to).split("\n") as [string, ...string[]];
      const mark = /^(?:`{3,}|~{3,})/.exec(opener)?.[0];
      const words = child.value ?? "";
      if (!mark || (words && words.split("\n").length > rows.length)) continue; // indented code, which has no mark
      const last = rows[rows.length - 1]?.replace(/^[\s>]*/, "").trimEnd() ?? "";
      const closed = last.startsWith(mark) && last.split(mark[0]!).join("") === "" && !words.endsWith(last);
      const cover = child.lang?.toLowerCase().startsWith("bonsai-spoiler") ?? false;
      out.push({ from, to, opener, rows, mark, cover, closed });
    }
  }
  return out;
}

const lineStart = (text: string, at: number): number => text.lastIndexOf("\n", at - 1) + 1;

/**
 * A mark that stands so far in that it marks nothing, moved to the start of its line; null when there is none. The
 * rest of the screen does see a mark there, and the two then disagree on where the next cover starts. Inside a
 * cover such a mark is taken out, so the cover does not end at it.
 */
function moveMarksOut(text: string, blocks: Block[]): string | null {
  const real = new Set(blocks.flatMap((b) => [lineStart(text, b.from), ...(b.closed ? [lineStart(text, b.to)] : [])]));
  const moved = text.replace(/^(?: {4}| {0,3}\t)[ \t]*(`{3,}|~{3,})/gm, (whole, mark: string, at: number) => {
    if (real.has(at)) return whole;
    return blocks.some((b) => b.cover && b.from < at && at < b.to) ? "" : mark;
  });
  return moved === text ? null : moved;
}

/** A code block with a cover in it, as two blocks; null when there is no cover in it. */
function endBeforeCover(opener: string, mark: string, rows: string[], lead: string): string[] | null {
  const at = rows.findIndex((row) => COVER_MARK_RE.test(row));
  if (at < 0) return null;
  const inside = rows.slice(0, at);
  const beside = opener.slice(mark.length);
  return hasWords(inside)
    ? [opener, ...inside, lead + mark, ...rows.slice(at)]
    : [LANGUAGE_RE.test(beside) ? "" : beside.trim(), ...rows];
}

/** A cover with a sentence beside its closing mark, ended there; null when there is none. */
function endBeforeSentence(opener: string, mark: string, rows: string[]): string[] | null {
  for (const [at, row] of rows.entries()) {
    const found = MARK_AND_SENTENCE_RE.exec(row);
    if (!found?.[2]!.startsWith(mark)) continue;
    const words = [opener.slice(mark.length).trim().slice("bonsai-spoiler".length), ...rows.slice(0, at)];
    if (!hasWords(words)) continue;
    return [opener, ...rows.slice(0, at), found[1]! + found[2]!, found[1]! + found[3]!.trim(), ...rows.slice(at + 1)];
  }
  return null;
}

/** The text with its first fault taken away, or null when there is none. */
function mendOne(text: string): string | null {
  const blocks = blocksIn(text);
  for (const { from, to, opener, rows, mark, cover, closed } of blocks) {
    const start = lineStart(text, from);
    // A list or a quote ended before the cover's own mark came: the cover leaves it, and ends at its mark.
    if (cover && !closed && start < from && text.slice(to).trim()) return text.slice(0, start) + text.slice(from);
    const lead = text.slice(start, from).replace(/[^\s>]/g, " ");
    const mended = cover ? endBeforeSentence(opener, mark, rows) : endBeforeCover(opener, mark, rows, lead);
    if (mended) return text.slice(0, from) + mended.join("\n") + text.slice(to);
  }
  // Only now, with every cover out of the code blocks: a mark inside a cover is not to end it.
  const moved = moveMarksOut(text, blocks);
  if (moved !== null) return moved;
  // The answer is cut into parts by a line reader that knows no lists or quotes. When a cut goes through a cover, a
  // block inside a list or a quote has fooled it: that block moves out to the edge.
  const lettersCovered = (found: Block[]) =>
    found.reduce((sum, b) => sum + (b.cover ? b.rows.join("").replace(/\s/g, "").length : 0), 0);
  const inParts = cutAnswerSections(text).reduce((sum, part) => sum + lettersCovered(blocksIn(part)), 0);
  if (inParts >= lettersCovered(blocks)) return null;
  const inner = blocks.find((b) => lineStart(text, b.from) < b.from);
  if (!inner) return null;
  const start = lineStart(text, inner.from);
  const lead = text.slice(start, inner.from).replace(/[^\s>]/g, " ");
  const rows = inner.rows.map((row) => (row.startsWith(lead) ? row.slice(lead.length) : row.replace(/^[\s>]*/, "")));
  return text.slice(0, start) + [inner.opener, ...rows].join("\n") + text.slice(inner.to);
}

export function setCoversApart(text: string): string {
  if (!/bonsai-spoiler/i.test(text) || everyBlockIsInOrder(text)) return text;
  let out = text;
  // Each turn takes one fault away. The limit is only there so that no answer can ever hold the panel up.
  for (let turns = 3 * text.split("\n").length; turns > 0; turns -= 1) {
    const next = mendOne(out);
    if (next === null || next === out) return out;
    out = next;
  }
  return out;
}

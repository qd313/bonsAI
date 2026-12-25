/**
 * Title: A cover ends the code block it stands in
 *
 * Purpose: The AI sometimes opens a code block and never closes it, or writes a stray mark or a long row of
 * backticks, and then a cover. Read by the rules, the cover is more code, and its words can be read. This closes
 * the code block in front of the cover, so the cover is a cover.
 *
 * Used for: expandOneLineSpoilerFences.ts, once every cover's mark has its own line.
 *
 * Solves: hidden words in plain view inside a code box.
 *
 * Does not: decide what is a spoiler, look inside a cover, or touch a code block with no cover in it. The back end
 * has the same rule in py_modules/backend/spoilers/cover_ends_code_block.py, and
 * tests/contracts/covers-beside-broken-marks.json holds the two together.
 *
 * How it works: the panel's own markdown reader says which code blocks there are, so quotes and lists are read
 * exactly as they are drawn. A cover's opening mark inside a code block gets that block's closing mark in front of
 * it. A code block with nothing in it was no block: its mark goes, and words written beside the mark stay as words.
 * An answer whose only marks are ordinary covers is not read at all, since this runs on every new word.
 */
import { parseLikeThePanel, type MdNode } from "../answer/markdown/markdownFenceReader";

const COVER_LINE_RE = /^ {0,3}(`{3,}|~{3,})bonsai-spoiler[ \t]*$/i;
const BARE_LINE_RE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
/** A cover's mark at the start of a line, after nothing but indent, quote marks and list marks. */
const COVER_MARK_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+[ \t>]*)*(`{3,}|~{3,})[ \t]*bonsai-spoiler/i;
const LANGUAGE_RE = /^[\w+#.-]*\s*$/;

/** Whether every mark in the text belongs to a cover written the usual way: opener, closer, opener, closer. */
function onlyOrdinaryCovers(text: string): boolean {
  let open = false;
  for (const line of text.split("\n")) {
    if (!/`{3}|~{3}/.test(line)) continue;
    if (!(open ? BARE_LINE_RE : COVER_LINE_RE).test(line)) return false;
    open = !open;
  }
  return true;
}

/** Where each code block that is no cover starts and ends in the text. */
function codeBlocks(node: MdNode, out: [number, number][] = []): [number, number][] {
  for (const child of node.children ?? []) {
    const from = child.position?.start.offset;
    const to = child.position?.end.offset;
    if (child.type !== "code") codeBlocks(child, out);
    else if (from != null && to != null && !child.lang?.toLowerCase().startsWith("bonsai-spoiler")) out.push([from, to]);
  }
  return out;
}

/** The text with its first cover inside a code block taken out of it, or null when there is none. */
function takeOneOut(text: string): string | null {
  for (const [from, to] of codeBlocks(parseLikeThePanel(text))) {
    const [opener, ...rows] = text.slice(from, to).split("\n") as [string, ...string[]];
    const at = rows.findIndex((row) => COVER_MARK_RE.test(row));
    const mark = /^(`{3,}|~{3,})(.*)$/.exec(opener);
    if (at < 0 || !mark) continue;
    const lead = text.slice(text.lastIndexOf("\n", from - 1) + 1, from).replace(/[^\s>]/g, " ");
    const inside = rows.slice(0, at);
    const block = inside.some((row) => /[^\s>]/.test(row))
      ? [opener, ...inside, lead + mark[1]]
      : [LANGUAGE_RE.test(mark[2]!) ? "" : mark[2]!.trim(), ...inside];
    return text.slice(0, from) + [...block, ...rows.slice(at)].join("\n") + text.slice(to);
  }
  return null;
}

export function endCodeBlockAtCover(text: string): string {
  if (!/bonsai-spoiler/i.test(text) || onlyOrdinaryCovers(text)) return text;
  let out = text;
  for (let next: string | null = out; next !== null; next = takeOneOut(out)) out = next;
  return out;
}

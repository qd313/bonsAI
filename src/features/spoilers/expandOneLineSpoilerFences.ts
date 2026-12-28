/**
 * Title: A hidden block written on one line, turned into the usual shape
 *
 * Purpose: The model sometimes writes a hidden block on one line ("```bonsai-spoiler The Soul
 * Master teleports. ```"), the inline shape its own instructions show. Markdown reads text after
 * the opening backticks as the block's label, so the cover opened onto the word "undefined", and a
 * block glued to a sentence was not a block at all: its text showed as plain code. This gives the
 * opening marker and the closing marker their own lines, so the text is the block's content.
 *
 * Used for: buildAnswerBubbleElement.tsx, on the answer text before anything else reads it, for
 * both a streaming and a finished answer; and answerCopyText.ts, so Copy hides such a block
 * exactly as the screen does.
 *
 * A third shape: the opening marker glued onto the end of a sentence, the block's text on
 * the lines below ("The```bonsai-spoiler"). Markdown reads a marker that is not at the start of a
 * line as the start of inline code, so the words below were drawn in plain view, and while the
 * answer streamed they showed as text. The marker gets its own line, so the block is a block. A longer
 * marker (four backticks or more) keeps all its backticks, here and in every other shape.
 *
 * A fourth shape: the label between two sets of backticks with nothing between them
 * ("```bonsai-spoiler```"), used by a small model as both the opening and the closing mark. The page
 * showed the word twice as plain text, drew no cover, and the words between were readable. Such a
 * mark is never text: outside a hidden block it opens one, inside it closes it. It is turned into
 * the usual opener or closer on its own line, before the rules above see the text.
 *
 * A fifth shape: the hidden block sits inside bold marks on one line ("**7. ```bonsai-spoiler
 * Name```**"). The marker gets its own lines, which cut the bold pair in two, and Markdown then
 * drew both pairs of stars as plain text. The bold is closed just before the block and, if the line
 * closed it again after the block, reopened there (or dropped when nothing else follows).
 *
 * Last, a cover inside a code block ends that block (setCoversApart.ts).
 *
 * Does not: touch a block already written the usual way (the opening marker alone on its line, or
 * after only indent, quote marks or list markers), or any other kind of fenced block.
 */
import { blocksIn, setCoversApart } from "./setCoversApart";

/** An opening marker with its first words beside it: the closing marker is on the same line, on a later one, or has
 *  not arrived yet (mid-stream). */
const OPENER_WITH_TEXT_RE = /(`{3,})bonsai-spoiler[ \t]+(?=[^\s`])/;

/** The same where the words start with code in ticks. Each such marker is looked at in turn. */
const BLOCK_STARTS_WITH_CODE_RE = /(?<!`)(`{3,})bonsai-spoiler[ \t]+(?=`(?!``))/g;
/** A list number in front of the marker. Read as it stands, such a line can be what keeps the words below shut. */
const NUMBERED_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*\d+[.)][ \t]+$/;
/** A whole block written on one line. */
const ONE_LINE_BLOCK_RE =
  /(?<!`)(`{3,})[ \t]*bonsai[-_]spoiler[\w-]*:?[ \t]+[^`~<\t\n]*\w[^`~<\t\n]*(?<!`)\1(?!`)/gi;

/**
 * Where the hidden words that start `rest` end on their line: at the first marker with no partner of the same length
 * before the next cover, or null. A marker with a partner is code inside a sentence ("Use ```noclip``` here"). The
 * back end reads marks the same way (py_modules/backend/spoilers/code_in_a_sentence.py).
 */
function closerOnTheLine(rest: string): { at: number; length: number } | null {
  const next = rest.search(/`{3,}[ \t]*bonsai-/i);
  const waiting = new Map<number, number>();
  for (const run of (next < 0 ? rest : rest.slice(0, next)).matchAll(/`{3,}/g)) {
    if (!waiting.delete(run[0].length)) waiting.set(run[0].length, run.index);
  }
  const first = [...waiting].sort((a, b) => a[1] - b[1])[0];
  return first ? { at: first[1], length: first[0] } : null;
}

/** Give the words beside a cover's opening marker, and its closing marker, lines of their own. */
function openOut(line: string): string {
  const opener = OPENER_WITH_TEXT_RE.exec(line);
  if (!opener) return line;
  const start = `${line.slice(0, opener.index)}\n${opener[1]}bonsai-spoiler\n`;
  const rest = line.slice(opener.index + opener[0].length);
  const closer = closerOnTheLine(rest);
  if (!closer) return start + openOut(rest);
  return `${start}${rest.slice(0, closer.at)}\n${opener[1]}\n${openOut(rest.slice(closer.at + closer.length))}`;
}

/** Whether every marker in `above` belongs to a block that is closed, or to a whole one-line block: nothing there is
 *  left open. Asked of the reader the panel draws with, so a closed block in a list counts. */
function allClosed(above: string): boolean {
  const rest = above.replace(ONE_LINE_BLOCK_RE, " ");
  if (!/```|~~~/.test(rest)) return true;
  let outside = rest;
  for (const block of blocksIn(rest).reverse()) {
    if (!block.closed) return false;
    outside = outside.slice(0, block.from) + outside.slice(block.to);
  }
  return !/```|~~~/.test(outside);
}

const HOLDS_A_MARK_RE = /```|~~~/;

/** A block's words, when they start with code in ticks, moved to lines of their own. Only with nothing left open
 *  above, and, once the answer is finished, nothing left open below either: a block made anywhere else could end one
 *  that is kept shut. While the answer is written its closing marker stays where it is and nothing below it is handed
 *  on. The back end does the same for the last such block (fence_marks_on_own_line.py). */
function openOutCodeFirst(text: string, arriving: boolean): string {
  let out = text;
  const find = new RegExp(BLOCK_STARTS_WITH_CODE_RE.source, "g");
  for (let found = find.exec(out); found; found = find.exec(out)) {
    const before = out.slice(0, found.index);
    const lead = before.split("\n").pop()!;
    const from = found.index + found[0].length;
    const stop = out.indexOf("\n", from);
    const rest = out.slice(from, stop < 0 ? out.length : stop);
    const below = stop < 0 ? "" : out.slice(stop);
    const closer = closerOnTheLine(rest);
    const beside = closer ? rest.slice(0, closer.at) + rest.slice(closer.at + closer.length) : rest;
    if (NUMBERED_RE.test(lead) || HOLDS_A_MARK_RE.test(beside) || !allClosed(before)) continue;
    if (closer ? !arriving && !allClosed(below) : HOLDS_A_MARK_RE.test(below)) continue;
    /* Behind a bullet or words the marker gets a line of its own, as a one-line block's does. */
    const opener = `${before}${lead.trim() ? "\n" : ""}${found[1]!}bonsai-spoiler\n`;
    if (arriving) return opener + rest;
    const words = closer ? `${rest.slice(0, closer.at)}\n${rest.slice(closer.at).trimEnd()}` : rest;
    out = `${opener}${words}${below}`;
    find.lastIndex = opener.length + words.length;
  }
  return out;
}

/** Every opening marker with all its backticks (three or more), and the text before it on its line. */
const OPENER_ANYWHERE_RE = /^(.*?)(`{3,})bonsai-spoiler/gm;

/** What may stand before an opening marker on its own line: indent, quote marks, list markers. */
const LINE_START_ONLY_RE = /^[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*$/;

/** One token per backtick run that matters when telling whether a line is inside a hidden block:
 *  the empty-label mark, an ordinary opener, or a bare fence mark. The streaming form also takes a
 *  mark still being typed at the very end of the answer (one or two closing backticks so far). */
const MARK_TOKEN_RE = /(?<!`)```bonsai-spoiler[ \t]*```(?!`)|(?<!`)```bonsai-spoiler|(?<!`)```(?!`)/g;
const MARK_TOKEN_STREAMING_RE =
  /(?<!`)```bonsai-spoiler[ \t]*(?:```(?!`)|`{1,2}$)|(?<!`)```bonsai-spoiler|(?<!`)```(?!`)/g;
const EMPTY_LABEL_TOKEN_RE = /^```bonsai-spoiler[ \t]*`{1,3}$/;
const BARE_CLOSER_LINE_RE = /^[ \t>]*```[ \t]*$/;

/** Turn each empty-label mark into the opener or closer it stands for, each on its own line. */
function repairEmptyLabelMarks(text: string): string {
  if (!/```bonsai-spoiler[ \t]*`/.test(text)) return text;
  let inside = false;
  const lines = text.split("\n");
  const last = lines.length - 1;
  return lines
    .map((line, i) => {
      if (!line.includes("`")) return line;
      let out = "";
      let pos = 0;
      let openedHere = false;
      for (const m of line.matchAll(i === last ? MARK_TOKEN_STREAMING_RE : MARK_TOKEN_RE)) {
        const token = m[0];
        const end = m.index + token.length;
        if (EMPTY_LABEL_TOKEN_RE.test(token)) {
          const before = out + line.slice(pos, m.index);
          const tail = before.slice(before.lastIndexOf("\n") + 1);
          const mark = inside ? "```" : "```bonsai-spoiler";
          inside = !inside;
          out = before + (LINE_START_ONLY_RE.test(tail) ? "" : "\n") + mark;
          if (/\S/.test(line.slice(end))) out += "\n";
          pos = end;
        } else if (token === "```bonsai-spoiler") {
          if (!inside) openedHere = inside = true;
        } else if (inside && (openedHere || BARE_CLOSER_LINE_RE.test(line))) {
          inside = false;
        }
      }
      return out + line.slice(pos);
    })
    .join("\n");
}

const BOLD_MARK = "**";
const boldMarkCount = (s: string): number => s.split(BOLD_MARK).length - 1;

/** The text before the block with its bold shut: an opening pair with nothing inside is dropped. */
function shutBoldBefore(before: string): string {
  return before.endsWith(BOLD_MARK) ? before.slice(0, -2).trimEnd() : before + BOLD_MARK;
}

/** On a line whose bold opens before a hidden block, close it before the block, so the block's own
 *  lines cannot cut the pair in two; what follows the block gets the bold back, or loses a lone
 *  closing pair. A line whose bold is balanced before the block is left alone. */
function closeBoldBeforeBlock(line: string): string {
  const at = line.search(/`{3,}bonsai-spoiler/);
  if (at <= 0 || boldMarkCount(line.slice(0, at)) % 2 === 0) return line;
  const before = shutBoldBefore(line.slice(0, at).trimEnd());
  const rest = line.slice(at);
  const mark = /^`{3,}bonsai-spoiler[ \t]+(?=[^\s`])/.exec(rest)?.[0];
  const closer = mark ? closerOnTheLine(rest.slice(mark.length)) : null;
  if (!mark || !closer) {
    // The closing marker has not arrived (mid-stream), or this is an empty-label mark.
    const bare = rest.trimEnd();
    return `${before}\n${bare.endsWith(BOLD_MARK) ? bare.slice(0, -2) : rest}`;
  }
  const end = mark.length + closer.at + closer.length;
  let after = rest.slice(end);
  if (after.trim() === BOLD_MARK) after = "";
  else if (boldMarkCount(after) % 2 === 1) after = BOLD_MARK + after.trimStart();
  return `${before}\n${rest.slice(0, end)}${after}`;
}

/** A cover's opening mark in any spelling that is taken for one (tests/contracts/cover-name-spellings.json), a tail
 *  on the name included, and a colon stuck to it. The back end does the same in spell_cover_names. */
const COVER_NAME_RE = /(`{3,}|~{3,})[ \t]*bonsai[-_]spoiler[\p{L}\p{N}_-]*(:?)/giu;

/** The mark and the one name. Anything else stuck to the name would still make it another name to Markdown, so a
 *  space goes in between: a colon goes, other marks stay as words. */
function spelled(all: string, mark: string, colon: string, at: number, whole: string): string {
  const after = whole.charAt(at + all.length);
  // A cover of tildes glued to a sentence gets its own line; the backticks get theirs further down.
  const glued = mark[0] === "~" && !LINE_START_ONLY_RE.test(whole.slice(0, at).split("\n").pop() ?? "");
  return `${glued ? "\n" : ""}${mark}bonsai-spoiler${colon || !/^[ \t\r\n`~]?$/.test(after) ? " " : ""}`;
}

/** `arriving`: the answer is still being written. */
export function expandOneLineSpoilerFences(written: string, arriving = false): string {
  const text = written.replace(COVER_NAME_RE, spelled);
  if (!text.includes("```bonsai-spoiler")) return setCoversApart(text);
  const closed = text.includes(BOLD_MARK) ? text.split("\n").map(closeBoldBeforeBlock).join("\n") : text;
  const ownLines = repairEmptyLabelMarks(openOutCodeFirst(closed, arriving))
    .split("\n")
    .map(openOut)
    .join("\n")
    .replace(OPENER_ANYWHERE_RE, (whole, before: string, marks: string) =>
      LINE_START_ONLY_RE.test(before) ? whole : `${before}\n${marks}bonsai-spoiler`
    );
  return setCoversApart(ownLines);
}

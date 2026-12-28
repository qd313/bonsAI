/**
 * Title: Stream markdown preparer
 * Purpose: Progressive markdown layout for token streaming with closed-block safety and wait chips.
 * Used for: buildAnswerBubbleElement live tail rendering during partial_response polls.
 * Solves: Open spoiler/code fences never leak body mid-stream; burst reveal after fence close; the words after a block
 *   behind a list mark are not held back as if they stood in a new block.
 * Does not: Split chunks for D-pad navigation — see splitResponseIntoChunks.
 */

import { hasBalancedFenceMarkers, stepFence, type FenceStep, type OpenFence } from "../markdown/markdownFenceReader";
import { blocksIn, lineStart } from "../../spoilers/setCoversApart";

export const SPOILER_STREAM_MASK_LABEL = "Spoiler hidden until complete…";
export const FENCE_STREAM_WAIT_LABEL = "Code block incoming…";

type StreamWaitKind = "fence" | "spoiler";

type StreamWaitChip = {
  kind: StreamWaitKind;
  label: string;
};

export type StreamMarkdownPrepareResult = {
  /** Everything there is to draw as text, stay-open closers added; "" when the part so far is one open block. */
  shown: string;
  /** The same text before the closers are added -- what the scramble times letter by letter. */
  shownRaw: string;
  /** The box under that text while a block is still open, or null. */
  waitChip: StreamWaitChip | null;
};

export type PrepareStreamMarkdownOpts = {
  /** Returns true when an *open* bonsai-spoiler fence should stream as prose, not a mask chip. */
  unwrapOpenSpoilerFence?: (openFenceText: string) => boolean;
};

/*
 * Fences are read the way the panel draws them (markdownFenceReader): ``` or ~~~, and a block ends
 * only on its own closing line holding the same mark, at least as long as the opener. So a blank
 * line inside a ~~~ block, or a ``` line inside a four-backtick one, never ends it.
 */

/** A line's list bullets, list numbers and quote marks, with the spaces around them. */
export const LINE_LEAD_RE = /^[ \t]*(?:(?:>|(?:[-*+]|\d{1,9}[.)])[ \t])[ \t]*)*/;
/** A line, its lead taken off, that begins with a block's mark. */
const BEGINS_WITH_MARK_RE = /^(?:`{3,}|~{3,})/;

/** A block's mark somewhere on a line that begins with a list bullet or number: the quick test before the slow look. */
const MARK_ON_A_LIST_LINE_RE = /^[ \t>]*(?:[-*+]|\d{1,9}[.)])[ \t].*?(?:`{3}|~{3})/m;
const LIST_MARK_RE = /[-*+]|\d[.)]/;
/** A closing mark as the back end takes one too: further in than three blanks it throws the mark away. */
const PLAIN_CLOSER_RE = /^ {0,3}(`{3,}|~{3,})[ \t\r]*$/;
const ANY_MARK_RE = /`{3}|~{3}/;
/** A cover's mark with a code word still beside it: the screen could make no block of it, and it cannot be told where
 *  it ends. */
const COVER_WITH_CODE_BESIDE_RE = /bonsai[-_]spoiler[\w-]*:?[ \t]*`/i;
/** A line that can close a block behind a list mark: inside the item, and no further in than a plain closer. */
const ITEM_CLOSER_LINES_RE = /^ {2,3}(?:`{3,}|~{3,})[ \t\r]*$/gm;
/* The last few answers looked at: the typing effect asks about the same text on every beat. */
const listedSpansKnown = new Map<string, Array<[number, number]>>();

/**
 * Where each block stands that the panel draws behind a list mark and that is closed the plainest way: it has words,
 * no other mark inside, and ends on its own mark, three blanks in at most. An empty block, or a stray or longer mark,
 * can end the block here while the words meant for it stand below, so those stay held.
 */
function closedListedBlocks(text: string): Array<[number, number]> {
  if (!MARK_ON_A_LIST_LINE_RE.test(text) || COVER_WITH_CODE_BESIDE_RE.test(text)) return [];
  /* Only what stands up to the last such line is read: the answer grows below it, and that part no longer changes. */
  let end = 0;
  for (const line of text.matchAll(ITEM_CLOSER_LINES_RE)) end = line.index + line[0].length;
  if (!end) return [];
  const head = text.slice(0, end);
  let spans = listedSpansKnown.get(head);
  if (!spans) {
    spans = blocksIn(head)
      .filter((b) => {
        const body = b.rows.slice(0, -1);
        return (
          b.closed &&
          LIST_MARK_RE.test(head.slice(lineStart(head, b.from), b.from)) &&
          PLAIN_CLOSER_RE.exec(b.rows[b.rows.length - 1] ?? "")?.[1] === b.mark &&
          body.some((row) => /\S/.test(row)) &&
          !body.some((row) => ANY_MARK_RE.test(row))
        );
      })
      .map((b): [number, number] => [b.from, b.to]);
    if (listedSpansKnown.size > 3) listedSpansKnown.clear();
    listedSpansKnown.set(head, spans);
  }
  return spans;
}

/**
 * stepFence over the lines of `text`, each asked with where it starts. A line inside a plainly closed block behind a
 * list mark does nothing: stepFence sees no opener there, so it took the block's closing mark for the opening of a
 * new block, and every word after it waited behind a box until the answer ended. Only the panel's own reader says
 * that such a block is closed. Every other one is read line by line as before.
 */
export function fenceStepsOf(text: string): (line: string, at: number, open: OpenFence | null) => FenceStep {
  const listed = closedListedBlocks(text);
  return (line, at, open) =>
    listed.some(([from, to]) => at > from && at < to) ? { kind: "none", open } : stepFence(line, open);
}

/** Whether the info text after an opening mark labels a hidden block. */
function isSpoilerInfo(info: string): boolean {
  return info.toLowerCase().startsWith("bonsai-spoiler");
}

/**
 * Stay-open until closer for `**`, `*`, `` ` ``, and `[text](…`.
 */
export function normalizeIncompleteInline(source: string): string {
  let t = source;
  const doubleStars = (t.match(/\*\*/g) || []).length;
  /* One of the two closing stars has arrived: only the other is missing, or the stars show for a moment. */
  if (doubleStars % 2 === 1) t += /[^*\s]\*$/.test(t) ? "*" : "**";
  const withoutDouble = t.replace(/\*\*/g, "");
  const singleStars = (withoutDouble.match(/\*/g) || []).length;
  if (singleStars % 2 === 1) t += "*";
  const backticks = (t.match(/`/g) || []).length;
  if (backticks % 2 === 1) t += "`";
  const linkOpen = /\[[^\]]*\]\([^)]*$/.test(t);
  if (linkOpen) t += ")";
  return t;
}

/** Whether every fence marker is closed by the end of the text. */
function hasBalancedFences(s: string): boolean {
  return hasBalancedFenceMarkers(s);
}

/**
 * True when the latest target growth closed a previously open non-spoiler fence.
 * Used by smooth reveal to burst fence body at ~3× prose rate.
 */
export function didNonSpoilerFenceJustClose(prevTarget: string, nextTarget: string): boolean {
  if (nextTarget.length <= prevTarget.length) return false;
  if (!hasBalancedFences(nextTarget)) return false;
  if (hasBalancedFences(prevTarget)) return false;
  const added = nextTarget.slice(prevTarget.length);
  return added.includes("```") || added.includes("~~~");
}

/**
 * Where the letter-by-letter reveal may stop in `target`, given it wants to stop at `cut`.
 *
 * Never half-way through a fence marker line: a half-typed "```bonsa" is read below as an
 * ordinary code fence and draws a "Code block incoming…" chip, so the cut moves to the end of that
 * line. Never inside a ```bonsai-spoiler fence the target has already closed: the cut moves past
 * its closer, so a cover is drawn as a finished cover from the moment it shows -- the back end's
 * live cover moves that closer on every flush as the covered sentence grows, and a cut
 * inside it would drop the cover back to "hidden until complete" each time. A spoiler fence still
 * open in the target, and any ordinary code fence's body, are left to their wait chips below.
 */
export function settleRevealCut(target: string, cut: number): number {
  let end = Math.max(0, Math.min(cut, target.length));
  let open: { start: number; spoiler: boolean; fence: OpenFence } | null = null;
  const stepAt = fenceStepsOf(target);
  let pos = 0;
  while (pos < target.length && (pos < end || open)) {
    const nl = target.indexOf("\n", pos);
    const next = nl === -1 ? target.length : nl + 1;
    const line = target.slice(pos, nl === -1 ? target.length : nl);
    const step = stepAt(line, pos, open?.fence ?? null);
    if (step.kind !== "none") {
      if (end > pos && end < next) end = next;
      if (step.kind === "open") {
        open = { start: pos, spoiler: isSpoilerInfo(step.info), fence: step.open };
      } else if (open) {
        if (open.spoiler && end > open.start && end < next) end = next;
        open = null;
      }
    }
    pos = next;
  }
  return end;
}

/**
 * Where the last fenced block of `text` ends: the start of the line after its closing mark, the end of the text
 * when it is still open or closes the text, 0 when there is none. A line that begins with a mark counts in a list
 * item or a quote too, closed or not: the scramble never stands on it or reaches back past it, and no closer is
 * added to it -- either one turned the mark into words ("```bonsai-spoiler`" stood in view on the Deck).
 */
export function endOfLastFence(text: string): number {
  let open: OpenFence | null = null;
  let end = 0;
  let pos = 0;
  while (pos < text.length) {
    const nl = text.indexOf("\n", pos);
    const next = nl === -1 ? text.length : nl + 1;
    const line = text.slice(pos, nl === -1 ? text.length : nl).replace(LINE_LEAD_RE, "");
    const step = stepFence(line, open);
    if (step.kind === "close" || BEGINS_WITH_MARK_RE.test(line)) end = next;
    open = step.open;
    pos = next;
  }
  return open ? text.length : end;
}

/**
 * What to draw of an answer's growing part: every finished word and block in it as written (the same text the
 * finished answer will draw, so nothing moves when the part closes), and under them the words still arriving, or
 * the waiting box of a block that is still open. An open block's own words are never in the result.
 */
export function prepareStreamMarkdown(
  source: string,
  opts: PrepareStreamMarkdownOpts = {}
): StreamMarkdownPrepareResult {
  let open: { start: number; info: string; fence: OpenFence; bodyStart: number } | null = null;
  const stepAt = fenceStepsOf(source);
  let pos = 0;
  while (pos < source.length) {
    const nl = source.indexOf("\n", pos);
    const next = nl === -1 ? source.length : nl + 1;
    const step = stepAt(source.slice(pos, nl === -1 ? source.length : nl), pos, open?.fence ?? null);
    if (step.kind === "open" && !open) open = { start: pos, info: step.info, fence: step.open, bodyStart: next };
    else if (step.kind === "close") open = null;
    pos = next;
  }

  let waitChip: StreamWaitChip | null = null;
  let shownRaw = source;
  if (open) {
    shownRaw = source.slice(0, open.start);
    if (!isSpoilerInfo(open.info)) waitChip = { kind: "fence", label: FENCE_STREAM_WAIT_LABEL };
    else if (opts.unwrapOpenSpoilerFence?.(source.slice(open.start))) shownRaw += source.slice(open.bodyStart).trim();
    else waitChip = { kind: "spoiler", label: SPOILER_STREAM_MASK_LABEL };
  }
  /* Stars just typed, with no word behind them yet, are left off: they would stand as stars until the word came. */
  shownRaw = shownRaw.trimEnd().replace(/(^|\s)\*{1,2}$/, "$1").trimEnd();
  /* Where the last block or mark's line ends: only the words after it may hold a bold mark still being written. */
  const settled = endOfLastFence(shownRaw);
  /* Words above a waiting box are finished: they get no closers, as in the finished answer. */
  const shown = waitChip
    ? shownRaw
    : shownRaw.slice(0, settled) + normalizeIncompleteInline(shownRaw.slice(settled));
  return { shown, shownRaw, waitChip };
}

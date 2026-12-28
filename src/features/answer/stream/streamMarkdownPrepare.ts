/**
 * Title: Stream markdown preparer
 * Purpose: Progressive markdown layout for token streaming with closed-block safety and wait chips.
 * Used for: buildAnswerBubbleElement live tail rendering during partial_response polls.
 * Solves: Open spoiler/code fences never leak body mid-stream; burst reveal after fence close.
 * Does not: Split chunks for D-pad navigation — see splitResponseIntoChunks.
 */

import { hasBalancedFenceMarkers, stepFence, type OpenFence } from "../markdown/markdownFenceReader";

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
  if (doubleStars % 2 === 1) t += "**";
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
  let pos = 0;
  while (pos < target.length && (pos < end || open)) {
    const nl = target.indexOf("\n", pos);
    const next = nl === -1 ? target.length : nl + 1;
    const line = target.slice(pos, nl === -1 ? target.length : nl);
    const step = stepFence(line, open?.fence ?? null);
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
  let pos = 0;
  while (pos < source.length) {
    const nl = source.indexOf("\n", pos);
    const next = nl === -1 ? source.length : nl + 1;
    const step = stepFence(source.slice(pos, nl === -1 ? source.length : nl), open?.fence ?? null);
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
  shownRaw = shownRaw.trimEnd();
  /* Where the last block or mark's line ends: only the words after it may hold a bold mark still being written. */
  const settled = endOfLastFence(shownRaw);
  /* Words above a waiting box are finished: they get no closers, as in the finished answer. */
  const shown = waitChip
    ? shownRaw
    : shownRaw.slice(0, settled) + normalizeIncompleteInline(shownRaw.slice(settled));
  return { shown, shownRaw, waitChip };
}

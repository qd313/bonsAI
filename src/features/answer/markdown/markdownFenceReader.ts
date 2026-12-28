/**
 * Title: Reading fenced blocks the way the panel draws them
 * Purpose: One place that says what a fenced block is, so the pieces of the plugin that must agree
 *   with the screen about where a hidden (spoiler) block starts and stops all read it the same way.
 *   Two readers live here: a whole-text reader built on the markdown reader the panel draws
 *   answers with, and a line-by-line scanner for text that is still arriving or being cut up.
 * Used for: answerCopyText (Copy replaces hidden blocks),
 *   toastAnswerPreview (the reply-ready notification drops every fenced block),
 *   splitResponseIntoChunks (never cut a block in the middle) and streamMarkdownPrepare (a
 *   half-written block waits behind a chip).
 * Solves: a Copy that paired backtick runs anywhere and knew nothing of `~~~` fences would copy a
 *   `~~~` hidden block, or one whose closing marker was glued onto the end of a sentence; a splitter
 *   and live parser that knew only three backticks would cut a `~~~`
 *   block with a blank line inside in two and draw half of it as plain text.
 * Does not: Decide whether a hidden block is shown (that is the unwrap step, run first), and does
 *   not draw anything.
 * Gotchas:
 *   - The panel follows the markdown standard: a fence opens with three or more backticks or
 *     tildes, and closes only on a line of its own holding the same mark, at least as long as the
 *     opener, with nothing else on it. A closing mark glued to a sentence closes nothing, and the
 *     block then runs to the end of the text, hidden. The line scanner follows the same rule.
 *   - The line scanner is deliberately quicker to see an opener than the standard (any indent, and
 *     a hidden block's name whatever follows it): it can only hold text back or keep a block whole, never show
 *     a block's words.
 */
import ReactMarkdown, { type Options } from "react-markdown";

/** The little of a markdown tree this file reads (the reader's own types are not a direct
 *  dependency here). Offsets are into the text that was parsed. */
export type MdNode = {
  type: string;
  value?: string;
  lang?: string | null;
  /** A code block's: what stands beside its opening mark after the language's name. */
  meta?: string | null;
  alt?: string | null;
  /** A list's: whether it is numbered, and the number it starts at. */
  ordered?: boolean | null;
  start?: number | null;
  children?: MdNode[];
  position?: { start: { offset?: number }; end: { offset?: number } };
};

type MarkdownData = { micromarkExtensions?: unknown[] };

/** The reader takes a line that starts with a tag ("<br>", "</stats>") as the start of page markup, which runs to the
 *  next empty line and is printed as it stands, a hidden block's words with it. An answer is never page markup. */
function tagsAreWords(this: { data: () => unknown }): void {
  const data = this.data() as MarkdownData;
  (data.micromarkExtensions ??= []).push({ disable: { null: ["htmlFlow", "htmlText"] } });
}

/** The reading steps the panel draws every answer with. Whatever else reads an answer as the panel does uses them. */
export const PANEL_REMARK_PLUGINS = [tagsAreWords] as unknown as NonNullable<Options["remarkPlugins"]>;

/**
 * Read the text with the markdown reader the panel draws answers with (react-markdown, with the
 * panel's own reading steps, as MainTabBonsaiAiMarkdownChunk uses it), so a line is inside a fence
 * here exactly when the panel draws it inside one: ``` or ~~~ fences, four-backtick fences, a
 * closer glued onto a sentence that does not close anything. The step below keeps the parsed
 * tree and hands the renderer an empty one, so nothing is drawn.
 */
export function parseLikeThePanel(text: string): MdNode {
  let tree: MdNode = { type: "root", children: [] };
  const keepTree = () => (parsed: MdNode) => {
    tree = parsed;
    return { type: "root", children: [] };
  };
  const plugins = [...PANEL_REMARK_PLUGINS, keepTree] as unknown as Options["remarkPlugins"];
  ReactMarkdown({ children: text, remarkPlugins: plugins });
  return tree;
}

/** A hidden block the panel draws: where it is in the text, and the words inside it. */
type SpoilerSpan = { from: number; to: number; body: string };

function collectSpoilerSpans(node: MdNode, out: SpoilerSpan[]): void {
  for (const child of node.children ?? []) {
    const from = child.position?.start.offset;
    const to = child.position?.end.offset;
    if (
      child.type === "code" &&
      typeof child.lang === "string" &&
      child.lang.toLowerCase() === "bonsai-spoiler" &&
      from != null &&
      to != null
    ) {
      out.push({ from, to, body: coverWords(child.meta, child.value ?? "") });
      continue;
    }
    collectSpoilerSpans(child, out);
  }
}

/**
 * A cover's words: those beside its opening mark, then those below it. Markdown takes the ones beside a mark of tildes
 * for the block's label and draws them nowhere. A closing mark at their end goes. "shut" alone is the screen's own word
 * (shutLeftOpenBlocks.ts); words beside a mark of backticks have their own line by then.
 */
export function coverWords(meta: unknown, body: string): string {
  const beside = typeof meta === "string" ? meta.replace(/(?:`{3,}|~{3,})\s*$/, "").trim() : "";
  if (!beside || beside === "shut") return body;
  return body ? `${beside}\n${body}` : beside;
}

/**
 * Whether a cover's words hold nothing to read: only blank lines, bare marks or a stray closing tag. Such a cover is
 * treated as not there once an answer is finished (spoilers/emptyCovers.ts).
 */
export const coverHasNoWords = (body: string): boolean =>
  /^(?:\s|`{3,}|~{3,}|<\/bonsai[-_]spoiler[^>\n]*>)*$/i.test(body);

/** `head`, the text so far, with a cover that holds nothing left out: with the list or quote mark it stood behind and
 *  the gap it leaves. `rest` is what follows the cover. Gives the new text and how much of `rest` is used up. */
function leaveOut(head: string, rest: string): { head: string; used: number } {
  const used = /^\n*/.exec(rest)![0].length;
  const alone = !/^\n*[ \t]+\S/.test(rest);
  const words = (alone ? head.replace(/(^|\n)[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t]+)?$/, "$1") : head).trimEnd();
  return { head: words && rest.slice(used).trim() ? `${words}\n\n` : words, used };
}

/** The old finder: a backtick fence labelled bonsai-spoiler, up to the next run of three. Kept
 *  only as a safety net for what the reading below leaves behind. */
const LEFTOVER_SPOILER_FENCE_RE = /```bonsai-spoiler(?: shut)?\s*\n([\s\S]*?)```/gi;

/**
 * Replace every hidden block the panel would draw with `hiddenText` (a sentence, or what a function makes of the
 * block's words), or, when `hiddenText` is null (spoiler hiding is off, so the panel draws the words inline), with the
 * words themselves.
 * A cover that holds no words leaves nothing behind: the screen draws none.
 *
 * The blocks are found with the panel's own markdown reader, so a `~~~` block, a longer fence, a
 * block with a blank line inside, and a block whose closing mark is glued onto a sentence (it then
 * runs to the end, hidden) are all found exactly as the screen finds them. Anything still marked
 * as a hidden block afterwards (an opening mark glued to running text, which the panel itself
 * draws as ordinary code) is then caught by the older, stricter pairing, so this is never looser
 * than what it replaced.
 */
export function replaceSpoilerFences(text: string, hiddenText: string | ((words: string) => string) | null): string {
  const put = (body: string): string => {
    const words = body.replace(/\n$/, "");
    return typeof hiddenText === "function" ? hiddenText(words) : (hiddenText ?? words);
  };
  let out = text;
  if (/bonsai-spoiler/i.test(text)) {
    const spans: SpoilerSpan[] = [];
    try {
      collectSpoilerSpans(parseLikeThePanel(text), spans);
    } catch {
      spans.length = 0;
    }
    if (spans.length > 0) {
      let result = "";
      let at = 0;
      for (const span of spans) {
        if (span.from < at) continue;
        const before = result + text.slice(at, span.from);
        if (coverHasNoWords(span.body)) {
          const { head, used } = leaveOut(before, text.slice(span.to));
          result = head;
          at = span.to + used;
          continue;
        }
        result = before + put(span.body);
        at = span.to;
      }
      out = result + text.slice(at);
    }
  }
  return out.replace(LEFTOVER_SPOILER_FENCE_RE, (_full, body: string) =>
    coverHasNoWords(body) ? "" : put(String(body))
  );
}

/** True when the text holds a fence marker: three backticks anywhere, or a line starting with
 *  three tildes. The quick test for "may this text hold a block". */
export function mayHoldFence(text: string): boolean {
  return text.includes("```") || /^\s*~~~/m.test(text);
}


/** A fence that is open: the mark it opened with and how many of them. */
export type OpenFence = { mark: "`" | "~"; length: number };

/** Backticks later on the line make it code inside a sentence, which opens nothing, unless it names a hidden
 *  block: that is held back whatever follows. */
const OPENER_RE = /^\s*(`{3,}(?=[ \t]*bonsai-|[^`\n]*$)|~{3,})([^\n]*)$/i;

/** What a line does to the fence state. `info` is the text after the opening marks. */
export type FenceStep =
  | { kind: "open"; open: OpenFence; info: string }
  | { kind: "close"; open: null }
  | { kind: "none"; open: OpenFence | null };

/**
 * One line's effect on a fence, given the fence open before it (null for none). Outside a fence,
 * a line starting with three or more backticks or tildes opens one (OPENER_RE has the exception).
 * Inside, only a line holding nothing but the same mark, at least as long as the opener, closes
 * it; every other line, another kind of fence marker included, is the block's own text.
 */
export function stepFence(line: string, open: OpenFence | null): FenceStep {
  if (!open) {
    const m = OPENER_RE.exec(line);
    if (!m) return { kind: "none", open: null };
    const run = m[1]!;
    return { kind: "open", open: { mark: run[0] as "`" | "~", length: run.length }, info: m[2]!.trim() };
  }
  // An opener behind a quote mark is never seen above, so a closer behind one closes nothing either.
  const t = line.trim();
  if (t.length >= open.length && t.split(open.mark).join("") === "") {
    return { kind: "close", open: null };
  }
  return { kind: "none", open };
}

/** Whether every fence in the text is closed by its end. */
export function hasBalancedFenceMarkers(text: string): boolean {
  let open: OpenFence | null = null;
  for (const line of text.split("\n")) open = stepFence(line, open).open;
  return open === null;
}

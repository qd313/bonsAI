/**
 * Title: Live answer text, minus a fence opener that is still being written
 *
 * Purpose: Cuts off the end of a still-arriving answer when that end is the start of a fenced
 * block that cannot be told yet: a last line that is only fence marks so far ("`", "``", "```",
 * "~~~") or marks and a word still being typed ("```bon", "```bonsai-strategy-bra"), or a plain or
 * "json" block whose body has not reached its first key. The same for marks behind words on the last line
 * ("Look: ```bonsai-sp"), for a last line that holds only marks, and for a block opened behind a bullet or a quote
 * mark that has nothing in it yet -- unless the panel reads the line as closing a box. The answer is drawn without
 * it until more comes to say what it is.
 *
 * Used for: buildAnswerSections.tsx (answerSectionBodies), on the live text of an answer that is
 * still writing, before it is cut into sections.
 *
 * Solves: the answer jumping 48.6 px taller two to three seconds before the end of a Strategy
 * answer, and falling back (seen on the Deck). A Strategy answer ends with the choice
 * menu, a fenced block the back end hides from the live text -- but only once the opener names it
 * (`hide_incomplete_strategy_branch_fence`, strategy_guide_parse.py), or, for a "```json" menu,
 * once its first key is "question" or "options". Until then the half-written opener would reach the
 * screen, the answer would draw the "Code block incoming…" box for it (exactly 48.6 px tall with the
 * Deck's text size), and the box would vanish when the back end hid the menu. A lone "`" or "``" would draw
 * an empty paragraph first, and moving the last section around would restart its scramble.
 *
 * Does not: Hide a real code block. Once the opener's line is finished with any other name, or a
 * json block's first key is anything but the menu's, the box shows as before; a finished answer
 * is never cut. Take a closing mark for an opener: the back end moves a cover's closing mark on as the
 * covered words grow, and without that last line a cover already on screen would turn back into the waiting box.
 */
import { parseLikeThePanel, type MdNode, type OpenFence } from "../markdown/markdownFenceReader";
import { fenceStepsOf, LINE_LEAD_RE } from "./streamMarkdownPrepare";

/** A line, its bullets and quote marks taken off, that holds nothing but marks. */
const ONLY_MARKS = /^(`+|~{3,})[ \t]*$/;
/** Behind a bullet or a quote mark: a block's mark, with or without its name. */
const OPENER_BEHIND_A_MARK = /^(`{3,}|~{3,})[^`]*$/;
/** A last line that may still become a fence opener: marks, then at most one word so far. */
const UNFINISHED_OPENER = /^ {0,3}(?:`+|~+)([ \t]*)([^\s`~]*)$/;
/**
 * Marks at the end of the last line with a word beside them, or alone when no other backtick stands before them on
 * the line (then they may close code in a sentence). The back end gives a cover's mark a line of its own.
 */
const MARKS_AND_WORD_AT_END = /[ \t]*(?:`{3,}|~{3,})[ \t]*([a-z][\w-]*)$/i;
const FIRST_MARKS_AT_END = /^[^`]*?\S([ \t]*`+)$/;
/** The start of a cover's name, and of the names of the other blocks the back end takes out. */
const HIDDEN_BLOCK_NAME = "bonsai-";
/** Whether `word`, the last thing written, names such a block or may still come to. */
const mayNameAHiddenBlock = (word: string): boolean => {
  const name = word.toLowerCase().replace("_", "-");
  return HIDDEN_BLOCK_NAME.startsWith(name) || name.startsWith(HIDDEN_BLOCK_NAME);
};
/** The two names the back end's choice menu is written under when it is not named outright. */
const MENU_LIKE_INFO = /^(json)?$/i;
/** A json body that has not reached the end of its first key yet. */
const BODY_BEFORE_FIRST_KEY = /^(\{\s*("[^"]*)?)?$/;

/** Whether the panel reads the line starting at `at`, which holds only `marks`, as the end of a box begun above it. */
function closesABox(text: string, at: number, marks: string, node: MdNode = parseLikeThePanel(text)): boolean {
  const from = node.position?.start.offset;
  const to = node.position?.end.offset;
  if (node.type === "code" && from != null && to != null && from < at && to > at) {
    const opened = /^(`{3,}|~{3,})/.exec(text.slice(from))?.[1];
    return !!opened && marks.startsWith(opened);
  }
  return (node.children ?? []).some((child) => closesABox(text, at, marks, child));
}

/**
 * `text` without its last line when that line shows nothing yet but marks, else null. The panel's own reader is
 * asked whether the line closes a box: behind a list item or a quote a count of marks reads otherwise, and a mark
 * that only looks like a closing one opens an empty box of its own. `waiting`: a block is open whose waiting box
 * stands for it as soon as its opening line has ended.
 */
function beforeABareLastLine(text: string, waiting: boolean): string | null {
  const body = text.trimEnd();
  if (waiting && /\n/.test(text.slice(body.length))) return null;
  const at = body.lastIndexOf("\n") + 1;
  const line = body.slice(at);
  const rest = line.replace(LINE_LEAD_RE, "");
  const behindAMark = rest.length < line.trimStart().length;
  const marks = (behindAMark ? OPENER_BEHIND_A_MARK : ONLY_MARKS).exec(rest)?.[1];
  if (!marks || closesABox(body, at + line.length - rest.length, marks)) return null;
  return body.slice(0, at).trimEnd();
}

/**
 * In: the live text of an answer still writing. Out: the same text, or the text before an
 * undecided fence opener at its end (trailing blank lines dropped with it).
 */
export function withoutUndecidedFenceOpener(text: string): string {
  let open: { start: number; info: string; fence: OpenFence; bodyStart: number } | null = null;
  let closedByLastLine = false;
  const stepAt = fenceStepsOf(text);
  let pos = 0;
  while (pos < text.length) {
    const nl = text.indexOf("\n", pos);
    const next = nl === -1 ? text.length : nl + 1;
    const step = stepAt(text.slice(pos, nl === -1 ? text.length : nl), pos, open?.fence ?? null);
    if (step.kind === "open" && !open) open = { start: pos, info: step.info, fence: step.open, bodyStart: next };
    else if (step.kind === "close") {
      open = null;
      closedByLastLine = nl === -1;
    }
    pos = next;
  }
  const lastBreak = text.lastIndexOf("\n");
  const cut = beforeABareLastLine(text, open !== null);
  if (cut !== null) return cut;
  /* With a blank before its word the line may be words of its own ("``` Look:"), so only a hidden block's name is
     waited for: "``` bonsai-spoiler" is a cover too, and stood as a code box until the name was whole. */
  const unfinished = closedByLastLine ? null : UNFINISHED_OPENER.exec(text.slice(lastBreak + 1));
  if (unfinished && (!unfinished[1] || mayNameAHiddenBlock(unfinished[2]!))) {
    return text.slice(0, lastBreak + 1).trimEnd();
  }
  if (!open && !closedByLastLine) {
    const lastLine = text.slice(lastBreak + 1);
    const word = MARKS_AND_WORD_AT_END.exec(lastLine);
    if (word && mayNameAHiddenBlock(word[1]!)) {
      return text.slice(0, lastBreak + 1 + word.index);
    }
    const bare = FIRST_MARKS_AT_END.exec(lastLine);
    if (bare) return text.slice(0, text.length - bare[1]!.length);
  }
  if (open && MENU_LIKE_INFO.test(open.info) && BODY_BEFORE_FIRST_KEY.test(text.slice(open.bodyStart).trim())) {
    return text.slice(0, open.start).trimEnd();
  }
  return text;
}

/**
 * Title: Short maths written as code, read as plain words and signs
 *
 * Purpose: The model sometimes writes "$35/6$" or "$\text{Menu} \rightarrow \text{Performance}$". The screen draws no
 * maths, so it showed as typed. This takes the dollar signs off a short, simple formula and writes its few commands as
 * words and signs.
 *
 * Used for: `stripAssistantDisplayTags`, so the screen, Copy and the toast read the same.
 *
 * Solves: dollar signs, backslashes and braces standing in the middle of a sentence.
 *
 * Does not: draw maths. A formula with a power, a lower index or any other command is left as written. Money, code boxes,
 * code marks and hidden blocks (they are code boxes) are never touched.
 *
 * Gotchas:
 *   - While the answer is still written, a "$" that may open a formula is held back for a few letters. One that opens with
 *     a command is maths for sure and is read as it arrives, so nothing drawn changes when its closing "$" comes.
 */
import { parseLikeThePanel, type MdNode } from "./markdownFenceReader";

const SIGNS: Record<string, string> = {
  times: "\u00d7",
  rightarrow: "\u2192",
  approx: "\u2248",
  le: "\u2264",
  leq: "\u2264",
  ge: "\u2265",
  geq: "\u2265",
  cdot: "\u00b7",
};
/* Digits, signs and single letters only: a word between two dollar signs is prose, or a price and the next price. */
const PLAIN_RE = /^(?=[A-Za-z0-9(+-])(?:[0-9+\-*/=<>().,:% ]|[A-Za-z](?![A-Za-z]))*(?<=[A-Za-z0-9)%])$/;
/* What a half-written plain formula may be while its "$" is held back. */
const HELD_RE = /^(?! )(?:[0-9+\-*/=<>().,:% ]|[A-Za-z](?![A-Za-z]))*$/;
const HELD_LETTERS = 8;
/* A command opens the formula, or stands after a few digits and signs: no price is written so. */
const SURELY_MATHS_RE = /^[0-9+\-*/=<>().,: ]{0,8}\\/;
const LEFT_OVER_RE = /[\\{}^_`|]/;
const LONGEST = 120;

function readCommands(formula: string): string {
  const part = (p: string) => (/^[\w.%]+$/.test(p) ? p : `(${p})`);
  return formula
    .replace(/\\%/g, "%")
    .replace(/\\text\{([^{}\\]*)\}/g, "$1")
    .replace(/\\(times|rightarrow|approx|leq|geq|le|ge|cdot)(?![A-Za-z])/g, (_all, name: string) => SIGNS[name]!)
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, (_all, a: string, b: string) => `${part(a)}/${part(b)}`);
}

/** What the words between two dollar signs read as, or null when they are not a simple formula. */
function readFormula(body: string): string | null {
  const formula = body.trim();
  if (!formula || formula.length > LONGEST) return null;
  if (body !== formula && !formula.startsWith("\\")) return null;
  if (!/\\[A-Za-z%]/.test(formula) && !PLAIN_RE.test(formula)) return null;
  const read = readCommands(formula);
  return LEFT_OVER_RE.test(read) ? null : read;
}

/** What to show of a formula whose closing "$" has not come, or null to show it as written. */
function readHalfWritten(tail: string): string | null {
  const formula = tail.trimStart();
  if (!SURELY_MATHS_RE.test(formula)) return tail.length <= HELD_LETTERS && HELD_RE.test(tail) ? "" : null;
  if (formula.length > LONGEST) return null;
  /* A command with nothing after it may still be growing ("\le" into "\left"): it waits. */
  const read = readCommands(formula.replace(/\\[A-Za-z]*$/, ""))
    .replace(/\\text\{([^{}\\]*)$/, "$1")
    .replace(/\\frac(?:\{[^{}]*\}?){0,2}$/, "");
  return LEFT_OVER_RE.test(read) ? null : read;
}

/* One line of prose, outside code. `arriving`: the answer's words end with this line and more may come. */
function readLine(line: string, arriving: boolean): string {
  const marks = [...line.matchAll(/\$+/g)];
  let out = "";
  let done = 0;
  for (let i = 0; i < marks.length; i += 1) {
    const open = marks[i]!;
    const close = marks[i + 1];
    const from = open.index + open[0].length;
    /* Not after a letter or a digit ("US$5", "5$"), nor after a backslash. */
    if (open.index < done || open[0].length > 2 || /[A-Za-z0-9\\]/.test(line[open.index - 1] ?? "")) continue;
    /* The first half of a closing "$$" is no closer yet. */
    const halfClosed = close !== undefined && open[0] === "$$" && close[0] === "$" && close.index === line.length - 1;
    if (!close || halfClosed) {
      const shown = arriving ? readHalfWritten(line.slice(from, close?.index)) : null;
      if (shown === null) continue;
      return out + line.slice(done, open.index) + shown;
    }
    const end = close.index + close[0].length;
    /* "$5-$10": a closing sign has no letter or digit right after it. */
    if (close[0] !== open[0] || /[A-Za-z0-9]/.test(line[end] ?? "")) continue;
    const read = readFormula(line.slice(from, close.index));
    if (read === null) continue;
    out += line.slice(done, open.index) + read;
    done = end;
  }
  return out + line.slice(done);
}

/* Where the panel draws code: boxes (hidden blocks among them, indented ones too) and code marks in a sentence. */
function codeSpans(node: MdNode, out: Array<[number, number]>): Array<[number, number]> {
  const from = node.position?.start?.offset;
  const to = node.position?.end?.offset;
  if ((node.type === "code" || node.type === "inlineCode") && from !== undefined && to !== undefined) out.push([from, to]);
  else for (const child of node.children ?? []) codeSpans(child, out);
  return out;
}

export function plainMathSigns(text: string, arriving = false): string {
  if (!text.includes("$")) return text;
  let spans: Array<[number, number]>;
  try {
    spans = codeSpans(parseLikeThePanel(text), []);
  } catch {
    return text;
  }
  let out = "";
  let at = 0;
  for (const [from, to] of [...spans, [text.length, text.length] as const]) {
    const lines = text.slice(at, from).split("\n");
    for (let i = 0; i < lines.length; i += 1) {
      /* A box's mark glued to other words may be a hidden block's: from there on nothing is touched. */
      if (/```|~~~/.test(lines[i]!)) return out + (i ? "\n" : "") + lines.slice(i).join("\n") + text.slice(from);
      /* A backtick left outside the code is half of a code mark: the rest of its line stays. */
      const tick = lines[i]!.indexOf("`");
      const prose = tick < 0 ? lines[i]! : lines[i]!.slice(0, tick);
      const last = arriving && tick < 0 && from === text.length && i === lines.length - 1;
      out += (i ? "\n" : "") + readLine(prose, last) + lines[i]!.slice(prose.length);
    }
    out += text.slice(from, to);
    at = to;
  }
  return out;
}

/**
 * Title: No sentence the screen shows has a semicolon in it
 * Purpose: The maintainer asked for full stops instead (plan 111, 15 December 2026). This reads the text in the
 *          screen's code and fails, naming the place, when a semicolon comes back.
 * Used for: every sentence under src/. The back end's sentences have the same check in tests/test_no_semicolons_shown.py.
 * Solves: A later change writing "one thing; another" in a label, a notice or a model's description.
 * Does not: Read tests and their helpers, comments, console lines, style sheets or the entries in LEFT_OUT below. It
 *           does not see a semicolon that stands at the very end of a piece of text with no space after it.
 */
import { readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import ts from "typescript";
import { describe, expect, it } from "vitest";

const SRC = join(process.cwd(), "src");
/** Text that is not shown to a person, and why. */
const LEFT_OUT: Record<string, string> = {
  "features/search-tab/searchTabTestKit.tsx": "made-up notes for the Search tests",
};

/** A style sheet's text: braces, "!important", or a "name: value" pair that opens the text, a line or a declaration. */
const looksLikeStyles = (text: string) => /[{}]|!important|(^|[;\n])\s*-{0,2}[a-z]+(-[a-z]+)*\s*:/.test(text);

/** True when the text has a semicolon between words, or is one made to join pieces ("; "). Entities (&quot;) do not count. */
export function hasShownSemicolon(text: string): boolean {
  const words = text.replace(/&#?\w+;/g, "'").replace(/\s+/g, " ");
  return /; ?\S*[^\s;]|; $/.test(words) && /;( |$)/.test(words) && !looksLikeStyles(text);
}

const PIECES = new Set([
  ts.SyntaxKind.StringLiteral, ts.SyntaxKind.NoSubstitutionTemplateLiteral, ts.SyntaxKind.JsxText,
  ts.SyntaxKind.TemplateHead, ts.SyntaxKind.TemplateMiddle, ts.SyntaxKind.TemplateTail,
]);

function shownSemicolons(name: string, code: string): string[] {
  const file = ts.createSourceFile(name, code, ts.ScriptTarget.Latest, true, name.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const found: string[] = [];
  const visit = (node: ts.Node) => {
    if (ts.isCallExpression(node) && /^console\./.test(node.expression.getText(file))) return;
    if (PIECES.has(node.kind) && hasShownSemicolon((node as ts.LiteralLikeNode).text)) {
      const line = file.getLineAndCharacterOfPosition(node.getStart(file)).line + 1;
      found.push(`${name}:${line}: ${(node as ts.LiteralLikeNode).text.replace(/\s+/g, " ").trim()}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

const files = (readdirSync(SRC, { recursive: true }) as string[])
  .map((f) => relative(SRC, join(SRC, f)).replace(/\\/g, "/"))
  .filter((f) => /\.tsx?$/.test(f) && !/\.test\.tsx?$|^test-harness\//.test(f) && !LEFT_OUT[f]);

describe("no sentence on the screen has a semicolon", () => {
  it("reads the whole screen and finds none (use a full stop, or a comma when the halves are short)", () => {
    expect(files.length).toBeGreaterThan(300);
    expect(files.flatMap((f) => shownSemicolons(f, readFileSync(join(SRC, f), "utf8")))).toEqual([]);
  });

  it("catches one in a string, in text between tags, beside a value, before a tag and in a joiner", () => {
    const found = shownSemicolons("a.tsx", [
      'const a = "Smallest Qwen3.5: reads pictures; the page lists tools.";',
      "const b = <p>from the main tab: type and send; the plugin answers</p>;",
      "const c = `They keep ${n} place; the numbers skip ${m}.`;",
      "const d = <p>pick a model; <b>Strategy</b></p>;",
      'const e = list.join("; ");',
    ].join("\n"));
    expect(found.map((f) => f.split(":")[1])).toEqual(["1", "2", "3", "4", "5"]);
  });

  it("leaves styles, console lines, comments and code alone", () => {
    expect(shownSemicolons("a.tsx", [
      "const a = `width: ${w}px; height: ${h}px;`;",
      "const b = `.x { color: red; margin: 0 }`;",
      'console.warn("failed; falling back");',
      "/* one thing; another */ const d = <p>&quot;Show details&quot; is below</p>;",
    ].join("\n"))).toEqual([]);
  });
});

/**
 * How it works: a folded section's line (name, summary, arrow) laid out by arithmetic, every number read back out of
 * the built stylesheet (lessons § 5, the plan 84 lesson), for the name widths the Deck measured (plan 94 P94-TEXT-SIZE).
 * jsdom draws nothing, so this is the nearest test to the screen: the same flexbox sums Chromium does for this line.
 * Deck check (P97-L13-LARGE-TEXT): at Normal and Large every summary is shown at a useful width (never the "Hi..."
 * sliver), and the arrow is at least 8 px from the panel's edge (it sat 3 px from it at Large). A summary with no room
 * beside its name goes on a second line, whole; it used to be left out ("ready 5 min" at Large, board 24 tab 6).
 */
import { describe, expect, it } from "vitest";

import { buildBonsaiScopeStylesheet } from "../../styles/bonsaiScopeStylesheet";

function rule(selector: string): Record<string, string> {
  const css = buildBonsaiScopeStylesheet();
  const at = css.indexOf(`${selector} {`);
  if (at < 0) return {};
  const body = css.slice(css.indexOf("{", at) + 1, css.indexOf("}", at));
  const out: Record<string, string> = {};
  for (const decl of body.replace(/\/\*[\s\S]*?\*\//g, "").split(";")) {
    const [k, ...v] = decl.split(":");
    if (k && v.length) out[k.trim()] = v.join(":").trim();
  }
  return out;
}

const px = (v: string | undefined): number => (v && /^-?\d+(\.\d+)?px$/.test(v) ? parseFloat(v) : 0);

const S = ".bonsai-scope .bonsai-fold-line";
const line = rule(S);
const box = rule(`${S}__summary`);
const text = rule(`${S}__summary-text`);
const chevron = rule(`${S}__chevron`);

/**
 * The pane's width on the Deck, the section block's margin at each side (plan 105 lane C1: each section is a block
 * inset from the pane, read from the rules), the line's width inside it, and the arrow's least distance from the pane's
 * edge (the row's own number).
 */
const PANE_W = 300;
const BLOCK_SIDE = px((rule(".bonsai-scope .bonsai-fold-section")["margin"] ?? "").split(/\s+/)[1]);
const LINE_W = PANE_W - 2 * BLOCK_SIDE;
const ARROW_EDGE_MIN = 8;
/** Anything shown narrower than this is a sliver (the Deck's "Hi..." was 25 px). */
const SLIVER_PX = 40;

/**
 * The line's sums. Its children in the flow are the name and the summary box; the arrow is pinned in the line's right
 * padding. The line wraps: a box whose basis does not fit beside the name takes a row of its own, the line's full
 * width. Inside the box the words have their margin taken off, and end in an ellipsis when still too long.
 */
function layOut(nameW: number): { summaryW: number; arrowFromEdge: number; rows: number } {
  const [, right, , left] = (line["padding"] ?? "").split(/\s+/);
  const inner = LINE_W - px(left) - px(right);
  const basis = px((box["flex"] ?? "").split(/\s+/)[2]);
  const wraps = line["flex-wrap"] === "wrap" && nameW + basis > inner;
  const boxW = wraps ? inner : Math.max(0, inner - nameW);
  const summaryW = Math.max(0, boxW - px(text["margin-left"]));
  const pinned = chevron["position"] === "absolute" && line["position"] === "relative";
  const arrowFromEdge = (pinned ? px(chevron["right"]) : 0) + BLOCK_SIDE;
  return { summaryW, arrowFromEdge, rows: wraps ? 2 : 1 };
}

/**
 * Name widths the Deck measured or implies (plan 94: line width less padding, gaps, arrow and the shown summary), at
 * 12 points and weight 700. The names are now drawn at 13 and 800 (board 5 tab 1), about this much wider; the Deck
 * measure after plan 105 replaces the estimate.
 */
const NAME_GROWTH = 1.12;
const MEASURED_AT_12: Array<[string, number]> = [
  ["Story spoilers at Small", 206],
  ["Story spoilers at Normal", 229],
  ["Story spoilers at Large", 263],
  ["Suggestion chips at Normal", 125],
  ["Suggestion chips at Large", 144],
  ["Where AI runs at Large", 118],
  ["Knowledge base at Large", 215],
  ["Connection tuning at Large", 160],
];
const MEASURED: Array<[string, number]> = MEASURED_AT_12.map(([label, w]) => [label, Math.round(w * NAME_GROWTH)]);

describe("folded section line at every text size: the summary is always readable, the arrow keeps its gap", () => {
  it.each(MEASURED)("%s: the summary is drawn, never a sliver", (_label, nameW) => {
    expect(layOut(nameW).summaryW).toBeGreaterThanOrEqual(SLIVER_PX);
  });
  it.each(MEASURED)("%s: the arrow at least 8 px from the panel's edge", (_label, nameW) => {
    expect(layOut(nameW).arrowFromEdge).toBeGreaterThanOrEqual(ARROW_EDGE_MIN);
  });
  it("a name that leaves no room puts the summary on a second line, the whole line wide", () => {
    const at = layOut(230);
    expect(at.rows).toBe(2);
    expect(at.summaryW).toBeGreaterThan(200);
  });
  it("a short name keeps one line, as before", () => {
    expect(layOut(100).rows).toBe(1);
    expect(layOut(100).summaryW).toBeGreaterThanOrEqual(SLIVER_PX);
  });
  it("the second line comes exactly where the summary used to be left out: under 56 points and its 6 of margin", () => {
    const [, right, , left] = (line["padding"] ?? "").split(/\s+/);
    const room = LINE_W - px(left) - px(right);
    expect(layOut(room - 62).rows).toBe(1);
    expect(layOut(room - 61).rows).toBe(2);
    expect(room).toBe(LINE_W - 12 - 12 - 16); // the old sums: both sides, the arrow's box and its margin
  });
  it("the block takes 6 points at each side of the line, so the line is 288 wide and the arrow 18 from the pane's edge", () => {
    expect(LINE_W).toBe(288);
    expect(layOut(100).arrowFromEdge).toBe(18);
  });
  it("a name wider than the whole line still leaves the arrow its gap", () => {
    expect(layOut(LINE_W * 2).arrowFromEdge).toBeGreaterThanOrEqual(ARROW_EDGE_MIN);
  });
  it("a line with no summary never grows a second line for it", () => {
    expect(rule(`${S}__summary:has(> ${S.replace(".bonsai-scope ", "")}__summary-text:empty)`)["flex-basis"]).toBe("0");
  });
  it("the summary box is not held to one hidden line, and its words still end in an ellipsis", () => {
    expect(box["height"]).toBeUndefined();
    expect(text["max-width"]).toBe("max-content");
    expect(text["text-overflow"]).toBe("ellipsis");
  });
});

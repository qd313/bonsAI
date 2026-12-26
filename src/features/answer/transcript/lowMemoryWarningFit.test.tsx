/**
 * Title: The low-memory warning is short enough to keep the question in view (plan 111, lane WF)
 * Purpose: Pin the Deck check P111-WF-WARNING-WORDS-01 as a height sum: with the ring on "Ask anyway" the chat shows its
 *          end, and from the question row's top down to that end everything must fit between the pane's top and the
 *          dock, at Normal and at Large text. The heights are the styles' own numbers and the room bar's own drawn
 *          ones; the sentence is the one the back end sends (read out of ollama_memory_guard.py). The sum is checked
 *          against the Deck first: the old four sentences must put the question row 12 points above the pane's top,
 *          as measured on 2026-12-12 (workshop:test-evidence/plan110-P110C-WARN-01-b10.json: row at 40, pane at 52).
 * Used for: LOW_MEMORY_MESSAGE in ollama_memory_guard.py, lowMemoryRoomBar.tsx, and the bubble, question and foot rules.
 * Does not: lay anything out. jsdom draws nothing, so line breaks come from one letter width that gives the old words
 *           the nine lines the Deck drew. Steam's real breaks, and Steam's own scroll when the ring lands, are the
 *           Deck check's.
 */
import { readFileSync } from "node:fs";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";

import { LowMemoryRoomBar } from "./lowMemoryRoomBar";
import { TEXT_SCALE } from "../../../shared/text-size/chatTextSize";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";

/** The Deck's own screen, in the plugin's points: the chat's pane top and the dock's top. */
const PANE_TOP = 52;
const DOCK_TOP = 351;
/** Measured on the Deck: the words are 237.5 wide, and the chat's end (the bubble's foot, the gaps and the Show details
 *  line) is 52.4 below the button (its bottom at 298.6, the dock at 351). Scaled whole at Large, which is too much. */
const WORDS_WIDTH = 237.5;
const UNDER_BUTTON = 52.4;
/** One letter's width at Normal text. On the Deck one line of the old words held 41 letters and another could not take a
 *  41st, so 40 a line is the careful number; it gives the old words the nine lines the Deck drew. */
const LETTER = WORDS_WIDTH / 40;

const MARKER = { available_mb: 10911, needed_mb: 5872, left_mb: 5039, limit_mb: 6384 };
const OLD_WORDS =
  "Not enough free memory to start the AI. The Deck has about 10,911 MB free and the AI needs about 5,872 MB, so loading it would leave only about 5,039 MB (bonsAI keeps at least 6,384 MB back). To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC. Asking anyway may freeze the Deck.";
const NEW_WORDS = /^LOW_MEMORY_MESSAGE = "([^"]+)"/m.exec(
  readFileSync("py_modules/backend/ollama/ollama_memory_guard.py", "utf8"),
)?.[1];

const SHEET = buildBonsaiScopeStylesheet().replace(/\/\*[\s\S]*?\*\//g, "");

/* In: a selector as written in the sheet, and a property. Out: the first number of what its rule declares. */
function rule(selector: string, property: string): number {
  const at = SHEET.indexOf(`${selector} {`);
  const body = at < 0 ? "" : SHEET.slice(at, SHEET.indexOf("}", at));
  const found = new RegExp(`[\\s;{]${property}:\\s*(?:calc\\()?(-?[\\d.]+)`).exec(body);
  if (!found) throw new Error(`no ${property} in ${selector}`);
  return Number(found[1]);
}

/* How many lines the words take at a text size (12-point words unless told otherwise), broken the way a browser does it. */
function linesOf(words: string, scale: number, fontSize = 12): number {
  const fits = Math.floor(WORDS_WIDTH / (LETTER * scale * (fontSize / 12)) + 1e-6);
  let lines = 1;
  let used = 0;
  for (const word of words.split(" ")) {
    if (used && used + 1 + word.length > fits) {
      lines += 1;
      used = word.length;
    } else used += (used ? 1 : 0) + word.length;
  }
  return lines;
}

/* The room bar with its line, from the sizes it is really drawn with. The line wraps onto a second row at Large. */
function barHeight(scale: number): number {
  const { container } = render(<LowMemoryRoomBar text="" marker={MARKER} />);
  const pic = container.querySelector<HTMLElement>(".bonsai-room-bar")!.style;
  const bar = container.querySelector<HTMLElement>(".bonsai-room-bar__bar")!.style;
  const size = Number(/calc\(([\d.]+)px/.exec(pic.fontSize)![1]);
  const rows = linesOf(container.querySelector(".bonsai-room-bar__line")!.textContent!, scale, size);
  /* The bar's own 2 above falls inside the 8 above the picture (the two margins touch, the bigger one counts). */
  return Math.max(parseFloat(pic.marginTop), parseFloat(bar.marginTop)) + parseFloat(bar.height) + parseFloat(bar.marginBottom) + rows * parseFloat(pic.lineHeight);
}

const BUBBLE = ".bonsai-scope .bonsai-chat-ai-bubble";
const ROW = ".bonsai-scope .bonsai-chat-turn-row-header";
const FOOT = ".bonsai-scope .bonsai-answer-foot";
const BUTTON = ".bonsai-scope button.bonsai-chat-secondary-btn.DialogButton";

/* In: the warning's words, the text size, how many lines the question takes, and a spare line under the words (the Copy
   icon's, when the last line is full). Out: where the question row's words start, with the chat showing its end. */
function questionTop(words: string, scale: number, questionLines = 1, spareLine = 0): number {
  const rowEdge = rule(ROW, "border") + rule(ROW, "padding");
  const title = ".bonsai-scope .bonsai-chat-turn-row-title";
  const question = 2 * rowEdge + questionLines * rule(title, "font-size") * scale * rule(title, "line-height");
  const line = rule(`${BUBBLE} .bonsai-ai-response-chunk--in-bubble`, "font-size") * scale * rule(`${BUBBLE} .bonsai-ai-response-chunk--in-bubble`, "line-height");
  const toWords = rule(".bonsai-scope .bonsai-chat-turn-slot", "gap") + rule(`${BUBBLE}.bonsai-glass-panel`, "border") + rule(`${BUBBLE}-inner`, "padding");
  const button = Math.max(rule(BUTTON, "min-height"), 2 * (1 + rule(BUTTON, "padding")) + rule(BUTTON, "font-size") * scale * 1.45);
  const foot = rule(FOOT, "margin-top") + rule(FOOT, "padding-top") + button;
  const turn = question + toWords + (linesOf(words, scale) + spareLine) * line + barHeight(scale) + foot + UNDER_BUTTON * scale;
  return DOCK_TOP - turn + rowEdge;
}

/* Where the question's own box starts, above its words, under today's warning. */
const boxTop = (scale: number, questionLines: number, spareLine: number) =>
  questionTop(NEW_WORDS!, scale, questionLines, spareLine) - rule(ROW, "padding") - rule(ROW, "border");

afterEach(cleanup);

describe("the question above the low-memory warning, with the ring on Ask anyway and the chat at its end", () => {
  it("the sum gives the Deck's own numbers for the old four sentences: nine lines, the question row 12 points out of view", () => {
    expect(linesOf(OLD_WORDS, 1)).toBe(9);
    const top = questionTop(OLD_WORDS, 1);
    expect(top).toBeGreaterThan(39);
    expect(top).toBeLessThan(41); // the Deck read 40, above the pane's top at 52
  });

  it.each([
    ["Normal", TEXT_SCALE.normal],
    ["Large", TEXT_SCALE.large],
  ])("the sentence the back end sends leaves the question row in view at %s text", (_size, scale) => {
    expect(NEW_WORDS, "the back end's sentence").toBeTruthy();
    for (const spareLine of [0, 1]) {
      expect(questionTop(NEW_WORDS!, scale, 1, spareLine)).toBeGreaterThanOrEqual(PANE_TOP);
      expect(boxTop(scale, 2, spareLine), "a question of two lines shows whole").toBeGreaterThanOrEqual(PANE_TOP);
    }
    expect(boxTop(scale, 3, 0), "a question of three lines shows whole").toBeGreaterThanOrEqual(PANE_TOP);
  });

  it("known limit: at Large a three-line question is cut at the top when the Copy icon takes a spare line; at Normal it is not", () => {
    expect(boxTop(TEXT_SCALE.normal, 3, 1)).toBeGreaterThanOrEqual(PANE_TOP);
    expect(boxTop(TEXT_SCALE.large, 3, 1)).toBeLessThan(PANE_TOP);
  });
});

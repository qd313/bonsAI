/**
 * Title: The AI tab's folded sections: their names and summaries
 * Purpose: Pin the three sections in order under board 22's names, and each one's summary line in its words (`fAi` in
 *          docs/demos/mockup-board-22/src/78-four-tabs.js).
 * Used for: ollamaTabFolds.ts.
 * Does not: Draw the tab or walk it (OllamaTab.foldedWalk.test.tsx does).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS, ollamaSectionSummaries } from "./ollamaTabFolds";

describe("the AI tab's sections", () => {
  it("are board 22's, in its order, under its names; the ids the saved tab and the Deck's walks know stay", () => {
    const board = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-22", "src", "78-four-tabs.js"), "utf8");
    const list = board.slice(board.indexOf("const fAi"), board.indexOf("const F_NAMES"));
    const drawnTitles = Array.from(list.matchAll(/^ {2}\{ t: "([^"]+)"/gm)).map((m) => m[1]);
    expect(drawnTitles).toHaveLength(3);
    /* Board 24 is newer than that drawing: the second section is called Knowledge base again. */
    expect(OLLAMA_SECTIONS.map((s) => s.title)).toEqual(drawnTitles.map((t) => (t === "Game notes" ? "Knowledge base" : t)));
    expect(OLLAMA_SECTIONS.map((s) => s.id)).toEqual(["where", "kb", "tuning"]);
    expect(OLLAMA_FOLD_TAB).toBe("ollama");
  });

  it("say where the AI runs, whether the notes are used, and how long the AI stays ready", () => {
    expect(ollamaSectionSummaries({ ollamaLocalOnDeck: true, useLocalKnowledgeBase: true, ollamaKeepAlive: "5m" })).toEqual({
      where: "on this Deck",
      kb: "on",
      tuning: "ready 5 min",
    });
    expect(ollamaSectionSummaries({ ollamaLocalOnDeck: false, useLocalKnowledgeBase: false, ollamaKeepAlive: "30s" })).toEqual({
      where: "on a PC",
      kb: "off",
      tuning: "ready 30 sec",
    });
  });
});

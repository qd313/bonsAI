/**
 * Title: "Show details" says plain words, never a code word
 *
 * Purpose: Draws the chip row from the words the back end saves (in new chats and in every chat already on disk), opens
 * each chip and reads its box: no code word is left, and the log's box says what was picked on board 25. The saved
 * chips themselves are not changed: they are only drawn with other words.
 * Used for: `npx vitest run`.
 * Solves: "wiki_no_patch", "app_id:367520", "Embed: 12 ms" and "corpus" under an answer.
 * Does not: Test where the highlight goes (ContextChipLadder.*Walk tests) or how the chips are built
 * (tests/test_context_chips_snapshots.py).
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { ContextChipLadder } from "./ContextChipLadder";
import type { ContextChip } from "../../../types/inputTransparency";

afterEach(cleanup);

function chip(id: string, label: string, title: string, bullets: string[], short_label = ""): ContextChip {
  return { id, rank: 1, label, short_label, attached: true, tier_class: "", body: { title, paths: [], bullets } };
}

/** Each chip's own words and its box's words, read off the screen one chip at a time. */
function drawn(saved: ContextChip): { onChip: string; box: string } {
  const snapshot = { route: "ollama", success: true, context_chips: [saved], overflow_skips: [] };
  const { container } = render(<ContextChipLadder snapshot={snapshot as never} />);
  const onChip = container.querySelector<HTMLElement>(".bonsai-chip-ladder-chip")!;
  if (!container.querySelector(".bonsai-chip-body")) fireEvent.click(onChip);
  const out = { onChip: onChip.textContent ?? "", box: container.querySelector(".bonsai-chip-body")!.textContent ?? "" };
  cleanup();
  return out;
}

const boxLines = (saved: ContextChip): string[] => {
  const snapshot = { route: "ollama", success: true, context_chips: [saved], overflow_skips: [] };
  const { container } = render(<ContextChipLadder snapshot={snapshot as never} />);
  if (!container.querySelector(".bonsai-chip-body")) fireEvent.click(container.querySelector(".bonsai-chip-ladder-chip")!);
  const out = [...container.querySelectorAll(".bonsai-chip-body li")].map((li) => li.textContent ?? "");
  cleanup();
  return out;
};

const kb = (bullets: string[]) => chip("kb", "Keyword + meaning", "Knowledge base", bullets);

describe("Show details, the knowledge base box", () => {
  it("says how the notes were found and where they are from, and lists no code word or timing", () => {
    const lines = boxLines(
      kb([
        "Retrieval: Keyword search (embed unavailable)",
        "Trust tier: wiki_no_patch",
        "app_id:367520",
        "Embed: 12.5 ms",
        "Re-rank: 0.4 ms",
      ]),
    );
    expect(lines).toEqual([
      "Found by words only. The search by meaning was not available.",
      "From a wiki. The game version is not noted.",
    ]);
  });

  it("keeps a tip's source line and names a game taken from the question", () => {
    const lines = boxLines(
      kb(["Retrieval: Keyword + meaning", "Source: shared troubleshooting tips", "compat_tips", "text:Hollow Knight"]),
    );
    expect(lines).toEqual([
      "Found by words and meaning",
      "Source: shared troubleshooting tips",
      "Game named in your question: Hollow Knight",
    ]);
  });

  it.each([
    ["no_hit (app_id:367520)", "Nothing in it matched this question"],
    ["routed_nothing_fit (compat_tips)", "Nothing in it matched this question"],
    ["unresolved", "The game could not be found in the knowledge base"],
    ["dropped_by_context_budget", "Left out: there was no room for it this time"],
    ["corpus_missing", "The knowledge base is not installed."],
    ["corpus_error:database disk image is malformed", "The knowledge base could not be read: database disk image is malformed"],
    ["Not attached", "Not used for this answer"],
  ])("a skipped turn's reason %s reads as words", (saved, words) => {
    expect(boxLines(chip("kb", "Knowledge base (skipped)", "Knowledge base", [saved]))).toEqual([words]);
  });
});

describe("Show details, the other boxes", () => {
  it("writes the spoiler estimate in words and leaves the internal lines out", () => {
    const saved = chip("spoiler_risk", "Spoiler risk: med", "Spoiler likelihood estimate", [
      "Estimated band: med",
      "Answer style: speed",
      "Ask mode: strategy",
      "Title profile: low_narrative",
      "KB sections: boss, starting_out",
      "Named entity: Gruz Mother",
      "KB covers asked entity",
      "Model tag: low",
      "Transparency only — does not change spoiler masking.",
    ]);
    expect(boxLines(saved)).toEqual([
      "Estimate: medium",
      "Notes used: boss, starting out",
      "Named in your question: Gruz Mother",
      "The knowledge base has a note about it",
      "The AI's own estimate: low",
      "This is only shown here. It does not change what gets covered.",
    ]);
    expect(drawn(saved).box).not.toContain("risk: med.");
    expect(drawn(saved).box).toContain("Spoiler risk: medium");
  });

  it.each([
    ['["bullet-heaven", "roguelike", "action"]', "Genres: Bullet heaven, roguelike, action"],
    ['["rpg", "open-world", "co-op", "fps"]', "Genres: RPG, open world, co-op, FPS"],
    ['["3d-platformer", "real-time-strategy", "turn-based"]', "Genres: 3D platformer, real-time strategy, turn-based"],
    ["Action", "Genres: Action"],
  ])("prints the game's genres %s as words", (saved, words) => {
    expect(boxLines(chip("spoiler_risk", "Spoiler risk: low", "Spoiler likelihood estimate", [`Genres: ${saved}`]))).toEqual([words]);
  });

  it("says nothing of genres when the knowledge base lists none", () => {
    const saved = chip("spoiler_risk", "Spoiler risk: low", "Spoiler likelihood estimate", ["Estimated band: low", "Genres: []"]);
    expect(boxLines(saved)).toEqual(["Estimate: low"]);
  });

  it("says the words picked on board 25 about the log, and nothing of a system prompt or a tail", () => {
    const saved = chip("proton_logs", "Read Proton log tail", "Proton / Steam logs", ["Excerpt attached to system prompt"], "Proton log");
    expect(boxLines(saved)).toEqual(["The last lines of this log went to the AI with your question."]);
    expect(drawn(saved).box).toContain("Read the end of the Proton log");
    expect(drawn(saved).box).not.toContain("tail");
  });

  it("writes why a log was not read without AppID, allowlist or excerpt", () => {
    const saved = chip("proton_logs", "Proton logs (skipped)", "Proton / Steam logs", [
      "No excerpt attached",
      "Skipped path outside allowlist: /tmp/x.log. No Proton/Steam log files found for this AppID. Enable PROTON_LOG=1 for steam-<appid>.log in your home directory.",
    ]);
    const lines = boxLines(saved);
    expect(lines[0]).toBe("No log went to the AI.");
    expect(lines[1]).toBe(
      "One file was not read, because it is in a folder bonsAI may not read: /tmp/x.log. No log file was found for this game. To make one, add PROTON_LOG=1 %command% to the game's launch options.",
    );
    expect(boxLines(chip("proton_logs", "Proton logs (skipped)", "Proton / Steam logs", ["Proton log excerpts skipped: no numeric Steam AppID."]))).toEqual([
      "No log was read, because Steam has no number for this game.",
    ]);
  });

  it("titles the reply style box with the words of the setting", () => {
    const saved = chip("reply_verbosity", "Reply style: balanced", "Reply verbosity", ["Active style: balanced"], "Balanced");
    expect(drawn(saved).box).not.toContain("verbosity");
  });

  it("changes only what is drawn: the saved chip keeps its words", () => {
    const saved = kb(["Trust tier: wiki_verified", "app_id:1"]);
    const before = JSON.stringify(saved);
    expect(boxLines(saved)).toEqual(["From a wiki"]);
    expect(JSON.stringify(saved)).toBe(before);
  });
});

describe("Show details with the notes off (find 5)", () => {
  it.each([
    ["KB: off", "Knowledge base: off"],
    ["KB: no corpus", "Knowledge base: not installed"],
    ["KB: no game running", "Knowledge base: no game running"],
    ["KB: none for this game", "Knowledge base: nothing for this game"],
  ])("the chip saved as %s reads %s", (saved, words) => {
    expect(drawn(chip("kb_coverage", saved, "Knowledge base coverage", [])).onChip).toBe(words);
  });

  it("writes the knowledge base chips' short names in words", () => {
    expect(drawn(chip("kb", "Keyword search", "Knowledge base", [], "KB search")).onChip).toBe("Knowledge base");
    expect(drawn(chip("kb", "Knowledge base (skipped)", "Knowledge base", [], "KB skipped")).onChip).toBe("Knowledge base skipped");
    expect(drawn(chip("kb_coverage", "KB: 14 sections", "Knowledge base coverage", [], "14 sections")).onChip).toBe("14 sections");
  });

  it("never says corpus, and gives a library that will not open its real error too", () => {
    const sections = chip("kb_coverage", "KB: 2 sections", "Knowledge base coverage", ["2 strategy sections in corpus for this game."], "2 sections");
    expect(boxLines(sections)).toEqual(["The knowledge base has 2 strategy sections for this game."]);
    expect(boxLines(chip("kb_coverage", "KB: none for this game", "Knowledge base coverage", ["Corpus has no strategy sections for this game."]))).toEqual([
      "The knowledge base has no strategy notes for this game.",
    ]);
    expect(boxLines(chip("kb_coverage", "KB: unreadable", "Knowledge base coverage", ["file is not a database"]))).toEqual([
      "The knowledge base could not be read: file is not a database",
    ]);
  });
});

/* Saved by the back end, today's answers and every one already on disk alike. */
describe("Show details, the model, the thinking and an old journal chip", () => {
  it("says which model in everyday words, on the chip and in its box", () => {
    const saved = chip("model", "Routed gemma4:e2b-it-qat", "Model source policy", ["Routed gemma4:e2b-it-qat"]);
    const { onChip, box } = drawn(saved);
    expect(onChip).toBe("Model: gemma4:e2b-it-qat");
    expect(box).not.toContain("Routed");
  });

  it("says the model's name once in its box, as the heading, with no words about a source policy", () => {
    const saved = chip("model", "Routed gemma4:e2b-it-qat", "Model source policy", ["Routed gemma4:e2b-it-qat"]);
    expect(drawn(saved).box).toBe("Model: gemma4:e2b-it-qat");
    expect(boxLines(saved)).toEqual([]);
  });

  it("keeps the line about a community copy under that heading", () => {
    const saved = chip("model", "Routed someone/qwen3:1.7b", "Model source policy", ["A community copy."]);
    expect(boxLines(saved)).toEqual(["A community copy."]);
    expect(drawn(saved).box).toBe("Model: someone/qwen3:1.7bA community copy.");
  });

  it("counts the thinking in word pieces, not tokens", () => {
    const saved = chip("reasoning", "Thinking: Balanced · 41 s · ~380 tokens", "Reasoning", [
      "The token count is an estimate — Ollama's own count does not separate thinking from the answer.",
    ]);
    const { onChip, box } = drawn(saved);
    expect(onChip).toBe("Thinking: Balanced · 41 s · ~380 word pieces");
    expect(box).not.toMatch(/token/i);
    expect(boxLines(saved)).toEqual([
      "The number of word pieces is a rough count. Ollama does not count the thinking apart from the answer.",
    ]);
  });

  it("opens an answer saved with the old journal button and draws it as what it was", () => {
    const saved = chip("journal", "Inject 3 prior tries", "Proton experiment journal", ["3 prior attempt(s) injected"], "3 earlier tries");
    const { onChip, box } = drawn(saved);
    expect(onChip).toBe("3 earlier tries");
    expect(box).toContain("Proton experiment journal");
    expect(box).not.toContain("Inject 3 prior tries");
  });
});

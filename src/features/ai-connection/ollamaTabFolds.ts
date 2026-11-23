/**
 * Title: The Ollama tab's four folded sections: their names, their summaries, and the rows' longer text
 *
 * Purpose: What the folded Ollama tab (plan 91 § 2b) says about itself: the four sections in order
 * (AI & models; Knowledge base (offline); Reply style; Connection tuning), each one's
 * summary line from the current settings, and the longer text of each row that the strip shows, word
 * for word as the tab used to print it under or above the row.
 *
 * Used for: OllamaTab.tsx (the sections and summaries), OllamaWhereAiRunsSection.tsx and
 * KnowledgeBaseSection.tsx (their rows' text).
 *
 * Plan 107 (lane M2, board 6 tab 5, the maintainer's pick): the fifth section, "AI models", went into the first one,
 * which was renamed from "Where AI runs" to "AI & models". Its id stays "where", so the store and the tests that
 * key on it are unchanged.
 *
 * Solves: Keeping the words in one place the strip, the tab and the tests all read, so a row's text
 * cannot drift between the tab and the checklist (the density board's data file,
 * docs/demos/mockup-board-2/src/42-tabs-data.js).
 *
 * Plan 108b (board 7 tab 1, card A): the Keep models loaded row's text says what the slider does and what happens while
 * a game runs; it runs to five lines in the strip, so the tab's room under its last line is worked out here too
 * (OLLAMA_FOLD_TAIL_PX).
 *
 * Does not: Draw anything or wire the D-pad (OllamaTab.tsx does).
 */
import { ASK_THINK_EFFORT_LABELS, type AskThinkEffortId } from "../settings/askThinkEffort";
import { OLLAMA_KEEP_ALIVE_CHIP_LABEL } from "./ollamaKeepAlive";
import type { OllamaKeepAliveDuration } from "../settings/bonsaiSettingsSchema";
import { REPLY_VERBOSITY_LABELS, type ReplyVerbosityId } from "../settings/replyVerbosity";
import { summarizeSection } from "../folded-tabs/sectionSummary";
import { FOLD_ALL_GAP_PX, FOLD_ALL_HEIGHT_PX, stripHeightFor } from "../folded-tabs/foldedTabs";

/** The Ollama tab's id, as its TabBodyFocusRoot and the fold store know it. */
export const OLLAMA_FOLD_TAB = "ollama";

export const OLLAMA_SECTIONS = [
  { id: "where", title: "AI & models" },
  { id: "kb", title: "Knowledge base (offline)" },
  { id: "reply", title: "Reply style" },
  { id: "tuning", title: "Connection tuning" },
] as const;

export type OllamaSectionId = (typeof OLLAMA_SECTIONS)[number]["id"];

/** The rows' longer text, as the tab printed it before it folded. */
export const OLLAMA_ROW_HELP = {
  pcAddress:
    "Just the PC's address, for example 192.168.1.20. bonsAI adds Ollama's usual port (11434) when you leave it out.",
  runOnDeck: "Off: use a PC on your home network. On: AI runs on this device.",
  autostart:
    "Starts the local AI when the Deck starts, and lets it keep the answering part and the note-searching part in memory at once — so questions come back about seven tenths of a second sooner.",
  setupBusy:
    "Install in progress — first-time setup can take up to 5 minutes. Keep Wi‑Fi on and avoid sleep or reboot until it finishes.",
  setupFirstTime:
    "First-time Install Ollama can take up to 5 minutes (download and setup). Use stable Wi‑Fi and AC power where possible.",
  useKnowledgeBase:
    "Ground Strategy and troubleshooting Asks with downloaded offline cards (keyword or Keyword + meaning search).",
  replyStyle:
    "Terse gives about 40 words and a menu of choices to dig deeper, in Speed, Strategy and Expert. It shortens what you see, not how hard the AI thinks. Caveman is blunt and brief, Balanced is the default, Detailed explains more.",
  timeouts: "Warning = slow-reply nudge. Timeout = abort if still busy.",
  /*
   * Plan 108b, board 7 tab 1 (the maintainer's pick, card A): what the slider does and what happens while a game runs,
   * in place of "How long Ollama keeps the model in memory after a prompt (VRAM on the host)." Words copied from the
   * drawing (docs/demos/mockup-board-7/src/71-keepalive.js, B7K_NEW_HELP).
   */
  keepAlive:
    "How long the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game starts.",
  /* The memory bar under the slider (plan 108b, board 7 card 2C), shown only with the AI on this Deck. From 72-keepalive-r2.js, B7R_MEM_HELP. */
  memoryBar: "How much memory the AI is holding now. Press A to free it. The next answer then takes longer to start.",
} as const;

/**
 * How many lines the strip may take for a row at the end of the tab: the Keep models loaded knob's words (above) run
 * to five lines at Normal text (the drawing measured 103 points for them, five lines) and six at Large, where the
 * letters are 1.15 times wider and the strip's lines stay 15 points apart.
 */
const END_ROW_STRIP_LINES = 6;
/** A ringed row's ring reaches 4 points outside it; 6 more keep it off the band (the walk tests' own clearance). */
const RING_CLEARANCE_PX = 4 + 6;

/**
 * The room under the tab's last line, so its last rows can scroll up clear of the Open all band and the strip at the
 * end of the page. The folded tabs' 120 (foldedTabs.ts) fits a strip of two or three lines. With the AI on a PC the
 * knob is the tab's last row, and its five-line text made the band (8 + 28 + 8) and the strip (103) 147 points tall:
 * at the end of the page they sat over the knob's last 17 points (the Ollama walk's band check, 2026-11-23; the
 * worry board 7's helper raised as "139 points against 120"). So this tab asks for the band, the tallest end strip
 * and the ring's clearance.
 */
export const OLLAMA_FOLD_TAIL_PX = FOLD_ALL_GAP_PX + FOLD_ALL_HEIGHT_PX + FOLD_ALL_GAP_PX + stripHeightFor(END_ROW_STRIP_LINES) + RING_CLEARANCE_PX;

export interface OllamaFoldValues {
  ollamaLocalOnDeck: boolean;
  ollamaLocalAutostart: boolean;
  useLocalKnowledgeBase: boolean;
  replyVerbosity: ReplyVerbosityId;
  askThinkEffort: AskThinkEffortId;
  latencyTimeoutsCustomEnabled: boolean;
  ollamaKeepAlive: OllamaKeepAliveDuration;
}

/** Each section's summary line, from the tab's current settings. */
export function ollamaSectionSummaries(v: OllamaFoldValues): Record<OllamaSectionId, string> {
  return {
    where: summarizeSection("AI & models", [
      { kind: "switch", label: "Run AI on this Deck", on: v.ollamaLocalOnDeck },
      { kind: "switch", label: "Start the AI with the Deck", on: v.ollamaLocalAutostart },
    ]),
    kb: summarizeSection("Knowledge base (offline)", [
      { kind: "switch", label: "Use local knowledge base", on: v.useLocalKnowledgeBase },
    ]),
    reply: summarizeSection("Reply style", [
      { kind: "slider", label: "Reply style", value: REPLY_VERBOSITY_LABELS[v.replyVerbosity] },
      { kind: "choice", label: "Thinking", value: ASK_THINK_EFFORT_LABELS[v.askThinkEffort] },
    ]),
    tuning: summarizeSection("Connection tuning", [
      { kind: "switch", label: "Custom timeouts", on: v.latencyTimeoutsCustomEnabled },
      { kind: "slider", label: "Keep models loaded", value: OLLAMA_KEEP_ALIVE_CHIP_LABEL[v.ollamaKeepAlive] },
    ]),
  };
}

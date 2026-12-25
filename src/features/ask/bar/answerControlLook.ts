/**
 * Title: The words and colors of Auto, Quick and Deep
 *
 * Purpose: What the person picks beside the microphone. For each of the three choices: its word, the sentence under
 * it in the menu, the grey hint in the empty question box, and the colors that tint the button, the box and the
 * outline while an answer is written.
 *
 * Used for: The question box (MainTabUnifiedAskBar.tsx) and its mode menu (MainTabAskModeMenuPopover.tsx).
 *
 * Solves: One place, so the button and the glow around the box agree on what color Quick is, and no choice
 * can be left without its words.
 *
 * Does not: Decide what a choice means for an answer (the back end's answer_plan.py does).
 */
import type { AnswerControl } from "../../settings/bonsaiSettingsSchema";

export const ANSWER_CONTROL_LABELS: Record<AnswerControl, string> = {
  quick: "Quick",
  deep: "Deep",
  auto: "Auto",
};

/** Accent color for mode chip border, label, and thinking outline (Steam-friendly on dark glass). */
export const ANSWER_CONTROL_ACCENT: Record<AnswerControl, string> = {
  quick: "#4ade80",
  deep: "#f87171",
  auto: "#c4b5fd",
};

/** Very subtle tint for the mode chip (blends with ask-bar glass; borderless). */
export const ANSWER_CONTROL_FILL: Record<AnswerControl, string> = {
  quick: "rgba(74, 222, 128, 0.06)",
  deep: "rgba(248, 113, 113, 0.06)",
  auto: "rgba(196, 181, 253, 0.06)",
};

/** Low/high accent stops for ask-bar breathe (no color-mix — Deck CEF safe). */
export const ANSWER_CONTROL_ACCENT_BREATHE_LOW: Record<AnswerControl, string> = {
  quick: "rgba(74, 222, 128, 0.24)",
  deep: "rgba(248, 113, 113, 0.24)",
  auto: "rgba(196, 181, 253, 0.24)",
};

export const ANSWER_CONTROL_ACCENT_BREATHE_HIGH: Record<AnswerControl, string> = {
  quick: "rgba(74, 222, 128, 0.62)",
  deep: "rgba(248, 113, 113, 0.62)",
  auto: "rgba(196, 181, 253, 0.62)",
};

export const ANSWER_CONTROL_ACCENT_GLOW_LOW: Record<AnswerControl, string> = {
  quick: "rgba(74, 222, 128, 0.04)",
  deep: "rgba(248, 113, 113, 0.04)",
  auto: "rgba(196, 181, 253, 0.04)",
};

export const ANSWER_CONTROL_ACCENT_GLOW_HIGH: Record<AnswerControl, string> = {
  quick: "rgba(74, 222, 128, 0.14)",
  deep: "rgba(248, 113, 113, 0.14)",
  auto: "rgba(196, 181, 253, 0.14)",
};

/** The grey hint in the empty question box. */
export const ANSWER_CONTROL_HINTS: Record<AnswerControl, string> = {
  auto: "Ask anything.",
  quick: "Ask, and get a short answer.",
  deep: "Ask something big. It thinks first.",
};

/** The sentence under the word in the menu. */
export const ANSWER_CONTROL_SAYS: Record<AnswerControl, string> = {
  auto: "bonsAI picks what fits your question.",
  quick: "Two or three sentences.",
  deep: "Thinks first and says more. Slower.",
};

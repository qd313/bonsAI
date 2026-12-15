/**
 * Title: The line under an answer whose rest did not arrive
 *
 * Purpose: When a later part of a long answer fails, the part that arrived stays, and one quiet line under it says
 * what happened and which button helps (plan 111, mock-up board 11, tab 8, card A). This file holds the three
 * sentences, the check on the reason the back end sends, and the line itself.
 *
 * Used for: MainTabChatTranscript.tsx (the live answer and the saved ones), useBonsaiAskOrchestration.ts and
 * chatSlotTurns.ts (the check, on the finished status and on a saved answer).
 *
 * Solves: The reason travels as one of three words (REST_MISSING_REASONS in ollama_stream_failures.py), never as a
 * sentence inside the answer, so the AI does not read it back, Copy does not copy it and Read aloud does not say it.
 *
 * Does not: Take the ring (it is words, not a stop) or ask again: the round arrow on the question does that.
 */
import React from "react";
import type { RestMissing } from "../../../types/bonsaiUi";
import { findScrollablePanel } from "../../../shared/dpad/chatPanelScroll";
import { revealBelowDock } from "../bubble/answerBubbleBandGeometry";
import { BONSAI_CHAT_AI_MAX_WIDTH_CSS } from "../../../shared/constants";
import { textPx } from "../../../styles/textPx";

const LINE_CLASS = "bonsai-chat-rest-missing-line";

const WHAT_HAPPENED = new Map<unknown, string>([
  ["too_slow", "The rest did not arrive: the AI took too long."],
  ["lost", "The rest did not arrive: the connection to the AI was lost."],
  ["error", "The rest did not arrive: the AI reported an error."],
] satisfies [RestMissing, string][]);

/* In: anything. Out: the reason when it is one of the three known words, else undefined. */
export function normalizeRestMissing(raw: unknown): RestMissing | undefined {
  return WHAT_HAPPENED.has(raw) ? (raw as RestMissing) : undefined;
}

/*
 * In: the answer bubble the ring is leaving downwards. Out: the line under it, if there is one, is scrolled clear of the
 * Ask bar. The ring never lands on the line, so when nothing else under the answer takes it, nothing would scroll it out.
 */
export function showRestMissingLine(bubble: HTMLElement | null): void {
  const line = bubble?.closest(".bonsai-chat-turn-slot")?.querySelector<HTMLElement>(`.${LINE_CLASS}`);
  const pane = line ? findScrollablePanel(line) : null;
  if (line && pane) revealBelowDock(line, pane);
}

/*
 * In: the reason, and whether this is the newest answer. Out: the line, or null with no known reason. Only the newest
 * question has a round arrow, so an older answer's line leaves the sentence about it out.
 */
export function buildRestMissingLine(reason: RestMissing | undefined, isNewest: boolean): React.ReactElement | null {
  const words = WHAT_HAPPENED.get(reason);
  if (!words) return null;
  return (
    <div
      className={LINE_CLASS}
      role="status"
      style={{
        color: "#9fb7d5",
        fontSize: textPx(12),
        lineHeight: 1.35,
        /* As drawn: 6 under the bubble (its own 8 and the turn's gap of 6, less 8), its left edge 4 in from it. */
        margin: "-8px 0 8px 4px",
        maxWidth: `calc(${BONSAI_CHAT_AI_MAX_WIDTH_CSS} - 4px)`,
      }}
    >
      {isNewest ? `${words} Press the round arrow to ask again.` : words}
    </div>
  );
}

/**
 * Title: The quiet line under a question that was stopped
 *
 * Purpose: Say that a person pressed Stop: "Stopped." when no words of the answer had come, "Stopped — partial answer
 * kept." above the words that had. This file holds the line and the two checks for a question
 * stopped with no words, saved or still live.
 *
 * Used for: MainTabChatTranscript.tsx (the live question and the saved ones), MainTab.tsx (Down from the chat's name).
 *
 * Solves: The chat file holds the back end's "Request cancelled." in place of the answer nobody got. Drawn as an answer
 * it read as the AI's own words, so such a turn draws this line instead. The saved words stay as they are.
 *
 * Does not: Take the ring (it is words, not a stop) or ask again: the round arrow on the question does that.
 */
import React from "react";
import { isStopNoticeResponse } from "../../ask/flow/askThinkingPhases";
import { textPx } from "../../../styles/textPx";
import type { AskThreadCollapsedTurn, AskThreadExpandedTurnKey, OllamaContextUi } from "../../../types/bonsaiUi";

/**
 * In: a saved turn. Out: whether it was stopped before any words came. A chat saved before stops were marked is told by
 * the back end's own words. An answer that failed, or whose rest did not arrive, is not one: it has its own words.
 */
export function stoppedBeforeAnyWords(turn: Pick<AskThreadCollapsedTurn, "answer" | "outcome" | "restMissing">): boolean {
  if (turn.outcome === "failed" || turn.restMissing) return false;
  return isStopNoticeResponse(turn.answer) && (turn.outcome === "stopped" || Boolean(turn.answer.trim()));
}

/** What the screen holds about the live question, as the Main tab and the transcript both have it. */
type LiveTurnFacts = {
  expandedTurnKey?: AskThreadExpandedTurnKey;
  askStopped?: boolean;
  isAsking: boolean;
  /** The answer's words so far. A Stop ends the live preview, so there is no other place to look. */
  ollamaResponse: string;
  ollamaContext?: OllamaContextUi | null;
};

/** The same for the live question, from the press of Stop until the chat is read again. */
export function liveStoppedBeforeAnyWords(live: LiveTurnFacts): boolean {
  if (live.expandedTurnKey !== "live" || !live.askStopped || live.isAsking) return false;
  return !live.ollamaResponse.trim() && !live.ollamaContext?.rest_missing;
}

/* In: whether some words were kept. Out: the line, the same for the live question and a saved one. */
export function buildStoppedLine(someWordsKept: boolean): React.ReactElement {
  return (
    <div
      className="bonsai-chat-status-line bonsai-chat-stopped-line"
      role="status"
      style={{ color: "#9fb7d5", fontSize: textPx(12), lineHeight: 1.35, marginBottom: 8 }}
    >
      {someWordsKept ? "Stopped — partial answer kept." : "Stopped."}
    </div>
  );
}

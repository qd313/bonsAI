/**
 * Title: The waiting line in the chat: a small turning ring and what is going on
 * Purpose: Draw the one muted line the chat shows while a person waits for the AI ("Summing up the chat so far · 3 s",
 *          "Waking the AI · about 14 s left").
 * Used for: AnswerWaitLine.tsx, under a question that is being answered, and ChatSumUpEnd.tsx, at the chat's
 *           end while "Sum up this chat" works.
 * Solves: One look for both, so a chat that sums itself up and a chat a person sums up say it the same way.
 * Does not: Choose the words or count the seconds, or take the ring: it is words, not a stop. With Reduce Motion
 *           the small ring holds still.
 */
import React from "react";
import { ThinkingSpinnerIcon } from "../../../shared/icons/icons";
import { prefersReducedMotion } from "../../preset-carousel/presetChipShared";
import { textPx } from "../../../styles/textPx";
import { buildThinkingBlurbTextElement } from "./buildThinkingBlurbTextElement";

/** A string is the back end's own line, drawn in italics with its spoilers covered; anything else is drawn as given. */
export function buildWaitingLineElement(text: string | React.ReactElement, spoilerMaskingEnabled = false): React.ReactElement {
  return (
    <div
      className="bonsai-chat-status-line bonsai-chat-thinking-line"
      role="status"
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 8,
        color: "#9fb7d5",
        fontSize: textPx(12),
        lineHeight: 1.35,
        marginBottom: 8,
      }}
    >
      <ThinkingSpinnerIcon size={14} className={prefersReducedMotion() ? undefined : "bonsai-thinking-spinner"} />
      {typeof text === "string" ? buildThinkingBlurbTextElement(text, spoilerMaskingEnabled) : text}
    </div>
  );
}

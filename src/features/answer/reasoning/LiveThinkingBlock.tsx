/**
 * Title: What stands under the question while the AI thinks
 *
 * Purpose: The titles of the thinking's headings, or, for an AI that writes none, the newest line of its
 * thinking: one dim line with the turning mark (board 28, tab 2, pick C).
 *
 * Used for: MainTabChatTranscript.tsx, under the question being answered, once the first thought has arrived
 * and until the answer's first words.
 *
 * Solves: An AI that writes no headings left nothing at all under the question, for up to 22 seconds on the
 * Deck. It looked as if the plugin hung.
 *
 * Does not: Cover anything (the lines arrive covered, thinking_newest_lines.py), or take the ring: both are
 * only words.
 *
 * How it works: the newest line the older clean-up lets through (newestThinkingLine). When that leaves every
 * new line out, the line on screen stays. While there are no words for it (before the first whole line, and all
 * through a question about a story's ending) it says "Thinking": on the Deck nothing at all stood there for 19 seconds.
 */
import React, { useRef } from "react";
import { ThinkingSpinnerIcon } from "../../../shared/icons/icons";
import { textPx } from "../../../styles/textPx";
import { prefersReducedMotion } from "../../preset-carousel/presetChipShared";
import { buildLiveReasoningSteps } from "./buildReasoningFoldElement";
import { newestThinkingLine, type LiveStepLine } from "./reasoningDisplay";

const NO_LINE_YET = "Thinking";

export function LiveThinkingBlock(props: {
  steps: readonly LiveStepLine[];
  /** The back end's newest whole lines, covered. "" or nothing: no words to show. */
  newest?: string;
}): React.ReactElement {
  const shown = useRef("");
  const line = props.newest ? newestThinkingLine(props.newest) || shown.current : "";
  shown.current = line;
  if (props.steps.length > 0) {
    return (
      <div className="bonsai-chat-reasoning-live" role="status" aria-live="polite">
        {buildLiveReasoningSteps(props.steps)}
      </div>
    );
  }
  return (
    <div
      className="bonsai-chat-thinking-newest"
      style={{
        display: "flex",
        alignItems: "center",
        gap: 8,
        minWidth: 0,
        height: "1.35em",
        marginBottom: 8,
        fontSize: textPx(11),
        lineHeight: 1.35,
        fontStyle: "italic",
        color: "rgba(180,198,217,.62)",
      }}
    >
      <ThinkingSpinnerIcon size={14} className={prefersReducedMotion() ? undefined : "bonsai-thinking-spinner"} />
      <span style={{ minWidth: 0, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{line || NO_LINE_YET}</span>
    </div>
  );
}

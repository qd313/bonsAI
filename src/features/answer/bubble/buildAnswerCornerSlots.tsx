/**
 * Title: The answer bubble's Copy corner icon
 *
 * Purpose: Builds the small Copy icon drawn into the bottom-right corner of a finished answer's
 * bubble. It is its own stop for the D-pad, and this file decides where Left, Up and Down go from it,
 * and where Right goes from the answer's last section.
 *
 *     ┌─ the bubble ─────────────────────────────────┐
 *     │  ...the answer...                            │
 *     │                                    [ copy ]  │
 *     └──────────────────────────────────────────────┘
 *       last section ─ Right ─▶ Copy
 *                    ◀─ Left ── Copy
 *       under a warning with a button at the bubble's foot ("Ask anyway", "Open the Ollama tab"):
 *       button ─ Right ─▶ Copy, and Left from Copy comes back to the button
 *       Down from Copy: the first choice button or the checklist's step 1,
 *         Helpful, the first "What went wrong?" choice, Show details (the first one drawn),
 *         else the answer's own way down past the bubble (what is under the turn)
 *       Up from Copy: the answer's last section
 *
 * Used for: buildAnswerBubbleElement.tsx, once per finished answer.
 *
 * Solves: The corner logic is the size of a file of its own, and the bubble builder is about how an
 * answer is cut into stops, not about what sits under its corner.
 *
 * Does not: Draw the corner (the stylesheet pulls the slot up into the bubble, answerBubble.ts),
 * decide what pressing Copy does (ReplyCopyButton), or walk the answer's own sections.
 *
 * How it works:
 * 1. The icon sits in its own Focusable slot, a SIBLING of the bubble in the tree.
 * 2. The slot is a separate navigation container, so the move into it from the last section asks
 *    Steam's own transfer first (`TakeFocus`), then the registry focus reports whether the ring
 *    landed. A bare `focus()` across containers moves `activeElement` while Steam's ring stays
 *    behind.
 * 3. The icon is not drawn while the answer is still arriving: there is no settled bottom to pin it
 *    to, and the text to copy changes under the press.
 *
 * Gotchas:
 * - Down from the corner is named, not left to Steam's geometry: the icon draws inside the bubble
 *   (still a sibling in the DOM), overlapping the last section's box by a few pixels, and an overlap
 *   is what made Steam treat two boxes as each below the other in runs/reply-block-copy-trap.json.
 */
import React from "react";
import { Focusable } from "@decky/ui";
import { ReplyCopyButton } from "../reply-actions/ReplyCopyButton";
import { focusLastAnswerChunk } from "./answerBubbleNavigation";
import { takeAnswerFootButton } from "../transcript/ChatTranscriptHintRows";
import { getRegisteredAnswerBubble } from "../../../shared/dpad/answerBubbleElRegistry";
import { focusRegisteredReplyStop } from "../../../shared/dpad/replyStopRegistry";
import {
  focusDownFromAnswerCorner,
  queryLiveTurnSlot,
  queryTurnSlot,
} from "../../../shared/dpad/liveTurnFocusGraph";
import {
  isDeckDirectionLeftEvent,
  isDownDeckButtonEvent,
} from "../../../shared/dpad/focusNavigation";

type NavHolder = { current: { TakeFocus?: (gamepad?: boolean) => unknown } | null };

export type AnswerCornerArgs = {
  answerKey: string;
  /** True while the answer is still arriving: the icon is not drawn. */
  streaming: boolean;
  /** When set, Copy shows (finished answers only). */
  getAnswerCopyText?: () => string;
  /** The bubble's own Down past the whole answer (its last section's way down when nothing is left inside). */
  downPastAnswer: () => boolean;
};

export type AnswerCorners = {
  showCornerCopy: boolean;
  /** Right from the answer's last section: Copy when it shows. */
  rightIntoCorner: () => boolean;
  /** The slot elements, in tree order, to sit right after the bubble. */
  slots: React.ReactNode;
};

/** Steam's transfer into a slot first, then the registry focus, which reports whether it landed. */
function takeThenFocus(nav: NavHolder, stop: "copy"): boolean {
  try {
    nav.current?.TakeFocus?.(true);
  } catch {
    /* fall through -- the registry focus below reports whether it landed */
  }
  return focusRegisteredReplyStop(stop);
}

/*
 * In: the answer's key, whether it is still arriving, and the optional handler that switches the
 * icon on (`getAnswerCopyText` for Copy).
 * Out: whether Copy shows, the function for Right from the answer's last section, and the slot
 * element to put right after the bubble.
 * What can go wrong: a slot that is not mounted (the answer is still arriving, or the caller gave no
 * handler) is simply skipped, so a route into it answers false and the caller falls back.
 */
export function buildAnswerCorners(args: AnswerCornerArgs): AnswerCorners {
  const { answerKey, streaming, getAnswerCopyText, downPastAnswer } = args;
  const copyNavRef: NavHolder = { current: null };
  const showCornerCopy = Boolean(getAnswerCopyText) && !streaming;

  const rightIntoCorner = () => (showCornerCopy ? takeThenFocus(copyNavRef, "copy") : false);
  const upOutOfCorner = () => focusLastAnswerChunk(answerKey);
  /*
   * Left: the button at the bubble's own foot when this answer draws one (its Right is Copy, so Left mirrors it),
   * else the answer's last section as before. On the Deck Left from Copy under the low-memory warning went to the
   * words, not to "Ask anyway" beside it (workshop:test-evidence/plan109-M-GAPS.json, part 2, plan 109 FA). The
   * button's own nav node, so the landing is Steam's transfer; false when this bubble holds no button.
   */
  const leftOutOfCorner = () => takeAnswerFootButton(getRegisteredAnswerBubble(answerKey)) || upOutOfCorner();
  /*
   * Down out of the corner: the first choice button or the checklist's first step (plan 103 F1: without them
   * Down skipped the whole list onto Helpful on the Deck), then the reply row (liveTurnFocusGraph.ts,
   * `focusDownFromAnswerCorner`). The summed-up note is above the answer since plan 107 T1, so not on this way. This answer's own turn, found the way the last
   * section's Down finds it, so both Downs reach the same stop.
   */
  /*
   * With none of those drawn (a stopped answer reopened after leaving its chat), the answer's own way down past the
   * bubble, the one its last section takes: on to what is under the turn. Left unclaimed, the press went to Steam's own
   * pick (plan 109 FA, the second opinion's call; plan109-M-GAPS.json part 1 read the first chip, by Steam's guess).
   */
  const downOutOfCorner = () =>
    focusDownFromAnswerCorner(queryTurnSlot(answerKey) ?? queryLiveTurnSlot()) || downPastAnswer();

  const slots = (
    <>
      {showCornerCopy ? (
        <Focusable
          key={`answer-copy-${answerKey}`}
          className="bonsai-reply-copy-corner-slot"
          {...({
            navRef: copyNavRef,
            onMoveLeft: () => leftOutOfCorner(),
            onMoveUp: () => upOutOfCorner(),
            onMoveDown: () => downOutOfCorner(),
            onButtonDown: (button: unknown) => {
              if (isDeckDirectionLeftEvent(button)) return leftOutOfCorner();
              if (isDownDeckButtonEvent(button)) return downOutOfCorner();
              return false;
            },
          } as Record<string, unknown>)}
        >
          <ReplyCopyButton corner getCopyText={getAnswerCopyText!} />
        </Focusable>
      ) : null}
    </>
  );

  return { showCornerCopy, rightIntoCorner, slots };
}

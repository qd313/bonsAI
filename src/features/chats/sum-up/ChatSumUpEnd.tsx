/**
 * Title: The end of the chat while "Sum up this chat" works, and when it is done
 *
 * Purpose: Tell a person who pressed "Sum up this chat" that something is happening: at the chat's end "Summing up
 * the chat so far · 3 s" while it works, then "The chat is summed up. Press to read what it kept."
 *
 * Used for: MainTabChatTranscript.tsx, as the last piece of the newest question's row, saved or live.
 *
 * Solves: Started from the menu at the chat's name, only Ask going grey and the microphone turning into Stop showed
 * that it worked, and nothing said that it was done.
 *
 * Does not: Start, stop or time the summary (useChatSumUpJob.ts), decide how long the note stays (useChatSumUpJob.ts), move
 * the ring or scroll. A stop, a failure and too little memory keep their pop-ups; the line then just goes.
 *
 * How it works: the line is the one a chat shows when it sums itself up before an answer (buildWaitingLineElement.tsx)
 * and the note is that chat's note too (buildSummaryNoteStop). While the line shows, the note's room is held under it
 * by an unseen copy of the note's words (chatSumUpEndStyles.ts), so nothing below moves when one turns into the other.
 *
 * Focus graph, while the note shows:
 *
 *   the newest question's lowest stop (Show details, an open panel's last stop, a closed question)
 *      | Down                       ^ Up (takeBottomOfTurns)
 *   The chat is summed up ...       <- stop, Steam's nav node "sum-up-note"
 *      | Down (takeBelowTheTurns)   ^ Up from the chips and from the card
 *   the card at the end of the chat, else the slot above the question box
 *
 * Every hop is Steam's own transfer, so it also moves the ring while the panel's page lacks the browser's focus. A opens
 * Show details on the summary; B, Left and Right are left to Steam, as on the note above an answer.
 */
import React, { useEffect, useRef } from "react";

import { takeBelowTheTurns, takeBottomOfTurns } from "../../../shared/dpad/chatTranscriptNavHelpers";
import { registerNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { buildWaitingLineElement } from "../../answer/reasoning/buildWaitingLineElement";
import { SqueezeIcon, buildSummaryNoteStop } from "./buildChatSummaryNoteElement";
import { summingUpLine, type ChatSumUpState } from "./chatSumUpModel";

export const NOTE_SUMMED_UP = "The chat is summed up. Press to read what it kept.";
/** With no Show details to open (the newest question was stopped before any words came), a press could do nothing. */
export const NOTE_SUMMED_UP_NO_DETAILS = "The chat is summed up.";

export type ChatSumUpEndProps = {
  state: ChatSumUpState | null;
  /** A question is being answered: the summary's own line shows there, and the note belongs to before it. */
  isAsking: boolean;
  /** Opens Show details on the summary; null when the newest question has no details to open. */
  onOpen: (() => void) | null;
};

/*
 * In: the open chat's summary state and what a press on the note does.
 * Out: the line, the note, or nothing.
 * What can go wrong: nothing of its own; with no state (no chat open) it draws nothing.
 */
export function ChatSumUpEnd({ state, isAsking, onOpen }: ChatSumUpEndProps): React.ReactElement | null {
  const navRef = useRef<NavRefHolder["current"]>(null);
  const working = state?.summingUp === true;
  const done = !working && !isAsking && state?.justSummedUp === true;
  const isStop = done && onOpen !== null;
  useEffect(() => {
    if (!isStop) return undefined;
    registerNavFocus("sum-up-note", navRef);
    return () => unregisterNavFocus("sum-up-note", navRef);
  }, [isStop]);
  if (!working && !done) return null;
  return (
    <div className="bonsai-chat-sum-up-end">
      {working ? (
        <>
          <div className="bonsai-chat-sum-up-room" data-words={NOTE_SUMMED_UP} aria-hidden="true" />
          {buildWaitingLineElement(summingUpLine(state?.summingUpSeconds))}
        </>
      ) : onOpen ? (
        buildSummaryNoteStop({
          stopKey: "sum-up-note",
          words: NOTE_SUMMED_UP,
          navRef,
          onOpen,
          onMoveUp: takeBottomOfTurns,
          onMoveDown: takeBelowTheTurns,
        })
      ) : (
        <div className="bonsai-chat-summary-note bonsai-chat-summary-note--older">
          <SqueezeIcon />
          <span>{NOTE_SUMMED_UP_NO_DETAILS}</span>
        </div>
      )}
    </div>
  );
}

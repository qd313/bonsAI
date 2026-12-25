/**
 * Title: The note above an answer that came right after summing up, and the warning when it failed
 *
 * Purpose: The two lines the chat itself shows about summing up. Right above the answer that came right
 * after the chat summed itself up (not under it, where "before this answer" would point the wrong
 * way): "The chat summed itself up before this answer. Press to read what it kept." —
 * on the newest answer a D-pad stop that opens Show details on the Session tab; on an older answer
 * the plain "The chat summed itself up here.". And, when summing up failed or ran out of time,
 * one warning line between the question and the answer saying so -- and, when the back end knew
 * how it ended (took too long, no answer, no room, an error, an empty reply), saying that.
 *
 * Used for: MainTabChatTranscript.tsx, on an open archived turn; both read the saved answer's own
 * `chatSummary`, so they stay with that answer after a reload or a restart.
 * ChatSumUpEnd.tsx draws the same note at the chat's end after "Sum up this chat" (`buildSummaryNoteStop`).
 *
 * Solves: Summing up happens without asking first, so the chat has to say afterwards that
 * it happened and where to read what it kept — and, when it could not, that this answer only knew
 * the newest turns.
 *
 * Does not: Open the panel itself (the transcript owns Show details' state and hands `onOpen` in),
 * or draw the waiting line while the summary is written — that line comes from the back end.
 *
 * Focus graph, on the newest answer only:
 *
 *   the question (Retry on its left, reached by Left only)
 *   "Read N of your notes" / Show reasoning, when the turn has them
 *      | Down (focusIntoAnswerFromAbove)  ^ Up (`onMoveUp`, handed in by the transcript)
 *   The chat summed itself up ...         <- stop, registered as the "summary-note" reply stop
 *      | Down                            ^ Up (by name, focusSummaryRowAboveAnswer: the first section, a first cover)
 *   the answer's first section
 *
 * Nothing under the answer leads back up to it: Down from the last section, Down from Copy, Up from
 * Helpful, the choices and the checklist all go on as if it were not there.
 *
 * A opens Show details on the Session tab and moves the ring to *Sum up this chat*. `onOKButton` and
 * `onClick`, never `onActivate` too: Steam fires `onActivate` for A as well, so wiring both would
 * run the opener twice (docs/focus-graph.md).
 *
 * The stop carries its own Steam nav node (`replyStopNavRef("summary-note")`), so every way
 * onto it (`focusRegisteredReplyStop`) is Steam's transfer first. Without one only a plain focus() reached
 * it, and with the panel's page out of the browser's focus that moved the page's focus and not Steam's
 * ring: Down from the answer, Up from Helpful and Up from the first choice claimed a press that moved nothing.
 * The element is the same Focusable while the answer is newest, before and after a reload.
 *
 * While the answer is still being written the line already stands there, so nothing on screen moves when the
 * answer ends, but it is no stop: Show details, which A opens, is there only once the answer has ended. The
 * words about pressing are then left unseen and keep their room, or the line would grow by a row at the end.
 */
import React from "react";
import { Focusable } from "@decky/ui";

import { focusIntoAnswerBody } from "../../../shared/dpad/liveTurnFocusGraph";
import { registerReplyStop, replyStopNavRef } from "../../../shared/dpad/replyStopRegistry";
import { isDeckDirectionDownEvent, isDeckDirectionUpEvent } from "../../../shared/dpad/focusNavigation";
import { elementHasGamepadFocus } from "../../../shared/dpad/uiDocument";
import { focusSumUpButton } from "./SessionSumUpSection";

const NOTE_SAYS = "The chat summed itself up before this answer.";
const NOTE_PRESS = " Press to read what it kept.";
const NOTE_NEWEST = NOTE_SAYS + NOTE_PRESS;
const NOTE_OLDER = "The chat summed itself up here.";
const WARNING_AFTER = "so this answer only knows the newest turns. It will try again on your next question.";
const WARNING_FAILED = `Couldn't sum up the chat this time, ${WARNING_AFTER}`;
/**
 * How the warning starts for each way summing up can end. The saved mark is
 * "failed:<reason>", the reason being the code `chat_summary_failure.py` gives. A reason with no
 * sentence here (an older chat, or a newer build's) gets the plain line above.
 */
const WARNING_START_BY_REASON: Record<string, string> = {
  timed_out: "The AI took too long to sum up the chat",
  no_room: "The chat was too long for the AI's room to sum it up",
  unreachable: "The AI did not answer when the chat was summed up",
  cut_off: "The AI stopped answering partway through summing up the chat",
  model_error: "The AI ran into a problem while summing up the chat",
  empty: "The AI sent back nothing when the chat was summed up",
};

function warningText(chatSummary: string): string {
  const reason = chatSummary.startsWith("failed:") ? chatSummary.slice("failed:".length) : "";
  if (!Object.prototype.hasOwnProperty.call(WARNING_START_BY_REASON, reason)) return WARNING_FAILED;
  return `${WARNING_START_BY_REASON[reason]}, ${WARNING_AFTER}`;
}

/** The 13-pixel squeeze icon the drawing uses: four corners pressed inward. */
export function SqueezeIcon(): React.ReactElement {
  return (
    <svg className="bonsai-chat-summary-note-icon" width={13} height={13} viewBox="0 0 24 24" aria-hidden="true">
      <path
        d="M4 9h5V4M20 9h-5V4M4 15h5v5M20 15h-5v5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** The warning line, drawn only for an answer whose summary failed or ran out of time. */
export function buildChatSummaryWarningElement(chatSummary: string | null | undefined): React.ReactElement | null {
  if (chatSummary !== "failed" && !chatSummary?.startsWith("failed:")) return null;
  return (
    <div className="bonsai-chat-status-line bonsai-chat-summary-warn" role="status">
      {warningText(chatSummary)}
    </div>
  );
}

/**
 * In: the note's words, what A does, its two ways out and its Steam nav node (`elRef` hears its element).
 * Out: the note as a stop, the same look and presses wherever it stands: above the answer it speaks of
 * (below), and at the chat's end after "Sum up this chat" (ChatSumUpEnd.tsx).
 */
export function buildSummaryNoteStop(args: {
  stopKey: string;
  words: string;
  navRef: unknown;
  elRef?: (el: HTMLElement | null) => void;
  onOpen: () => void;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
}): React.ReactElement {
  const { stopKey, words, navRef, elRef, onOpen, onMoveUp, onMoveDown } = args;
  let selfEl: HTMLElement | null = null;
  return (
    <Focusable
      key={stopKey}
      className="bonsai-chat-summary-note"
      ref={(el: HTMLElement | null) => {
        selfEl = el;
        elRef?.(el);
      }}
      aria-label={words}
      onOKButton={onOpen}
      onClick={onOpen}
      {...({
        /* Its own Steam nav node, "Show details"'s way, so every way onto the note is Steam's transfer. */
        navRef,
        onMoveUp: () => onMoveUp(),
        onMoveDown: () => onMoveDown(),
        onButtonDown: (evt: unknown) => {
          if (selfEl && !elementHasGamepadFocus(selfEl)) return false;
          if (isDeckDirectionUpEvent(evt)) return onMoveUp();
          if (isDeckDirectionDownEvent(evt)) return onMoveDown();
          return false;
        },
      } as Record<string, unknown>)}
    >
      <SqueezeIcon />
      <span>{words}</span>
    </Focusable>
  );
}

export function buildChatSummaryNoteElement(args: {
  turnKey: string;
  chatSummary: string | null | undefined;
  /** Only the newest answer's note is a stop that opens anything. */
  isNewest: boolean;
  /** The answer is still being written: the same line in the same room, with nothing to press yet. */
  writing?: boolean;
  /** Opens Show details on the Session tab for this turn. */
  onOpen: () => void;
  /** Up off the note: the stop drawn over it in this turn (the transcript knows the question's own parts). */
  onMoveUp: () => boolean;
}): React.ReactElement | null {
  const { turnKey, chatSummary, isNewest, writing = false, onOpen, onMoveUp } = args;
  if (chatSummary !== "written") return null;
  if (writing) {
    return (
      <div className="bonsai-chat-summary-note bonsai-chat-summary-note--older">
        <SqueezeIcon />
        <span>
          {NOTE_SAYS}
          <span aria-hidden="true" style={{ visibility: "hidden" }}>{NOTE_PRESS}</span>
        </span>
      </div>
    );
  }
  if (!isNewest) {
    return (
      <div className="bonsai-chat-summary-note bonsai-chat-summary-note--older">
        <SqueezeIcon />
        <span>{NOTE_OLDER}</span>
      </div>
    );
  }
  return buildSummaryNoteStop({
    stopKey: `chat-summary-note-${turnKey}`,
    words: NOTE_NEWEST,
    navRef: replyStopNavRef("summary-note"),
    elRef: (el) => registerReplyStop("summary-note", el),
    onOpen,
    onMoveUp,
    /* Down: the answer it speaks of, drawn right under it. */
    onMoveDown: () => focusIntoAnswerBody(turnKey),
  });
}

/** How long to keep trying to land on the button while the panel mounts, and how often. */
const OPEN_FOCUS_TRIES = 12;
const OPEN_FOCUS_EVERY_MS = 50;

/**
 * After the note's A has asked for Show details on the Session tab: the panel mounts on the next
 * render, so the ring is moved once the button exists, trying for a short while and then giving up
 * quietly (the ring then stays on the note, which is still a sensible place).
 */
export function focusSumUpButtonWhenMounted(): void {
  let tries = 0;
  const attempt = () => {
    if (focusSumUpButton()) return;
    tries += 1;
    if (tries < OPEN_FOCUS_TRIES) window.setTimeout(attempt, OPEN_FOCUS_EVERY_MS);
  };
  window.setTimeout(attempt, 0);
}

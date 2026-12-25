/**
 * Title: The wait in one line
 *
 * Purpose: The line under a question that waits for its first word: a turning ring, the step in bold,
 * and how long is left.
 *
 * Used for: MainTabChatTranscript.tsx, under the question being answered.
 *
 * Solves: A wait of 25 seconds with nothing said about it reads as a hang. The seconds tick in here, so
 * the chat around the line is not drawn again for them.
 *
 * Does not: Choose the words (waitWords.ts) or fetch anything (answerWaitStore.ts holds what the last
 * status said).
 *
 * How it works:
 * 1. With a reading of the wait, the time waited is the reading's own plus what has passed since it
 *    arrived. Nothing shows until that reaches 1.2 seconds, so an AI that is awake shows no line at all.
 * 2. With no reading, the back end's own line shows if there is one: the count while a long chat is
 *    summed up, or a short status the model wrote.
 */
import React, { useEffect, useReducer } from "react";
import { useAnswerWait } from "./answerWaitStore";
import { buildWaitingLineElement } from "./buildWaitingLineElement";
import { waitLineWords } from "./waitWords";

/** How long a question may wait before anything is said about it. */
const SHOW_AFTER_MS = 1200;
/** How often the line looks at the clock. It changes on screen once a second at most. */
const TICK_MS = 200;

export function AnswerWaitLine(props: {
  /** The back end's own line, drawn only while it sends no wait. */
  summary: string | null;
  hasNotes: boolean;
  spoilerMaskingEnabled: boolean;
}): React.ReactElement | null {
  const reading = useAnswerWait();
  const waiting = reading !== null;
  const [, lookAgain] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    if (!waiting) return;
    const id = window.setInterval(lookAgain, TICK_MS);
    return () => window.clearInterval(id);
  }, [waiting]);

  if (!reading) {
    return props.summary ? buildWaitingLineElement(props.summary, props.spoilerMaskingEnabled) : null;
  }
  const elapsedMs = reading.wait.elapsed_ms + Math.max(0, Date.now() - reading.arrivedAt);
  if (elapsedMs < SHOW_AFTER_MS) return null;
  const { stage, after } = waitLineWords(reading.wait, elapsedMs, props.hasNotes);
  return buildWaitingLineElement(
    <span>
      <b style={{ fontWeight: 600, color: "#ffffff" }}>{stage}</b>
      {after === null ? null : ` · ${after}`}
    </span>,
  );
}

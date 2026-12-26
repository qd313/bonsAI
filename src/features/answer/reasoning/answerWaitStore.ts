/**
 * Title: The newest reading of the wait, held beside the screen
 *
 * Purpose: Keep what the last status said about the wait for the first word, and when it arrived, where
 * only the line that draws it listens.
 *
 * Used for: applyBackgroundStatus puts each status here, the Ask hook empties it for a new question,
 * and AnswerWaitLine.tsx reads it.
 *
 * Solves: The reading changes with every poll. Held as ordinary state it would draw the whole plugin
 * again each time, for one line that has its own clock anyway.
 *
 * Does not: Count or draw anything.
 */
import { useSyncExternalStore } from "react";
import type { AnswerWaitStatus } from "../../../types/backgroundAsk";

export type AnswerWaitReading = { wait: AnswerWaitStatus; arrivedAt: number };

let reading: AnswerWaitReading | null = null;
const listeners = new Set<() => void>();

/** A status's `wait`; null or missing means there is nothing to say. */
export function receiveAnswerWait(wait: AnswerWaitStatus | null | undefined): void {
  const next = wait ? { wait, arrivedAt: Date.now() } : null;
  if (next === reading) return;
  reading = next;
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

export function useAnswerWait(): AnswerWaitReading | null {
  return useSyncExternalStore(subscribe, () => reading);
}

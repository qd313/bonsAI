/**
 * Title: A suggestion that is asked on Auto, that once
 *
 * Purpose: Some suggested questions want a boss's steps, or the full answer for being stuck. Auto gives those;
 * Quick and Deep would not in the same way. So the words such a suggestion puts in the question box are remembered,
 * and sent on Auto whatever the person has chosen.
 *
 * Used for: the chip buttons (presetChipButton.tsx, presetDecodeChipButton.tsx) mark the words;
 * useBonsaiAskOrchestration.ts reads the mark when Ask is pressed, and drops it once that question goes on.
 *
 * Solves: The mark has to outlast the chip, which is redrawn or replaced before the person presses Ask.
 *
 * Does not: Change the saved choice, or send anything. Changed words and every later question go with the
 * person's own choice.
 */

let marked = "";

export function markForAuto(words: string): void {
  marked = words.trim();
}

/** Whether these are the marked words, unchanged. The mark stays: this press may still be given up for a newer one. */
export function isMarkedForAuto(question: string): boolean {
  return marked !== "" && marked === question.trim();
}

export function dropAutoMark(): void {
  marked = "";
}

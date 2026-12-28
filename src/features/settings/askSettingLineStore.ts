/**
 * Title: The line about a setting that a sentence was about
 *
 * Purpose: Remembers the one line that stands after a request like "make the text bigger", at the end of the chat, or
 * after "Change it" under the answer: which words were typed, what became of them, and in which chat that was.
 *
 * Used for: askSettingsAnswer.ts and useSettingOfferRow.tsx write it, useStandingLine.tsx reads it, and the Ask code takes
 * it away with the next question.
 *
 * Solves: "Undo" must stay until the next question, also when the panel was closed or another tab was open meanwhile,
 * and a tab is thrown away when another one shows. So it is kept outside the screen.
 *
 * Does not: Put anything into the chat, or save it: after a restart of the plugin the line is gone.
 */
import { useSyncExternalStore } from "react";

import type { AskSettingValue } from "./askSettingsList";

/** `done`: changed, with Undo. `undone`: put back. `already`: it stood so before anybody asked. `left`: "Leave it". */
export type SettingLine = {
  /** The words that were typed. */
  question: string;
  /** At the end of the chat under the typed words, or under the newest answer. */
  place: "end" | "answer";
  /** The chat it stands in, null for one that is not saved yet; set when it is first drawn. */
  chat?: string | null;
} & (
  | { kind: "left" }
  /* `value`: what the setting is now. `undoFrom`: when "Undo" begins to hear presses (`performance.now()`). */
  | ({ setting: string; value: AskSettingValue } & ({ kind: "done"; from: AskSettingValue; undo: () => boolean; undoFrom?: number } | { kind: "undone" | "already" }))
);

let line: SettingLine | null = null;
const listeners = new Set<() => void>();

/** In: the new line, or null: a question goes out, or the session is cleared. */
export function setSettingLine(next: SettingLine | null): void {
  line = next;
  listeners.forEach((tell) => tell());
}

/** Something else needs the place at the end of the chat. */
export function dropLineAtTheEnd(): void {
  if (line?.place === "end") setSettingLine(null);
}

export function useSettingLine(): SettingLine | null {
  return useSyncExternalStore(
    (tell) => {
      listeners.add(tell);
      return () => listeners.delete(tell);
    },
    () => line,
  );
}

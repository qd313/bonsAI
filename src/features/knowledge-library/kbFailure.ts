/**
 * Title: What failed last in the Knowledge base section
 *
 * Purpose: Holds the plain words and the real error of the last press that failed (download, update, the search model's
 * download, removal), so the lines under the buttons can show both until the next press.
 *
 * Used for: KnowledgeBaseSection.tsx and kbRemoval.ts write it, the section reads it for KbLibraryResultLines.tsx.
 *
 * Solves: A box closing rebuilds the AI tab while the press it confirmed is still out, so a failure kept in the
 * section's own state was told to a copy that had gone.
 *
 * Does not: Draw anything, or keep a download that failed in the back end (its status carries that error). A stopped
 * download is never noted here: it is no failure.
 */
import { useSyncExternalStore } from "react";

export const KB_NOT_DOWNLOADED = "The knowledge base could not be downloaded.";
export const KB_NOT_UPDATED = "The knowledge base could not be updated.";
export const KB_NOT_CHECKED = "Could not check for updates.";
export const KB_NOT_REMOVED = "The knowledge base could not be removed.";
export const KB_MODEL_NOT_DOWNLOADED = "The search model could not be downloaded.";

export type KbFailure = { plain: string; error: string };

let failure: KbFailure | null = null;
const listeners = new Set<() => void>();

function set(next: KbFailure | null): void {
  failure = next;
  listeners.forEach((listener) => listener());
}

/** In: the plain words, and the error as it came ("" when there is none). */
export const noteKbFailure = (plain: string, error: string): void => set({ plain, error });

/** A new press: what failed before is no longer said. */
export const clearKbFailure = (): void => set(null);

/** The last failure, or null, redrawing the caller when that changes. */
export function useKbFailure(): KbFailure | null {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => failure,
  );
}

/** Test-only reset. */
export function resetKbFailureForTests(): void {
  failure = null;
  listeners.clear();
}

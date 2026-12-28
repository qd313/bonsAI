/**
 * Title: The two model switches under the Kids lock
 *
 * Purpose: The words for "Open source only" and "Use models bonsAI does not know" while Steam's parental controls are
 *   on (board 25, tab 8, A), and the one note a press on either of them shows.
 *
 * Used for: PullModelsFiltersStrip.tsx, ModelRoutingAdvancedPanel.tsx and OllamaModelsHubModal.tsx.
 *
 * Solves: Both switches stay exactly as they were left and cannot be pressed. The lock never puts them to "off":
 *   "Open source only" switched off would allow more, not less.
 *
 * Does not: Read the lock (permissions/pressedAllow.ts does, at the moment of each press) or save anything.
 */
import { toaster } from "@decky/api";

/** The line above the two switches on the Advanced screen. */
export const KIDS_LOCK_ADVANCED_LINE =
  "Parental controls active: “Open source only” and “Use models bonsAI does not know” stay as they are. They come back when Steam unlocks.";

/** A press on a locked switch: why nothing happened, for a moment. The list has no room for a line. */
export function sayKidsLockKeepsSwitch(): void {
  toaster.toast({ title: "AI models", body: "Parental controls keep this switch as it is.", duration: 3200 });
}

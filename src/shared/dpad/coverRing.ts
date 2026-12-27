/**
 * Title: The highlight from a spoiler's cover to its "tap to hide" line, and back
 *
 * Purpose: Opening or shutting a cover takes away the control that holds the highlight and draws its twin. This puts the
 * highlight on the twin.
 *
 * Used for: BonsaiSpoilerFence in MainTabBonsaiAiMarkdownChunk.tsx, after A on a cover and after A or B on the line.
 *
 * Solves: While the panel's page has lost the browser's focus, only Steam's own move brings the highlight over, and it
 * needs the twin's Steam handle. Steam fills the handle of a control just drawn a moment later, so one try can come too
 * early and nothing would hold the highlight. It is asked again until Steam's mark is on the twin or a button is pressed
 * (settleRing.ts).
 *
 * Does not: Change anything while the page has its focus: the one plain step then lands, as measured on the Deck.
 */
import { panelLacksFocus, ringIsOn } from "./lostFocusHop";
import { settleRing } from "./settleRing";
import { focusSpoilerFence } from "./spoilerFenceRegistry";

/** In: the twin that has just been drawn, or null. */
export function ringOnTwin(twin: HTMLElement | null): void {
  if (!twin) return;
  const take = () => void focusSpoilerFence(twin);
  take();
  /* The strict reading: the mark went with the old control, and with no mark anywhere the page's own focus says nothing. */
  if (panelLacksFocus()) settleRing({ take, onTarget: () => ringIsOn(twin), alive: () => twin.isConnected });
}

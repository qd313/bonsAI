/**
 * Title: Where the ring goes to reach the screenshot offer
 *
 * Purpose: Right after a screenshot, the row above the question box can hold one chip, "Attach the
 * screenshot you just took", in the suggestion chips' place (FreshScreenshotChip.tsx, plan 108f). Like
 * the help chip and the AI's own suggestion chip, it sits in a focus container of its own, and the
 * ring can only be carried into a container by Steam's own transfer. This file keeps the handle to
 * that container and does the transfer, the same way injectChipNav.ts does for the AI's chip.
 *
 * Used for: FreshScreenshotChip.tsx (registers the container) and useMainTabAskBarFocus.ts (Up from
 * the question box asks for it right after the help chip, before the Show details line and the chips).
 *
 * Solves: Gives the box's Up a named place for the offer in its order. The container also registers
 * as "preset-carousel", the chips' own id, so every way down into the row (the answer's last stop, the
 * first-time card) finds it; that alone would put it after the Show details line in the box's Up, and
 * the line's memory of a walk can outlive the slot it belongs to.
 *
 * Does not: Move the ring by any other means. With no offer on screen, or when Steam declines, it
 * answers false and the caller goes on to the next stop.
 */
import { refocusPanelWindowIfLost, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";

let offerChipNav: NavRefHolder | null = null;

export function registerFreshShotChipNav(holder: NavRefHolder): void {
  offerChipNav = holder;
}

/** Only while this holder is still the registered one, for the reason written on `unregisterNavFocus`. */
export function unregisterFreshShotChipNav(holder: NavRefHolder): void {
  if (offerChipNav === holder) offerChipNav = null;
}

/** Hand Steam's ring to the screenshot offer. False when it is not on screen or Steam declines. */
export function takeFreshShotChipFocus(): boolean {
  const node = offerChipNav?.current;
  const take = node?.TakeFocus;
  if (typeof take !== "function") return false;
  refocusPanelWindowIfLost();
  try {
    return take.call(node, true) !== false;
  } catch {
    return false;
  }
}

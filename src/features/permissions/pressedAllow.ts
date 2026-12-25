/**
 * Title: Allow on a card the person's own press brought up: save, then go on
 *
 * Purpose: What the cards for the microphone, the screenshots and saving share. They ask every time (nothing is
 * remembered about Not now), they never show under the Kids lock, the highlight starts on Not now, and what the person
 * was doing goes on only once the back end has taken the save.
 *
 * Used for: useMicAllowCard.tsx, useScreenshotAllowCard.tsx and AllowSaveBox.tsx.
 *
 * Solves: The function that goes on was made while the switch still read off. Each caller tells it, and none goes on
 * after a save that failed.
 *
 * Does not: Draw the card (AllowCard.tsx, which also keeps Allow deaf for its first moment), or guard a second press
 * (each caller does). The crash question's card has its own rules (useLogQuestionCard.tsx).
 */
import { useEffect } from "react";
import { toaster } from "@decky/api";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";
/* Steam fills a new stop's node a moment after it is drawn, so the highlight is handed over in a few tries. */
import { LAND_EVERY_MS, LAND_TRIES } from "./AllowCard";
import { permissionBridge, savePermission } from "./savePermission";

/** Under Steam's parental lock no card is drawn: the line that was there before stands. */
export function kidsLocked(): boolean {
  return permissionBridge()?.kidsLockActive === true;
}

/**
 * In: the permissions Allow turns on, and the one sentence for a save that failed.
 * Out: true when the back end took the save, so what the person was doing may go on.
 */
export async function allowAndSave(change: Partial<BonsaiCapabilities>, stillOff: string): Promise<boolean> {
  const saved = await savePermission(change);
  if (!saved) toaster.toast({ title: "Could not save the setting", body: stillOff, duration: 6000 });
  return saved;
}

/** Hands the highlight to the card's Not now when the card comes, so an A pressed by habit allows nothing. */
export function useCardHighlight(entryNav: NavRefHolder, shown: boolean): void {
  useEffect(() => {
    if (!shown) return undefined;
    let tries = 0;
    let timer = 0;
    const land = () => {
      if (!takeHolderFocus(entryNav) && ++tries < LAND_TRIES) timer = window.setTimeout(land, LAND_EVERY_MS);
    };
    /* A moment after the draw, after a box's own first placing of the highlight. */
    timer = window.setTimeout(land, LAND_EVERY_MS);
    return () => window.clearTimeout(timer);
  }, [shown, entryNav]);
}

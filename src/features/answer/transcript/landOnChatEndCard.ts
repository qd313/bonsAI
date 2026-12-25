/**
 * Title: The highlight goes onto the card that has just come at the end of the chat
 *
 * Purpose: Steam fills a new stop's node a moment after it is drawn, so the highlight is handed over in a few tries.
 *
 * Used for: useLogQuestionCard.tsx and useDidItWork.tsx.
 *
 * Does not: Decide which card shows, or where in it the highlight lands (ChatEndSlot.tsx, `entryNav`).
 */
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";

const LAND_TRIES = 12;
const LAND_EVERY_MS = 60;

/** Out: stops trying, for an effect's clean-up. `onLanded` runs once, when the highlight is on the card. */
export function landOnChatEndCard(onLanded?: () => void): () => void {
  let tries = 0;
  let timer: number | undefined;
  const land = () => {
    if (takeNavFocus("chat-perm-hint-troubleshoot")) onLanded?.();
    else if (++tries < LAND_TRIES) timer = window.setTimeout(land, LAND_EVERY_MS);
  };
  land();
  return () => window.clearTimeout(timer);
}

/**
 * Title: The highlight goes onto the card that has just come at the end of the chat
 *
 * Purpose: Steam fills a new stop's node a moment after it is drawn, so the highlight is handed over in a few tries. It
 * comes onto a button that sends a question, right after the press that brought the card, so A does nothing on the card
 * for the first half second (ignoreFastA.ts).
 *
 * Used for: useHeldCard.ts (the cards under words that wait), useSettingLineCard.tsx ("Undo" after "Change it") and
 * useDidItWork.tsx. ChatEndSlot.tsx says which element the card is.
 *
 * Does not: Decide which card shows, or where in it the highlight lands (ChatEndSlot.tsx, `entryNav`).
 */
import { ignoreFastA } from "../../../shared/dpad/ignoreFastA";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";

const LAND_TRIES = 12;
const LAND_EVERY_MS = 60;

let card: HTMLElement | null = null;

/** The card that stands at the end of the chat now, or null. */
export function noteChatEndCardElement(el: HTMLElement | null): void {
  card = el;
}

/**
 * Out: stops trying, for an effect's clean-up. `onLanded` runs once, when the highlight is on the card; `onGivenUp`
 * once, when Steam refused to the last try.
 */
export function landOnChatEndCard(onLanded?: () => void, onGivenUp?: () => void): () => void {
  let tries = 0;
  let timer: number | undefined;
  const land = () => {
    if (takeNavFocus("chat-perm-hint-troubleshoot")) {
      ignoreFastA(() => card);
      onLanded?.();
    } else if (++tries < LAND_TRIES) timer = window.setTimeout(land, LAND_EVERY_MS);
    else onGivenUp?.();
  };
  land();
  return () => window.clearTimeout(timer);
}

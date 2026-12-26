/**
 * Title: A permission card that was pressed stays half a second, then hands the highlight on and goes
 *
 * Purpose: The second press of a quick hand lands on the card that took the first, and does nothing. What the first
 * press asked for starts at once; only the card waits.
 *
 * Used for: useLogQuestionCard.tsx, useMicAllowCard.tsx, useScreenshotAllowCard.tsx and AllowSaveBox.tsx.
 *
 * Solves: A card that went away at the press left the next press to whatever the highlight fell on: a suggestion that
 * then went into the question box, a microphone that stopped at once, a picture that attached itself. And a card taken
 * away while Steam's highlight mark was still on it (the mark comes a moment after a hand-over) set off the chat's
 * "something under the highlight is gone", which moved the highlight somewhere else.
 *
 * Does not: Decide where the highlight goes (each caller names the place), or keep a second press from acting (each
 * caller's own guard does).
 */
import { getUiDocument, uiGamepadFocusElement } from "../../shared/dpad/uiDocument";

/** How long after the press the card stays. */
const PRESSED_CARD_STAYS_MS = 500;
/** How often, and how many times, to look whether the highlight has left the card. */
const LOOK_MS = 50;
const LOOKS = 20;

const after = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));
const onCard = (el: Element | null) => Boolean(el?.closest(".bonsai-allow-card"));

/** In: when the press was (`performance.now()`). Out: resolves once the card has stayed long enough. */
export function stayAfterPress(pressedAt: number): Promise<void> {
  return after(Math.max(0, PRESSED_CARD_STAYS_MS - (performance.now() - pressedAt)));
}

/**
 * In: when the press was, and Steam's transfer to the named place.
 * Out: resolves when the card may go: the half second is over and the highlight has left it.
 * What can go wrong: Steam refuses the transfer; the card then goes after a second anyway.
 */
export async function handOnFromCard(pressedAt: number, toPlace: () => unknown): Promise<void> {
  await stayAfterPress(pressedAt);
  const owner = uiGamepadFocusElement();
  /* Somewhere else already: the person has walked on, and is not pulled back. */
  if (owner?.isConnected && owner !== getUiDocument().body && !onCard(owner)) return;
  toPlace();
  for (let i = 0; i < LOOKS && onCard(uiGamepadFocusElement()); i++) await after(LOOK_MS);
}

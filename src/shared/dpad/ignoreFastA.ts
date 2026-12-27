/**
 * Title: A does nothing for half a second where a press has just put the highlight
 *
 * Purpose: Some presses move the highlight onto another control, and the second A of a double press then landed there: it
 * opened Steam's keyboard, or sent a question nobody chose. The control the highlight came to ignores A for half a second.
 *
 *     A on "Tell me more"  >  the highlight on the box  >  A at once: nothing  >  A half a second later: the keyboard
 *
 * Used for: the question box (questionBoxFastPress.ts) and the cards at the end of the chat (landOnChatEndCard.ts).
 *
 * Solves: A double press must not do two things (docs/focus-graph.md, rule 24), and an A pressed on purpose must work.
 *
 * Does not: Move the highlight: the caller has just done that. Does not hold back any other button, a tap, or an A on
 * another control, and is never called for a control that a person walked onto.
 *
 * How it works: One A reaches a control as `vgp_onbuttondown` and `vgp_onok` in the same millisecond, and Steam acts on
 * the second. `vgp_onok` is stopped on its way down (capture); stopped on its way out it is too late. Both measured on
 * the Deck, the panel's page focused and not. Steam's mark comes a moment after its transfer, so the half second starts
 * when the mark is seen, or at the first A if that is sooner. Any other button ends it early, for then the person has
 * moved on.
 */
import { isOkDeckButtonEvent, isPressDeckEvent } from "./focusNavigation";
import { ringIsOn } from "./lostFocusHop";
import { getUiDocument } from "./uiDocument";

const IGNORE_A_MS = 500;
/** Without the highlight there after this long, it went somewhere else. */
const ARRIVES_WITHIN_MS = 1500;
const LOOK_EVERY_MS = 16;

let endLast: () => void = () => {};

/*
 * In: where the highlight is on its way to (a control, or a card with the control in it), asked at each look.
 * Out: nothing. Everything it puts on the page is off again after two seconds, and a second call ends the first.
 */
export function ignoreFastA(place: () => HTMLElement | null | undefined): void {
  endLast();
  const doc = getUiDocument();
  const askedAt = performance.now();
  let arrivedAt: number | null = null;
  let timer = 0;
  const end = () => {
    window.clearTimeout(timer);
    doc.removeEventListener("vgp_onok", onA, true);
    doc.removeEventListener("vgp_onbuttondown", onButton, true);
  };
  const look = () => {
    // The page can be gone when the timer fires (a closed panel, a test taken down): nothing left to guard.
    if (typeof window === "undefined") return;
    const now = performance.now();
    if (arrivedAt === null && ringIsOn(place())) arrivedAt = now;
    if (now - (arrivedAt ?? askedAt) >= (arrivedAt === null ? ARRIVES_WITHIN_MS : IGNORE_A_MS)) end();
    else timer = window.setTimeout(look, LOOK_EVERY_MS);
  };
  const onA = (evt: Event) => {
    if (!place()?.contains(evt.target as Node | null)) return;
    const now = performance.now();
    arrivedAt ??= now;
    if (now - arrivedAt >= IGNORE_A_MS) return end();
    evt.stopImmediatePropagation();
    evt.preventDefault();
  };
  const onButton = (evt: Event) => {
    if (isPressDeckEvent(evt) && !isOkDeckButtonEvent(evt)) end();
  };
  doc.addEventListener("vgp_onok", onA, true);
  doc.addEventListener("vgp_onbuttondown", onButton, true);
  endLast = end;
  look();
}

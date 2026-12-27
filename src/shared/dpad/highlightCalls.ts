/**
 * Title: Hearing the highlight arrive on a control, whoever says so first
 *
 * Purpose: Two voices tell a control that Steam's highlight is on it: the page's own focus event, and Steam's call to
 * the control itself (`onGamepadFocus`). This gives both one place to go, so the control does its thing once a landing.
 *
 * Used for: the sliders' knobs (DeckFocusSlider.tsx draws both kinds), the opened reasoning (buildReasoningFoldElement.tsx),
 * "Sum up" and its card (SessionSumUpSection.tsx) and the underlined words (GlossaryTermChip.tsx).
 *
 * Solves: Once the panel's page has lost the browser's focus, its focus events stop coming, and everything hung on them
 * alone stayed undone: no frame on a knob, no hint at a word, the reason under "Sum up" out of sight. Steam's call still
 * comes then, 12 of 12 times on the Deck, 4 to 29 ms after the button (workshop:test-evidence, plan118-B0-STEAM-CALL.json).
 *
 * Does not: Move the highlight, scroll, or wait: there is no timer in here. A listener that looks after controls it does
 * not draw uses ringArrival.ts instead.
 *
 * How it works: The first voice of a landing runs `arrived` and the control is noted as holding the highlight. The second
 * voice finds the note and does nothing. Either voice of a leaving takes the note away. The note is kept by the element, so
 * it lasts over a redraw that makes new handlers.
 */
import type React from "react";

/** The controls that hold the highlight now, by their element. */
const holding = new WeakSet<object>();

/**
 * In: the control's element (asked at each call), what to do when the highlight arrives, and what to do when it leaves.
 *     `left` gets the page's blur event, or nothing when Steam said it, and may run once for each voice.
 * Out: the four handlers to spread on the control's Focusable.
 * Can go wrong: without an element there is nothing to note, so both voices run `arrived`.
 */
export function highlightCalls(
  control: () => object | null,
  arrived: () => void,
  left?: (blur?: React.FocusEvent) => void,
): Record<string, unknown> {
  const come = () => {
    const el = control();
    if (el && holding.has(el)) return;
    if (el) holding.add(el);
    arrived();
  };
  const go = (blur?: React.FocusEvent) => {
    const el = control();
    if (el) holding.delete(el);
    left?.(blur);
  };
  return {
    onFocus: come,
    onBlur: (blur: React.FocusEvent) => go(blur),
    onGamepadFocus: come,
    onGamepadBlur: () => go(),
  };
}

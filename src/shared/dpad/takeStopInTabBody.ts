/**
 * Title: Steam's transfer onto a control of a tab body, with the page placed first when the panel has lost its focus
 * Purpose: One way for the Ollama and Settings tabs' buttons in rows of their own to take the highlight: Steam's transfer onto
 *          the row's node, then a look whether it landed.
 * Used for: OllamaModelsButton.tsx, OllamaLocalSetupBlock.tsx, OllamaWhereAiRunsSection.tsx, KnowledgeBaseSection.tsx,
 *           VoiceInputSettingsSection.tsx, SettingsTabCharacterSection.tsx and FoldAllButton.tsx (Up from it).
 * Solves: Without the browser's focus Steam draws its mark a moment after the transfer returns, so the look straight after
 *         it said "no", and the second try (`focusInTabBody`) placed the page while Steam's own glide was on its way.
 *         The two fight: the page jumps, jumps back and glides (workshop:test-evidence/plan114-B7G-HS-JUMP.json).
 * Does not: Make the second try itself: on false the caller does, its own way.
 * How it works: without the focus the page is placed BEFORE the transfer, so Steam finds the control in view and has
 *               nothing to glide. A transfer Steam accepted is then the answer, and only the page's own focus is put on
 *               the control, without a scroll. With the focus present nothing is placed here: the focus event does it.
 */
import { takeHolderFocus } from "./chatTranscriptNavHelpers";
import type { NavRefHolder } from "./navFocusRegistry";
import { elementHasGamepadFocus, uiWindowMissingFocus } from "./uiDocument";
import { keepTabBodyStopInView } from "./useTabBodyFocusScroll";

/**
 * In: the Steam node to transfer onto, the control, and the element Steam may mark instead of it (its wrapper).
 * Out: true when the highlight is on the control or on its way there; false when the caller has to try a plain focus.
 */
export function takeStopInTabBody(node: NavRefHolder, el: HTMLElement, marked: HTMLElement = el): boolean {
  const lost = uiWindowMissingFocus() !== null;
  if (lost) keepTabBodyStopInView(el, performance.now());
  const accepted = takeHolderFocus(node);
  if (elementHasGamepadFocus(marked)) return true;
  if (!lost || !accepted) return false;
  el.focus({ preventScroll: true });
  return true;
}

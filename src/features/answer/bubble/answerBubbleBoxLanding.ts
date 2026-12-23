/**
 * Title: Putting the ring on a section's own box, and not mistaking "inside it" for "on it"
 *
 * Purpose: The answer walk moves the ring to a section's box in two ways: into a section from outside it, and back
 * to the box from a cover or an underlined word inside it. The second needs care while the panel's page is without
 * the browser's focus. The move is then Steam's own transfer onto the section, and Steam may give the ring to the
 * first stop inside the section instead, which can be the very word the ring is already on. `focusAnswerStop` still
 * says yes, because the section holds the ring. The walk would then scroll back to the section's top as if the ring
 * were on the box, the next Down would scroll on again, and every press would swing between the same two places (Down
 * stuck in a long answer until Quick Access was closed).
 *
 * Used for: answerBubbleNavigation.ts, answerBubbleWordsUp.ts and answerBubbleCoverUp.ts, wherever the walk puts the
 * ring on a section.
 *
 * Solves: one place that says whether the ring is really ON the box. With the page focused, the everyday case, every
 * function here is exactly `focusAnswerStop`.
 *
 * Does not: scroll the panel or choose the next stop.
 *
 * How it works, with the page's focus lost:
 * - `landOnBox()`, into a section: asks Steam and goes on as before, remembering the section it asked for.
 * - `handRingToBox()`, from a word or cover to the box around it: asks once for a section, never again, since a ring
 *   found inside a section it was already asked for means Steam does not give it the box. Not asked at all when an
 *   earlier stop of the section could take the ring back up the page. Told "no", the walk goes on as if the section
 *   had no box to land on: to the next section on screen, or a scroll, with the ring left on its word. Told "asked",
 *   it may not move the panel against the press. At most one press per section can so find nothing to do.
 * - `noteWhereRingLanded()`, at the start of every Down and Up: the ring found ON the box it was asked onto is proof
 *   that Steam gives that section the ring, so from there the section is walked as with the page focused: the box
 *   takes the ring back each time a scroll carries its word away. If a later ask finds the ring still inside the
 *   section, the proof is dropped, so a Steam that changes its mind costs one press, never a loop.
 *
 * Gotcha: on the Deck the ring arrives only after the press is over (workshop:test-evidence/plan97-P97-L14-FREEZE-try4-hops-raw.txt
 * and -try5-hops-raw.txt: each transfer onto a section read back the stop
 * before), so reading the ring straight after asking cannot prove a transfer failed. That is why the memory is kept,
 * and why landing on the next section is not refused on such a reading.
 */
import { forgetAnswerPartLeft } from "../../../shared/dpad/answerPartLeft";
import { focusAnswerStop } from "../../../shared/dpad/answerStopRegistry";
import { findNextDrgGlossaryTermChipInView } from "../../../shared/dpad/glossaryTermRegistry";
import { panelLacksFocus } from "../../../shared/dpad/lostFocusHop";
import { findFirstOpenCoverHideLineIn, findFirstSpoilerFenceIn } from "../../../shared/dpad/spoilerFenceRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";

/**
 * The last section asked to take the ring while the page lacked focus. Null once the ring was seen on it, or once a
 * move is made with the focus back.
 */
let askedFor: HTMLElement | null = null;

/** Sections whose box the ring was seen on after Steam was asked for it. */
const givesBox = new WeakSet<HTMLElement>();

/** At the start of a press: did the last ask put the ring on the section's box, or leave it on a stop inside? */
export function noteWhereRingLanded(): void {
  forgetAnswerPartLeft();
  const ring = uiGamepadFocusElement();
  if (!askedFor || !ring) return;
  if (ring === askedFor) {
    givesBox.add(askedFor);
    askedFor = null;
  } else if (askedFor.contains(ring)) {
    givesBox.delete(askedFor);
  }
}

/** With the ring on the whole `answer` and the page without the focus: was one of its sections asked for, for nothing? */
export function askedInVain(answer: HTMLElement): boolean {
  return panelLacksFocus() && Boolean(askedFor && answer.contains(askedFor));
}

/** The ring into `section` from outside it. True when the move was made (see the Gotcha for the lost-focus case). */
export function landOnBox(section: HTMLElement): boolean {
  askedFor = panelLacksFocus() ? section : null;
  return focusAnswerStop(section);
}

/** True when `section` has a word, a shut cover or an opened cover's hide line before `ring`. */
function hasStopBefore(section: HTMLElement, ring: HTMLElement): boolean {
  const before = (el: HTMLElement) => Boolean(el.compareDocumentPosition(ring) & Node.DOCUMENT_POSITION_FOLLOWING);
  const hide = findFirstOpenCoverHideLineIn(section);
  return Boolean(
    (hide && before(hide)) ||
      findFirstSpoilerFenceIn(section, before) ||
      findNextDrgGlossaryTermChipInView(section, () => true, "up", ring),
  );
}

/**
 * The ring from `ring`, a stop inside `section`, to the section's box. "on": the ring is on the box itself, so the
 * caller may place the panel for it. "asked": Steam was asked and the ring is not seen there (yet). "no": not moved.
 */
export function handRingToBox(section: HTMLElement, ring: HTMLElement | null): "on" | "asked" | "no" {
  if (!panelLacksFocus() || givesBox.has(section)) return landOnBox(section) ? "on" : "no";
  if (askedFor === section || (ring && hasStopBefore(section, ring))) return "no";
  if (!landOnBox(section)) return "no";
  return uiGamepadFocusElement() === section ? "on" : "asked";
}

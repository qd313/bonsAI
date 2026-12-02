/**
 * Title: Going Up onto an opened cover's "tap to hide" line
 *
 * Purpose: An ending answer sits wholly inside one spoiler cover. A on the cover opens it and puts the ring on its
 * "Spoiler — tap to hide" line, at the head of the answer's section. Down from there goes to the section's
 * underlined words (if any), then out to the follow-up choice. Down never lands on the section's box: the hide line
 * stands where the box would be. So going Up, wherever the walk would land on that section's box, it lands on the
 * hide line instead, and the walk back up is the mirror of the walk down (the Deck, 2 December, block P2,
 * plan109-P109-G5B-COVER-UP-01-try2.json: Down went tap to hide > "bench" > A, Up from A skipped "bench").
 *
 * Used for: answerBubbleWordsUp.ts (Up from a section's first word, and Up into a section with no word on screen,
 * which is also the entry from below, `focusLastAnswerChunk`, and so Up from the follow-up choice's first button).
 *
 * Solves: Up from the first word landed on the section's box, a stop Down never made, and Up from the box then
 * left the answer without the hide line.
 *
 * Does not: Move the ring itself, or change Down, or offer the line the ring is already on (Up from the line goes
 * on out of the section, as from the box). A hide line deeper in a section (text or a word above it) is left
 * to the box, as before: landing on it would skip what is above it.
 *
 * How it works: `hideLineInPlaceOfBox()` names the open cover's hide line of `section` when it sits at the head of
 * the section (no underlined word before it, its bottom within the section's first screenful) and is on the
 * readable band, or no more than a screen above it, in which case the panel is scrolled up so the line sits just
 * under the header (Steam's glide after Down can carry the line just above the screen while the ring is on the
 * first word under it). Further up than a screen (a tall answer read by scrolling) it is not offered: the box takes
 * the ring as before and the panel scrolls on the next presses.
 */
import { findFirstOpenCoverHideLineIn } from "../../../shared/dpad/spoilerFenceRegistry";
import { findNextDrgGlossaryTermChipInView } from "../../../shared/dpad/glossaryTermRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { CUT_TOLERANCE_PX, bandHeightOf, elementIsWhollyInBandOf, isCoverAtHead } from "./answerBubbleBandGeometry";

/** Room left above the hide line when Up scrolls it down onto the screen (the cover's own, answerBubbleCoverUp.ts). */
const HIDE_TOP_PAD_PX = 8;

/** The opened cover's "tap to hide" line that stands in for `section`'s box going Up, brought onto the screen, or null. */
export function hideLineInPlaceOfBox(section: HTMLElement, scroll: HTMLElement): HTMLElement | null {
  const hide = findFirstOpenCoverHideLineIn(section);
  /* Never the line the ring is already on: offering it again claims the press and moves nothing (a dead end). */
  const ring = uiGamepadFocusElement();
  if (!hide || (ring && hide.contains(ring)) || !isCoverAtHead(section, hide, scroll)) return null;
  if (findNextDrgGlossaryTermChipInView(section, () => true, "up", hide)) return null;
  if (elementIsWhollyInBandOf(hide, scroll)) return hide;
  const lift = scroll.getBoundingClientRect().top + HIDE_TOP_PAD_PX - hide.getBoundingClientRect().top;
  if (lift <= CUT_TOLERANCE_PX || lift > bandHeightOf(scroll)) return null;
  scroll.scrollTop = Math.max(0, scroll.scrollTop - lift);
  return elementIsWhollyInBandOf(hide, scroll) ? hide : null;
}

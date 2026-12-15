/**
 * Title: Landing on an opened cover's "tap to hide" line, going Down into it and going Up onto it
 *
 * Purpose: An ending answer sits wholly inside one spoiler cover. A on the cover opens it and puts the ring on its
 * "Spoiler — tap to hide" line, at the head of the answer's section. Down from there goes to the section's
 * underlined words (if any), then out to the follow-up choice. The hide line stands where the section's box would
 * be, so wherever the walk would land on that box, going Down into the section or going Up, it lands on the hide
 * line instead, and the two walks are each other's mirror.
 *
 * Used for: answerBubbleNavigation.ts, every way Down into a section: from above the answer (`focusFirstAnswerChunk`:
 * the question, Retry, the notes line, the Show reasoning line, the summed-up row), from the section above, and
 * from the bubble itself. answerBubbleWordsUp.ts, going Up: from a section's first word or a shut cover in it, and
 * into a section with no word on screen, which is also the entry from below (`focusLastAnswerChunk`, Up from the
 * follow-up choice's first button).
 *
 * Solves: the same stop missed from one side after another. Up from the first button skipped the words (the Deck,
 * 2 December, plan109-P109-G5B-COVER-UP-01-try2.json); Down from the question, once the cover was open, landed on
 * the section's box (the Deck, 14 December, plan111-P111-M3-COVER-WORD-UP.json); and Down from a section above an
 * opened cover landed on the box Up never visits. Which line stands in for a box is now asked in one place
 * (`hideLineAtHeadOf`), by both directions.
 *
 * Does not: Choose when a landing is tried, keep any memory, or offer Up the line it is leaving (Up from the line
 * goes on out of the section, as from the box). A hide line deeper in a section (a word or a shut cover above
 * it, or more than a screenful down) is left to the box: landing on it would skip what is above it.
 *
 * How it works: `hideLineAtHeadOf()` names the open cover's hide line of `section` when it sits at the head of the
 * section: nothing the walk stops on before it, its bottom within the section's first screenful.
 * `landOnHideLineGoingDown()` puts the ring on it and places the whole section as any landing going Down does, so
 * the words under it are on screen for the next press. `hideLineInPlaceOfBox()` is the Up half: no shut cover may
 * lie between it and the ring, and it is on the readable band, or no more than a screen above it, in which case the
 * panel is scrolled up so the line sits just under the header (Steam's glide after Down can carry the line just
 * above the screen while the ring is on the first word under it). Further up than a screen (a tall answer read by
 * scrolling) it is not offered: the box takes the ring as before and the panel scrolls on the next presses.
 *
 * Gotcha: both entries into an answer first hand the whole bubble Steam's focus, and Steam may give the ring back to
 * the stop it last had in there, this very line included. A landing on the line with the ring already on it is
 * still a landing, so only the step Up inside a section (`from`) leaves the line out.
 */
import {
  findFirstOpenCoverHideLineIn, findFirstSpoilerFenceIn, focusSpoilerFence,
} from "../../../shared/dpad/spoilerFenceRegistry";
import { findNextDrgGlossaryTermChipInView } from "../../../shared/dpad/glossaryTermRegistry";
import {
  CUT_TOLERANCE_PX, bandHeightOf, elementIsWhollyInBandOf, isCoverAtHead, revealBelowDock, revealSectionInBand,
} from "./answerBubbleBandGeometry";

/** Room left above the hide line when Up scrolls it down onto the screen (the cover's own, answerBubbleCoverUp.ts). */
const HIDE_TOP_PAD_PX = 8;

const comesBefore = (a: Element, b: Element) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);

/** The opened cover's "tap to hide" line that is `section`'s first stop, or null. */
function hideLineAtHeadOf(section: HTMLElement, scroll: HTMLElement | null): HTMLElement | null {
  const hide = findFirstOpenCoverHideLineIn(section);
  if (!hide || (scroll && !isCoverAtHead(section, hide, scroll))) return null;
  if (findNextDrgGlossaryTermChipInView(section, () => true, "up", hide)) return null;
  return findFirstSpoilerFenceIn(section, (cover) => comesBefore(cover, hide)) ? null : hide;
}

/** Down into `section`: land on the opened cover's "tap to hide" line at its head. False when it has none. */
export function landOnHideLineGoingDown(section: HTMLElement, scroll: HTMLElement | null): boolean {
  const hide = hideLineAtHeadOf(section, scroll);
  if (!hide || !focusSpoilerFence(hide)) return false;
  if (scroll) {
    revealBelowDock(section, scroll);
    revealSectionInBand(section, scroll);
  }
  return true;
}

/**
 * The opened cover's "tap to hide" line that stands in for `section`'s box going Up, brought onto the screen, or
 * null. `from`: where the walk is in the section (a word, a shut cover or the box), null when it comes in from below.
 */
export function hideLineInPlaceOfBox(
  section: HTMLElement, scroll: HTMLElement, from: HTMLElement | null,
): HTMLElement | null {
  const hide = hideLineAtHeadOf(section, scroll);
  /* Never the line the walk is already on: offering it again claims the press and moves nothing (a dead end). */
  if (!hide || (from && hide.contains(from))) return null;
  /* A shut cover between the line and the walk's place is the nearer stop (answerBubbleCoverUp.ts lands on it). */
  const ahead = (cover: HTMLElement) => cover !== from && (!from || from.contains(cover) || comesBefore(cover, from));
  if (findFirstSpoilerFenceIn(section, ahead)) return null;
  if (elementIsWhollyInBandOf(hide, scroll)) return hide;
  const lift = scroll.getBoundingClientRect().top + HIDE_TOP_PAD_PX - hide.getBoundingClientRect().top;
  if (lift <= CUT_TOLERANCE_PX || lift > bandHeightOf(scroll)) return null;
  scroll.scrollTop = Math.max(0, scroll.scrollTop - lift);
  return elementIsWhollyInBandOf(hide, scroll) ? hide : null;
}

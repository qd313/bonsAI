/**
 * Title: The place where a person is reading in an answer
 *
 * Purpose: One answer to "where is the reader?", and the two moves that keep that place. Up from the row at the bottom
 * used to go to the lowest thing of the newest answer, wherever the page stood: from the middle of a 22-part answer
 * the page went from 2900 to 5949 (workshop:test-evidence/plan114-B7-MENU-BACK.json).
 *
 * Used for: chatTranscriptNavHelpers.ts (Up into the turns from below them), answerBubbleReturn.ts (leaving an answer and
 * coming back to it) and holdPlaceOnReturn.ts. `readingPlace` and `keepPartAt` are for any code that changes the page round a reader.
 *
 * Does not: Decide what a press does once the ring is in the answer (answerBubbleNavigation.ts), or remember a place.
 *
 * How it works:
 * 1. `readingPlace()` names the answer, the part and where that part's top stands. The part is the one the ring is in.
 *    With the ring elsewhere it is the lowest part on screen that is whole or fills half of the reading area, else the
 *    one that shows the most. So a sliver at an edge is never taken for the place.
 * 2. `takeWordsBeingRead()` puts the ring on that part and brings it to the middle, so that a person sees that the
 *    answer goes on both ways. A part taller than the reading area shows its start. It says false when the answer's end
 *    is on screen or above it: then what stands under the answer is the stop just above. The page is placed before the
 *    ring is handed on: Steam looks at the part at that moment and slides the page if it is outside the strip Steam
 *    wants, so placing it afterwards moved the page there, back, and there again. Steam refusing puts the page back.
 * 3. `keepPartAt()` sets the page to one fixed place and looks again at 150, 300 and 900 ms, since Steam glides after a landing. It stops
 *    once the ring is off the part, another press was made or a finger touched the page (`answerMoves`).
 *
 * Gotcha: a place is a part's number and not its element, because leaving the Main tab takes the answer out of the page.
 */
import { answerMoves, forgetAnswerPartLeft } from "../../../shared/dpad/answerPartLeft";
import { takeAnswerBubbleNavFocus } from "../../../shared/dpad/answerBubbleElRegistry";
import { focusedAnswerStopIndex, orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import {
  chunkHasContentBelowViewport, findScrollablePanel, panelScrollMax, readableBottomOf,
} from "../../../shared/dpad/chatPanelScroll";
import { takeRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { focusSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { getUiDocument, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { takeOpenQuestionText } from "../transcript/questionTextStop";
import {
  CUT_TOLERANCE_PX, bandHeightOf, elementIsWhollyInBandOf, isCoverOnly, lastHiddenCoverIn,
} from "./answerBubbleBandGeometry";
import { landOnBox } from "./answerBubbleBoxLanding";
import { forgetUpWalk } from "./answerBubbleWordsUp";

export type ReadingPlace = {
  /** The answer, by the key it was drawn with. */
  answerKey: string;
  /** The part's number in it, from 0. */
  index: number;
  /** The part's top edge, in points under the top of the scrolling pane; negative when it is above it. */
  top: number;
};

type DrawnAnswer = { answerKey: string; scroll: HTMLElement; parts: HTMLElement[] };

/** The answers in the page that have parts, the newest first. */
function drawnAnswers(): DrawnAnswer[] {
  // focus-patterns-allow: reads which answers are drawn (their keys and boxes); every landing is the registry's.
  const inners = [...getUiDocument().querySelectorAll<HTMLElement>("[data-bonsai-answer-key]")].reverse();
  return inners.flatMap((inner) => {
    const answerKey = inner.dataset.bonsaiAnswerKey;
    const scroll = findScrollablePanel(inner);
    const parts = answerKey ? orderedAnswerStops(answerKey, inner) : [];
    return answerKey && scroll && parts.length ? [{ answerKey, scroll, parts }] : [];
  });
}

/** How far `part`'s top is under the top of the pane. */
export function topInPane(part: HTMLElement, scroll: HTMLElement): number {
  return part.getBoundingClientRect().top - scroll.getBoundingClientRect().top;
}

/** The part being read by its place on screen alone, or -1 when none shows. */
function partShowing(parts: HTMLElement[], scroll: HTMLElement): number {
  const paneTop = scroll.getBoundingClientRect().top;
  const limit = readableBottomOf(scroll);
  let best = -1;
  let most = 0;
  for (let i = parts.length - 1; i >= 0; i -= 1) {
    const { top, bottom } = parts[i]!.getBoundingClientRect();
    const shows = Math.min(bottom, limit) - Math.max(top, paneTop);
    if (shows <= 0) continue;
    if (elementIsWhollyInBandOf(parts[i]!, scroll) || shows >= bandHeightOf(scroll) / 2) return i;
    if (shows > most) [best, most] = [i, shows];
  }
  return best;
}

/** Where the person is reading, or null when no part of an answer is on screen. */
export function readingPlace(): ReadingPlace | null {
  for (const { answerKey, scroll, parts } of drawnAnswers()) {
    const ringed = focusedAnswerStopIndex(parts);
    const index = ringed >= 0 ? ringed : partShowing(parts, scroll);
    if (index >= 0) return { answerKey, index, top: topInPane(parts[index]!, scroll) };
  }
  return null;
}

/** How long `keepPartAt` looks after a part. */
export const KEPT_FOR_MS = 900;
/** When Steam's own glide has finished after a landing (the dock lift's passes, useDockClearanceOnFocus.ts). */
const AFTER_GLIDE_MS = [150, 300, KEPT_FOR_MS];

/** Set the page so `part`'s top stands `top` points under the pane's top. */
export function placePart(part: HTMLElement, scroll: HTMLElement, top: number): void {
  const off = topInPane(part, scroll) - top;
  if (Math.abs(off) <= CUT_TOLERANCE_PX) return;
  scroll.scrollTop = Math.max(0, Math.min(panelScrollMax(scroll), scroll.scrollTop + off));
}

/** The same, now and after Steam's glide (point 3 above). `top` is fixed: a part that grows meanwhile moves nothing. */
export function keepPartAt(part: HTMLElement, scroll: HTMLElement, top: number): void {
  const place = () => placePart(part, scroll, top);
  place();
  const moves = answerMoves();
  for (const ms of AFTER_GLIDE_MS) {
    window.setTimeout(() => {
      if (part.isConnected && answerMoves() === moves && part.contains(uiGamepadFocusElement())) place();
    }, ms);
  }
}

/**
 * Up from below the turns, while the page stands in the middle of an answer: the ring onto the words being read. With
 * only the question on screen and the answer still under it, the question's text. False when neither is the case, or
 * when Steam refused the move; the caller goes on to the lowest thing of the turns.
 */
export function takeWordsBeingRead(): boolean {
  const place = readingPlace();
  if (!place) return takeQuestionOverHiddenAnswer();
  const answer = drawnAnswers().find((drawn) => drawn.answerKey === place.answerKey)!;
  const { scroll, parts } = answer;
  if (!chunkHasContentBelowViewport(parts[parts.length - 1]!, scroll)) return false;
  const part = parts[place.index]!;
  forgetUpWalk();
  forgetAnswerPartLeft();
  refocusPanelWindowIfLost();
  const before = scroll.scrollTop;
  const { top, bottom } = part.getBoundingClientRect();
  const wanted = Math.max(0, (bandHeightOf(scroll) - (bottom - top)) / 2);
  placePart(part, scroll, wanted);
  /* The part's own nav node: a transfer to the whole answer makes Steam glide the whole answer. */
  if (!takeRowNav(part)) takeAnswerBubbleNavFocus(place.answerKey);
  if (!landOnBox(part)) {
    scroll.scrollTop = before;
    return false;
  }
  /* A part that is only its shut cover has no stop of its own: the cover is the stop, as everywhere in the walk. */
  const cover = lastHiddenCoverIn(part);
  if (cover && isCoverOnly(part, cover)) focusSpoilerFence(cover);
  keepPartAt(part, scroll, wanted);
  return true;
}

function takeQuestionOverHiddenAnswer(): boolean {
  const [newest] = drawnAnswers();
  if (!newest || newest.parts[0]!.getBoundingClientRect().top < readableBottomOf(newest.scroll)) return false;
  return takeOpenQuestionText(newest.answerKey);
}

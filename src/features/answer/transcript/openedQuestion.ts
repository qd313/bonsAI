/**
 * Title: A question opened with A keeps the highlight, and stands on screen with the start of its answer
 *
 * Purpose: What happens to the highlight and to the page between the press on a closed question and the answer under it.
 *
 * Used for: buildTurnHeaderElement.tsx (notes the press, and asks whose scroll it is) and MainTabChatTranscript.tsx (the
 * landing in the commit that opens the question, the place a frame later).
 *
 * Solves: The newest question opened with A left no highlight anywhere, and only the top of the question showed over the
 * bottom bar (2 of 2 on the Deck, workshop:test-evidence/plan118-T5-TABS.json). Closed, its row is the stop. Opened, it
 * carries Retry and the words inside the row are the stop. Steam then takes the row's tabindex away, the browser drops
 * the page's focus from it at once, and Steam lets the highlight go. The page's old scroll ("nearest") knows Steam's own
 * room of 80 at the bottom, not the bar, which is 103 high.
 *
 * Does not: Act when something else opened the question (a jump from Search, the chat's summary, a new answer): those
 * put the highlight where they want it.
 *
 * How it works:
 *
 *     A on the closed row            noteQuestionPressed()        whose press it was
 *     the commit that opens it       landOnOpenedQuestion()       Steam's transfer onto the words, if they are a stop
 *     the next frame                 placeOpenedQuestion()        the page, as little as it takes
 *
 * In between the words tell Steam that they place themselves (`questionIsPlacing`), or Steam's own glide to them would
 * run against that place. An older question has no Retry: its row stays the stop, and only the page is placed.
 *
 * A on the open question closes it, and the words go with Retry. Steam lets the highlight go with a stop that is taken
 * away, so the row, a stop again in that same commit, gets it back (`handRingToClosedRow()`).
 */
import { bandHeightOf, revealSectionInBand } from "../bubble/answerBubbleBandGeometry";
import { findScrollablePanel, revealBelowKeeping, revealBelowKeepingAsItSettles } from "../../../shared/dpad/chatPanelScroll";
import { focusStopHonestly, registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { SETTLE_PASS_DELAYS_MS } from "../../../shared/dpad/useDockClearanceOnFocus";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { takeOpenQuestionText } from "./questionTextStop";

/** The closed question A was pressed on, until the next change of the open question. */
let pressed: string | null = null;
/** The question that press opened, until the page is placed for it. */
let opened: string | null = null;

/** A or a tap on the closed question `turnId`. */
export function noteQuestionPressed(turnId: string): void {
  pressed = turnId;
}

/** True while the question `turnId` was just opened and its place on the page is still to come: Steam then scrolls nothing. */
export function questionIsPlacing(turnId: string): boolean {
  return opened === turnId;
}

/**
 * In the commit that changed which question is open (`turnId`, null: none), after the new stops are on the page.
 * The words' own nav node takes Steam's transfer, with the page's focus or without it.
 */
export function landOnOpenedQuestion(turnId: string | null): void {
  opened = turnId !== null && pressed === turnId ? turnId : null;
  pressed = null;
  if (opened) takeOpenQuestionText(opened);
}

/**
 * A frame later: the question on screen with the start of its answer, half of the readable part of the page if the
 * answer is that long. The page moves only as far as that asks and never pushes the question's own top out. Looked at
 * again while things settle, as long as the highlight is on the question.
 * Out: false when no press opened it, and the caller's own scroll applies.
 */
export function placeOpenedQuestion(turnId: string, header: HTMLElement | null): boolean {
  if (opened !== turnId) return false;
  opened = null;
  const pane = header && findScrollablePanel(header);
  if (!header || !pane) return false;
  revealSectionInBand(header, pane);
  const turnBottom = header.parentElement?.getBoundingClientRect().bottom ?? 0;
  const answerPx = Math.max(0, turnBottom - header.getBoundingClientRect().bottom);
  const roomBelowPx = Math.min(answerPx, bandHeightOf(pane) / 2);
  revealBelowKeeping(header, null, undefined, roomBelowPx);
  revealBelowKeepingAsItSettles(header, () => null, SETTLE_PASS_DELAYS_MS, {
    roomBelowPx,
    stillWanted: () => header.contains(uiGamepadFocusElement()),
  });
  return true;
}

/**
 * In the commit that closed the question: the highlight onto its row, `row`, whose Steam node `nav` holds. A plain focus
 * while the page has the browser's focus, Steam's own transfer while it has not.
 */
export function handRingToClosedRow(row: HTMLElement, nav: NavRefHolder): void {
  registerRowNav(row, nav);
  focusStopHonestly(row, "closed-question");
}

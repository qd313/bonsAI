/**
 * Title: The page stands at the reading place from the first picture on
 *
 * Purpose: Coming back to the Main tab showed three pictures. The page stood at its top for about 350 ms, then at its
 * very end for about 70 ms, and only then at the part that was left (4 of 4 on the Deck,
 * workshop:test-evidence/plan118-B0-COME-BACK.json). The first was the new page before Steam had brought the highlight
 * back, the second Steam's own scroll for the whole answer.
 *
 * Used for: MainTabChatTranscript.tsx, once as it is drawn.
 *
 * Does not: Move the highlight, or say where it goes (answerBubbleReturn.ts). Nothing is hidden meanwhile.
 *
 * How it works:
 * 1. With a place kept for the way back from another tab, the page is set to it in the redraw itself, before a picture.
 * 2. Before each further picture it looks again, until the note of the place is over (answerPartLeft.ts). So Steam's scroll for
 *    the whole answer, and its glide for the part, are put right before they are drawn.
 * 3. It ends at once when a person takes over: a press inside the answer, a finger, or the highlight on something else of
 *    the page.
 *
 * Gotcha: the pictures are the panel page's own, so its `requestAnimationFrame` is asked, not the plugin page's.
 */
import { answerMoves, answerPartLeft, placeWaitsForMain } from "../../../shared/dpad/answerPartLeft";
import { getRegisteredAnswerBubble } from "../../../shared/dpad/answerBubbleElRegistry";
import { orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import { findScrollablePanel } from "../../../shared/dpad/chatPanelScroll";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { placePart } from "./answerReadingPlace";

/** For a layout effect that runs once. Out: stops the looks. */
export function holdPlaceOnReturn(): (() => void) | undefined {
  const left = placeWaitsForMain() ? answerPartLeft() : null;
  const view = left && getRegisteredAnswerBubble(left.answerKey)?.ownerDocument.defaultView;
  if (!left || !view) return undefined;
  const moves = answerMoves();
  let frame = 0;
  let ringWasThere = false;
  const look = () => {
    if (answerPartLeft() !== left || answerMoves() !== moves) return;
    const bubble = getRegisteredAnswerBubble(left.answerKey);
    const pane = bubble && findScrollablePanel(bubble);
    const part = bubble && orderedAnswerStops(left.answerKey, bubble)[left.index];
    if (pane && part) {
      const ring = uiGamepadFocusElement();
      const ringIsThere = part.contains(ring);
      if (ringIsThere ? false : ringWasThere || (pane.contains(ring) && !bubble.contains(ring))) return;
      ringWasThere = ringIsThere;
      placePart(part, pane, left.top);
    }
    frame = view.requestAnimationFrame(look);
  };
  look();
  return () => view.cancelAnimationFrame(frame);
}

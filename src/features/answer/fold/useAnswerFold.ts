/**
 * Title: When a long answer folds, and what the page does then
 *
 * Purpose: Keeps one answer whole, folded or open, and keeps the page still when that changes.
 *
 * Used for: FoldableAnswer.tsx.
 *
 * Does not: Say where the answer is cut (whereAnswerFolds.ts), or draw it.
 *
 * How it works:
 * 1. An answer starts "whole": drawn as always, with no button. A saved answer that is opened later is looked at before
 *    it is drawn, so it comes folded. An answer that was just written waits for the person: a button pressed in bonsAI begins
 *    a count of RESTS_MS, and the look comes at its end. Every further press begins it anew. So does the page moving or a
 *    finger, but those never begin one. The answer's end begins none either, nor a move of the highlight that bonsAI makes
 *    itself. So somebody who reads along without pressing keeps the page. Closing the panel ends the count.
 * 2. The look folds it when it is taller than the room above the question box, but not while somebody is reading it:
 *    the highlight in it or on its Copy, or a place in it kept for the way back from Steam's menu or from another tab
 *    (`mayFold`). After a press also not while the page stands in its middle, as a finger leaves it (`pageStandsIn`).
 * 3. "Show the rest" and "Show less" switch between folded and open. What a person chose is remembered by the answer's
 *    key, because leaving the Main tab takes the answer out of the page.
 * 4. Folding moves the page at most once, in the same frame (`holdPage`). With the answer's top on screen the top stays.
 *    With the top above the screen the lines under the answer stay while the highlight is anywhere on the page, also on the
 *    card at the chat's end. With the highlight in the row at the bottom the start comes to the top of the screen.
 *
 * Gotchas:
 * - The RESTS_MS wait is past the last lift of a landing (useDockClearanceOnFocus.ts, 900 ms), so the fold is never one of
 *   two moves of the page.
 * - While another Quick Access tab is open bonsAI's own panel is 0 wide, and the page says nothing about it. With one letter
 *   to a line every answer looks tall, so nothing folds then.
 * - A page at the end of its range is pulled back by the browser when it gets shorter. The column gets a floor for that,
 *   the way a writing answer has one (followFloor.ts). It is empty room under the chat's last line.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { answerPartLeft } from "../../../shared/dpad/answerPartLeft";
import { orderedAnswerStops } from "../../../shared/dpad/answerStopRegistry";
import {
  chunkHasContentAboveViewport, chunkHasContentBelowViewport, findScrollablePanel, findTabContentsScroll, panelScrollMax,
} from "../../../shared/dpad/chatPanelScroll";
import { takeRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { refocusPanelWindowIfLost } from "../../../shared/dpad/navFocusRegistry";
import { getReplyStop } from "../../../shared/dpad/replyStopRegistry";
import { settleRing } from "../../../shared/dpad/settleRing";
import { elementHasFocus, elementHasGamepadFocus, uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { CUT_TOLERANCE_PX, SECTION_TOP_PAD_PX, bandHeightOf } from "../bubble/answerBubbleBandGeometry";
import { landGoingDownInto } from "../bubble/answerBubbleNavigation";
import { takeAnswerFoldButton } from "./answerFoldButton";
import { releaseFollowFloor } from "../stream/followFloor";
import { marginForExactStep } from "../stream/questionStaysReadable";

type FoldState = "whole" | "folded" | "open";

/** How long nothing may have moved before a finished answer folds. */
const RESTS_MS = 1000;
/** What begins the count: a button, as Steam tells the page (settleRing.ts), or a key. */
const PRESSES = ["vgp_onbuttondown", "keydown"];
/** What begins it anew while it runs, whoever moved the page. */
const PAGE_MOVES = ["scroll", "pointerdown"];

/** Folded or open, by the answer's key. Never "live": the next answer has that key too. */
const remembered = new Map<string, "folded" | "open">();

const bubbleOf = (words: HTMLElement | null) => words?.closest<HTMLElement>(".bonsai-chat-ai-bubble") ?? null;
const columnOf = (bubble: HTMLElement) => bubble.closest<HTMLElement>(".bonsai-chat-main-column");

/** Whether this whole answer is taller than its room and the highlight has no business in it (point 2 above). */
function mayFold(bubble: HTMLElement | null, answerKey: string): boolean {
  const scroll = bubble && findScrollablePanel(bubble);
  if (!scroll) return false;
  const { width, height } = bubble.getBoundingClientRect();
  if (width === 0 || height <= bandHeightOf(scroll)) return false;
  /* The page's own focus too: it stays in the answer while the ring is on its way, or in Steam's menu beside the panel. */
  const inIt = (el: HTMLElement | null) => elementHasGamepadFocus(el) || elementHasFocus(el);
  return !inIt(bubble) && !inIt(getReplyStop("copy")) && answerPartLeft()?.answerKey !== answerKey;
}

/** Whether the page stands in the answer's middle, with neither end on screen. */
function pageStandsIn(bubble: HTMLElement): boolean {
  const scroll = findScrollablePanel(bubble);
  return Boolean(scroll && chunkHasContentAboveViewport(bubble, scroll) && chunkHasContentBelowViewport(bubble, scroll));
}

/** Called just before the answer folds. Out: what to do right after, in the same frame (point 4 above). */
function holdPage(bubble: HTMLElement): () => void {
  const scroll = findScrollablePanel(bubble);
  if (!scroll) return () => {};
  const pane = scroll.getBoundingClientRect();
  const box = bubble.getBoundingClientRect();
  if (box.top >= pane.top - CUT_TOLERANCE_PX) {
    const column = columnOf(bubble);
    const below = panelScrollMax(scroll) - scroll.scrollTop;
    if (column) column.style.minHeight = `${Math.max(0, column.getBoundingClientRect().height - below)}px`;
    return () => {};
  }
  const ring = uiGamepadFocusElement();
  /* Anywhere on the page: the card at the chat's end stands outside the chat's column. */
  const ringOnPage = scroll.contains(ring) && !ring?.closest(".bonsai-main-tab-dock");
  const readsBelow = box.bottom < pane.top || ringOnPage;
  return () => {
    const height = bubble.getBoundingClientRect().height;
    const bottom = readsBelow ? box.bottom : Math.max(box.bottom, pane.top + SECTION_TOP_PAD_PX + height);
    /* Steam's scroller takes `scrollIntoView` in the middle of a redraw and may undo a plain write (useStreamScrollPin.ts). */
    bubble.style.scrollMarginBottom = marginForExactStep(scroll, pane.bottom - bottom, 0);
    bubble.scrollIntoView({ block: "end", behavior: "auto" });
    bubble.style.scrollMarginBottom = "";
    const off = bubble.getBoundingClientRect().bottom - bottom;
    if (Math.abs(off) > CUT_TOLERANCE_PX) scroll.scrollTop = Math.max(0, Math.min(panelScrollMax(scroll), scroll.scrollTop + off));
  };
}

type AnswerFoldArgs = {
  answerKey: string;
  /** False while the answer is written, and when there is nothing to hide. */
  canFold: boolean;
  /** The answer's words in the page. */
  words: RefObject<HTMLElement | null>;
  /** The button at the foot. */
  button: RefObject<HTMLElement | null>;
  /** The number of the first part that "Show the rest" brings back. */
  restAt: number;
};

/* Out: how the answer is drawn now, and the button's press. */
export function useAnswerFold({ answerKey, canFold, words, button, restAt }: AnswerFoldArgs) {
  const [state, setState] = useState<FoldState>(() => remembered.get(answerKey) ?? "whole");
  const afterFold = useRef<(() => void) | null>(null);
  const ringToRest = useRef(false);
  /* The chat's reload gives a written answer its own key; a count that runs goes on. */
  const keyNow = useRef(answerKey);
  keyNow.current = answerKey;

  const fold = () => {
    const bubble = bubbleOf(words.current);
    if (bubble) afterFold.current = holdPage(bubble);
    setState("folded");
  };

  /* The next answer under the same key ("live") starts whole. */
  if (!canFold && state !== "whole") setState("whole");

  useLayoutEffect(() => {
    if (state !== "whole" && answerKey !== "live") remembered.set(answerKey, state);
  }, [state, answerKey]);

  /* A saved answer that is just being opened: before it is painted, so nothing moves, wherever the page stands. */
  useLayoutEffect(() => {
    if (state === "whole" && canFold && answerKey !== "live" && mayFold(bubbleOf(words.current), answerKey)) setState("folded");
    // Only as it is mounted: from then on the timer below looks.
  }, []);

  useEffect(() => {
    const pane = findTabContentsScroll(words.current);
    if (state !== "whole" || !canFold || !pane) return;
    const doc = pane.ownerDocument;
    let timer = 0;
    const stop = () => {
      window.clearTimeout(timer);
      timer = 0;
    };
    const count = () => {
      stop();
      timer = window.setTimeout(() => {
        timer = 0;
        const bubble = bubbleOf(words.current);
        if (bubble && mayFold(bubble, keyNow.current) && !pageStandsIn(bubble)) fold();
      }, RESTS_MS);
    };
    const countAgain = () => {
      if (timer) count();
    };
    PRESSES.forEach((type) => pane.addEventListener(type, count, true));
    PAGE_MOVES.forEach((type) => pane.addEventListener(type, countAgain, true));
    doc.addEventListener("visibilitychange", stop);
    return () => {
      stop();
      PRESSES.forEach((type) => pane.removeEventListener(type, count, true));
      PAGE_MOVES.forEach((type) => pane.removeEventListener(type, countAgain, true));
      doc.removeEventListener("visibilitychange", stop);
    };
  }, [state, canFold]);

  useLayoutEffect(() => {
    const bubble = bubbleOf(words.current);
    if (state !== "folded" || !bubble) return;
    afterFold.current?.();
    afterFold.current = null;
    const column = columnOf(bubble);
    return () => releaseFollowFloor(column);
  }, [state]);

  /* The rest is drawn: the highlight goes from the button onto its first words, as Down would land there. Steam may not
     find a part it was given this instant, so the move is made again until the highlight is there or a button is pressed. */
  useEffect(() => {
    const bubble = bubbleOf(words.current);
    if (state !== "open" || !ringToRest.current || !bubble) return;
    ringToRest.current = false;
    const part = orderedAnswerStops(answerKey, bubble)[restAt];
    if (!part) return;
    const take = () => {
      refocusPanelWindowIfLost();
      takeRowNav(part);
      landGoingDownInto(part, findScrollablePanel(bubble));
    };
    take();
    settleRing({ take, onTarget: () => elementHasGamepadFocus(part), alive: () => part.isConnected });
  }, [state]);

  const press = () => {
    if (state === "open") {
      /* A finger: the highlight can be in the words that are about to go. */
      if (elementHasGamepadFocus(words.current)) takeAnswerFoldButton(bubbleOf(words.current));
      return fold();
    }
    /* Not after a tap: the highlight is somewhere else then. */
    ringToRest.current = elementHasGamepadFocus(button.current);
    setState("open");
  };

  return { state, press };
}

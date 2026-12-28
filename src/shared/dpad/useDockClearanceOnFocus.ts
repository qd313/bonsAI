/**
 * Title: Dock clearance on focus
 * Purpose: Keep the gamepad-focused element visible above the bottom-pinned preset/Ask dock, with any plain
 *          line drawn directly under it that asked to come along (setLineRidingUnder), and the whole of a card that
 *          asks something (useShownWholeRef).
 * Used for: MainTab, on the same column useMainTabColumnFill owns. EndLine.tsx borrows the lift for the plain line
 *          at the chat's end.
 * Solves: Steam scrolls a newly focused element into the PANE, but the dock covers the pane's
 *         bottom ~245px, so a control near the end of a reply (Helpful, Show details, the branch
 *         buttons) took the focus ring while sitting behind the preset chips. Steam cannot know about the dock; this listens for focus landing under it
 *         and lifts the element clear.
 * Does not: Follow streaming text or deliver the end of an answer — see useStreamScrollPin, which
 *           owns the evidence for why scrollIntoView is tried FIRST (Steam's scroller erased direct
 *           writes while tokens streamed). The direct write is the fallback here, for when
 *           scrollIntoView leaves the element covered — see liftAboveDock. Does not lift an answer's
 *           own sections, nor the open reasoning block, nor an opened note: the D-pad walk places those
 *           itself — see liftForFocus.
 */
import { useCallback, useEffect, useRef, type RefObject } from "react";
import { findTabContentsScroll, panelScrollMax } from "./chatPanelScroll";
import { onRingArrivalWithoutFocus } from "./ringArrival";

const DOCK_SELECTOR = ".bonsai-main-tab-dock";

/** Breathing room between the lifted element and the dock's top edge. */
const CLEARANCE_PAD_PX = 6;

/**
 * Steam's own scroll-padding-bottom on the Quick Access pane: `scrollIntoView({ block: "end" })` already lands
 * an element this far above the pane's bottom edge. Measured on the Deck, with and without a game running:
 * with the scroll margin below at the covered strip plus 6, the element ended 86 px above the dock, 80 px of
 * it Steam's. The margin leaves these 80 out.
 */
const STEAM_SCROLL_PADDING_BOTTOM_PX = 80;

/**
 * Delays for the repeat passes after the first one, counted from the triggering focus event.
 *
 * One early pass (150ms) is not enough. On the Deck a reply's last paragraph showed the margin written
 * correctly and scrollIntoView called, yet the pane still read scrollTop 0 at ~300ms AND ~900ms after the
 * press — the same paragraph, covered from either direction, by the chips walking down or the question
 * box walking up. Something moves the pane back after an early pass. The only other place this repo has
 * proof of a scroll getting undone after a correct scrollIntoView call is useStreamScrollPin's post-Ask
 * rebuild, where the fix was the same idea at these same two later delays (`DELIVERY_PASS_DELAYS_MS`).
 * This reuses that schedule rather than inventing a new one: it is the one timing this repo has already
 * seen win against this device's behaviour. Every pass re-measures and only scrolls if the element
 * is still covered, so a pass that finds nothing to do costs nothing.
 */
export const SETTLE_PASS_DELAYS_MS = [150, 300, 900];

/**
 * Plain lines with no stop of their own, each drawn directly under one control, by the key their drawer gives.
 * `under` names that control when asked (it may remount between renders).
 */
const linesRidingUnder = new Map<string, { line: HTMLElement; under: () => HTMLElement | null }>();

/**
 * For a plain line's ref: while the control `under` names is lifted clear of the dock, the line comes clear
 * with it. The one caller is "Notes were used for this answer — show the spoiler to see
 * them", drawn under "Show details" while a cover hides the whole answer: lifting only the control holding
 * the ring left the line at y 360 to 390 behind the dock on the Deck's own screen. The line stays words, never a
 * stop; a null `line` (unmount) forgets the key.
 */
export function setLineRidingUnder(key: string, line: HTMLElement | null, under: () => HTMLElement | null): void {
  if (line) linesRidingUnder.set(key, { line, under });
  else linesRidingUnder.delete(key);
}

/** How far below `el`'s own bottom the lift has to clear: to the bottom of a line riding under it, else 0. */
function roomForLinesBelow(el: HTMLElement, elBottom: number): number {
  let room = 0;
  for (const { line, under } of linesRidingUnder.values()) {
    if (!line.isConnected || under() !== el) continue;
    room = Math.max(room, line.getBoundingClientRect().bottom - elBottom);
  }
  return room;
}

/* The cards on screen whose title, words and buttons are read together: the whole of one comes clear, not one button. */
const shownWhole = new Set<HTMLElement>();

/** For the `ref` of such a card's outermost element. */
export function useShownWholeRef(): (card: HTMLElement | null) => void {
  const held = useRef<HTMLElement | null>(null);
  return useCallback((card: HTMLElement | null) => {
    if (held.current) shownWhole.delete(held.current);
    held.current = card;
    if (card) shownWhole.add(card);
  }, []);
}

/**
 * The page moved once so that `card` stands whole above the dock. A card taller than the room shows its start; the
 * control `el` holding the ring is never left behind the dock, whatever that costs the start. In: the pane's top and
 * the dock's top on screen. Out: true when it scrolled.
 */
function liftCardWhole(scroll: HTMLElement, el: HTMLElement, card: HTMLElement, paneTop: number, dockTop: number): boolean {
  const all = card.getBoundingClientRect();
  /* As far as the card's end asks, no further than its start allows; below 0 brings a start above the pane back. */
  const forCard = Math.min(Math.max(all.bottom + CLEARANCE_PAD_PX - dockTop, 0), all.top - paneTop);
  const forRing = el.getBoundingClientRect().bottom + CLEARANCE_PAD_PX - dockTop;
  const step = Math.max(forCard, forRing);
  /* Only by the step: the browser keeps it within the page, and with nothing to do the page is not touched at all. */
  if (Math.abs(step) < 1) return false;
  scroll.scrollTop += step;
  return true;
}

/**
 * The lift itself, exported for tests. Returns true when it scrolled.
 *
 * `block: "end"` is deliberate: to the browser an element behind the dock is already fully inside
 * the scrollport, so `"nearest"` would measure it as visible and do nothing. `scroll-margin-bottom`
 * carries the dock's covered strip, which is the only vocabulary scrollIntoView has for "the
 * usable bottom edge is higher than the pane's".
 */
export function liftAboveDock(el: HTMLElement): boolean {
  const scroll = findTabContentsScroll(el);
  if (!scroll) return false;
  const dock = scroll.querySelector<HTMLElement>(DOCK_SELECTOR);
  if (!dock || dock.contains(el)) return false;

  const paneRect = scroll.getBoundingClientRect();
  const paneBottom = paneRect.bottom;
  const dockTop = dock.getBoundingClientRect().top;
  const covered = paneBottom - Math.min(paneBottom, dockTop);
  if (covered <= 0) return false;

  const card = Array.from(shownWhole).find((one) => one.contains(el));
  if (card) return liftCardWhole(scroll, el, card, paneRect.top, dockTop);

  const rect = el.getBoundingClientRect();
  /* A plain line drawn directly under `el` comes clear with it (setLineRidingUnder): the room below to clear. */
  const below = roomForLinesBelow(el, rect.bottom);
  if (rect.bottom + below <= dockTop + 1) return false;

  /*
   * A section taller than the readable band cannot clear the dock and keep its start. When its
   * first line is on screen, `block: "end"` would trade that line for its last ones: on the Deck,
   * Down onto two long answer sections (308 and 375px) showed only their
   * ends, the opening lines above the pane. Such a section skips straight to the capped step
   * below, which lifts it only until its top meets the pane's. One whose start is already off the
   * top (Up from below) still aligns its end, as before.
   */
  const readableBand = dockTop - paneRect.top - CLEARANCE_PAD_PX;
  const keepsItsStart = rect.bottom + below - rect.top > readableBand && rect.top >= paneRect.top - 1;
  if (!keepsItsStart) {
    el.style.scrollMarginBottom = `${Math.max(0, Math.ceil(covered + below) + CLEARANCE_PAD_PX - STEAM_SCROLL_PADDING_BOTTOM_PX)}px`;
    el.scrollIntoView({ block: "end", behavior: "auto" });
  }

  /*
   * Measure again, and finish the job by hand if scrollIntoView left the element covered.
   *
   * On the Deck the request moves the pane, inside the answer and out, and can overshoot. Steam's pane
   * carries scroll-padding-bottom: 80px, so "end" already lands 80px above the pane's bottom. A scroll-margin
   * of the covered strip plus the pad on top of that lifted the element 80px too far: its bottom ended 86px
   * above the dock's top. A 180px answer section was left at y 24 to
   * 204 with the dock at 290, its top 64px above the pane; the choices and Helpful under an answer landed at
   * 172 to 204 the same way. Answer sections are not lifted at all (liftForFocus), and the margin above
   * leaves Steam's 80px out, so everything else ends 6px above the dock (the Deck's landings are in the test).
   * Earlier, scrollIntoView with a scroll-margin of 0, 80, 164 or 300px all parked the pane at the same
   * scrollTop inside the answer bubble, the section's bottom 77px behind the dock, so the hand-made
   * step below stays as the fallback for an element scrollIntoView leaves covered.
   *
   * A plain scrollTop write is what the D-pad's own section steps use on a finished reply, and it
   * holds (the erased-write evidence in useStreamScrollPin is from mid-stream commits). Capped at
   * the element's own headroom, so a section taller than the readable band keeps its top on screen
   * rather than jumping its start away.
   */
  const after = el.getBoundingClientRect();
  const stillHidden = after.bottom + below + CLEARANCE_PAD_PX - dockTop;
  if (stillHidden > 1) {
    const headroom = Math.max(0, after.top - paneRect.top);
    const step = Math.min(stillHidden, headroom);
    if (step >= 1) {
      scroll.scrollTop = Math.min(panelScrollMax(scroll), scroll.scrollTop + step);
    }
  }
  return true;
}

/** The class every section of an answer carries (buildAnswerBubbleElement.tsx's STOP_CLASS), and nothing else. */
const ANSWER_SECTION_CLASS = "bonsai-answer-stop";

/** The open Show reasoning block (buildReasoningFoldElement.tsx), a stop read by its own D-pad steps. */
const REASONING_BLOCK_CLASS = "bonsai-chat-reasoning-block";

/** The "From the notes" box (buildKbNotesBlockElement.tsx): read the same way while it is open, lifted while it is closed. */
const NOTES_BOX_CLASS = "bonsai-kb-notes-block";

/**
 * What the hook does for one element focus has landed on, on each of its passes: the lift, except for a
 * section of an answer. The D-pad walk places every section it lands on itself (answerBubbleNavigation.ts:
 * its bottom just above the dock, or a taller one's top on the header, or its end going Up), and when it
 * moves the ring onto a section it is reading by scrolling, the section is meant to run past the dock.
 * Lifting one of those undid the walk: on a section taller than the band whose top is above the screen,
 * the lift asks for its end, and the panel jumped there. Going Up through such a section with a spoiler
 * cover in its lower half, that sent the cover back on screen and the next Up landed on it again, for ever;
 * going Down from an underlined word, it skipped the section's middle. Covers,
 * underlined words, an opened cover's "tap to hide" line and everything outside the answer are lifted as
 * before: some of those landings are placed by nothing else, and none is tall enough to lose its top.
 * The open reasoning block is left alone for the same reason: it places itself when the ring
 * lands on it and is then read a screen per press by scrolling, and a pass still pending from the landing
 * (up to 900 ms) asked a block already read past its top for its end, so a quick second Down on a 2,000 px
 * block jumped about 1,300 px of it unread (reasoningBlockReading.ts). An opened note is read by the same steps.
 * Read off the element's own class, not a page search: nothing here chooses where the ring goes.
 * Exported so the answer-walk test setup (src/test-harness/deckAnswerWalk.ts) runs the Deck's decision.
 */
export function liftForFocus(el: HTMLElement): boolean {
  if (el.classList.contains(ANSWER_SECTION_CLASS) || el.classList.contains(REASONING_BLOCK_CLASS)) return false;
  if (el.classList.contains(NOTES_BOX_CLASS) && el.getAttribute("aria-expanded") === "true") return false;
  return liftAboveDock(el);
}

/**
 * Watch focus arriving anywhere under `columnRef` and lift whatever lands behind the dock.
 *
 * One pass an animation frame after the event, so Steam's own focus scroll has finished and the
 * lift measures the settled position, then a series of repeat passes at `SETTLE_PASS_DELAYS_MS`
 * because whatever re-asserts a stale scroll position on this device does not always stop after
 * one correction (see that constant's comment). Every pass is idempotent:
 * it measures first and scrolls only if the element is still covered, so this is safe to run
 * whether or not an earlier pass already did the job.
 *
 * A panel page that has lost the browser's focus sends no focus event, so there Steam's own ring is listened to
 * as well (ringArrival.ts), and the same passes run.
 */
export function useDockClearanceOnFocus(columnRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const column = columnRef.current;
    if (!column) return;

    let raf = 0;
    let settleTimers: number[] = [];

    const clearPending = () => {
      cancelAnimationFrame(raf);
      settleTimers.forEach((timer) => window.clearTimeout(timer));
      settleTimers = [];
    };

    const landedOn = (el: HTMLElement | null) => {
      if (!el) return;
      clearPending();
      raf = requestAnimationFrame(() => {
        if (!el.isConnected) return;
        liftForFocus(el);
        settleTimers = SETTLE_PASS_DELAYS_MS.map((delayMs) =>
          window.setTimeout(() => {
            if (el.isConnected) liftForFocus(el);
          }, delayMs)
        );
      });
    };

    const onFocusIn = (event: FocusEvent) => landedOn(event.target as HTMLElement | null);
    column.addEventListener("focusin", onFocusIn);
    const stopHearingRing = onRingArrivalWithoutFocus(column.ownerDocument, (el) => {
      if (column.contains(el)) landedOn(el);
    });
    return () => {
      clearPending();
      stopHearingRing();
      column.removeEventListener("focusin", onFocusIn);
    };
  }, [columnRef]);
}

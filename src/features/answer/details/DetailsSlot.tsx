/**
 * Title: The chip slot above the question box, and the Show details line that can take it over
 *
 * Purpose: While a person reads an answer whose own Show details line is out of sight, that line
 * sits in the suggestion chip's place above the question box; when the real line is on screen, or
 * the person has scrolled past that answer, the chip is back (a 120 ms cross-fade).
 *
 * Used for: MainTabPresetRow.tsx wraps the suggestion chips, or nothing when they are off, in `DetailsSlot`.
 *
 * How it works:
 * 1. `useDetailsSlotFace()` measures on every scroll of the panel (one capturing listener on the
 *    panel's own document), whenever the real line re-registers (it opens, closes, greys), and on a
 *    slow 300 ms tick for layout changes nothing else reports. Each pass reads five boxes and applies
 *    detailsSlotStore's `slotShouldShowLine()`.
 * 2. Both faces are always drawn, stacked in one grid cell, so the dock never changes height and the
 *    chips keep their own fade cycle underneath. The face going away fades out over the tab bar's
 *    120 ms and is then hidden (visibility). That hides it from a person but NOT from Steam: Steam's
 *    own step reads no CSS, and on the Deck Down from the answer's
 *    Show details landed on the hidden chip. So every Down that enters the slot is claimed
 *    and handed in through Steam's transfer (detailsSlotStore's slot helpers), never left to Steam's own
 *    step. With reduced motion the swap
 *    is instant (detailsSlotStyles.ts).
 * 3. The line is its own Focusable with a registered stop ("details-slot-line"). A runs the real
 *    line's handler (detailsSlotStore's `pressDetailsSlotLine()`); Up leaves the way Up from a chip
 *    does (`chipRowExitUp()`); Down goes to the question box; Left and Right are claimed so Steam
 *    does not walk out of the plugin to the Quick Access rail, as the chips do at their ends.
 * 4. Never both lines at once: while the slot holds the line, the answer's own line carries
 *    `data-slot-holds-line` and is faded out (120 ms, instant with reduced motion; it keeps its space).
 *    With the ring on the answer's own line the slot's 8 px of holding on is off, so that line, once
 *    wholly inside the reading area, is the drawn one and the slot shows the chips (without
 *    this both were drawn at once with the ring on the real line).
 * 5. A swap while the ring is in the slot keeps the ring in the slot: it is handed, through Steam's
 *    own transfer, to whichever face replaces the one it was on.
 * 6. Up and Down meet the same stops. Up from the box stops on the
 *    slot's line, then on the answer's own line; Steam scrolls that line on screen, point 4 makes the
 *    slot draw the chips for it, and Down from the line would land on a chip: another stop than the
 *    one Up met (and the next Up from the box, with the line now on screen, would meet a chip too). So the
 *    hook remembers, for a stay in the answer (the ring in the answer's turn or in the dock), which
 *    face the ring last stood on, or met on the way in. While that memory says line, a Down from the
 *    answer to the slot, and an Up from the box, go to the slot's line even if the slot draws the
 *    chips for the moment, and the slot draws the line again as the ring lands on it (the real line
 *    fades, so only one is ever seen). The memory is dropped once the ring leaves the answer and the
 *    dock, when another answer takes over, or when the answer is out of the reading area.
 * 7. An answer finishing with the ring on a chip is not a swap: its line arrives out of sight, but
 *    the slot keeps the chips until the ring leaves them (or a finger scrolls the chat). Handing the
 *    ring to the line at that moment would move it off the chip by itself and the page would jump about 215 px
 *    (workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json, run B); nothing in the dock changes under the ring.
 * 8. The ring is never left on the line's copy while it is hidden. Point 5 moves it only
 *    at a swap; a ring that reaches the copy while it is already hidden (Steam's own step reads no CSS)
 *    would stay on a stop nobody could see. Every measure, the regular tick too, and also when there is no
 *    live line to stand in for, hands such a ring to the chips, else to the question box.
 *    The same the other way round: a ring that reaches a chip while the line hides the chips goes to the line. Steam
 *    does that when the Main tab comes back after a round of the tabs. There it must be quick: the browser takes the
 *    focus off a hidden control some 50 ms later, and then nothing at all has the ring.
 *
 * 9. With the suggestions off the slot has no chips: the line, drawn or hidden, keeps the slot's height, so the dock
 *    stays as it is while a person scrolls. Wherever a point above hands the ring to the chips, it goes to the
 *    question box instead.
 *
 * 10. A pair of buttons that asks something ("I beat ...", "Still stuck") wins over the line's copy: a long answer
 *    would else hide it exactly when it is asked. While it shows, the slot is measured as if there were no line. The
 *    answer's own line is not faded, and is met on the way to and from the answer.
 *
 * Does not: Open the details itself (the real line's own handler does, in the chat under that
 * line), and B is left to Steam on the slot, as it is on a chip.
 */
import React, { useEffect, useRef, useState } from "react";
import { Focusable } from "@decky/ui";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { findScrollablePanel, readableBottomOf } from "../../../shared/dpad/chatPanelScroll";
import { registerNavFocus, takeNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { onRingArrivalWithoutFocus } from "../../../shared/dpad/ringArrival";
import {
  clearLineForcedOnRing,
  currentDetailsLine,
  isReadingThisAnswer,
  lineIsForcedOnRing,
  pressDetailsSlotLine,
  setSlotShowsLine,
  setWalkHoldsLine,
  slotShouldShowLine,
  subscribeDetailsLine,
  type DetailsSlotGeometry,
} from "./detailsSlotStore";

/** How often the slot re-measures with no scroll: an answer finishing or a panel opening moves boxes too. */
const DETAILS_SLOT_TICK_MS = 300;

/** Steam brings a stop on screen, and the plugin's pins settle, within this long of the ring landing. */
const RING_GLIDE_MS = 1200;

/** Steam's mark can follow the focus a moment late: look once more then, in time for point 8's 50 ms. */
const LATE_MARK_MS = 25;

type SlotFace = { showLine: boolean; open: boolean };

/**
 * The attribute the answer's own line carries while the slot holds its copy: the stylesheet fades it
 * out (detailsSlotStyles.ts), so a person never sees both. A plain attribute, not a class, because the reply
 * builder owns the line's className and rewrites it on every render.
 */
const HELD_ATTR = "data-slot-holds-line";

/** Mark (or clear) the answer's own line, and clear a line that is no longer the live one. */
function markRealLine(held: HTMLElement | null, mark: boolean): HTMLElement | null {
  const live = mark ? (currentDetailsLine()?.el ?? null) : null;
  if (held && held !== live) held.removeAttribute(HELD_ATTR);
  if (live && live.getAttribute(HELD_ATTR) !== "1") live.setAttribute(HELD_ATTR, "1");
  return live;
}

/** What one measurement saw besides the face: the inputs to the walk's memory (point 6). */
type Measured = SlotFace & {
  /** There is a live, pressable real line to stand in for. */
  available: boolean;
  /** The answer overlaps the reading area. */
  reading: boolean;
  /** What the slot would hold with the ring not on the real line: the face the ring met on the way in. */
  entryLine: boolean;
  /** The ring is in the answer's own turn or in the dock (the slot, the question box and its buttons). */
  inArea: boolean;
  onSlotLine: boolean;
  /** The ring is on one of the chips in the slot. */
  onChip: boolean;
  /** Which real line this was measured against: a new answer starts a new memory. */
  lineEl: HTMLElement | null;
};

const NOTHING: Measured = {
  showLine: false, open: false, available: false, reading: false, entryLine: false, inArea: false,
  onSlotLine: false, onChip: false, lineEl: null,
};

/** One measurement: what the slot should hold, given where the chat is scrolled right now. */
function measureFace(host: HTMLElement | null, showingNow: boolean): Measured {
  const line = currentDetailsLine();
  const pane = findScrollablePanel(host);
  if (!line || line.disabled || !line.toggle || !pane) return NOTHING;
  const turn = (line.el.closest(".bonsai-chat-turn-slot") as HTMLElement | null) ?? line.el;
  const lineBox = line.el.getBoundingClientRect();
  /* The ring on the answer's own line: that line is the one drawn, so the slot gives way as soon as
     the line is wholly inside the area. No 8 px of holding on, which is what drew both at once. */
  const ring = uiGamepadFocusElement();
  const ringOnLine = Boolean(ring && line.el.contains(ring));
  const turnBox = turn.getBoundingClientRect();
  const geometry: DetailsSlotGeometry = {
    bandTop: pane.getBoundingClientRect().top,
    bandBottom: readableBottomOf(pane),
    turnTop: turnBox.top,
    turnBottom: line.open ? turnBox.bottom : lineBox.bottom,
    lineTop: lineBox.top,
    lineBottom: lineBox.bottom,
    paneAtEnd: pane.scrollHeight > pane.clientHeight && pane.scrollHeight - pane.scrollTop - pane.clientHeight <= 1,
  };
  return {
    showLine: slotShouldShowLine(geometry, showingNow && !ringOnLine),
    open: line.open,
    available: true,
    reading: isReadingThisAnswer(geometry),
    entryLine: slotShouldShowLine(geometry, showingNow),
    inArea: Boolean(ring && (turn.contains(ring) || ring.closest(".bonsai-main-tab-dock"))),
    onSlotLine: Boolean(ring?.closest(".bonsai-details-slot__line")),
    onChip: Boolean(ring && host?.contains(ring) && !ring.closest(".bonsai-details-slot__line")),
    lineEl: line.el,
  };
}

/**
 * The walk's memory (point 6): null while the ring is away from this answer and the dock, or the answer is
 * out of the reading area; else the last face the ring stood on in this stay (the line: true, a chip: false),
 * and on the way in the face it met.
 */
function nextWalkMemory(before: boolean | null, seen: Measured): boolean | null {
  if (!seen.inArea || !seen.reading) return null;
  if (seen.onSlotLine) return true;
  if (seen.onChip) return false;
  return before ?? seen.entryLine;
}

/**
 * Point 8: with the copy hidden, a ring on it goes to the chips (Steam's transfer onto their own node), else the
 * question box. Asked of the ring itself, not of the measurement, so it holds when there is no live line at all.
 * Only once the copy has really lost its shown mark: at a swap the measure runs before the redraw, and acting then
 * handed the ring to a chip still hidden at that instant. Point 5's hand-over, after the redraw, does that move.
 */
function moveRingOffHiddenCopy(host: HTMLElement | null): void {
  const ring = uiGamepadFocusElement();
  const copy = ring?.closest<HTMLElement>(".bonsai-details-slot__line");
  if (!ring || !copy || !host?.contains(ring) || copy.classList.contains("bonsai-details-slot__line--shown")) return;
  takeChipsOrBox();
}

/** Point 8 the other way round: with the chips hidden (already drawn so, as above), a ring on one goes to the line. */
function moveRingOffHiddenChips(host: HTMLElement | null): void {
  const chips = uiGamepadFocusElement()?.closest<HTMLElement>(".bonsai-details-slot__chips--away");
  if (chips && host?.contains(chips)) takeNavFocus("details-slot-line");
}

/** Steam's transfer onto the chips, else (the suggestions are off) onto the question box under them. */
function takeChipsOrBox(): void {
  if (!takeNavFocus("preset-carousel")) takeNavFocus("unified-input");
}

/** The face the slot holds, re-measured on scroll, focus, the real line's changes and a slow tick. */
function useDetailsSlotFace(hostRef: React.RefObject<HTMLElement | null>, pairShown: boolean): SlotFace {
  const [face, setFace] = useState<SlotFace>({ showLine: false, open: false });
  const showingRef = useRef(false);
  const heldRef = useRef<HTMLElement | null>(null);
  /** Point 6: did the slot stand in as the line when the ring came into this answer? null: the ring is elsewhere. */
  const walkLineRef = useRef<boolean | null>(null);
  const walkEl = useRef<HTMLElement | null>(null);
  /* Point 7: the line arrived (an answer finished) with the ring on a chip; the chips stay until it leaves. */
  const availableRef = useRef(false);
  const ringKeepsChipsRef = useRef(false);
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const seen = pairShown ? NOTHING : measureFace(hostRef.current, showingRef.current);
      if (seen.available && !availableRef.current && seen.onChip) ringKeepsChipsRef.current = true;
      if (!seen.onChip) ringKeepsChipsRef.current = false;
      availableRef.current = seen.available;
      walkLineRef.current = nextWalkMemory(seen.lineEl === walkEl.current ? walkLineRef.current : null, seen);
      walkEl.current = seen.lineEl;
      if (!seen.onSlotLine) clearLineForcedOnRing();
      setWalkHoldsLine(seen.available && walkLineRef.current === true);
      /* The ring just carried to the line by the memory: the slot draws the line it is on. */
      const forced = seen.available && seen.reading && seen.onSlotLine && lineIsForcedOnRing();
      const next: SlotFace = { showLine: (seen.showLine || forced) && !ringKeepsChipsRef.current, open: seen.open };
      showingRef.current = next.showLine;
      setSlotShowsLine(next.showLine);
      heldRef.current = markRealLine(heldRef.current, next.showLine);
      setFace((prev) => (prev.showLine === next.showLine && prev.open === next.open ? prev : next));
      if (next.showLine) moveRingOffHiddenChips(hostRef.current);
      else moveRingOffHiddenCopy(hostRef.current);
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    let lastRingMoveAt = 0;
    let lateLook = 0;
    const onFocusIn = () => {
      lastRingMoveAt = Date.now();
      soon();
      window.clearTimeout(lateLook);
      lateLook = window.setTimeout(measure, LATE_MARK_MS);
    };
    /* A scroll long after the ring last moved is a finger or a stick, not Steam bringing the ring's stop on
       screen: what the walk remembered no longer describes this view, so the next measure decides afresh. */
    const onScroll = () => {
      if (Date.now() - lastRingMoveAt > RING_GLIDE_MS) {
        walkLineRef.current = null;
        ringKeepsChipsRef.current = false;
      }
      soon();
    };
    const doc = hostRef.current?.ownerDocument ?? document;
    doc.addEventListener("scroll", onScroll, { capture: true, passive: true });
    /* The ring landing on the answer's own line changes the rule, so re-measure when focus moves. */
    doc.addEventListener("focusin", onFocusIn, true);
    const stopHearingRing = onRingArrivalWithoutFocus(doc, onFocusIn);
    const unsubscribe = subscribeDetailsLine(soon);
    const tick = window.setInterval(measure, DETAILS_SLOT_TICK_MS);
    measure();
    return () => {
      doc.removeEventListener("scroll", onScroll, { capture: true });
      doc.removeEventListener("focusin", onFocusIn, true);
      stopHearingRing();
      markRealLine(heldRef.current, false);
      setWalkHoldsLine(false);
      clearLineForcedOnRing();
      unsubscribe();
      window.clearInterval(tick);
      window.clearTimeout(lateLook);
      if (frame) cancelAnimationFrame(frame);
      setSlotShowsLine(false);
    };
  }, [hostRef, pairShown]);
  return face;
}

/** The slot's copy of the line: same words and same handler as the real one, the inset ring. */
function DetailsSlotLine(props: { shown: boolean; open: boolean; onMoveDown: () => unknown; lineRef: React.Ref<HTMLDivElement> }) {
  const navRef = useRef<NavRefHolder["current"]>(null);
  useEffect(() => {
    registerNavFocus("details-slot-line", navRef);
    return () => unregisterNavFocus("details-slot-line", navRef);
  }, []);
  const label = props.open ? "Hide details ↑" : "Show details ↓";
  const press = () => {
    pressDetailsSlotLine();
  };
  return (
    <Focusable
      ref={props.lineRef}
      className={`bonsai-details-slot__line${props.shown ? " bonsai-details-slot__line--shown" : ""}`}
      aria-hidden={!props.shown}
      aria-label={props.open ? "Hide details" : "Show details"}
      onOKButton={press}
      onClick={press}
      {...({
        navRef,
        onMoveUp: () => chipRowExitUp(),
        onMoveDown: () => props.onMoveDown() === true,
        /* A dead end: the first and second Left in a row hold and the third goes to Steam's menu (leftEdge.ts). */
        onMoveLeft: (evt: unknown) => leftAtEdge("details-slot-line", evt),
        onMoveRight: () => true,
      } as Record<string, unknown>)}
    >
      <span className="bonsai-details-slot__rule" />
      <span className="bonsai-details-slot__label">{label}</span>
      <span className="bonsai-details-slot__rule" />
    </Focusable>
  );
}

/**
 * In: the chips (children; null when the suggestions are off), the Ask field's focus handover for Down, and whether the
 *     children are a pair of buttons that asks something (point 10).
 * Out: the slot, holding the chips or this answer's Show details line.
 */
export function DetailsSlot(props: { children: React.ReactNode; focusUnifiedTextField: () => unknown; pairShown?: boolean }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const chipsRef = useRef<HTMLDivElement | null>(null);
  const lineRef = useRef<HTMLDivElement | null>(null);
  const { showLine, open } = useDetailsSlotFace(rootRef, props.pairShown === true);

  /* The ring never stays on a face that is going away: hand it to the one replacing it. */
  const shownBefore = useRef(showLine);
  useEffect(() => {
    if (shownBefore.current === showLine) return;
    shownBefore.current = showLine;
    const ring = uiGamepadFocusElement();
    const leaving = showLine ? chipsRef.current : lineRef.current;
    if (!ring || !leaving?.contains(ring)) return;
    if (showLine) takeNavFocus("details-slot-line");
    else takeChipsOrBox();
  }, [showLine]);

  return (
    <div ref={rootRef} className="bonsai-details-slot">
      <div
        ref={chipsRef}
        className={`bonsai-details-slot__chips${showLine ? " bonsai-details-slot__chips--away" : ""}`}
      >
        {props.children}
      </div>
      <DetailsSlotLine shown={showLine} open={open} onMoveDown={props.focusUnifiedTextField} lineRef={lineRef} />
    </div>
  );
}

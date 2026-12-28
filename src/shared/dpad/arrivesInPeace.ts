/**
 * Title: Something new on the page waits until nobody is pressing, scrolling or typing
 *
 * Purpose: A line that comes by itself, seconds after an answer, pushes what is under it down. This says when it may
 * come: no finger is on the screen, and for half a second there was no button, key, touch or scrolling. When it does
 * come, the control that holds the highlight under it is kept where it stood on the screen.
 *
 * Used for: useSettingOfferRow.tsx (the wait) and UnderAnswerSlot.tsx (the control that stays in place).
 *
 * Solves: A finger on its way to "Helpful" must not meet the button that has just taken its place.
 *
 * Does not: Decide what comes, or move the highlight.
 */
import { useEffect, useRef, useState } from "react";

import { findTabContentsScroll } from "./chatPanelScroll";
import { getUiDocument, uiGamepadFocusElement } from "./uiDocument";

/** How long the page must have been left alone. */
export const QUIET_MS = 500;

const DOWN = ["pointerdown", "touchstart", "mousedown"];
const UP = ["pointerup", "pointercancel", "touchend", "touchcancel", "mouseup"];
/* Steam's own button event, keys, words arriving in the question box, and any scrolling. */
const OTHER = ["vgp_onbuttondown", "keydown", "input", "wheel", "scroll"];

/*
 * In: a name for what wants to come, or null.
 * Out: the same name once it may stand; null until then. A new name waits anew.
 */
export function useArrivesInPeace(wanted: string | null): string | null {
  const [came, setCame] = useState<string | null>(null);
  const page = useRef({ held: false, touchedAt: Number.NEGATIVE_INFINITY });
  useEffect(() => {
    const doc = getUiDocument();
    const at = page.current;
    const note = (held?: boolean) => () => {
      if (held !== undefined) at.held = held;
      at.touchedAt = performance.now();
    };
    const heard: [string[], () => void][] = [[DOWN, note(true)], [UP, note(false)], [OTHER, note()]];
    heard.forEach(([types, fn]) => types.forEach((type) => doc.addEventListener(type, fn, { capture: true, passive: true })));
    return () => heard.forEach(([types, fn]) => types.forEach((type) => doc.removeEventListener(type, fn, true)));
  }, []);
  useEffect(() => {
    if (wanted === null) return setCame(null);
    let timer = 0;
    const look = () => {
      const left = page.current.touchedAt + QUIET_MS - performance.now();
      if (!page.current.held && left <= 0) return setCame(wanted);
      timer = window.setTimeout(look, page.current.held ? QUIET_MS : Math.max(left, 1));
    };
    look();
    return () => window.clearTimeout(timer);
  }, [wanted]);
  return came === wanted ? came : null;
}

/**
 * In: something that was just drawn, before it is painted.
 * The control with the highlight, when it stands in the chat below that, stays where it was on the screen: the page is
 * scrolled by what came in between. With the highlight above it, or in the dock, nothing is moved.
 */
export function keepRingInPlace(arrived: HTMLElement): void {
  const ring = uiGamepadFocusElement();
  const scroll = findTabContentsScroll(arrived);
  if (!ring || !scroll?.contains(ring) || ring.closest(".bonsai-main-tab-dock")) return;
  if (!(arrived.compareDocumentPosition(ring) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
  const scrolled = scroll.scrollTop;
  const top = ring.getBoundingClientRect().top;
  const { display } = arrived.style;
  arrived.style.display = "none";
  const was = ring.getBoundingClientRect().top;
  arrived.style.display = display;
  scroll.scrollTop = scrolled + (top - was);
}

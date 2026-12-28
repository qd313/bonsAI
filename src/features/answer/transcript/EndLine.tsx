/**
 * Title: A plain line at the end of the chat, brought up above the bottom bar
 *
 * Purpose: Draws the line, and when it comes while the person is looking at the end of the chat, moves the page so it
 * stands whole above the suggestion chips and the question box. It is words only: no stop, no highlight.
 *
 * Used for: ChatEndSlot.tsx (`words`: how the fight went, the Proton folder's waiting line) and LogLine.tsx.
 * AskSettingLine.tsx borrows the way up (`useComesUpAboveDock`) for a line that a press in the question box brings.
 *
 * Solves: A line under the last answer comes without any press landing on it, so nothing scrolled it up and it stood
 * half hidden behind the dock. The cards in this place come up by the same lift (useDockClearanceOnFocus.ts).
 *
 * Does not: Pull down somebody who is reading further up. That is somebody whose highlight is on something in the chat,
 * or whose page is scrolled so far that the line starts more than a few dozen points under the dock's top.
 */
import { useCallback, useEffect, useRef, type ReactNode } from "react";
import { PanelSectionRow } from "@decky/ui";

import { findTabContentsScroll } from "../../../shared/dpad/chatPanelScroll";
import { uiGamepadFocusElement } from "../../../shared/dpad/uiDocument";
import { liftAboveDock, SETTLE_PASS_DELAYS_MS, useShownWholeRef } from "../../../shared/dpad/useDockClearanceOnFocus";

/* The same slack as the answer's follow while it writes: within this of the dock, the end is being looked at. */
const WATCHED_SLACK_PX = 48;

/* One pass. Each one asks again, so a finger or the D-pad that has moved away since the last one is left alone. */
function liftWhenWatched(line: HTMLElement, wherever: boolean): void {
  const scroll = findTabContentsScroll(line);
  const dock = scroll?.querySelector<HTMLElement>(".bonsai-main-tab-dock");
  if (!scroll || !dock) return;
  const ring = uiGamepadFocusElement();
  if (ring && scroll.contains(ring) && !dock.contains(ring) && !ring.contains(dock)) return;
  if (!wherever && line.getBoundingClientRect().top - dock.getBoundingClientRect().top > WATCHED_SLACK_PX) return;
  liftAboveDock(line);
}

/**
 * In: what tells one coming of the line from the next, and whether to go down to it from anywhere in the chat, for a
 * line that answers a press. Out: the line's ref.
 */
export function useComesUpAboveDock(coming: unknown, wherever = false): (el: HTMLDivElement | null) => void {
  const wholeRef = useShownWholeRef();
  const lineRef = useRef<HTMLDivElement | null>(null);
  const ref = useCallback(
    (el: HTMLDivElement | null) => {
      lineRef.current = el;
      wholeRef(el);
    },
    [wholeRef],
  );
  /* A frame later, then as the page settles. */
  useEffect(() => {
    const pass = () => lineRef.current && liftWhenWatched(lineRef.current, wherever);
    const frame = requestAnimationFrame(pass);
    const timers = SETTLE_PASS_DELAYS_MS.map((ms) => window.setTimeout(pass, ms));
    return () => {
      cancelAnimationFrame(frame);
      timers.forEach((timer) => window.clearTimeout(timer));
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `wherever` is about this coming, not a reason for another
  }, [coming]);
  return ref;
}

/* Again when its words change. */
export function EndLine({ children }: { children: ReactNode }) {
  const ref = useComesUpAboveDock(children);
  return (
    <PanelSectionRow>
      <div className="bonsai-log-line" ref={ref}>
        {children}
      </div>
    </PanelSectionRow>
  );
}

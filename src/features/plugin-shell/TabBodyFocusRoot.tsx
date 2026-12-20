/**
 * Title: Tab body focus root
 * Purpose: One `Focusable` around a tab's content that the tab bar can hand the ring to
 *          (Down from the bar) and that hands it back (Up from the tab's first control).
 * Used for: useDeckyTabs.tsx, around every tab body except Main, whose first chat stop is already a
 *           registered stop.
 * Solves: Steam's own way in and out of a tab body passes through its hidden tab button — a stop a
 *         person cannot see. Registering the body under
 *         `navFocusRegistry` lets both hops skip it: `TakeFocus` on a container focuses within it,
 *         the same call Steam's `Tabs` makes on its own content container.
 *         It also keeps a few lines of clear space above the first heading, so it is not left under the
 *         pane's top fade, and turns the page by a step, before Steam's own scroll, when the
 *         ring walks near the pane's edge (useTabBodyFocusScroll). That turn is drawn as a
 *         short hop and a glide of this body over 180 ms, unless motion is held (tabTurnMotion.ts).
 *         On a real tab switch it also wears a class saying which side the page comes in from, and the
 *         stylesheet glides it in (tabGlide.ts); the class is fixed when the body is built.
 * Does not: Style anything or claim any press but Up at the top; every other move stays with the controls
 *           inside. X is not heard here: it stops nothing, not even a running download; only A on a
 *           Cancel button stops a job. Never waits for the glide: the next press is handled at once.
 */
import React, { useCallback, useEffect, useRef, useState } from "react";
import { Focusable } from "@decky/ui";

import { registerNavFocus, unregisterNavFocus, takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { BonsaiTabId } from "./tabTitles";
import { useTabBodyFocusScroll } from "../../shared/dpad/useTabBodyFocusScroll";
import { tabGlideClass, takeTabGlide } from "./tabGlide";
import { createTabTurnMotion } from "./tabTurnMotion";

/**
 * Clear space above the first thing in a tab, in px. The top of the pane fades over about 20 px (read off
 * a Deck screenshot: the letters of the Settings tab's "UI scale" heading go from a fifth to full
 * brightness across their own height), so a first heading at
 * scroll 0 would sit inside the fade, where no scrolling can take it out. A spacer rather than padding: the plugin's stylesheet pins
 * the pane's children to `padding-top: 0 !important`.
 */
const TAB_BODY_TOP_INSET_PX = 24;

export type TabBodyFocusRootProps = {
  id: BonsaiTabId;
  children: React.ReactNode;
};

export function tabBodyNavFocusId(id: BonsaiTabId): `tab-body:${string}` {
  return `tab-body:${id}`;
}

export function TabBodyFocusRoot({ id, children }: TabBodyFocusRootProps): React.ReactElement {
  const navRef = useRef<NavRefHolder["current"]>(null);
  const rootEl = useRef<HTMLElement | null>(null);
  const setRootEl = useCallback((el: HTMLElement | null) => {
    rootEl.current = el;
  }, []);
  /* One page-turn drawing per body, drawn on its root; stopped at once when the body goes away. */
  const [turnMotion] = useState(() => createTabTurnMotion(() => rootEl.current));
  useEffect(() => () => turnMotion.settle(), [turnMotion]);
  useTabBodyFocusScroll(rootEl, id, turnMotion);
  /* Asked once, as the body is built: a switch gives a direction, a rebuild in place or reduced motion gives none. */
  const [glide] = useState(() => takeTabGlide(id));
  useEffect(() => {
    const key = tabBodyNavFocusId(id);
    registerNavFocus(key, navRef);
    return () => unregisterNavFocus(key, navRef);
  }, [id]);

  return (
    <Focusable
      className={glide ? `bonsai-tab-body-root ${tabGlideClass(glide)}` : "bonsai-tab-body-root"}
      data-bonsai-tab-body={id}
      {...({
        navRef,
        ref: setRootEl,
        /*
          Fires when no control inside can move up any further, i.e. from the tab's first stop.
          Returning true claims the move; false would let Steam pick the next thing above, which
          with the header hidden is the ghost. The trap would bounce it, but a hop that never lands
          on the ghost is better than one that visits it.
        */
        onMoveUp: () => takeNavFocus("tab-bar"),
      } as Record<string, unknown>)}
    >
      <div
        aria-hidden="true"
        data-bonsai-tab-body-inset=""
        style={{ height: `${TAB_BODY_TOP_INSET_PX}px`, flex: "0 0 auto" }}
      />
      {children}
    </Focusable>
  );
}

/**
 * Title: The panel's page without the browser's focus, with Steam's ring modelled on it
 * Purpose: A stand-in for the Quick Access page in the state plan 97 block B caught on the Deck
 *          (workshop:test-evidence/plan97-P97-B-FREEZE-2.json): the page on screen, `document.hasFocus()`
 *          false, and nothing winning the focus back. The page is a real frame with its own document and window,
 *          the way the panel's page is its own page under Decky (uiDocument.ts), so the plugin's own
 *          `uiWindowMissingFocus` reads the state exactly as it does on the device.
 * Used for: the plan 97 lane L14 tests of the plugin's own hops from the question box, its strip, the question's
 *           row and a Settings section line.
 * Solves: Steam's ring is the `gpfocus` marker on one element. Steam's own move and its transfer (a nav node's
 *         `TakeFocus`) put the ring and the page's focus on the same element, focused or not. A plain `focus()`
 *         moves the page's focus, and the ring follows it only while the page has the browser's focus: the
 *         ring hears the focus event, which a page without focus never gets. `press` runs the move handlers
 *         the way Steam calls them (the ringed element's, then its containers'); a press no handler claims is
 *         Steam's own, and the caller says where Steam's own step goes. Before that every `onButtonDown` on the way up
 *         hears the same press, as a numbered button, and its answer counts for nothing (steamui: the button's event is
 *         sent first, and the direction's event after it to the same control). A control that acts on both acts twice.
 *         After a transfer the mark comes a moment later, as on the Deck (steamMark.ts), the page focused or not.
 *         With `steamCalls` the ring's moves are also told to the controls themselves (`onGamepadFocus`, `onGamepadBlur`),
 *         page focused or not, as the Deck does (plan118-B0-STEAM-CALL: 12 of 12 with the focus lost, 6 of 6 with it).
 *         With `steamScroll` set, Steam's own scroll runs where Steam runs it: after the page's focus event, before the
 *         control is told. A stop whose `fnScrollIntoViewHandler` answers anything but false is left where it is.
 * Does not: Walk Steam's spatial navigation: a test hands `press` the stop Steam's own step would pick. Does not
 *           model the window ever taking focus back: `window.focus()` here is refused, as the readings show.
 */
import React from "react";

import { markLate, markNow, settleMark } from "./steamMark";
import { rememberUiDocument, resetUiDocument } from "../shared/dpad/uiDocument";

type Handlers = Record<string, ((e?: unknown) => unknown) | undefined>;
export type PanelNavEl = HTMLElement & { __nav?: Handlers };
export type MoveKey = "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight";

/** The handlers Steam itself calls on a Focusable, kept on the element for `press`. */
const KEPT = ["onButtonDown", "onMoveUp", "onMoveDown", "onMoveLeft", "onMoveRight", "onOKButton", "onActivate", "onCancelButton", "onCancel", "onGamepadFocus", "onGamepadBlur", "fnScrollIntoViewHandler"];

/** Steam's numbers for the four directions, as `onButtonDown` gets them. */
const BUTTON: Record<MoveKey, number> = { onMoveUp: 9, onMoveDown: 10, onMoveLeft: 11, onMoveRight: 12 };

export interface PanelPage {
  doc: Document;
  /** Where a test renders: a node in the panel's own document. */
  host: HTMLElement;
  /** Give the page the browser's focus, or take it away. */
  setFocused(focused: boolean): void;
  /** The element Steam's ring is on, or null. */
  ring(): HTMLElement | null;
  /** The page's own focus. */
  active(): HTMLElement | null;
  /** Every element Steam's transfer landed on, in order. */
  transfers: HTMLElement[];
  /** Steam's transfer onto `el`: noted in `transfers`, the page's focus at once, the ring a moment later. */
  transferTo(el: HTMLElement): void;
  /** Steam's ring onto `el` by its own move: the ring and the page's focus together. */
  steamMove(el: HTMLElement): void;
  /** Steam's own scroll for a stop that takes the ring, by its move or its transfer. Not set: Steam scrolls nothing. */
  steamScroll?: (el: HTMLElement) => void;
  /**
   * One press, as Steam delivers it. Returns "claimed" when a handler said it handled the press, else
   * "declined"; on a declined press Steam's own step runs onto whatever `steamStep` picks (nothing: stays).
   */
  press(key: MoveKey, steamStep?: (from: HTMLElement) => HTMLElement | null): "claimed" | "declined";
  remove(): void;
}

let current: PanelPage | null = null;

/** Mount the panel's page: focused to begin with. Pair with `remove()`. `steamCalls`: see the top of this file. */
export function mountPanelPage({ steamCalls = false } = {}): PanelPage {
  const frame = document.createElement("iframe");
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  /* The window asked for the focus back refuses, as on the Deck (jsdom does not implement it at all). */
  Object.defineProperty(frame.contentWindow!, "focus", { value: () => {}, configurable: true });
  const state = { focused: true, transferTo: null as HTMLElement | null };
  doc.hasFocus = () => state.focused;
  Object.defineProperty(doc, "visibilityState", { get: () => "visible", configurable: true });
  /* A page without the browser's focus sends no focus events at all, though its active element moves. */
  for (const type of ["focus", "blur", "focusin", "focusout"]) {
    frame.contentWindow!.addEventListener(type, (e) => !state.focused && e.stopImmediatePropagation(), true);
  }
  /* The ring follows a plain focus() only while the page has the browser's focus. */
  doc.addEventListener(
    "focusin",
    (e) => {
      if (state.focused && e.target !== state.transferTo) markNow(doc, e.target as HTMLElement);
    },
    true,
  );
  /* The control Steam last told that it holds the ring. */
  let told: PanelNavEl | null = null;
  const tellControls = (to: HTMLElement) => {
    if (!steamCalls || told === to) return;
    const before = told;
    told = to;
    if (before?.isConnected) before.__nav?.onGamepadBlur?.();
    told.__nav?.onGamepadFocus?.();
  };
  const scrollFor = (el: PanelNavEl) => {
    const own = el.__nav?.fnScrollIntoViewHandler;
    if (!own || own() === false) page.steamScroll?.(el);
  };
  const host = doc.createElement("div");
  doc.body.appendChild(host);
  rememberUiDocument(host);

  const page: PanelPage = {
    doc,
    host,
    transfers: [],
    setFocused(focused) {
      state.focused = focused;
    },
    transferTo(el) {
      page.transfers.push(el);
      /* Decky stamps tabindex="0" on what Steam navigates; the fakes do not, and focus() would land nowhere. */
      // focus-patterns-allow: a test double giving its stop what Decky gives every one, not a search.
      if (!el.matches("[tabindex], button, input, textarea, a")) el.setAttribute("tabindex", "0");
      markLate(doc, el);
      state.transferTo = el;
      el.focus();
      state.transferTo = null;
      scrollFor(el);
      tellControls(el);
    },
    // focus-patterns-allow: the test stand-in reading Steam's ring marker, which is the measurement.
    ring: () => (settleMark(doc), doc.querySelector<HTMLElement>(".gpfocus")),
    active: () => {
      // focus-patterns-allow: the test reads the page's own focus to compare it with the ring.
      const el = doc.activeElement as HTMLElement | null;
      return el && el !== doc.body ? el : null;
    },
    steamMove(el) {
      markNow(doc, el);
      el.focus();
      scrollFor(el);
      tellControls(el);
    },
    press(key, steamStep) {
      const from = page.ring() as PanelNavEl | null;
      for (let up = from; up; up = up.parentElement as PanelNavEl | null) up.__nav?.onButtonDown?.({ detail: { button: BUTTON[key] } });
      let el = from;
      while (el) {
        const h = el.__nav?.[key];
        if (h && h({ stopPropagation: () => {} }) === true) return "claimed";
        el = el.parentElement as PanelNavEl | null;
      }
      const next = from && steamStep ? steamStep(from) : null;
      if (next) page.steamMove(next);
      return "declined";
    },
    remove() {
      resetUiDocument();
      frame.remove();
      if (current === page) current = null;
    },
  };
  current = page;
  return page;
}

/**
 * Where Steam's transfer onto `el` lands: `el` when it is marked as a stop of its own, else its first stop inside, else
 * `el` when A does something on it. A node with none of these is an empty container, and Steam refuses it (null): on the
 * Deck that kept the Show details chips out of reach (plan114-B2-P103-DETAILS-STRIP-01.json).
 */
function transferTarget(el: HTMLElement, props: Record<string, unknown>): HTMLElement | null {
  if (props.focusable === true) return el;
  // focus-patterns-allow: the test stand-in for Steam's own transfer, which picks the stop inside a node.
  const inside = el.querySelector<HTMLElement>("button, textarea, input, [tabindex]");
  if (inside) return inside;
  const isControl = ["BUTTON", "TEXTAREA", "INPUT"].includes(el.tagName) || el.dataset.deckyUi === "TextField";
  return props.onOKButton || props.onActivate || isControl ? el : null;
}

/**
 * Wrap a fake Decky component so it behaves as Steam's node would: its move handlers kept on the element, and
 * its `navRef` filled with Steam's transfer onto the panel page `mountPanelPage` made last.
 */
export function withPanelNav(Base: React.ElementType) {
  return React.forwardRef<HTMLElement, Record<string, unknown>>(function PanelNavStub(props, ref) {
    const { navRef, ...rest } = props as Record<string, unknown> & { navRef?: { current: unknown } };
    const setRef = (el: HTMLElement | null) => {
      if (el) {
        const nav: Handlers = {};
        for (const k of KEPT) nav[k] = props[k] as Handlers[string];
        (el as PanelNavEl).__nav = nav;
        if (navRef) {
          navRef.current = {
            TakeFocus: () => {
              const page = current;
              if (!page) return false;
              const target = transferTarget(el, props);
              if (!target) return false;
              page.transferTo(target);
              return true;
            },
          };
        }
      } else if (navRef) {
        /* Steam empties a node's holder when the node goes. */
        navRef.current = null;
      }
      if (typeof ref === "function") ref(el);
      else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
    };
    return <Base {...rest} ref={setRef} />;
  });
}

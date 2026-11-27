/**
 * Title: A plain tab walked by the D-pad inside Steam's scroll pane, in the Deck's numbers
 * Purpose: Test helper for plan 87 (B9, B10). Mounts the real TabBodyFocusRoot around the controls of one of
 *          the five plain tabs, laid out where the controller rig measured them on 2026-10-09
 *          (tabBodyDeckGeometry.ts), inside a pane that scrolls (`_TabContentsScroll`), and walks it Down to the
 *          last control and back Up the way the rig does: one landing per press, then Steam's own
 *          scroll-into-view runs, as it does on the Deck a moment after the ring lands.
 *          A stop marked "wrap" in the geometry is a button inside a Focusable wrapper, and the ring lands on the
 *          wrapper, as the Deck's voice model rows and Reinstall voice engine do. Controls on the same line as a
 *          stop (`beside` in the geometry: Settings' Text size choices, Clear all data...) are reached only by
 *          `pressSideways`, a Left or Right; `autoWalk: false` leaves every press to the test (plan 89, M1).
 * Used for: TabBodyFocusRoot.walk.test.tsx.
 * Does not: Know Steam's one real rule. The Deck's moves (a control wholly outside Steam's padded band put in
 *           the middle of the pane, one partly outside moved to the nearest edge) are modelled three ways
 *           (`steam`), so a plan that only works under one is caught: "nearest" always moves the nearest edge
 *           to the band's, "centerIfHidden" centres a control wholly outside the band, "center" centres any
 *           control that is not wholly inside. It does not animate Steam's glide: the pane is where Steam leaves
 *           it once its glide is over. The pane's top fade is a number (`TOP_FADE_PX`), read off the maintainer's
 *           screenshot, because jsdom paints nothing.
 * The page turn's drawing (plan 108a, `motion`): the tab body's root gets a stand-in for the element's own animate()
 *           that shifts every box by the drawing's start (`place`, the one place boxes are made) from the moment it is
 *           called until it is cancelled. It never finishes by itself, so any box read later, by Steam's modelled scroll
 *           or by the plugin at the next press, is still the drawn box unless the plugin stopped the drawing first; and
 *           a root drawn lower makes the pane's range longer by as much while it lasts, as a browser counts a moved
 *           child, the pane being pulled back inside the true range when it stops. The pane's `scroll` event is sent
 *           after the landing, when the pane moved, before Steam's own scroll looks (on the Deck it comes at the next
 *           frame, Steam's glide about 30 ms later). Each landing's `top` and `bottom` are the true box, as a reader
 *           sees it once the drawing is over; `drawn` is the shift still drawn when the press was read.
 */
import React from "react";
import { act, render } from "@testing-library/react";

import { TabBodyFocusRoot } from "../features/plugin-shell/TabBodyFocusRoot";
import { focusInTabBody } from "../shared/dpad/useTabBodyFocusScroll";
import { TAB_GEOMETRY } from "./tabBodyDeckGeometry";

export type TabName = keyof typeof TAB_GEOMETRY;
export type SteamFocusScroll = "nearest" | "centerIfHidden" | "center";

/** The pane's top on the screen (the tab bar ends at 20, the pane starts at 24: plan87-M4-OTHER-TABS.json). */
const PANE_TOP = 24;
/** The monitor's pane height, and an estimate of the Deck's own screen (300 by 454 points less the title and bar). */
export const MONITOR_PANE_PX = 741;
export const OWN_SCREEN_PANE_PX = 400;
/** How far down from the pane's top Steam fades what it shows (about 20 px; DeckCapture_20261009_194005_game.png). */
export const TOP_FADE_PX = 20;
/** Steam's own padding on the pane (docs/lessons-learned.md § 3). */
const STEAM_PAD_TOP = 116;
const STEAM_PAD_BOTTOM = 80;
/** The heading's place at the top of every tab (plan87-M4-OTHER-TABS.json: top 24.8 with the pane at 24). */
const HEADING: [top: number, height: number] = [0.8, 19.5];
/** A toggle's switch is 22 px high in every tab (plan87-M4-OTHER-TABS.json). */
const TOGGLE_HEIGHT = 22;
/**
 * A toggle's row: its top 20 px above the switch's, its description running up to this far below the switch's top.
 * The 20 is where Steam itself lines a toggle up (plan89-M1-TAB-WALK.json: after its own glide the switch rests 20 px
 * below the band's top edge, e.g. Developer Down 2 and Up 6, 8, 12, 14, Settings Up 9); plan 87 had read 10.
 */
const ROW_ABOVE_PX = 20;
const ROW_BELOW_PX = 92;

interface TabWalkOptions {
  tab: TabName;
  viewport: number;
  steam: SteamFocusScroll;
  /** Mount the plugin's root (default), or a bare wrapper: the tab as it is without the fix. */
  withRoot?: boolean;
  /**
   * What Steam scrolls into view when the ring lands: the control itself ("leaf", the default) or, for a toggle,
   * the whole row around it with its description ("row", as the Deck's toggles came to rest in plan87-M4).
   */
  steamTarget?: "leaf" | "row";
  /**
   * How the ring reaches the control: "steam" (Steam's own move, the default), "plain" (the tab's own helper calls
   * `el.focus()`, as Ollama's and Settings' Up and Down hops did) or "helper" (the same hops through
   * `focusInTabBody`, as they do now). A plain `focus()` scrolls the browser's way BEFORE its focus event, a control
   * wholly outside the padded band being put in the middle of the pane, which is where the Deck's M4 centred landings
   * (Terse mode, Use local knowledge base) and the 367 px Up jump came from.
   */
  focusVia?: "steam" | "plain" | "helper";
  /** Walk Down to the last control and back Up at once (the default); false leaves the walking to `press`. */
  autoWalk?: boolean;
  /** Give the tab body's root the stand-in animate() that draws page turns (see the header); off by default. */
  motion?: boolean;
}

/** One drawing the plugin started on the tab body's root: at which press, from where, and for how long. */
interface WalkDrawing {
  press: number;
  /** The drawing's start, in px (a glide's first `translateY`; 0 for a fade or a blur). */
  start: number;
  duration: number;
  easing: string;
}

interface Landing {
  press: number;
  stop: number;
  /** "side": a Left or Right onto a control on the same line (`beside`, then the stop the line starts with). */
  direction: "down" | "up" | "side";
  /** How far the pane moved at this press, plugin and Steam together. */
  moved: number;
  /** How much of `moved` was Steam's own scroll after the plugin had placed the pane: 0 when the plan's place stood. */
  steamMoved: number;
  /** Where the pane stands once the plugin and Steam are done. */
  scrollAfter: number;
  /** The control's top and bottom on the screen once the pane has settled (and any drawing is over). */
  top: number;
  bottom: number;
  /** With `motion`: the shift a drawing still drew when the press was read, after Steam's scroll (0: none). */
  drawn: number;
}

interface TabWalk {
  landings: Landing[];
  largestDown: number;
  largestUp: number;
  /** The heading's top, relative to the pane's top, the first time the first control had the ring, going down and coming back up. */
  headingTopAtFirstDown: number;
  headingTopAtFirstUp: number;
  /** Controls that were not wholly on screen when the ring was on them. */
  notVisible: number[];
  /** Landings that visited a stop already visited in the same leg. */
  repeated: number;
  scrollTop: () => number;
  /** One D-pad press that lands the ring on stop `i`, Steam's scroll after it; returns how far the pane moved. */
  press: (i: number, direction: "down" | "up") => number;
  /**
   * One Left or Right that lands the ring on control `k` of the line stop `i` starts (0 is stop `i` itself, 1 and on
   * its `beside` controls), Steam's scroll after it; returns how far the pane moved.
   */
  pressSideways: (i: number, k: number) => number;
  /** Put the ring on stop `i` right after a tap, which Steam's own scroll looks after; returns how far the pane moved. */
  tap: (i: number) => number;
  /** With `motion`: every drawing started, in order. */
  drawings: WalkDrawing[];
  /** With `motion`: the presses at which the plugin read a box or the pane's range while a drawing was still on. */
  readsWhileDrawn: number[];
  unmount: () => void;
}

function bareRect(top: number, height: number): DOMRect {
  return { top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

export function walkTab(opts: TabWalkOptions): TabWalk {
  const geometry = TAB_GEOMETRY[opts.tab];
  const body = (
    <>
      <div data-heading="" />
      {geometry.stops.map(([, height, name, shape], i) => {
        const button = <button key={i} className="Focusable" data-stop={i} aria-label={name} />;
        /* A wrapped button: Steam puts the ring on the Focusable around it, as on the Deck's voice rows. */
        const leaf =
          shape === "wrap" ? (
            <div key={i} className="Panel Focusable" data-wrap={i}>
              {button}
            </div>
          ) : (
            button
          );
        /* A toggle sits in a row of its own, a Focusable holding only it. */
        const line = (geometry.beside?.[i] ?? []).map((side, k) => (
          <button key={`${i}-${k}`} className="Focusable" data-beside={`${i}-${k + 1}`} aria-label={side} />
        ));
        if (line.length > 0) return [leaf, ...line];
        return opts.steamTarget === "row" && height === TOGGLE_HEIGHT ? (
          <div key={i} className="Panel Focusable" data-row={i}>
            {leaf}
          </div>
        ) : (
          leaf
        );
      })}
    </>
  );
  const Root = ({ children }: { children: React.ReactNode }) =>
    opts.withRoot === false ? <div>{children}</div> : <TabBodyFocusRoot id={opts.tab}>{children}</TabBodyFocusRoot>;
  /*
   * The browser's own focus(), as far as the walk needs: scroll the element in (unless told not to), then its
   * focus event. Installed before the root mounts so the root's hook wraps this, as it wraps the real one.
   */
  const realFocus = HTMLElement.prototype.focus;
  let nativeScroll: (el: HTMLElement) => void = () => {};
  if (opts.focusVia === "plain" || opts.focusVia === "helper") {
    HTMLElement.prototype.focus = function focus(this: HTMLElement, options?: FocusOptions) {
      if (!options?.preventScroll) nativeScroll(this);
      this.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    };
  }
  const view = render(
    <div className="Tabs_TabContentsScroll" data-pane="">
      <Root>{body}</Root>
    </div>,
  );
  const pane = view.container.querySelector<HTMLElement>("[data-pane]")!;
  const heading = pane.querySelector<HTMLElement>("[data-heading]")!;
  const stops = Array.from(pane.querySelectorAll<HTMLElement>("[data-stop]"));
  /* Whatever clear space the root puts above the first thing is read off its own element, not assumed. */
  const spacer = pane.querySelector<HTMLElement>("[data-bonsai-tab-body-inset]");
  const inset = spacer ? parseFloat(spacer.style.height) || 0 : 0;

  let scrollTop = 0;
  /* The page turn's drawing (`motion`): the shift every box is drawn with now, and who is reading. */
  let drawn = 0;
  let kitReading = false;
  const drawings: WalkDrawing[] = [];
  const readsWhileDrawn = new Set<number>();
  const landings: Landing[] = [];
  /** A read by the plugin (not by this kit's Steam, browser or recorder) while a drawing is on is noted by press. */
  const noteRead = () => {
    if (drawn !== 0 && !kitReading) readsWhileDrawn.add(landings.length);
  };
  const kitRead = <T,>(read: () => T): T => {
    kitReading = true;
    try {
      return read();
    } finally {
      kitReading = false;
    }
  };
  /* A root drawn lower reaches further down: the browser counts the moved box in the pane's range while it is drawn. */
  const scrollHeight = () => inset + geometry.contentHeight + Math.max(0, drawn);
  const maxScroll = () => Math.max(0, scrollHeight() - opts.viewport);
  Object.defineProperty(pane, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (v: number) => {
      scrollTop = Math.max(0, Math.min(maxScroll(), v));
    },
  });
  Object.defineProperty(pane, "scrollHeight", {
    configurable: true,
    get: () => {
      noteRead();
      return scrollHeight();
    },
  });
  Object.defineProperty(pane, "clientHeight", { configurable: true, value: opts.viewport });
  pane.getBoundingClientRect = () => bareRect(PANE_TOP, opts.viewport);
  const place = (el: HTMLElement, top: number, height: number) => {
    el.getBoundingClientRect = () => {
      noteRead();
      return bareRect(PANE_TOP + inset + top - scrollTop + drawn, height);
    };
  };
  const root = pane.querySelector<HTMLElement>("[data-bonsai-tab-body]");
  if (opts.motion && root) {
    let current: object | null = null;
    root.animate = ((keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const start = Number(/translateY\((-?[\d.]+)px\)/.exec(String(keyframes[0]?.transform ?? ""))?.[1] ?? 0);
      const drawing = {
        onfinish: null as (() => void) | null,
        oncancel: null as (() => void) | null,
        cancel: () => {
          if (current !== drawing) return;
          current = null;
          drawn = 0;
          /* The room the drawing added is gone: the browser pulls the pane back inside the true range. */
          scrollTop = Math.min(scrollTop, maxScroll());
          drawing.oncancel?.();
        },
      };
      current = drawing;
      drawn = start;
      drawings.push({ press: landings.length, start, duration: Number(options.duration), easing: String(options.easing) });
      return drawing as unknown as Animation;
    }) as unknown as HTMLElement["animate"];
  }
  place(heading, HEADING[0], HEADING[1]);
  stops.forEach((el, i) => place(el, geometry.stops[i]![0], geometry.stops[i]![1]));
  /** The element the ring lands on for stop `i`: its wrapper when it has one, else the stop. */
  const ringOn = (i: number): HTMLElement => pane.querySelector<HTMLElement>(`[data-wrap="${i}"]`) ?? stops[i]!;
  stops.forEach((_, i) => place(ringOn(i), geometry.stops[i]![0], geometry.stops[i]![1]));
  /** Control `k` of the line stop `i` starts: the stop itself, then the controls beside it, all at its height. */
  const onLine = (i: number, k: number): HTMLElement =>
    k === 0 ? ringOn(i) : pane.querySelector<HTMLElement>(`[data-beside="${i}-${k}"]`)!;
  for (const [i, sides] of Object.entries(geometry.beside ?? {})) {
    sides.forEach((_, k) => place(onLine(Number(i), k + 1), geometry.stops[Number(i)]![0], geometry.stops[Number(i)]![1]));
  }
  /** What Steam is looking at for stop `i`: the element the ring is on, or its row (which stops short of the next stop). */
  const steamElement = (i: number): HTMLElement => {
    const row = pane.querySelector<HTMLElement>(`[data-row="${i}"]`);
    if (!row) return ringOn(i);
    const [top] = geometry.stops[i]!;
    const nextTop = geometry.stops[i + 1]?.[0] ?? Infinity;
    place(row, top - ROW_ABOVE_PX, Math.min(ROW_BELOW_PX, nextTop - 6 - top) + ROW_ABOVE_PX);
    return row;
  };
  stops.forEach((_, i) => steamElement(i));

  /** Steam's own scroll-into-view for the control the ring just landed on (it sees the box as drawn). */
  const steamScrolls = (el: HTMLElement) => {
    const bandTop = PANE_TOP + STEAM_PAD_TOP;
    const bandBottom = PANE_TOP + opts.viewport - STEAM_PAD_BOTTOM;
    const r = kitRead(() => el.getBoundingClientRect());
    if (r.top >= bandTop - 0.5 && r.bottom <= bandBottom + 0.5) return;
    const overlaps = r.bottom > bandTop && r.top < bandBottom;
    if (opts.steam === "nearest" || (opts.steam === "centerIfHidden" && overlaps)) {
      pane.scrollTop += r.top < bandTop ? r.top - bandTop : r.bottom - bandBottom;
    } else {
      pane.scrollTop += r.top + r.height / 2 - (PANE_TOP + opts.viewport / 2);
    }
  };

  nativeScroll = (el) => {
    const bandTop = PANE_TOP + STEAM_PAD_TOP;
    const bandBottom = PANE_TOP + opts.viewport - STEAM_PAD_BOTTOM;
    const r = kitRead(() => el.getBoundingClientRect());
    if (r.top >= bandTop - 0.5 && r.bottom <= bandBottom + 0.5) return;
    if (r.bottom > bandTop && r.top < bandBottom) pane.scrollTop += r.top < bandTop ? r.top - bandTop : r.bottom - bandBottom;
    else pane.scrollTop += r.top + r.height / 2 - (PANE_TOP + opts.viewport / 2);
  };

  /** The heading's top relative to the pane's, once any drawing is over. */
  const headingTop = () => kitRead(() => heading.getBoundingClientRect().top) - drawn - PANE_TOP;
  const headingAtFirst: number[] = [];
  /** The pane's own `scroll` event, sent when the pane has moved since `from`, as the browser sends it at the next frame. */
  const scrolled = (from: number) => {
    if (scrollTop !== from) pane.dispatchEvent(new Event("scroll"));
  };
  const land = (i: number, direction: Landing["direction"], k = 0): number => {
    const el = onLine(i, k);
    const before = scrollTop;
    act(() => {
      if (opts.focusVia === "plain") el.focus();
      else if (opts.focusVia === "helper") focusInTabBody(el);
      else el.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
    });
    scrolled(before);
    const planned = scrollTop;
    steamScrolls(k === 0 ? steamElement(i) : el);
    scrolled(planned);
    const r = kitRead(() => el.getBoundingClientRect());
    const steamMoved = Math.abs(scrollTop - planned);
    landings.push({
      press: landings.length,
      stop: i,
      direction,
      moved: Math.abs(scrollTop - before),
      steamMoved,
      scrollAfter: scrollTop,
      top: r.top - drawn,
      bottom: r.bottom - drawn,
      drawn,
    });
    if (i === 0) headingAtFirst.push(headingTop());
    return scrollTop;
  };

  if (opts.autoWalk !== false) {
    for (let i = 0; i < stops.length; i++) land(i, "down");
    for (let i = stops.length - 1; i >= 0; i--) land(i, "up");
  }

  HTMLElement.prototype.focus = realFocus;

  const down = landings.filter((l) => l.direction === "down");
  const up = landings.filter((l) => l.direction === "up");
  return {
    landings,
    largestDown: Math.max(0, ...down.map((l) => l.moved)),
    largestUp: Math.max(0, ...up.map((l) => l.moved)),
    headingTopAtFirstDown: headingAtFirst[0]!,
    headingTopAtFirstUp: headingAtFirst[1]!,
    notVisible: landings.filter((l) => l.top < PANE_TOP - 0.5 || l.bottom > PANE_TOP + opts.viewport + 0.5).map((l) => l.press),
    repeated: [down, up].reduce((n, leg) => n + leg.length - new Set(leg.map((l) => l.stop)).size, 0),
    scrollTop: () => scrollTop,
    press: (i, direction) => {
      const before = scrollTop;
      land(i, direction);
      return Math.abs(scrollTop - before);
    },
    pressSideways: (i, k) => {
      const before = scrollTop;
      land(i, "side", k);
      return Math.abs(scrollTop - before);
    },
    tap: (i) => {
      const el = stops[i]!;
      const before = scrollTop;
      act(() => {
        el.dispatchEvent(new Event("pointerdown", { bubbles: true }));
        el.dispatchEvent(new FocusEvent("focusin", { bubbles: true }));
      });
      return scrollTop - before;
    },
    drawings,
    get readsWhileDrawn() {
      return Array.from(readsWhileDrawn);
    },
    unmount: () => view.unmount(),
  };
}

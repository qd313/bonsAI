/**
 * Title: The Search tab's stops and how the ring moves between them
 *
 * Purpose: Every control on the Search tab is a stop in one of the tab's rows (searchNav.ts holds the rule).
 * This hook keeps the stops: it hands each control the props that make it a stop (its own nav node, and the
 * four move handlers), remembers which element and nav node sits at which place, measures the rows at the
 * moment of a press, and moves the ring with Steam's own transfer (the stop's nav node `TakeFocus`), the
 * way every hop in this plugin that leaves a container has to. Up from the top row goes to the tab bar the
 * same way, and Down from the last row to the download bar's Cancel while that shows (downloads/JobBar.tsx), with the way back to the stop it left.
 *
 * Used for: SearchTab.tsx and the controls inside it.
 *
 * Solves: A text field is a container of its own for Steam, so a plain `focus()` from it onto a button (or
 * back) moves the page's focus while Steam's ring stays behind (AGENTS.md, "The Steam Deck focus graph").
 * Going through the nav node everywhere removes that whole class of bug and needs no page search. A stop drawn in
 * the same moment as the move (new matches arriving as the ring comes back from a closed note) may not have its
 * nav node yet: the move waits a few frames for it and never falls back to a plain `focus()`, which would leave
 * the ring on nothing.
 *
 * Does not: Draw anything, or decide what a press on a stop does; the controls supply that.
 */
import { useCallback, useEffect, useRef } from "react";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { leftAtEdge } from "../../shared/dpad/leftEdge";
import { searchMove, type SearchDirection, type SearchStopAt } from "./searchNav";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { takeJobBar } from "../downloads/JobBar";

/** How many frames a move waits for a stop that was drawn in the same moment to get its nav node (about 130 ms). */
export const NAV_WAIT_FRAMES = 8;

/** The next frame, or a short timer where the page has no frames; returns how to cancel it. */
function nextFrame(run: () => void): () => void {
  if (typeof window.requestAnimationFrame === "function") {
    const id = window.requestAnimationFrame(run);
    return () => window.cancelAnimationFrame(id);
  }
  const id = window.setTimeout(run, 16);
  return () => window.clearTimeout(id);
}

type Cell = { el: HTMLElement | null; nav: NavRefHolder };

/*
 * The way back off the download bar of the Search tab on screen now, kept outside the tab. The bar outlives the tab: the
 * panel can be closed and opened with the ring still on Cancel, so the bar holds only the row and column it came from,
 * and whichever tab is drawn then answers for them. (A way back that belonged to the first drawing found nothing after
 * a reopening, and the ring went to the tab's first stop, "All games".)
 */
let backFromBarOnScreen: (row: string, col: number) => boolean = () => false;

export type SearchStopProps = {
  /** `ownNav` is the control's own nav node holder, for a control that can move to another place (SearchStop). */
  ref: (el: HTMLElement | null, ownNav?: NavRefHolder) => void;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
  onMoveLeft: () => boolean;
  onMoveRight: () => boolean;
  navRef: NavRefHolder;
};

export type SearchNav = {
  /** The props that make a control the stop at `col` of the row named `row`. */
  stop: (row: string, col: number) => SearchStopProps;
  /** Steam's transfer onto that stop; true when the ring moved. */
  focusStop: (row: string, col: number) => boolean;
  /** True when Steam's ring is on that stop. */
  isOn: (row: string, col: number) => boolean;
  /** How many direction presses the tab has had: a caller that moves the ring later can tell the person moved it first. */
  moves: () => number;
};

/*
 * A move handler must never throw: on the Deck a throw hands the press back to Steam, which steps along its own
 * order (on the Deck, Down on a game button went to the next game). So a stop whose `ref` is not an
 * element (a `ref` on Steam's text field holds the component) is not measured and not focused, rather than called.
 */
const centerX = (el: HTMLElement): number | null => {
  if (typeof el.getBoundingClientRect !== "function") return null;
  const r = el.getBoundingClientRect();
  return r.width > 0 ? r.left + r.width / 2 : null;
};

/**
 * In: the rows' names top to bottom, as drawn right now (rows with no stop on screen are skipped), and
 * `enter(from, to)`: the place a row is entered at from another, by name, or null for the nearest in x.
 * Out: `stop(row, col)` for each control, and `focusStop` for landing the ring from code.
 * Can go wrong: a stop that is not drawn yet is skipped, not waited for; a caller that moves the ring
 * right after a state change does it in a layout effect, once the control exists. A stop that is drawn but
 * whose nav node Steam has not filled yet is waited for (NAV_WAIT_FRAMES); one that never gets it is left
 * alone and the ring stays where it was, unless it is the find box's input (plain focus, as before).
 */
export function useSearchNav(
  rowOrder: readonly string[],
  enter: (from: string, to: string) => number | null = () => null,
): SearchNav {
  const order = useRef(rowOrder);
  order.current = rowOrder;
  const enterAt = useRef(enter);
  enterAt.current = enter;
  const cells = useRef(new Map<string, Cell[]>());

  const cell = (row: string, col: number): Cell => {
    let list = cells.current.get(row);
    if (!list) cells.current.set(row, (list = []));
    return (list[col] ??= { el: null, nav: { current: null } });
  };

  /** The rows that have a stop on screen, top first, each as its drawn stops. */
  const live = useCallback((): Array<{ key: string; cells: Cell[] }> => {
    const out: Array<{ key: string; cells: Cell[] }> = [];
    for (const key of order.current) {
      const drawn = (cells.current.get(key) ?? []).filter((c) => c.el !== null);
      if (drawn.length > 0) out.push({ key, cells: drawn });
    }
    return out;
  }, []);

  /* The wait for one stop's nav node; a newer move, or the tab going away, ends it. */
  const waiting = useRef<(() => void) | null>(null);
  const stopWaiting = useCallback(() => {
    waiting.current?.();
    waiting.current = null;
  }, []);
  useEffect(() => stopWaiting, [stopWaiting]);

  /**
   * Steam's transfer onto the stop. Every stop here is a Focusable of its own, so the ring crosses a
   * container on every hop and a plain `focus()` would move the page's focus while Steam's ring stayed
   * behind and then cleared; there is no hop in this tab that stays inside one container, so there is no plain
   * focus. A stop drawn in this same moment may not have its nav node yet: wait for it a few frames. If it never
   * comes, leave the ring where it is (a dead press is better than a lost ring) - except for a text field, whose
   * node Decky may never fill: that one gets the plain focus. True only
   * when the ring moved now; a move that is still waiting reports false.
   */
  const hop = useCallback(
    (target: Cell): boolean => {
      stopWaiting();
      if (takeHolderFocus(target.nav)) return true;
      if (target.el === null) return false;
      let left = NAV_WAIT_FRAMES;
      const look = () => {
        waiting.current = null;
        if (target.el === null || takeHolderFocus(target.nav)) return;
        if (--left > 0) waiting.current = nextFrame(look);
        else if (target.el.tagName === "INPUT") target.el.focus();
      };
      waiting.current = nextFrame(look);
      return false;
    },
    [stopWaiting],
  );

  /**
   * Up or B on the download bar's Cancel, after Down from the last row: Steam's transfer back onto the stop the ring
   * left, or, when that stop is no longer drawn (the notes narrowed by a game picked meanwhile), onto the same place
   * in the tab's last row as it is now. True when the ring landed; false sends the bar on to the tab's first stop.
   */
  const backFromBar = useCallback(
    (row: string, col: number): boolean => {
      const left = cells.current.get(row)?.[col];
      if (left?.el && takeHolderFocus(left.nav)) return true;
      const rows = live();
      const end = rows[rows.length - 1];
      const target = end?.cells[Math.min(col, end.cells.length - 1)];
      return target ? takeHolderFocus(target.nav) : false;
    },
    [live],
  );
  useEffect(() => {
    backFromBarOnScreen = backFromBar;
    return () => {
      if (backFromBarOnScreen === backFromBar) backFromBarOnScreen = () => false;
    };
  }, [backFromBar]);

  const pressCount = useRef(0);
  const press = useCallback(
    (row: string, col: number, direction: SearchDirection): boolean => {
      stopWaiting();
      pressCount.current += 1;
      const rows = live();
      const at: SearchStopAt = { row: rows.findIndex((r) => r.key === row), col };
      if (at.row < 0) return false;
      const centers = (r: number): number[] | null => {
        const xs = rows[r]!.cells.map((c) => centerX(c.el!));
        return xs.every((x): x is number => x !== null) ? xs : null;
      };
      const move = searchMove(
        rows.map((r) => r.cells.length),
        at,
        direction,
        centers,
        (from, to) => enterAt.current(rows[from]!.key, rows[to]!.key),
      );
      /* A row's start is a dead end for Left: two in a row hold, the third goes to Steam's menu (leftEdge.ts). */
      if (move === "hold" && direction === "left") return leftAtEdge("search-row");
      /* Down from the last row: on to the download bar's Cancel while it shows, with the way back to
         this stop, else hold still. */
      if (move === "hold" && direction === "down") return takeJobBar(() => backFromBarOnScreen(row, col)) || true;
      if (move === "hold") return true;
      if (move === "leave") return takeNavFocus("tab-bar");
      return hop(rows[move.row]!.cells[move.col]!) || true;
    },
    [live, hop, stopWaiting],
  );

  const stop = useCallback(
    (row: string, col: number): SearchStopProps => {
      const c = cell(row, col);
      return {
        /* The nav node is never cleared here: Steam fills a control's `navRef` once, when it is drawn, and the find
           box's `ref` is called again on every redraw (null, then the input), so clearing on null threw the box's node
           away and Down from the game chips went nowhere. For the same reason a control that moves to another place
           brings its own holder along: this place's holder has the node of the control that stood here before. */
        ref: (el, ownNav) => {
          c.el = el;
          if (el && ownNav) c.nav = ownNav;
        },
        navRef: c.nav,
        onMoveUp: () => press(row, col, "up"),
        onMoveDown: () => press(row, col, "down"),
        onMoveLeft: () => press(row, col, "left"),
        onMoveRight: () => press(row, col, "right"),
      };
    },
    [press],
  );

  const focusStop = useCallback(
    (row: string, col: number): boolean => {
      const c = cells.current.get(row)?.[col];
      return c ? hop(c) : false;
    },
    [hop],
  );

  const isOn = useCallback((row: string, col: number): boolean => {
    const el = cells.current.get(row)?.[col]?.el;
    const owner = uiGamepadFocusElement();
    return Boolean(el && owner && el.contains(owner));
  }, []);
  const moves = useCallback(() => pressCount.current, []);

  return { stop, focusStop, isOn, moves };
}

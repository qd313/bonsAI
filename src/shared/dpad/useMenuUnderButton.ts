/**
 * Title: A small menu that opens at its button: placed first, then the highlight
 * Purpose: What bonsAI's three pop-up menus share. The menu stays hidden until its height is known, then it is placed, and
 *          only then the highlight goes to the row it opens on. Every step of the highlight is Steam's own transfer.
 * Used for: The mode menu and the paperclip's menu beside the question box, and the Accent intensity menu in Settings.
 * Solves: Two ways the highlight stayed behind on the button. A browser ignores focus() on a hidden row, so a row asked
 *         for before the menu had its height was never reached. And while the panel's page lacks the browser's focus (Quick
 *         Access closed and opened again, a game running) a plain focus() moves nothing, so the menu could not be used at
 *         all, and the press that asked for the row was swallowed (workshop:test-evidence/plan118-B0-LOST-MENUS.json).
 * Does not: Draw the menu, pick a row, or give the highlight back to the button: each menu does that. The rows' Up and
 *           Down are menuRowMoves.ts, handed `rows` from here.
 * How it works:
 * 1. `rows` holds one entry per row. The menu fills `el` with the row's element and passes `nav` as its `navRef`; Steam
 *    puts its own handle in there. `focus()` is Steam's transfer, or a plain focus while Steam has no handle yet.
 * 2. While the menu is open `place` is asked at once and then every frame until it gives a position; one more frame after
 *    the first answer measures again.
 * 3. A frame after the position is known the start row gets the highlight. Without the browser's focus only the transfer
 *    counts, so it is asked again for a few frames if Steam's handle is late.
 * 4. Escape closes the menu (a keyboard on the desktop).
 */
import { useLayoutEffect, useRef, useState } from "react";

import { takeHolderFocus } from "./chatTranscriptNavHelpers";
import type { NavRefHolder } from "./navFocusRegistry";
import { uiWindowMissingFocus } from "./uiDocument";

export type MenuRow = {
  /** The row's `navRef`: Steam's own handle on the row. */
  nav: NavRefHolder;
  el: HTMLElement | null;
  /** Put the highlight on the row. False when it cannot have moved: no handle, and a page without the browser's focus. */
  focus: () => boolean;
};

/** How many frames the start row is asked for again while Steam has not filled its handle. */
const LATE_HANDLE_FRAMES = 20;

function makeRow(beforeFocus: { current: ((row: HTMLElement) => void) | undefined }): MenuRow {
  const row: MenuRow = {
    nav: { current: null },
    el: null,
    focus: () => {
      if (row.el) beforeFocus.current?.(row.el);
      if (takeHolderFocus(row.nav)) return true;
      row.el?.focus({ preventScroll: true });
      return uiWindowMissingFocus() === null;
    },
  };
  return row;
}

export type MenuUnderButtonArgs<Position> = {
  open: boolean;
  rowCount: number;
  /** The row the menu opens on: the choice that is set, else the first that can be used. */
  startRow: number;
  /** Where the menu goes, worked out from its surface; null while that cannot be known (its height still reads 0). */
  place: (surface: HTMLElement) => Position | null;
  onRequestClose: () => void;
  /** Run with a row's element just before the highlight goes there: a tab's menu brings the row into view with it. */
  beforeFocus?: (row: HTMLElement) => void;
};

/**
 * In: MenuUnderButtonArgs.
 * Out: the rows, the ref for the menu's surface, and its position (null: not placed yet, keep the menu hidden).
 * Can go wrong: a surface that never gets a height keeps the menu hidden and the highlight on the button.
 */
export function useMenuUnderButton<Position>(args: MenuUnderButtonArgs<Position>) {
  const { open, rowCount, onRequestClose } = args;
  /* The place, the start row and the row's preparation may be new at every draw: read when they are needed. */
  const latest = useRef(args);
  latest.current = args;
  const beforeFocus = useRef(args.beforeFocus);
  beforeFocus.current = args.beforeFocus;
  const [rows] = useState(() => Array.from({ length: rowCount }, () => makeRow(beforeFocus)));
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const [position, setPosition] = useState<Position | null>(null);

  useLayoutEffect(() => {
    if (!open) {
      setPosition(null);
      return;
    }
    const measure = (): boolean => {
      const next = surfaceRef.current ? latest.current.place(surfaceRef.current) : null;
      if (next !== null) setPosition(next);
      return next !== null;
    };
    let id = 0;
    const measureNextFrame = () => {
      id = requestAnimationFrame(() => {
        if (!measure()) measureNextFrame();
      });
    };
    measure();
    measureNextFrame();
    return () => cancelAnimationFrame(id);
  }, [open]);

  const placed = open && position !== null;
  useLayoutEffect(() => {
    if (!placed) return;
    let id = 0;
    const ask = (triesLeft: number) => {
      id = requestAnimationFrame(() => {
        if (!rows[latest.current.startRow]?.focus() && triesLeft > 0) ask(triesLeft - 1);
      });
    };
    ask(LATE_HANDLE_FRAMES);
    return () => cancelAnimationFrame(id);
  }, [placed, rows]);

  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      onRequestClose();
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onRequestClose]);

  return { rows, surfaceRef, position };
}

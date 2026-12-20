/**
 * Title: The four moves of a popup menu row
 * Purpose: Pins what menuRowMoves gives one row: Down and Up step to the next row and back, Down on the last row holds
 *          still, Up from the first row hands the ring back through the caller's function, and Left and Right do nothing.
 * Used for: menuRowMoves.ts.
 * Solves: The three popup menus rely on these four moves; popupMenuKeys.recorded.test.tsx checks the menus end to end, and
 *         this checks the piece on its own, including a row list that has not been filled in.
 * Does not: Draw a menu or check what A and B do.
 */
import { describe, expect, it, vi } from "vitest";
import { menuRowMoves } from "./menuRowMoves";

function rows(count: number) {
  const focus = Array.from({ length: count }, () => vi.fn());
  return { focus, refs: { current: focus.map((f) => ({ focus: f })) } };
}

describe("menuRowMoves", () => {
  it("Down gives the ring to the row below, and holds still on the last row", () => {
    const { focus, refs } = rows(3);
    const leave = vi.fn();
    expect(menuRowMoves(0, 3, refs, leave).onMoveDown()).toBe(true);
    expect(menuRowMoves(1, 3, refs, leave).onMoveDown()).toBe(true);
    expect(menuRowMoves(2, 3, refs, leave).onMoveDown()).toBe(true);
    expect(focus.map((f) => f.mock.calls.length)).toEqual([0, 1, 1]);
    expect(leave).not.toHaveBeenCalled();
  });

  it("Up gives the ring to the row above, and from the first row leaves the menu instead", () => {
    const { focus, refs } = rows(3);
    const leave = vi.fn();
    expect(menuRowMoves(2, 3, refs, leave).onMoveUp()).toBe(true);
    expect(menuRowMoves(1, 3, refs, leave).onMoveUp()).toBe(true);
    expect(focus.map((f) => f.mock.calls.length)).toEqual([1, 1, 0]);
    expect(leave).not.toHaveBeenCalled();
    expect(menuRowMoves(0, 3, refs, leave).onMoveUp()).toBe(true);
    expect(leave).toHaveBeenCalledTimes(1);
    expect(focus.map((f) => f.mock.calls.length)).toEqual([1, 1, 0]);
  });

  it("Left and Right do nothing and say they handled the press", () => {
    const { focus, refs } = rows(2);
    const leave = vi.fn();
    const moves = menuRowMoves(1, 2, refs, leave);
    expect(moves.onMoveLeft()).toBe(true);
    expect(moves.onMoveRight()).toBe(true);
    expect(focus[0]).not.toHaveBeenCalled();
    expect(focus[1]).not.toHaveBeenCalled();
    expect(leave).not.toHaveBeenCalled();
  });

  it("reads the row list when a key is pressed, so a row filled in after the first draw is found", () => {
    const refs: { current: ({ focus: () => void } | null)[] } = { current: [] };
    const moves = menuRowMoves(0, 2, refs, vi.fn());
    expect(moves.onMoveDown()).toBe(true);
    const next = vi.fn();
    refs.current = [null, { focus: next }];
    expect(moves.onMoveDown()).toBe(true);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

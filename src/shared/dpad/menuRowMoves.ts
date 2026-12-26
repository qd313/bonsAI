/**
 * Title: The four D-pad moves of a popup menu row
 * Purpose: A popup menu is a short list of rows, each one a stop of its own that Steam's focus ring can sit on. This
 *          file gives one row its four moves. Down goes to the row below and holds still on the last row. Up goes to
 *          the row above, and from the first row it closes the menu and hands the ring back to the button that opened
 *          it. Left and Right do nothing, so the ring never slips out sideways into whatever is beside the menu.
 * Used for: The mode menu and the paperclip's menu beside the Ask bar, and the accent menu in the Settings tab.
 * Solves: Those three menus each carried a copy of these four handlers, and the copies had to stay the same by hand.
 * Gotchas: One of its three users, the paperclip's menu, puts these handlers on a Decky button, where they are in doubt:
 *          Left was measured to run there, Up and Down never were.
 * Does not: Handle A or B, or a tap. Those differ from menu to menu (the paperclip's rows can be greyed out, the accent
 *           rows have a second activate handler), so each menu keeps its own.
 */

/** What a row needs to be given the ring: a plain focus call, or the mode menu's own, which is Steam's transfer. */
type RowRef = { focus: () => void } | null;

export type MenuRowMoves = {
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
  onMoveLeft: () => boolean;
  onMoveRight: () => boolean;
};

/**
 * The four moves for the row at `index` of `rowCount`. `rowRefs` is the menu's own list of its rows, read when a key is
 * pressed, not when the row is drawn. `leaveMenu` is what Up from the first row does: close the menu and hand the ring
 * back to the button that opened it. Every move says it handled the press, so Steam never also acts on it.
 */
export function menuRowMoves(
  index: number,
  rowCount: number,
  rowRefs: { readonly current: readonly RowRef[] },
  leaveMenu: () => void,
): MenuRowMoves {
  return {
    onMoveUp: () => {
      if (index === 0) {
        leaveMenu();
        return true;
      }
      rowRefs.current[index - 1]?.focus();
      return true;
    },
    onMoveDown: () => {
      if (index === rowCount - 1) return true;
      rowRefs.current[index + 1]?.focus();
      return true;
    },
    onMoveLeft: () => true,
    onMoveRight: () => true,
  };
}

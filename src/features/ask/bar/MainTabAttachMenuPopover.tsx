/**
 * Title: The attach menu
 *
 * Purpose: The small pop-up list that opens when someone taps the paperclip
 * next to the Ask bar. It offers two things: close the menu and take a new
 * screenshot, or attach a screenshot already on the system. It draws itself
 * just above the paperclip, and once it is placed the D-pad ring goes onto its first row,
 * skipping whichever one is greyed out (useMenuUnderButton.ts).
 *
 * Used for: The unified Ask bar, wherever the paperclip sits, on both the
 * Steam Deck and desktop.
 *
 * Solves: Like the mode menu next to it, this has to float in exactly the
 * right spot above a small icon inside a cramped row, so it is its own
 * small popover, positioned by reading the paperclip's own on-screen
 * position rather than relying on Steam's own menu placement. The Ask row is
 * the last thing in the panel, so there is no room under it: opened downward,
 * the menu would be out of sight whenever the answer was scrolled to its middle
 * (seen on the Deck).
 *
 * Does not: Take the screenshot or open the screenshot browser itself, and
 * does not talk to the backend at all. It only reports which of the two
 * actions was picked; the caller does the actual work.
 *
 * Gotchas: Each row is a Focusable with its own nav node, not a Decky Button: a Button does not forward Up and
 * Down, and Steam's own transfer moves the ring even while the panel's page lacks the browser's focus
 * (docs/focus-graph.md, rules 3 and 21). A greyed row stays a stop, and A or a tap on it does nothing.
 */
import React, { useLayoutEffect } from "react";
import { Focusable } from "@decky/ui";
import {
  ASK_LABEL_COLOR,
  ASK_LABEL_COLOR_50,
  DECK_MENU_FONT_PX,
  DECK_MENU_GAP_PX,
  DECK_MENU_PANEL_BG,
  DECK_MENU_ROW_PAD_X_PX,
  DECK_MENU_ROW_PAD_Y_PX,
} from "../../../shared/constants";
import { textPx } from "../../../styles/textPx";
import { menuRowMoves } from "../../../shared/dpad/menuRowMoves";
import { elementHasGamepadFocus } from "../../../shared/dpad/uiDocument";
import { useMenuUnderButton, type MenuRow } from "../../../shared/dpad/useMenuUnderButton";

export type AttachMenuActionId = "take_screenshot" | "browse_recent";

export type MainTabAttachMenuPopoverProps = {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  hostRef: React.RefObject<HTMLElement | null>;
  /** Filled with the row the menu opens on, for Down on the paperclip while the menu is open. */
  startRowRef: React.MutableRefObject<MenuRow | null>;
  onSelect: (action: AttachMenuActionId) => void;
  onRequestClose: () => void;
  onFocusPaperclip: () => boolean;
  takeScreenshotDisabled?: boolean;
  browseDisabled?: boolean;
};

const ATTACH_MENU_ITEMS: { id: AttachMenuActionId; label: string }[] = [
  { id: "take_screenshot", label: "Close menu & take screenshot" },
  { id: "browse_recent", label: "Attach recent screenshot" },
];

/** Wider than default ask-mode menu — attach action labels need more room. */
const ATTACH_MENU_PANEL_MIN_WIDTH_PX = 168;

type MenuPosition = {
  left: number;
  top: number;
  minWidth: number;
};

/**
 * Inline attach menu above the paperclip — host-relative absolute positioning (no portal).
 */
export function MainTabAttachMenuPopover(props: MainTabAttachMenuPopoverProps) {
  const {
    open,
    anchorRef,
    hostRef,
    startRowRef,
    onSelect,
    onRequestClose,
    onFocusPaperclip,
    takeScreenshotDisabled = false,
    browseDisabled = false,
  } = props;

  /** Up from the first row and B both close the menu and give the ring back to the paperclip. */
  const handRingBack = () => {
    onRequestClose();
    onFocusPaperclip();
  };

  const isItemDisabled = (id: AttachMenuActionId) =>
    id === "take_screenshot" ? takeScreenshotDisabled : browseDisabled;

  const place = (surface: HTMLElement): MenuPosition | null => {
    const a = anchorRef.current?.getBoundingClientRect();
    const h = hostRef.current?.getBoundingClientRect();
    if (!a || !h || surface.offsetHeight === 0) return null;
    return {
      left: Math.max(0, a.left - h.left),
      top: a.top - h.top - surface.offsetHeight - DECK_MENU_GAP_PX, // upward, like the mode menu: negative, over the box
      minWidth: Math.max(ATTACH_MENU_PANEL_MIN_WIDTH_PX, a.width, surface.offsetWidth),
    };
  };
  const firstUsable = ATTACH_MENU_ITEMS.findIndex((item) => !isItemDisabled(item.id));
  const startRow = Math.max(0, firstUsable);
  const { rows, surfaceRef, position: menuPos } = useMenuUnderButton({
    open, rowCount: ATTACH_MENU_ITEMS.length, startRow, place, onRequestClose,
  });
  startRowRef.current = rows[startRow]!;

  /* A row greyed while the menu is open (a screenshot being taken): the ring moves only off that row, and only if another
     can be used. */
  useLayoutEffect(() => {
    if (!open || firstUsable < 0) return;
    const id = requestAnimationFrame(() => {
      const on = rows.findIndex((row) => elementHasGamepadFocus(row.el));
      if (on >= 0 && isItemDisabled(ATTACH_MENU_ITEMS[on]!.id)) rows[firstUsable]!.focus();
    });
    return () => cancelAnimationFrame(id);
  }, [open, takeScreenshotDisabled, browseDisabled]);

  if (!open) return null;

  return (
    <div
      className="bonsai-attach-menu bonsai-attach-menu-floater"
      style={{
        position: "absolute",
        left: menuPos?.left ?? 0,
        top: menuPos?.top ?? 0,
        right: "auto",
        minWidth: menuPos?.minWidth ?? ATTACH_MENU_PANEL_MIN_WIDTH_PX,
        width: "max-content",
        zIndex: 200,
        pointerEvents: "auto",
        isolation: "isolate",
        boxSizing: "border-box",
        visibility: menuPos ? "visible" : "hidden",
      }}
    >
      <div
        ref={surfaceRef}
        className="bonsai-attach-menu-surface"
        style={{
          backgroundColor: DECK_MENU_PANEL_BG,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 6,
          boxShadow: "0 8px 22px rgba(0,0,0,0.55)",
          boxSizing: "border-box",
          overflow: "hidden",
          mixBlendMode: "normal",
          /* The stylesheet draws the rows' own padding from these (section-8.ts). */
          ["--bonsai-attach-menu-pad-x" as string]: `${DECK_MENU_ROW_PAD_X_PX}px`,
          ["--bonsai-attach-menu-pad-y" as string]: `${DECK_MENU_ROW_PAD_Y_PX}px`,
        }}
      >
        <div
          className="bonsai-attach-menu-list"
          role="menu"
          aria-label="Attach screenshot to Ask"
          style={{
            width: "100%",
            margin: 0,
            padding: 0,
            backgroundColor: DECK_MENU_PANEL_BG,
            display: "flex",
            flexDirection: "column",
            gap: 0,
            boxSizing: "border-box",
          }}
        >
          {ATTACH_MENU_ITEMS.map((item, i) => {
            const disabled = isItemDisabled(item.id);
            return (
              <Focusable
                key={item.id}
                role="menuitem"
                aria-disabled={disabled || undefined}
                className="bonsai-attach-menu-item"
                ref={(el: HTMLElement | null) => {
                  rows[i]!.el = el;
                }}
                {...({
                  navRef: rows[i]!.nav,
                  ...menuRowMoves(i, rows.length, { current: rows }, handRingBack),
                  onOKButton: (evt: { stopPropagation: () => void }) => {
                    if (disabled) return;
                    evt.stopPropagation();
                    onSelect(item.id);
                    onRequestClose();
                  },
                  onCancelButton: () => {
                    handRingBack();
                    return true;
                  },
                } as Record<string, unknown>)}
                onClick={() => {
                  if (disabled) return;
                  onSelect(item.id);
                  onRequestClose();
                }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "flex-start",
                  width: "100%",
                  minHeight: 0,
                  margin: 0,
                  padding: `${DECK_MENU_ROW_PAD_Y_PX}px ${DECK_MENU_ROW_PAD_X_PX}px`,
                  fontSize: textPx(DECK_MENU_FONT_PX),
                  fontWeight: 500,
                  lineHeight: 1.5,
                  borderRadius: 0,
                  border: "none",
                  backgroundColor: DECK_MENU_PANEL_BG,
                  /* A row that cannot be used fades its words only: fading the row would fade its highlight too. */
                  color: disabled ? ASK_LABEL_COLOR_50 : ASK_LABEL_COLOR,
                  cursor: disabled ? "default" : "pointer",
                  boxSizing: "border-box",
                  textAlign: "left",
                }}
              >
                {item.label}
              </Focusable>
            );
          })}
        </div>
      </div>
    </div>
  );
}

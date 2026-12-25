/**
 * Title: The Auto / Speed / Strategy / Expert menu
 *
 * Purpose: The small pop-up list that opens when someone taps the mode chip
 * next to the Ask bar, letting them pick how the AI should answer: Auto
 * (bonsAI picks for each question), Speed, Strategy, or Expert.
 * It draws itself just above that chip, sized to fit
 * its own text, and once it is placed it puts the D-pad ring on the row that is chosen now.
 *
 * Used for: The unified Ask bar, wherever the mode chip lives, on both the
 * Steam Deck and desktop.
 *
 * Solves: This menu has to float above everything else and land in exactly
 * the right spot next to a chip that itself sits inside a cramped icon row.
 * Keeping it as its own small popover, positioned by reading the chip's own
 * on-screen position, means it never has to squeeze inside that row or rely
 * on Steam's own menu positioning, which did not fit reliably.
 *
 * Does not: Remember the chosen mode, or send anything to the AI. It only
 * reports back which mode was picked; the caller decides what to do with
 * that and where the choice is saved.
 *
 * Gotchas: The math that places the menu is worked out by hand from the
 * chip's and the menu's own on-screen positions, rather than left to the
 * browser. The menu opens upward, above the chip, so its vertical position
 * can come out negative relative to its container — that is intentional and
 * must not be clamped to zero: an earlier version did clamp it, and the menu
 * ended up drawn overlapping the text box instead of floating above the
 * chip. Each row is a Focusable with its own nav node, not a Decky Button: a Button does not
 * forward Up and Down, and Steam's own transfer moves the ring even while the panel's page
 * lacks the browser's focus (docs/focus-graph.md, rules 3 and 21).
 */
import React, { useLayoutEffect, useRef, useState } from "react";
import { Focusable } from "@decky/ui";
import { ASK_LABEL_COLOR, DECK_MENU_FONT_PX, DECK_MENU_GAP_PX, DECK_MENU_PANEL_BG, DECK_MENU_PANEL_MIN_WIDTH_PX, DECK_MENU_ROW_PAD_X_PX, DECK_MENU_ROW_PAD_Y_PX, DECK_MENU_ROW_SELECTED_BG } from "../../../shared/constants";
import { ASK_MODE_LABELS, ASK_MODE_MENU_IDS, type AskModeChoice } from "./askMode";
import { textPx } from "../../../styles/textPx";
import { takeHolderFocus } from "../../../shared/dpad/chatTranscriptNavHelpers";
import { menuRowMoves } from "../../../shared/dpad/menuRowMoves";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

/** One row as the D-pad moves need it: `focus()` is Steam's transfer onto the row, a plain focus only if Steam has no node yet. */
export type MenuRow = { focus: () => void };

function makeRow() {
  const nav: NavRefHolder = { current: null };
  const row = {
    nav,
    el: null as HTMLElement | null,
    focus: () => {
      if (!takeHolderFocus(nav)) row.el?.focus();
    },
  };
  return row;
}

export type MainTabAskModeMenuPopoverProps = {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  hostRef: React.RefObject<HTMLElement | null>;
  /** Filled with the chosen row, for Down on the mode button while the menu is open. */
  currentRowRef: React.MutableRefObject<MenuRow | null>;
  selectedId: AskModeChoice;
  onSelect: (mode: AskModeChoice) => void;
  onRequestClose: () => void;
  onFocusModeChip: () => boolean;
};

type MenuPosition = {
  left: number;
  top: number;
  minWidth: number;
};

/**
 * Painted on the unified input host (not inside the 24px icon strip) with explicit left/top
 * from the mode chip rect — avoids QAM focus-graph scatter and wrong containing blocks.
 */
export function MainTabAskModeMenuPopover(props: MainTabAskModeMenuPopoverProps) {
  const {
    open,
    anchorRef,
    hostRef,
    currentRowRef,
    selectedId,
    onSelect,
    onRequestClose,
    onFocusModeChip,
  } = props;

  const [rows] = useState(() => ASK_MODE_MENU_IDS.map(makeRow));
  const currentRow = rows[ASK_MODE_MENU_IDS.indexOf(selectedId)] ?? rows[0]!;
  currentRowRef.current = currentRow;
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);

  /** Up from the first row and B both close the menu and give the ring back to the mode chip. */
  const handRingBack = () => {
    onRequestClose();
    onFocusModeChip();
  };

  useLayoutEffect(() => {
    if (!open) {
      setMenuPos(null);
      return;
    }
    /**
     * Absolute within the unified-input host (portal-to-body did not render inside the QAM
     * overlay). left/top are host-relative; the host gets overflow:visible while open.
     */
    const measure = (): boolean => {
      const anchor = anchorRef.current;
      const host = hostRef.current;
      const surface = surfaceRef.current;
      if (!anchor || !host) return false;
      const a = anchor.getBoundingClientRect();
      const h = host.getBoundingClientRect();
      const menuW = Math.max(DECK_MENU_PANEL_MIN_WIDTH_PX, a.width, surface?.offsetWidth ?? 0);
      const menuH = surface?.offsetHeight ?? 0;
      /* Stay hidden until the surface has a height, otherwise the first paint lands at the wrong top for one frame. */
      if (menuH === 0) return false;
      const nextPos: MenuPosition = {
        left: Math.max(0, a.right - h.left - menuW),
        /*
         * No lower clamp: the menu opens ABOVE the chip, i.e. above the host top → negative
         * host-relative top. A Math.max(0, …) clamp would pin a 108px menu inside a ~70px
         * host, overlapping the text area and sliding under the Ask row (shown by a geometry log).
         */
        top: a.top - h.top - menuH - DECK_MENU_GAP_PX,
        minWidth: menuW,
      };
      setMenuPos(nextPos);
      return true;
    };
    /* Measured once more after the first frame, and then every frame until there is a height. */
    let id = 0;
    const measureNextFrame = () => {
      id = requestAnimationFrame(() => {
        if (!measure()) measureNextFrame();
      });
    };
    measure();
    measureNextFrame();
    return () => cancelAnimationFrame(id);
  }, [open, anchorRef, hostRef]);

  /* The ring goes to the chosen row only once the menu is placed: a browser ignores focus() on a hidden row. */
  const placed = open && menuPos !== null;
  useLayoutEffect(() => {
    if (!placed) return;
    const id = requestAnimationFrame(() => currentRowRef.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [placed, currentRowRef]);

  useLayoutEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onRequestClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [open, onRequestClose]);

  if (!open) return null;

  return (
    <div
      className="bonsai-ask-mode-menu bonsai-ask-mode-menu-floater"
      style={{
        position: "absolute",
        left: menuPos?.left ?? 0,
        top: menuPos?.top ?? 0,
        right: "auto",
        minWidth: menuPos?.minWidth ?? DECK_MENU_PANEL_MIN_WIDTH_PX,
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
        className="bonsai-ask-mode-menu-surface"
        style={{
          backgroundColor: DECK_MENU_PANEL_BG,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 6,
          boxShadow: "0 8px 22px rgba(0,0,0,0.55)",
          boxSizing: "border-box",
          overflow: "hidden",
          mixBlendMode: "normal",
        }}
      >
        <div
          className="bonsai-ask-mode-menu-list"
          role="menu"
          aria-label="Inference mode"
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
          {ASK_MODE_MENU_IDS.map((id, i) => {
            const isSelected = selectedId === id;
            return (
              <Focusable
                key={id}
                role="menuitem"
                className={
                  "bonsai-ask-mode-menu-item-btn bonsai-ask-mode-menu-item" +
                  (isSelected ? " bonsai-ask-mode-menu-item--selected" : "")
                }
                ref={(el: HTMLElement | null) => {
                  rows[i]!.el = el;
                }}
                {...({
                  navRef: rows[i]!.nav,
                  ...menuRowMoves(i, rows.length, { current: rows }, handRingBack),
                  onOKButton: (evt: { stopPropagation: () => void }) => {
                    evt.stopPropagation();
                    onSelect(id);
                    onRequestClose();
                    onFocusModeChip();
                  },
                  onCancelButton: () => {
                    handRingBack();
                    return true;
                  },
                } as Record<string, unknown>)}
                onClick={() => {
                  onSelect(id);
                  onRequestClose();
                  onFocusModeChip();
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
                  fontWeight: isSelected ? 700 : 500,
                  fontVariant: "small-caps",
                  textTransform: "lowercase",
                  letterSpacing: "0.03em",
                  lineHeight: 1.5,
                  borderRadius: 0,
                  border: "none",
                  backgroundColor: isSelected ? DECK_MENU_ROW_SELECTED_BG : DECK_MENU_PANEL_BG,
                  color: ASK_LABEL_COLOR,
                  cursor: "pointer",
                  boxSizing: "border-box",
                  textAlign: "left",
                }}
              >
                {ASK_MODE_LABELS[id].toLowerCase()}
              </Focusable>
            );
          })}
        </div>
      </div>
    </div>
  );
}

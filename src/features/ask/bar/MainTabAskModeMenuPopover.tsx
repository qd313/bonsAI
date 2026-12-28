/**
 * Title: The Auto / Quick menu
 *
 * Purpose: The small pop-up list that opens when someone taps the mode chip
 * next to the Ask bar, letting them pick how the AI should answer: Auto or
 * Quick, each with a sentence under it that says what you get. Deep stands under them in gray: it is
 * still being worked on, so it is words only, no stop for the D-pad and nothing to press.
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
 * Does not: Remember the choice, or send anything to the AI. It only
 * reports back which one was picked; the caller decides what to do with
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
import React from "react";
import { Focusable } from "@decky/ui";
import { ASK_LABEL_COLOR_50, DECK_MENU_FONT_PX, DECK_MENU_GAP_PX, DECK_MENU_PANEL_BG } from "../../../shared/constants";
import { ANSWER_CONTROL_OPTIONS, type AnswerControl } from "../../settings/bonsaiSettingsSchema";
import { ANSWER_CONTROL_LABELS, ANSWER_CONTROL_SAYS } from "./answerControlLook";
import { textPx } from "../../../styles/textPx";
import { menuRowMoves } from "../../../shared/dpad/menuRowMoves";
import { useMenuUnderButton, type MenuRow } from "../../../shared/dpad/useMenuUnderButton";

export type MainTabAskModeMenuPopoverProps = {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  hostRef: React.RefObject<HTMLElement | null>;
  /** Filled with the chosen row, for Down on the mode button while the menu is open. */
  currentRowRef: React.MutableRefObject<MenuRow | null>;
  selectedId: AnswerControl;
  onSelect: (choice: AnswerControl) => void;
  onRequestClose: () => void;
  onFocusModeChip: () => boolean;
};

type MenuPosition = {
  left: number;
  top: number;
};

/** The menu's width on Text size Normal. It grows and shrinks with the words, so they break the same way. */
const MENU_WIDTH_PX = 206;
/** The chosen row's fill. Section 7 and 8 of the stylesheet force the same one. */
const CHOSEN_ROW_BG = "rgb(50, 64, 78)";
/** What every row shares, the gray one too. */
const ROW_STYLE: React.CSSProperties = {
  display: "flex",
  flexDirection: "column",
  width: "100%",
  minHeight: 0,
  margin: 0,
  padding: "6px 10px",
  fontSize: textPx(DECK_MENU_FONT_PX),
  fontWeight: 700,
  lineHeight: 1.35,
  borderRadius: 4,
  border: "none",
  boxSizing: "border-box",
  textAlign: "left",
};
const SENTENCE_STYLE: React.CSSProperties = { marginTop: 1, fontSize: textPx(11), fontWeight: 400 };
/** Not a choice (AnswerControl knows Auto and Quick only), so it cannot be picked, saved or sent. */
const COMING_LATER = { word: "Deep", says: "Still being worked on." };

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

  /** Up from the first row and B both close the menu and give the ring back to the mode chip. */
  const handRingBack = () => {
    onRequestClose();
    onFocusModeChip();
  };
  const pick = (choice: AnswerControl) => {
    handRingBack();
    onSelect(choice);
  };

  /**
   * Absolute within the unified-input host (portal-to-body did not render inside the QAM
   * overlay). left/top are host-relative; the host gets overflow:visible while open.
   */
  const place = (surface: HTMLElement): MenuPosition | null => {
    const a = anchorRef.current?.getBoundingClientRect();
    const h = hostRef.current?.getBoundingClientRect();
    const menuH = surface.offsetHeight;
    if (!a || !h || menuH === 0) return null;
    return {
      left: Math.max(0, a.right - h.left - surface.offsetWidth),
      /*
       * No lower clamp: the menu opens ABOVE the chip, i.e. above the host top → negative
       * host-relative top. A Math.max(0, …) clamp would pin a 108px menu inside a ~70px
       * host, overlapping the text area and sliding under the Ask row (shown by a geometry log).
       */
      top: a.top - h.top - menuH - DECK_MENU_GAP_PX,
    };
  };
  const startRow = Math.max(0, ANSWER_CONTROL_OPTIONS.indexOf(selectedId));
  const { rows, surfaceRef, position: menuPos } = useMenuUnderButton({
    open, rowCount: ANSWER_CONTROL_OPTIONS.length, startRow, place, onRequestClose,
  });
  currentRowRef.current = rows[startRow]!;

  if (!open) return null;

  return (
    <div
      className="bonsai-ask-mode-menu bonsai-ask-mode-menu-floater"
      style={{
        position: "absolute",
        left: menuPos?.left ?? 0,
        top: menuPos?.top ?? 0,
        right: "auto",
        width: textPx(MENU_WIDTH_PX),
        maxWidth: "100%",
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
          border: "1px solid rgba(255, 255, 255, 0.2)",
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
          aria-label="How bonsAI answers"
          style={{
            width: "100%",
            margin: 0,
            padding: 4,
            backgroundColor: DECK_MENU_PANEL_BG,
            display: "flex",
            flexDirection: "column",
            gap: 2,
            boxSizing: "border-box",
          }}
        >
          {ANSWER_CONTROL_OPTIONS.map((id, i) => {
            const isSelected = selectedId === id;
            return (
              <Focusable
                key={id}
                role="menuitem"
                className={"bonsai-ask-mode-menu-item" + (isSelected ? " bonsai-ask-mode-menu-item--selected" : "")}
                ref={(el: HTMLElement | null) => {
                  rows[i]!.el = el;
                }}
                {...({
                  navRef: rows[i]!.nav,
                  ...menuRowMoves(i, rows.length, { current: rows }, handRingBack),
                  onOKButton: (evt: { stopPropagation: () => void }) => {
                    evt.stopPropagation();
                    pick(id);
                  },
                  onCancelButton: () => {
                    handRingBack();
                    return true;
                  },
                } as Record<string, unknown>)}
                onClick={() => pick(id)}
                style={{
                  ...ROW_STYLE,
                  backgroundColor: isSelected ? CHOSEN_ROW_BG : DECK_MENU_PANEL_BG,
                  color: "#f0f4f8",
                  cursor: "pointer",
                }}
              >
                <span>{ANSWER_CONTROL_LABELS[id]}</span>
                <span style={{ ...SENTENCE_STYLE, color: "#a9b8c7" }}>{ANSWER_CONTROL_SAYS[id]}</span>
              </Focusable>
            );
          })}
          <div
            role="menuitem"
            aria-disabled="true"
            className="bonsai-ask-mode-menu-later"
            style={{ ...ROW_STYLE, backgroundColor: DECK_MENU_PANEL_BG, color: ASK_LABEL_COLOR_50, cursor: "default" }}
          >
            <span>{COMING_LATER.word}</span>
            <span style={SENTENCE_STYLE}>{COMING_LATER.says}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

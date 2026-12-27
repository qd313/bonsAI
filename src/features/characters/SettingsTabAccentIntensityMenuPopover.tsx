/**
 * Title: Accent intensity menu popover
 * Purpose: Inline popover for AI character accent intensity (Light / Default / Strong / Unleashed).
 * Used for: SettingsTab character roleplay row; mirrors MainTabAskModeMenuPopover paint model.
 * Solves: Deck-safe anchored menu without breaking Steam compositing on dark glass backgrounds.
 *         It opens with the ring on the choice that is set, placed first (useMenuUnderButton.ts), and each row has a nav
 *         node of its own, so the ring moves even while the panel's page lacks the browser's focus.
 * Does not: Build system prompts — intensity ids sync to backend ai_character_service.
 * Page: a row above the band Steam keeps clear at the pane's top has to come down into it, or Steam puts it in the middle
 *       of the pane. The page is turned by just that much before the ring goes there (`nudgeTabBodyTo`), so the menu
 *       opens where the person is looking. A plain focus() here sent the page to its top. The box is marked as a popup
 *       menu (POPUP_MENU_ATTR), so a row lit by any other way turns the page no further either.
 * Gotchas: The menu always opens upward, placed the way the mode menu and the paperclip's menu are: hidden until its
 *          height is known, then a negative top with no lower clamp. Below its row there is often no room: with the
 *          Data section shut the page is at its end, and the last choice lay under the bar with Open all.
 */
import React from "react";
import { Focusable } from "@decky/ui";
import { useHandRingOnGone } from "../../shared/dpad/useHandRingOnGone";
import {
  ASK_LABEL_COLOR,
  DECK_MENU_FONT_PX,
  DECK_MENU_GAP_PX,
  DECK_MENU_PANEL_BG,
  DECK_MENU_ROW_PAD_Y_PX,
  DECK_MENU_ROW_SELECTED_BG,
} from "../../shared/constants";
import {
  AI_CHARACTER_ACCENT_INTENSITY_OPTIONS,
  type AiCharacterAccentIntensityId,
} from "./aiCharacterAccentIntensity";
import { textPx } from "../../styles/textPx";
import { menuRowMoves } from "../../shared/dpad/menuRowMoves";
import { nudgeTabBodyTo, POPUP_MENU_ATTR } from "../../shared/dpad/useTabBodyFocusScroll";
import { useMenuUnderButton, type MenuRow } from "../../shared/dpad/useMenuUnderButton";

export type SettingsTabAccentIntensityMenuPopoverProps = {
  open: boolean;
  /** Filled with the chosen row, for Down on the accent control while the menu is open. */
  currentRowRef: React.MutableRefObject<MenuRow | null>;
  selectedId: AiCharacterAccentIntensityId;
  onSelect: (id: AiCharacterAccentIntensityId) => void;
  onRequestClose: () => void;
  onFocusTrigger: () => boolean;
};

/** Narrower row padding than default deck menus — fits inline trigger width. */
const ACCENT_MENU_ROW_PAD_X_PX = 6;
const ACCENT_MENU_PANEL_MIN_WIDTH_PX = 14;
const ACCENT_MENU_ROW_GAP_PX = 0;

/** Settings-tab inline menu; mirrors MainTabAskModeMenuPopover paint model for Steam compositing. */
export function SettingsTabAccentIntensityMenuPopover(props: SettingsTabAccentIntensityMenuPopoverProps) {
  const { open, currentRowRef, selectedId, onSelect, onRequestClose, onFocusTrigger } = props;
  // A pick or B removes the rows with the ring on one of them. If nothing owns the ring afterwards, the
  // next LB press is swallowed. Once the menu is gone with the ring in it, the
  // ring goes to the accent control (onFocusTrigger: Steam's own transfer, then a focus fallback).
  const floaterRef = useHandRingOnGone(() => {
    onFocusTrigger();
  });

  const startRow = Math.max(0, AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.findIndex((o) => o.id === selectedId));
  /* The menu's top, from the top of the accent row it is placed in; null until the menu's height is known. */
  const { rows, surfaceRef, position: menuTop } = useMenuUnderButton<number>({
    open,
    rowCount: AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.length,
    startRow,
    place: (surface) => (surface.offsetHeight > 0 ? -surface.offsetHeight - DECK_MENU_GAP_PX : null),
    onRequestClose,
    beforeFocus: nudgeTabBodyTo,
  });
  currentRowRef.current = rows[startRow]!;

  if (!open) return null;

  return (
    <div
      ref={floaterRef}
      className="bonsai-accent-intensity-menu-floater"
      {...{ [POPUP_MENU_ATTR]: "" }}
      style={{
        position: "absolute",
        top: menuTop ?? 0,
        left: 0,
        minWidth: `max(100%, ${ACCENT_MENU_PANEL_MIN_WIDTH_PX}px)`,
        width: "max-content",
        zIndex: 100,
        pointerEvents: "auto",
        isolation: "isolate",
        boxSizing: "border-box",
        visibility: menuTop === null ? "hidden" : "visible",
      }}
    >
      <div
        ref={surfaceRef}
        className="bonsai-accent-intensity-menu-surface"
        style={{
          backgroundColor: DECK_MENU_PANEL_BG,
          border: "1px solid rgba(255, 255, 255, 0.08)",
          borderRadius: 6,
          boxShadow: "0 8px 22px rgba(0,0,0,0.55)",
          boxSizing: "border-box",
          overflow: "hidden",
          mixBlendMode: "normal",
          ["--bonsai-accent-intensity-menu-pad-x" as string]: `${ACCENT_MENU_ROW_PAD_X_PX}px`,
          ["--bonsai-accent-intensity-menu-pad-y" as string]: `${DECK_MENU_ROW_PAD_Y_PX}px`,
          ["--bonsai-accent-intensity-menu-list-pad-y" as string]: `${ACCENT_MENU_ROW_GAP_PX}px`,
        }}
      >
        <Focusable
          className="bonsai-accent-intensity-menu-list"
          flow-children="vertical"
          role="menu"
          aria-label="Accent intensity"
          onCancel={onRequestClose}
          style={{
            width: "100%",
            margin: 0,
            padding: `${ACCENT_MENU_ROW_GAP_PX}px 0`,
            backgroundColor: DECK_MENU_PANEL_BG,
            display: "flex",
            flexDirection: "column",
            gap: 0,
            boxSizing: "border-box",
          }}
        >
          {AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.map((opt, i) => {
            const isSelected = selectedId === opt.id;
            return (
              <Focusable
                key={opt.id}
                role="menuitem"
                className={
                  "bonsai-accent-intensity-menu-item" + (isSelected ? " bonsai-accent-intensity-menu-item--selected" : "")
                }
                ref={(el: HTMLElement | null) => {
                  rows[i]!.el = el;
                }}
                {...({
                  navRef: rows[i]!.nav,
                  ...menuRowMoves(i, rows.length, { current: rows }, () => {
                    onRequestClose();
                    onFocusTrigger();
                  }),
                  onOKButton: (evt: { stopPropagation: () => void }) => {
                    evt.stopPropagation();
                    onSelect(opt.id);
                    onRequestClose();
                  },
                } as Record<string, unknown>)}
                onActivate={() => {
                  onSelect(opt.id);
                  onRequestClose();
                }}
                onClick={() => {
                  onSelect(opt.id);
                  onRequestClose();
                }}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "flex-start",
                  justifyContent: "center",
                  width: "100%",
                  minHeight: 0,
                  padding: `${DECK_MENU_ROW_PAD_Y_PX}px ${ACCENT_MENU_ROW_PAD_X_PX}px`,
                  fontSize: textPx(DECK_MENU_FONT_PX),
                  fontWeight: isSelected ? 700 : 500,
                  fontVariant: "small-caps",
                  textTransform: "lowercase",
                  letterSpacing: "0.03em",
                  lineHeight: 1.4,
                  borderRadius: 0,
                  borderTop: "none",
                  backgroundColor: isSelected ? DECK_MENU_ROW_SELECTED_BG : DECK_MENU_PANEL_BG,
                  color: ASK_LABEL_COLOR,
                  cursor: "pointer",
                  boxSizing: "border-box",
                }}
              >
                <span>{opt.shortLabel}</span>
                <span
                  style={{
                    fontSize: textPx(11),
                    fontWeight: 400,
                    fontVariant: "normal",
                    textTransform: "none",
                    letterSpacing: "0.02em",
                    color: "rgba(200, 210, 220, 0.85)",
                    marginTop: 3,
                    lineHeight: 1.35,
                    maxWidth: 260,
                  }}
                >
                  {opt.description}
                </span>
              </Focusable>
            );
          })}
        </Focusable>
      </div>
    </div>
  );
}

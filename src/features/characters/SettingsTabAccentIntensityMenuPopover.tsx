/**
 * Title: Accent intensity menu popover
 * Purpose: Inline popover for AI character accent intensity (Light / Default / Strong / Unleashed).
 * Used for: SettingsTab character roleplay row; mirrors MainTabAskModeMenuPopover paint model.
 * Solves: Deck-safe anchored menu without breaking Steam compositing on dark glass backgrounds.
 * Does not: Build system prompts — intensity ids sync to backend ai_character_service. Does not scroll the page: when
 *           the row is so high in the pane that the menu's first row is above its top, the ring landing on that row
 *           slides the page down (useTabBodyFocusScroll.ts, then Steam's own scroll-into-view).
 * Gotchas: The menu always opens upward, placed the way the mode menu and the paperclip's menu are: hidden until its
 *          height is known, then a negative top with no lower clamp. Below its row there is often no room: with the
 *          Data section shut the page is at its end, and the last choice lay under the bar with Open all.
 */
import React, { useLayoutEffect, useRef, useState } from "react";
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

export type SettingsTabAccentIntensityMenuPopoverProps = {
  open: boolean;
  firstMenuItemRef: React.MutableRefObject<HTMLDivElement | null>;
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
  const { open, firstMenuItemRef, selectedId, onSelect, onRequestClose, onFocusTrigger } = props;
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const surfaceRef = useRef<HTMLDivElement | null>(null);
  /** The menu's top, from the top of the accent row it is placed in; null until the menu's height is known. */
  const [menuTop, setMenuTop] = useState<number | null>(null);
  // A pick or B removes the rows with the ring on one of them. If nothing owns the ring afterwards, the
  // next LB press is swallowed. Once the menu is gone with the ring in it, the
  // ring goes to the accent control (onFocusTrigger: Steam's own transfer, then a focus fallback).
  const floaterRef = useHandRingOnGone(() => {
    onFocusTrigger();
  });

  useLayoutEffect(() => {
    if (!open) {
      setMenuTop(null);
      return;
    }
    const measure = (): boolean => {
      const menuH = surfaceRef.current?.offsetHeight ?? 0;
      if (menuH > 0) setMenuTop(-menuH - DECK_MENU_GAP_PX);
      return menuH > 0;
    };
    /* Stay hidden until there is a height, or one frame would paint in the wrong place. Ask again every frame till then. */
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

  /* The ring goes to the first row only once the menu is placed: a browser ignores focus() on a hidden row. */
  const placed = open && menuTop !== null;
  useLayoutEffect(() => {
    if (!placed) return;
    const id = requestAnimationFrame(() => itemRefs.current[0]?.focus());
    return () => cancelAnimationFrame(id);
  }, [placed]);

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
      ref={floaterRef}
      className="bonsai-accent-intensity-menu-floater"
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
                ref={(el) => {
                  itemRefs.current[i] = el;
                  if (i === 0) firstMenuItemRef.current = el;
                }}
                {...({
                  ...menuRowMoves(i, AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.length, itemRefs, () => {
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

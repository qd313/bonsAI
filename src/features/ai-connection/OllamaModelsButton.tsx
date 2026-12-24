/**
 * Title: The "AI models" button in the Ollama tab's first section ("AI & models")
 *
 * Purpose: The one way into the AI models box from the Ollama tab: its name on the left, the licence level beside
 * it, an arrow on the right. With the AI on this Deck it sits under Update AI & models; with the AI on a PC it sits
 * after the connection row.
 *
 * Used for: OllamaLocalSetupBlock.tsx (the AI on this Deck) and OllamaWhereAiRunsSection.tsx (the AI on a PC). Only
 * one of the two is ever drawn, so one return-focus id is enough.
 *
 * Solves: One button and one return-focus id for the box, in the first section in both states.
 *
 * Focus: a Decky Button inside a Focusable that holds its Up and Down (Steam calls a Focusable's move handlers, never
 * a Decky Button's) and a Steam node. A press remembers "ollama-models-hub" in the return-focus registry (a module,
 * so it survives the tab being rebuilt when the box closes); the button registers itself with Steam's transfer onto
 * its node, so the ring comes back through Steam's own move, then a plain focus inside the row if that did not land.
 * The section moves the ring onto it with `take` (handed out through `handleRef`), and so does the tab from outside
 * the section (Up from the Knowledge base line with the AI on a PC, through `tabHandleRef`): always Steam's transfer
 * first, because a plain focus() onto a row of its own is dead while the panel's page lacks the browser's focus
 * (lostFocusHop.ts). The plain focus that follows is only a second try, and it gives the press up honestly
 * (`plainHop`) when the ring did not follow. While the page lacks focus, a transfer Steam accepted is the answer: Steam
 * draws its mark a moment after the call returns, so a look at the ring straight after it says "no" to a ring already
 * on its way, and the press then went on past the button (seen on the Deck, down and up).
 *
 * Search: its row's Steam node is the Search tab's "ai-models" holder (bonsaiSettingRowNav.ts), so the Search tab's
 * "AI models" result opens the first section and puts the ring on this button by Steam's transfer, not only on the
 * section's line. Only one copy is ever drawn, so one holder is enough.
 *
 * Does not: Open the box itself (the tab's `onOpen` does) or decide where Up and Down go (the section hands them in).
 */
import React, { useCallback, useImperativeHandle, useMemo, useRef } from "react";
import { Button, Focusable } from "@decky/ui";

import { registerModalReturnFocusOwner, rememberModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { panelLacksFocus, plainHop } from "../../shared/dpad/lostFocusHop";
import { elementHasGamepadFocus } from "../../shared/dpad/uiDocument";
import { focusInTabBody } from "../../shared/dpad/useTabBodyFocusScroll";
import { FOCUS_RING_BTN_CLASS } from "../../styles/settingsGlassButton";
import { textPx } from "../../styles/textPx";
import { MODEL_POLICY_TIER_LABELS_PLAIN, type ModelPolicyTierId } from "../models/modelPolicy";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";

/**
 * How the section and the tab put the ring on the button: Steam's transfer onto its row, then the button's own focus
 * (false when neither moved Steam's ring). `element` finds the button without moving anything.
 */
export type OllamaModelsButtonHandle = { take: () => boolean; element: () => HTMLButtonElement | null };

export type OllamaModelsButtonProps = {
  /** The licence level shown beside the name; none drawn when it is not known. */
  modelPolicyTier?: ModelPolicyTierId;
  onOpen: () => void;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
  handleRef?: React.Ref<OllamaModelsButtonHandle>;
  /** The same handle for the tab's chain (its last-control finder and its way in from below). */
  tabHandleRef?: React.MutableRefObject<OllamaModelsButtonHandle | null>;
};

const ROW_STYLE: React.CSSProperties = { display: "flex", flexDirection: "row", width: "100%" };
/* A plain glass button: the name, the level filling the middle, the arrow. */
const BUTTON_STYLE: React.CSSProperties = {
  flex: "1 1 100%",
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  gap: 8,
  minHeight: 36,
  minWidth: 0,
  padding: "6px 8px",
  fontSize: textPx(11),
  fontWeight: 600,
  borderRadius: 4,
  border: "1px solid rgba(255,255,255,0.22)",
  background: "linear-gradient(180deg, rgba(255,255,255,0.16) 0%, rgba(255,255,255,0.06) 100%)",
  color: "#e8eef5",
};
const LEVEL_STYLE: React.CSSProperties = {
  flex: "1 1 auto",
  minWidth: 0,
  textAlign: "right",
  fontWeight: 400,
  color: "#9fb7d5",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

/** The button. See the header for where it sits and where the ring goes. */
export function OllamaModelsButton({
  modelPolicyTier,
  onOpen,
  onMoveUp,
  onMoveDown,
  handleRef,
  tabHandleRef,
}: OllamaModelsButtonProps): React.ReactElement {
  /* The row's Steam node: the Search tab's "ai-models" holder, which Steam fills on mount and empties on unmount. */
  const navRef = bonsaiSettingRowNav("ai-models");
  const btnRef = useRef<HTMLButtonElement | null>(null);
  const take = useCallback((): boolean => {
    const el = btnRef.current;
    if (!el) return false;
    const accepted = takeHolderFocus(navRef);
    if (elementHasGamepadFocus(el)) return true;
    if (accepted && panelLacksFocus()) {
      focusInTabBody(el);
      return true;
    }
    return plainHop(el, "ollama-ai-models", () => focusInTabBody(el));
  }, []);
  const handle = useMemo<OllamaModelsButtonHandle>(() => ({ take, element: () => btnRef.current }), [take]);
  useImperativeHandle(handleRef, () => handle, [handle]);

  return (
    <Focusable
      flow-children="horizontal"
      style={ROW_STYLE}
      {...({ navRef, onMoveUp, onMoveDown } as Record<string, unknown>)}
    >
      <Button
        ref={(el: HTMLDivElement | null) => {
          const button = el as HTMLButtonElement | null;
          btnRef.current = button;
          if (tabHandleRef) tabHandleRef.current = button ? handle : null;
          // The box rebuilds the tab when it closes; the ring comes back here, through Steam's transfer.
          registerModalReturnFocusOwner("ollama-models-hub", button, button ? take : undefined);
        }}
        className={FOCUS_RING_BTN_CLASS}
        onClick={() => {
          rememberModalReturnFocus("ollama-models-hub");
          onOpen();
        }}
        style={BUTTON_STYLE}
        aria-label="AI models"
      >
        <span style={{ flex: "none" }}>AI models</span>
        {modelPolicyTier ? <span style={LEVEL_STYLE}>{MODEL_POLICY_TIER_LABELS_PLAIN[modelPolicyTier]}</span> : null}
        <span aria-hidden="true" style={{ flex: "none", color: "#9ce7ff" }}>
          ›
        </span>
      </Button>
    </Focusable>
  );
}

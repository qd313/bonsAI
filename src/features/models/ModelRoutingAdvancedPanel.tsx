/**
 * Title: Model routing advanced panel
 * Purpose: The Advanced switches of the models hub: "Use models bonsAI does not know" and high-VRAM fallback routing.
 *   The first one is the licence level "Any installed model" itself, so it and "Open source only" can never both be on.
 *   What the level goes back to when it is turned off is the hub's to say (OllamaModelsHubModal.tsx).
 * Used for: OllamaModelsHubModal advanced section alongside tier selection.
 * Solves: Groups policy intro copy with tier buttons and boolean routing switches in one panel.
 * Kids lock (board 25, tab 8, A): a line says why, and "Use models bonsAI does not know" is greyed where it was left,
 *   as the switches under Permissions are. A press on it also says why (kidsLockSwitches.ts).
 * Does not: Reorder model lists — each installed model's place in the try order is set in the box's Browse
 *   screen (PullModelsTryOrder.tsx).
 */
import React from "react";
import { Button, Focusable, ToggleField } from "@decky/ui";
import { MODEL_POLICY_SETTINGS_INTRO, type ModelPolicyTierId } from "./modelPolicy";
import { textPx } from "../../styles/textPx";
import { FOCUS_RING_BTN_CLASS, FOCUS_RING_INSET_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";
import { kidsLocked } from "../permissions/pressedAllow";
import { KIDS_LOCK_ADVANCED_LINE, sayKidsLockKeepsSwitch } from "./kidsLockSwitches";

export type ModelRoutingAdvancedPanelProps = {
  modelPolicyTier: ModelPolicyTierId;
  modelAllowHighVramFallbacks: boolean;
  onModelAllowHighVramFallbacksChange: (checked: boolean) => void;
  onUseUnknownModelsChange: (on: boolean) => void;
  onReadModelPolicy: () => void;
};

/** Advanced routing toggles for the AI models hub (Advanced section). */
export function ModelRoutingAdvancedPanel({
  modelPolicyTier,
  modelAllowHighVramFallbacks,
  onModelAllowHighVramFallbacksChange,
  onUseUnknownModelsChange,
  onReadModelPolicy,
}: ModelRoutingAdvancedPanelProps) {
  const locked = kidsLocked();
  const unknownModels = (
    <ToggleField
      label="Use models bonsAI does not know"
      description="bonsAI cannot check what such a model is, how well it answers or what its licence allows. This also turns off “Open source only”."
      checked={modelPolicyTier === "non_foss"}
      disabled={locked}
      onChange={onUseUnknownModelsChange}
    />
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
      {locked ? (
        <div data-bonsai-kids-lock-banner="1" style={{ fontSize: textPx(12), color: "#f0c674", lineHeight: 1.45 }}>
          {KIDS_LOCK_ADVANCED_LINE}
        </div>
      ) : null}
      <div className="bonsai-prose" style={{ fontSize: textPx(11), color: "#9fb7d5", lineHeight: 1.45 }}>
        {MODEL_POLICY_SETTINGS_INTRO}
      </div>
      {/* A greyed switch takes no press of its own, so the box around it answers A and the finger. */}
      {locked ? (
        <Focusable onClick={sayKidsLockKeepsSwitch} {...({ onOKButton: sayKidsLockKeepsSwitch } as Record<string, unknown>)}>
          {unknownModels}
        </Focusable>
      ) : (
        unknownModels
      )}
      <ToggleField
        label="Allow high-VRAM models in routing"
        description="When on, newly pulled large models are added to the top of your try-order lists. When off, they keep their place in the order but are skipped at Ask time."
        checked={modelAllowHighVramFallbacks}
        onChange={onModelAllowHighVramFallbacksChange}
      />
      {/* Gray like the plugin's other buttons: with no fill of its own Steam paints it white all the time. Its frame goes
          inside its edge, because the box ends right under it. */}
      <Button
        className={`${FOCUS_RING_BTN_CLASS} ${FOCUS_RING_INSET_CLASS}`}
        style={{ ...SETTINGS_GLASS_BTN, width: "fit-content" }}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          onReadModelPolicy();
        }}
        {...({
          onOKButton: (evt: { stopPropagation: () => void }) => {
            evt.stopPropagation();
            onReadModelPolicy();
          },
        } as Record<string, unknown>)}
      >
        Read model policy (README)…
      </Button>
    </div>
  );
}

export function useModelRoutingAdvancedDraft(modelAllowHighVramFallbacks: boolean) {
  const [draftHighVram, setDraftHighVram] = React.useState(modelAllowHighVramFallbacks);

  React.useEffect(() => {
    setDraftHighVram(modelAllowHighVramFallbacks);
  }, [modelAllowHighVramFallbacks]);

  return { draftHighVram, setDraftHighVram };
}

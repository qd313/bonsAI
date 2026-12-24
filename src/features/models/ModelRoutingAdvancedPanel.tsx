/**
 * Title: Model routing advanced panel
 * Purpose: The Advanced switches of the models hub: "Use models bonsAI does not know" and high-VRAM fallback routing.
 *   The first one is the licence level "Any installed model" itself, so it and "Open source only" can never both be on.
 *   Off goes back to what "Open source only" then says, which is off.
 * Used for: OllamaModelsHubModal advanced section alongside tier selection.
 * Solves: Groups policy intro copy with tier buttons and boolean routing switches in one panel.
 * Does not: Reorder model lists — each installed model's place in the try order is set in the box's Browse
 *   screen (PullModelsTryOrder.tsx).
 */
import React from "react";
import { Button, ToggleField } from "@decky/ui";
import { MODEL_POLICY_SETTINGS_INTRO, type ModelPolicyTierId } from "./modelPolicy";
import { textPx } from "../../styles/textPx";

export type ModelRoutingAdvancedPanelProps = {
  modelPolicyTier: ModelPolicyTierId;
  modelAllowHighVramFallbacks: boolean;
  onModelAllowHighVramFallbacksChange: (checked: boolean) => void;
  onSelectModelPolicyTier: (t: ModelPolicyTierId) => void;
  onReadModelPolicy: () => void;
};

/** Advanced routing toggles for the AI models hub (Advanced section). */
export function ModelRoutingAdvancedPanel({
  modelPolicyTier,
  modelAllowHighVramFallbacks,
  onModelAllowHighVramFallbacksChange,
  onSelectModelPolicyTier,
  onReadModelPolicy,
}: ModelRoutingAdvancedPanelProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, textAlign: "left" }}>
      <div className="bonsai-prose" style={{ fontSize: textPx(11), color: "#9fb7d5", lineHeight: 1.45 }}>
        {MODEL_POLICY_SETTINGS_INTRO}
      </div>
      <ToggleField
        label="Use models bonsAI does not know"
        description="bonsAI cannot check what such a model is, how well it answers or what its licence allows. This also turns off “Open source only”."
        checked={modelPolicyTier === "non_foss"}
        onChange={(checked) => onSelectModelPolicyTier(checked ? "non_foss" : "open_weight")}
      />
      <ToggleField
        label="Allow high-VRAM models in routing"
        description="When on, newly pulled large models are added to the top of your try-order lists. When off, they keep their place in the order but are skipped at Ask time."
        checked={modelAllowHighVramFallbacks}
        onChange={onModelAllowHighVramFallbacksChange}
      />
      <Button
        className="bonsai-chat-secondary-btn"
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

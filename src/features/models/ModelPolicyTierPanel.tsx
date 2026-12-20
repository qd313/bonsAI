/**
 * Title: Model policy tier draft state
 *
 * Purpose: `useModelPolicyTierDraft` — the small draft-until-Done state hook OllamaModelsHubModal
 * uses to hold a pending Licence pick before the person presses Done.
 *
 * Used for: OllamaModelsHubModal, wiring the filters column's Licence rows inside PullModelsModal.
 *
 * Solves: A local draft the parent can commit or discard as a whole, together with the Advanced
 * toggles, instead of writing to settings on every tap.
 *
 * Does not: Classify installed tags or enforce pulls — backend model policy service owns
 * classification. Does not draw anything either: the licence choice is one of the filters' rows
 * inside PullModelsModal (a column beside the list; see `entryMatchesLicenceTier` there), so this file holds only the
 * draft hook the rest of the hub shares.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { ModelPolicyTierId } from "./modelPolicy";

export function useModelPolicyTierDraft(modelPolicyTier: ModelPolicyTierId) {
  const [draftTier, setDraftTier] = useState<ModelPolicyTierId>(() => modelPolicyTier);
  const draftTierRef = useRef<ModelPolicyTierId>(modelPolicyTier);

  useEffect(() => {
    draftTierRef.current = modelPolicyTier;
    setDraftTier(modelPolicyTier);
  }, [modelPolicyTier]);

  const setDraft = useCallback((id: ModelPolicyTierId) => {
    draftTierRef.current = id;
    setDraftTier(id);
  }, []);

  return { draftTier, draftTierRef, setDraft };
}

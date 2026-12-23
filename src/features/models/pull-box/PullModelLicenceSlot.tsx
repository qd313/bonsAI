/**
 * Title: Pull models licence slot
 *
 * Purpose: In the "Add models" list, each row has a small fixed-width slot after the model name
 * that holds the licence pill: a green "FOSS" for an open-source model, or an amber two-word pill
 * ("Research only", "Open weight", ...) naming why the model is not open source. The
 * slot keeps the same width on every row, and grows only for an amber word that needs more on Large. This draws that
 * one slot.
 *
 * Used for: PullModelsModal.tsx, once per model row.
 *
 * Solves: Keeps the modal's own file from growing past its size limit by holding this small,
 * self-contained piece, moved out unchanged.
 *
 * Does not: Decide what the pill says; `pullModelLicencePillText()` in the catalog file does.
 */
import React from "react";
import type { PullModelEntry } from "../pullModelCatalog";
import { pullModelLicencePillText } from "../pullModelLicencePill";
import { COMMUNITY_COPY_PILL } from "./communityCopy";

/** The same slot for an installed community copy (a name with a part before the slash): the amber "Community copy" tag. */
export const PullModelCommunityCopySlot: React.FC = () => (
  <span className="bonsai-pullmodels-foss-slot bonsai-pullmodels-foss-slot--words">
    <span className="bonsai-pullmodels-chip bonsai-pullmodels-chip--foss bonsai-pullmodels-chip--foss-inline bonsai-pullmodels-chip--licence-name">
      {COMMUNITY_COPY_PILL}
    </span>
  </span>
);

export const PullModelLicenceSlot: React.FC<{ entry: PullModelEntry }> = ({ entry }) => {
  const pillText = pullModelLicencePillText(entry);
  return (
    <span className={`bonsai-pullmodels-foss-slot${pillText === "FOSS" ? "" : " bonsai-pullmodels-foss-slot--words"}`}>
      <span
        className={`bonsai-pullmodels-chip bonsai-pullmodels-chip--foss bonsai-pullmodels-chip--foss-inline${
          pillText === "FOSS" ? "" : " bonsai-pullmodels-chip--licence-name"
        }`}
      >
        {pillText}
      </span>
    </span>
  );
};

/**
 * Title: A model row's name
 *
 * Purpose: The name in a row of the AI models list, with its "New" badge and, when the row's star cannot be used, the
 * reason on a second line under it.
 *
 * Used for: PullModelsModal.tsx, for the rows of the models on this Deck and in the built-in list.
 *
 * Solves: Both kinds of row draw the name and the reason alike. The two lines together are as tall as the row's
 * buttons, so the row does not grow and the list keeps its row count (pullModelsStylesheet.ts).
 *
 * Does not: Decide the reason (`whyStarIsOff` in nextAskModel.ts) or draw the star.
 */
export function PullModelNameCell({ name, isNew, starWhy }: { name: string; isNew: boolean; starWhy: string | null }) {
  const line = (
    <span className="bonsai-pullmodels-tag-name">
      <span className="bonsai-pullmodels-tag-name-text">{name}</span>
      {isNew ? <span className="bonsai-pullmodels-new-badge">New</span> : null}
    </span>
  );
  if (!starWhy) return line;
  return (
    <span className="bonsai-pullmodels-name-two">
      {line}
      <span className="bonsai-pullmodels-star-why">{starWhy}</span>
    </span>
  );
}

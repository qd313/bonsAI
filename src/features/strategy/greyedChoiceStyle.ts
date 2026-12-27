/**
 * Title: Greyed choice buttons look greyed
 *
 * Purpose: Fade the words of the choice buttons while another chat is being answered. They stay on screen then, and a
 * press would ask the AI, so they are greyed as Retry is.
 *
 * Used for: Folded into section-6.ts's buildSection6Section(), after the shared reply button rule it overrides.
 *
 * Solves: The shared button rule paints the words with !important, and Steam greys a button with a class of its own and
 * sets no disabled attribute, so the fade needs our own mark (as replyRatingChoices.ts does for the rating row).
 *
 * Does not: Touch the D-pad ring, which stays bright on a greyed button.
 */

/** In: nothing. Out: a block of CSS text. */
export function buildGreyedChoiceSection(): string {
  return `        .bonsai-scope button.bonsai-chat-secondary-btn.bonsai-strategy-branch-btn[data-bonsai-greyed] {
          color: rgba(180, 198, 220, 0.45) !important;
          cursor: default !important;
        }`;
}

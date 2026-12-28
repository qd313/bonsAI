/**
 * Title: How the Search tab looks when a read fails
 *
 * Purpose: The plain line (in bold white, where the match count or the notes would be) and the "Try again"
 * button, at the sizes mock-up board 28 draws (docs/demos/mockup-board-28/src/81-three-calls.css). The real
 * error's own look is in shared/failureWords.tsx.
 *
 * Used for: SearchTab.tsx, after searchTabStyles.ts in the same style tag.
 *
 * Solves: Keeps searchTabStyles.ts under its size.
 *
 * Does not: Style anything that shows when the reads go well.
 */
import { textPx } from "../../styles/textPx";

const T = ".bonsai-scope .bonsai-search";

export const SEARCH_FAILED_CSS = `
${T} .bonsai-search__count--bad .bonsai-search__count-text,
${T} .bonsai-search__bad {
  font-size: ${textPx(12)};
  font-weight: 600;
  color: #f0f4f8;
}
${T} .bonsai-search__bad {
  margin: 0;
  padding: 6px 2px 0;
}
${T} .bonsai-search__again {
  align-self: flex-start;
  box-sizing: border-box;
  min-height: 28px;
  display: inline-flex;
  align-items: center;
  margin: 3px 3px 5px;
  padding: 4px 14px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.22);
  background: linear-gradient(180deg, rgba(255, 255, 255, 0.16), rgba(255, 255, 255, 0.06));
  color: #e8eef5;
  font-size: ${textPx(11)};
  font-weight: 600;
}
`;

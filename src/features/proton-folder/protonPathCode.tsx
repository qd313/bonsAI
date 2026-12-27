/**
 * Title: The folder's path in the looked-up line
 *
 * Purpose: Draws the path the person asked for in its own box, the game's number standing out, as on the drawing
 * (docs/demos/mockup-board-25/src/87-folder.css, `.s7-line code`).
 *
 * Used for: MainTabBonsaiAiMarkdownChunk.tsx, for a code span that is that path.
 *
 * Does not: Style a path the AI wrote: only one the back end gave after "Look it up" (protonFolderCard.ts).
 */
import type { ReactNode } from "react";

import { isLookedUpPath } from "./protonFolderCard";

/** In: what a code span holds. Out: the path's box, or null for any other span. */
export function protonPathCode(children: ReactNode): ReactNode {
  const text = typeof children === "string" ? children : "";
  if (!isLookedUpPath(text)) return null;
  const parts = /^(.*steamapps\/)(compatdata\/)(\d+)$/.exec(text);
  if (!parts) return null;
  return (
    <code className="bonsai-md-inline-code bonsai-proton-path">
      {parts[1]}
      <wbr />
      {parts[2]}
      <b>{parts[3]}</b>
    </code>
  );
}

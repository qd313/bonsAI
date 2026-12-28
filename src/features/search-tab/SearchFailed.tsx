/**
 * Title: The Search tab's real error and Try again
 *
 * Purpose: What stands under the plain line when the chats, the notes or the knowledge base could not be read:
 * the real error, small, and the "Try again" button (mock-up board 28, tab 3, way B). Before a word is picked
 * it draws the plain line too; with a word in the box the line stands where the match count was
 * (SearchResults.tsx).
 *
 * Used for: SearchTab.tsx.
 *
 * Solves: Keeps the block that both of the tab's views show in one place, with its one stop.
 *
 * Does not: Decide what failed or what a press does; the tab does.
 */
import React from "react";

import { RealError } from "../../shared/failureWords";
import { SearchStop } from "./SearchStop";
import type { SearchNav } from "./useSearchNav";

export type SearchFailedProps = {
  nav: SearchNav;
  /** The plain line, when nothing else says it. */
  line?: string;
  /** The real error, already one line with no folder path. */
  error: string;
  onRetry: () => void;
};

export function SearchFailed({ nav, line, error, onRetry }: SearchFailedProps): React.ReactElement {
  return (
    <>
      {line ? <p className="bonsai-search__bad">{line}</p> : null}
      <RealError text={error} style={{ padding: "0 2px" }} />
      <SearchStop stop={nav.stop("again", 0)} className="bonsai-search__stop bonsai-search__again" label="Try again" onPress={onRetry}>
        Try again
      </SearchStop>
    </>
  );
}

/**
 * Title: The game notes for the picked word
 *
 * Purpose: Asks the knowledge library for the notes that hold the picked word, narrowed by the
 * game row, and keeps only the newest answer: a word typed letter by letter makes a call after a short
 * pause, and an answer that arrives after the word has changed is thrown away. No word, or a word under two
 * letters, asks nothing. A search that fails is kept as its real error, and can be asked again.
 *
 * Used for: SearchTab.tsx.
 *
 * Solves: Keeps the timing and the stale-answer rule out of the drawing code.
 *
 * Does not: Decide how a note is titled before it is opened (searchModel.ts, the spoiler rule).
 */
import { useCallback, useEffect, useState } from "react";

import { formatDeckyRpcError } from "../../shared/deckyCall";
import { searchRagCorpusNotes } from "./searchApi";
import type { GameNotesResult } from "./searchTypes";

/** The pause after the last keystroke before the library is asked, in ms. */
const TYPING_PAUSE_MS = 250;

export type GameNotesSearch = {
  /** The answer for the word and game, or null while none has come back or the search failed. */
  result: GameNotesResult | null;
  /** The real error of a search that failed, "" when it did not. */
  error: string;
  /** Asks again after a failure; does nothing otherwise. */
  retry: () => void;
};

type Answer = { key: string; result: GameNotesResult | null; error: string };

/** What the library says for `word` and `game` (null game is All). */
export function useGameNotes(word: string, game: string | null): GameNotesSearch {
  const [answer, setAnswer] = useState<Answer | null>(null);
  /* Counts the tries, so a second try is a new question: the old failure and any late answer no longer match. */
  const [attempt, setAttempt] = useState(0);
  const key = `${word}\u0000${game ?? ""}\u0000${attempt}`;

  useEffect(() => {
    if (word.length < 2) return;
    let current = true;
    const timer = window.setTimeout(() => {
      searchRagCorpusNotes(word, game ?? "").then(
        (result) => {
          if (current) setAnswer({ key, result, error: "" });
        },
        (reason) => {
          if (!current) return;
          const error = formatDeckyRpcError(reason);
          console.error("[bonsAI] Search tab: the knowledge base could not be searched", error);
          setAnswer({ key, result: null, error });
        },
      );
    }, TYPING_PAUSE_MS);
    return () => {
      current = false;
      window.clearTimeout(timer);
    };
  }, [word, game, key]);

  const mine = word.length >= 2 && answer?.key === key ? answer : null;
  const error = mine?.error ?? "";
  const retry = useCallback(() => {
    if (error) setAttempt((n) => n + 1);
  }, [error]);
  return { result: mine?.result ?? null, error, retry };
}

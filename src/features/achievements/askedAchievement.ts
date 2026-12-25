/**
 * Title: Asking how to get an achievement
 *
 * Purpose: The question a press on a missing achievement asks, and which achievement a question is about.
 *
 * Used for: index.tsx hands `useAskAboutAchievement`'s press to the list in the Search tab, and
 * `achievementForQuestion` to the Ask hook, which sends Steam's words beside each question it matches.
 *
 * Solves: Steam's words must not be part of the question, yet a question asked again, also after the panel or the
 * plugin was reopened, has to take them along. So nothing is remembered about a question: its own words name the
 * achievement, and Steam's list of the running game is there to look it up.
 *
 * Does not: Read Steam, keep anything, or draw anything. A question whose game is no longer running, or whose
 * achievement is won by now, goes out as plain words.
 */
import { useCallback, useRef } from "react";
import { Router } from "@decky/ui";

import type { AskOllamaOpts } from "../ask/flow/askOrchestration";
import type { AskAchievement } from "../ask/flow/askOrchestrationArgs";
import { missingOf, showMainToAsk } from "./achievementsStore";

/* The quote marks are the curly ones, so a question typed on the keyboard is not taken for this one. */
const ASKED = /^How do I get “(.+)”\?$/;

/** The question a press on a row asks. */
const achievementQuestion = (name: string): string => `How do I get “${name}”?`;

/**
 * In: a question as it is about to be sent.
 * Out: the running game's missing achievement that it asks about, by its exact words, or null.
 */
export function achievementForQuestion(question: string): AskAchievement | null {
  const name = ASKED.exec(question.trim())?.[1];
  const appId = Router.MainRunningApp?.appid?.toString();
  const found = name && appId ? missingOf(appId).find((a) => a.name === name) : undefined;
  return found ? { name: found.name, description: found.description } : null;
}

/**
 * In: the Ask hook's own ask, and whether an answer is being written.
 * Out: what a press on a row of the list does. The list closes, Main shows with the highlight on the question
 * box, and the question is asked in the chat that is open (a new one when none is). What is typed or attached
 * in the question box stays there. While an answer is being written nothing is asked.
 */
export function useAskAboutAchievement(
  ask: (question: string, opts?: AskOllamaOpts) => unknown,
  isAsking: boolean,
): (achievement: AskAchievement) => void {
  const latest = useRef({ ask, isAsking });
  latest.current = { ask, isAsking };
  return useCallback((achievement: AskAchievement) => {
    showMainToAsk();
    if (latest.current.isAsking) return;
    void latest.current.ask(achievementQuestion(achievement.name), { keepQuestionBox: true, attachments: [], buttonsWords: true });
  }, []);
}

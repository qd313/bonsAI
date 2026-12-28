/**
 * Title: What the "Look up the folder" card knows
 *
 * Purpose: Keeps, per answer, which game was offered, whether the card was pressed, and the line that took the general
 * line's place. Asks the back end its two questions: which game may be asked about, and, after "Look it up", the line.
 *
 * Used for: useProtonFolderCard.tsx (the card and the swapped line) and protonPathCode.tsx (the folder's look).
 *
 * Solves: Changing the tab or closing the panel takes the screen apart; a pressed card must not come back, and a folder
 * the person asked for must stay under the answer.
 *
 * Does not: Save anything. After the plugin restarts the saved answer has its general line again, and no card comes for
 * an answer written before this run: nothing is named that nobody confirmed in it.
 */
import { useSyncExternalStore } from "react";

import { callDeckyWithTimeout } from "../../shared/deckyCall";
import { forgetSwappedInLines, noteLineSwappedIn } from "../answer/markdown/pluginLines";
import type { AskThreadCollapsedTurn } from "../../types/bonsaiUi";

/** How the plugin's general line starts (proton_data_advice.py; a back-end test holds the two together). */
const PROTON_LINE_MARK = "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata";

export type ProtonFolderOffer = { appId: string; name: string; lineNow: string };

/* An answer that landed this long before the plugin was started counts as this run's: the two clocks are one. */
const SLACK_SECONDS = 5;

let startedAt = Date.now() / 1000;
/** By answer: the game on offer, or null once asked and none came (or none yet). */
const offers = new Map<string, ProtonFolderOffer | null>();
const pressed = new Set<string>();
const looking = new Set<string>();
const swaps = new Map<string, { from: string; to: string }>();
const paths = new Set<string>();
export const highlighted = new Set<string>();

let version = 0;
const listeners = new Set<() => void>();
function changed(): void {
  version += 1;
  listeners.forEach((fn) => fn());
}
/** Redraws the caller whenever something here changes. */
export function useProtonFolderStore(): number {
  return useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    () => version,
  );
}

/** The newest answer, when it came in this run of the plugin and carries the general line. */
export function answerToOfferFor(turn: AskThreadCollapsedTurn | undefined): string {
  if (!turn?.answerId || !turn.answer.includes(PROTON_LINE_MARK)) return "";
  return (turn.answeredAt ?? 0) >= startedAt - SLACK_SECONDS ? turn.answerId : "";
}

export const offerFor = (answerId: string): ProtonFolderOffer | null => offers.get(answerId) ?? null;
export const wasPressed = (answerId: string): boolean => pressed.has(answerId);
export const isLookingFor = (answerId: string): boolean => looking.has(answerId);

/** Asks the back end once which game this answer's card may name. No clear answer: no card. */
export function askForOffer(answerId: string, turn: AskThreadCollapsedTurn): void {
  if (offers.has(answerId)) return;
  offers.set(answerId, null);
  void callDeckyWithTimeout<[string, string, string, string], { app_id?: string; name?: string; line_now?: string }>(
    "check_proton_folder_card",
    /* A game that is only a guess (chatSlotTurns.ts) is not passed on: "this game" then gets no card. */
    [turn.question, turn.appIdGuessed ? "" : turn.appId ?? "", turn.appNameGuessed ? "" : turn.appName ?? "", turn.answer],
  )
    .then((got) => {
      if (!got?.app_id || !got.name || !got.line_now) return;
      offers.set(answerId, { appId: got.app_id, name: got.name, lineNow: got.line_now });
      changed();
    })
    .catch(() => undefined);
}

/** The card's one press. Out: the offer, to the first press only; else null. */
export function takeOffer(answerId: string): ProtonFolderOffer | null {
  const offer = offers.get(answerId);
  if (!offer || pressed.has(answerId)) return null;
  pressed.add(answerId);
  changed();
  return offer;
}

/**
 * "Look it up". The line is swapped in once it is here and `notBefore` has passed (the card is still up until then).
 * No line, or no answer from the back end: the general line stays.
 */
export async function lookUp(answerId: string, offer: ProtonFolderOffer, notBefore: Promise<unknown>): Promise<void> {
  looking.add(answerId);
  changed();
  const got = await callDeckyWithTimeout<[string, string], { line?: string }>("look_up_proton_folder", [
    offer.appId,
    offer.name,
  ]).catch(() => null);
  await notBefore;
  if (got?.line) {
    const path = /`([^`]+)`/.exec(got.line)?.[1];
    if (path) paths.add(path);
    swaps.set(answerId, { from: offer.lineNow, to: got.line });
    noteLineSwappedIn(got.line);
  }
  looking.delete(answerId);
  changed();
}

/** The turns to draw: an answer the person had looked up shows its folder line instead of the general one. */
export function withFolderLines(turns: AskThreadCollapsedTurn[]): AskThreadCollapsedTurn[] {
  if (!turns.some((t) => t.answerId && swaps.has(t.answerId))) return turns;
  return turns.map((t) => {
    const swap = t.answerId ? swaps.get(t.answerId) : undefined;
    return swap ? { ...t, answer: t.answer.replace(swap.from, () => swap.to) } : t;
  });
}

/** Is this the path the back end gave after a "Look it up"? */
export const isLookedUpPath = (text: string): boolean => paths.has(text);

/** Test-only reset. `now`: when this run of the plugin began, in seconds since 1970. */
export function resetProtonFolderForTests(now = 0): void {
  startedAt = now;
  offers.clear();
  pressed.clear();
  looking.clear();
  swaps.clear();
  forgetSwappedInLines();
  paths.clear();
  highlighted.clear();
}

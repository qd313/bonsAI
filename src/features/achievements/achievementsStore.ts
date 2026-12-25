/**
 * Title: What bonsAI knows about the running game's achievements, and whether their list is open
 *
 * Purpose: Keeps, outside any screen, each game's last answer from Steam (so the count on the game's name is
 * there at once) and whether the list of missing ones is open in the Search tab. Opening it switches to that tab;
 * leaving it by B goes back to Main with the highlight on the game's name.
 *
 * Used for: The game's name button in the question box (the count and the press), SearchTab.tsx and
 * AchievementsView.tsx (the list), useSearchTabPayload.tsx (closes it when another tab shows).
 *
 * Solves: The button and the list are on two tabs that are never drawn together, and a rebuilt screen must not
 * start again from nothing: a count that dropped to nothing while the list was read again would take the button
 * away from under the highlight.
 *
 * Does not: Read Steam itself (steamAchievements.ts) or draw anything. Nothing is saved to disk; an answer is
 * kept as long as the plugin runs.
 */
import { useEffect, useSyncExternalStore } from "react";

import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { switchToTab } from "../search-tab/searchJumpStore";
import { missingInOrder, readSteamAchievements, type Achievement } from "./steamAchievements";

export type GameAchievements = {
  /** "none": no game, a game without achievements or no answer from Steam. "loading": the first answer is not in yet. */
  state: "none" | "loading" | "ready";
  /** How many are still missing; it stays at the last count while the list is read again. */
  missing: number;
  /** The missing ones, in the order the list shows them. */
  list: readonly Achievement[];
};

export type OpenAchievements = {
  appId: string;
  /** The game's name, for the list's heading. */
  name: string;
  /** False when "Hide spoilers until I tap" is off: hidden achievements then show open. */
  hideSpoilers: boolean;
};

const NONE: GameAchievements = { state: "none", missing: 0, list: [] };
const LOADING: GameAchievements = { state: "loading", missing: 0, list: [] };

const known = new Map<string, GameAchievements>();
const reading = new Set<string>();
let open: OpenAchievements | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}

function tell(): void {
  listeners.forEach((l) => l());
}

/* A second read that found the same thing changes nothing: the rows on screen stay the ones they were. */
function keep(appId: string, next: GameAchievements): void {
  if (JSON.stringify(known.get(appId)) === JSON.stringify(next)) return;
  known.set(appId, next);
  tell();
}

async function read(appId: string): Promise<void> {
  if (reading.has(appId)) return;
  reading.add(appId);
  if (!known.has(appId)) keep(appId, LOADING);
  const answer = await readSteamAchievements(appId);
  reading.delete(appId);
  if (answer === null) {
    /* No answer this time: an earlier list stays. */
    if (known.get(appId)?.state !== "ready") keep(appId, NONE);
    return;
  }
  if (answer.length === 0) return keep(appId, NONE);
  const list = missingInOrder(answer);
  keep(appId, { state: "ready", missing: list.length, list });
}

/**
 * In: the running game's number, or nothing.
 * Out: that game's state, count and missing ones. Every screen that starts using it reads Steam again, and shows
 *      the last answer meanwhile.
 */
export function useGameAchievements(appId: string | null | undefined): GameAchievements {
  const id = appId?.trim() ?? "";
  useEffect(() => {
    if (id) void read(id);
  }, [id]);
  return useSyncExternalStore(subscribe, () => (id ? known.get(id) ?? LOADING : NONE));
}

/** The list that is open in the Search tab, or null. */
export function useOpenAchievements(): OpenAchievements | null {
  return useSyncExternalStore(subscribe, () => open);
}

/** Open the list for a game in the Search tab. False (and nothing opens) when the tabs cannot be switched. */
export function openAchievements(appId: string, name: string, opts: { hideSpoilers?: boolean } = {}): boolean {
  open = { appId, name, hideSpoilers: opts.hideSpoilers !== false };
  tell();
  if (switchToTab("search")) return true;
  closeAchievements();
  return false;
}

/** Close the list and stay on whatever tab is showing (LB and RB have already moved on). */
export function closeAchievements(): void {
  if (open === null) return;
  open = null;
  tell();
}

/* Main is drawn a moment after the switch, and Steam fills a new control's node a moment after that. */
const RING_TRIES = 20;
const RING_BEAT_MS = 50;
let ringTimer: number | undefined;

function ringTo(stop: "ask-game" | "unified-input", left: number): void {
  ringTimer = window.setTimeout(() => {
    if (takeNavFocus(stop)) return;
    if (left > 1) ringTo(stop, left - 1);
    else if (stop !== "unified-input") takeNavFocus("unified-input");
  }, RING_BEAT_MS);
}

function showMain(stop: "ask-game" | "unified-input"): void {
  closeAchievements();
  if (!switchToTab("main")) return;
  window.clearTimeout(ringTimer);
  ringTo(stop, RING_TRIES);
}

/** B on the list: close it, show Main, and put the highlight on the game's name, else on the question box. */
export function backFromAchievements(): void {
  showMain("ask-game");
}

/** A row was pressed to ask about it: close the list and show Main with the highlight on the question box. */
export function showMainToAsk(): void {
  showMain("unified-input");
}

/** The missing achievements Steam last answered for a game; none when it has not been read. */
export function missingOf(appId: string): readonly Achievement[] {
  return known.get(appId)?.list ?? NONE.list;
}

/** Back to a fresh store; for the tests. */
export function resetAchievementsStore(): void {
  window.clearTimeout(ringTimer);
  known.clear();
  reading.clear();
  open = null;
  listeners.clear();
}

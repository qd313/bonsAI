/**
 * Title: Knowing a screenshot was just taken
 *
 * Purpose: A player takes a screenshot with Steam's own button, opens bonsAI, and wants to ask about it.
 * Today they must walk five presses through the attach menu to find it. This file is the memory that
 * makes a shortcut possible: it asks the back end for the single newest picture, decides whether it is
 * "fresh" (taken in the last two minutes), and remembers it as an offer until a person uses it, asks a
 * question without it, or it grows too old. It is a small store with no screen code in it, so the
 * panel's rebuild (Quick Access Menu closing and opening again throws the screen's tree away) does not
 * lose the offer; `useFreshScreenshotOffer.ts` is the thin layer the screen uses.
 *
 * Used for: `useFreshScreenshotOffer.ts` (reads the offer, refreshes it when the panel opens);
 * `useScreenshotBrowser.ts` (tells the store about a picture bonsAI's own "Close menu & take
 * screenshot" just made).
 *
 * Solves: nothing knew a picture was new. Also keeps the three promises this feature must keep:
 * (1) with the Media library permission off or the Kids lock on, no listing call is made at all and
 * any waiting offer is thrown away; (2) a picture's path always comes from the back end's own
 * listing or from `take_steam_screenshot`'s own answer, never built here; (3) one picture is offered
 * at most once.
 *
 * Does not: Attach anything by itself except, when `OWN_CAPTURE_BEHAVIOUR` is "attach", hand the
 * hook the picture bonsAI's own capture just made. Does not draw an offer, and does not read the
 * Kids lock or the permission: the caller passes `allowed`, already the gated answer.
 *
 * How it works:
 * 1. `refreshFreshScreenshot({ allowed })` is the only place that asks the back end. With `allowed`
 *    false it clears the offer and returns before any call. Otherwise it asks at most once per
 *    `FRESH_SCREENSHOT_RECHECK_MS`, for one item of any game (`["", 1]`).
 * 2. The answer is kept as the offer only when it is a real item, not handled, and fresh (see
 *    `isFresh`). A failure, a refusal or an empty list is "no offer", never an error on screen.
 *    A generation counter drops an answer that arrives after the permission went off.
 * 3. `noteOwnCapture()` takes the picture `take_steam_screenshot` answered with: "offer" makes it the
 *    offer, "attach" leaves a mark `takePendingOwnCapture()` hands out once, "today" ignores it.
 * 4. `markFreshScreenshotHandled()` forgets the offer if it is that path and remembers the last 20
 *    paths so none is offered twice.
 * 5. `getFreshScreenshotOffer()` drops a picture past its window; `getScreenshotOfferPastWindow()`
 *    does not, for the hook's one case: the ring resting on the offer when the two minutes run out.
 * 6. The notice after a Steam screenshot (plan 110d): `requestFreshScreenshotRecheck()` lifts the
 *    five-second wait and tells the open panel's hook to look again; a tap on the notice also leaves
 *    `markAttachNextOffer()`, which the hook takes once (`takeAttachNextOffer()`) when bonsAI opens,
 *    to attach the newest fresh picture from the listing. The mark is held until bonsAI opens, at
 *    most the two-minute window (board 9, tab 9, e1-A: "bonsAI is holding the picture").
 *
 * Gotchas: The picture's time (`mtime`) is in seconds, the window is in milliseconds. A picture
 * copied into Steam's folder gets the copy's time, so it counts as just taken (the Deck driver's
 * `scripts/deck_place_picture.py` relies on that). The offer carries the back end's preview string
 * (on the Deck, with no image library there, the whole file as text), so it sits in memory until it
 * is handled, replaced or cleared.
 */
import type { ScreenshotItem } from "../../types/bonsaiUi";
import { callDeckyWithTimeout } from "../../shared/deckyCall";

/** A picture counts as fresh for this long after it was saved (call f2, answered: two minutes). */
export const FRESH_SCREENSHOT_WINDOW_MS = 120_000;
/** The back end is asked about the newest picture at most this often. */
export const FRESH_SCREENSHOT_RECHECK_MS = 5_000;

/** What happens to the picture bonsAI's own "Close menu & take screenshot" makes (call f3). */
export type OwnCaptureBehaviour = "offer" | "attach" | "today";
/** Call f3, answered: "offer". The question box offers it like any fresh screenshot. */
export const OWN_CAPTURE_BEHAVIOUR: OwnCaptureBehaviour = "offer";

const CLOCK_ALLOWANCE_S = 5;
const HANDLED_MEMORY = 20;

type ListResponse = { success?: boolean; items?: unknown };

let offer: ScreenshotItem | null = null;
let pendingOwn: ScreenshotItem | null = null;
let handled: string[] = [];
let lastCheckAt: number | null = null;
let generation = 0;
let attachMarkAt: number | null = null;
const listeners = new Set<() => void>();
const recheckListeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((fn) => fn());
}

/** Taken no more than the window ago, and not more than five seconds "in the future". */
function isFresh(item: ScreenshotItem, nowMs: number): boolean {
  const ageSeconds = nowMs / 1000 - item.mtime;
  return ageSeconds <= FRESH_SCREENSHOT_WINDOW_MS / 1000 && ageSeconds >= -CLOCK_ALLOWANCE_S;
}

function isUsableItem(value: unknown): value is ScreenshotItem {
  if (!value || typeof value !== "object") return false;
  const v = value as Partial<ScreenshotItem>;
  return typeof v.path === "string" && v.path !== "" && typeof v.mtime === "number" && Number.isFinite(v.mtime);
}

function setOffer(next: ScreenshotItem | null): void {
  const changed = (offer?.path ?? null) !== (next?.path ?? null);
  offer = next;
  if (changed) notify();
}

/**
 * Looks at the single newest picture and keeps it as the offer when it is fresh.
 * In: `allowed` (the gated permission), `now` in ms (tests pass it). Out: nothing; read the result
 * with `getFreshScreenshotOffer()`. Can go wrong: nothing reaches the caller, every failure is
 * "no offer".
 */
export async function refreshFreshScreenshot({
  allowed,
  now = Date.now(),
}: {
  allowed: boolean;
  now?: number;
}): Promise<void> {
  if (!allowed) {
    generation += 1;
    lastCheckAt = null;
    pendingOwn = null;
    setOffer(null);
    return;
  }
  if (lastCheckAt !== null && now - lastCheckAt < FRESH_SCREENSHOT_RECHECK_MS) return;
  lastCheckAt = now;
  const ticket = generation;
  let next: ScreenshotItem | null = null;
  try {
    const response = await callDeckyWithTimeout<[string, number], ListResponse>("list_recent_screenshots", ["", 1]);
    const first = response?.success && Array.isArray(response.items) ? response.items[0] : null;
    if (isUsableItem(first) && isFresh(first, now) && !handled.includes(first.path)) next = first;
  } catch {
    next = null;
  }
  if (ticket !== generation) return;
  setOffer(next);
}

/** The picture `take_steam_screenshot` just answered with. What it does is call f3 (see the top). */
export function noteOwnCapture(
  item: ScreenshotItem,
  behaviour: OwnCaptureBehaviour = OWN_CAPTURE_BEHAVIOUR,
  now: number = Date.now(),
): void {
  if (behaviour === "today" || !isUsableItem(item) || handled.includes(item.path) || !isFresh(item, now)) return;
  if (behaviour === "offer") {
    setOffer(item);
  } else {
    pendingOwn = item;
  }
}

/**
 * The second line of the "Screenshot saved" notice after bonsAI's own capture, per call f3. Only for
 * a player with the Media library permission on; `useScreenshotBrowser.ts` keeps its old line otherwise.
 */
export function ownCaptureNoticeBody(behaviour: OwnCaptureBehaviour = OWN_CAPTURE_BEHAVIOUR): string {
  if (behaviour === "offer") return "Open bonsAI again: it is offered by the question box.";
  if (behaviour === "attach") return "It is attached to your next question.";
  return "Find it under Attach → Attach recent screenshot.";
}

/** The mark "attach" leaves, handed out once and only while the picture is still inside the window. */
export function takePendingOwnCapture(now: number = Date.now()): ScreenshotItem | null {
  const item = pendingOwn;
  pendingOwn = null;
  return item && isFresh(item, now) && !handled.includes(item.path) ? item : null;
}

/** Forgets the offer if it is this path, and remembers the path (the last 20) so it is not offered again. */
export function markFreshScreenshotHandled(path: string): void {
  handled = [...handled.filter((p) => p !== path), path].slice(-HANDLED_MEMORY);
  if (pendingOwn?.path === path) pendingOwn = null;
  if (offer?.path === path) setOffer(null);
}

/** The picture on offer, or null. A picture that has aged past the window is no longer offered. */
export function getFreshScreenshotOffer(now: number = Date.now()): ScreenshotItem | null {
  return offer && isFresh(offer, now) ? offer : null;
}

/**
 * The picture on offer even after its window, for one caller only: the hook keeps it while the ring
 * rests on it, so the clock never changes the chip under the ring (`useFreshScreenshotOffer.ts`).
 * Still null once it is used, cleared (permission off) or replaced.
 */
export function getScreenshotOfferPastWindow(): ScreenshotItem | null {
  return offer;
}

/**
 * Asks for a fresh look now: the five-second wait is lifted and the open panel's hook (if any) looks
 * again with its own gated permission. Nothing is asked of the back end here.
 */
export function requestFreshScreenshotRecheck(): void {
  lastCheckAt = null;
  recheckListeners.forEach((fn) => fn());
}

export function subscribeFreshScreenshotRecheck(listener: () => void): () => void {
  recheckListeners.add(listener);
  return () => {
    recheckListeners.delete(listener);
  };
}

/** A tap on the screenshot notice: attach the newest fresh picture the next time bonsAI opens. */
export function markAttachNextOffer(now: number = Date.now()): void {
  attachMarkAt = now;
}

/**
 * True once, when the tap's mark is still live (no older than the two-minute window); the mark is
 * gone after this call either way.
 */
export function takeAttachNextOffer(now: number = Date.now()): boolean {
  const at = attachMarkAt;
  attachMarkAt = null;
  return at !== null && now - at >= 0 && now - at <= FRESH_SCREENSHOT_WINDOW_MS;
}

export function subscribeFreshScreenshot(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Tests only: back to a fresh start. */
export function resetFreshScreenshotForTests(): void {
  offer = null;
  pendingOwn = null;
  handled = [];
  lastCheckAt = null;
  generation = 0;
  attachMarkAt = null;
  listeners.clear();
  recheckListeners.clear();
}

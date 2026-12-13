/**
 * Title: The Kids lock told to the back end from the moment the plugin loads
 *
 * Purpose: Steam's own parental lock ("Kids lock") turns off every bonsAI permission while it is on.
 * Until now only the open panel told the back end about it, and only when it changed, so with the
 * panel never opened since the Deck started the back end believed the lock was off. This file
 * listens to Steam for as long as the plugin is loaded, panel open or not, and tells the back end
 * every time Steam gives a clear answer, locked or not (plan 110d, call d5-A: "for everything").
 * Downloads, the screenshot watch and every other back-end guard then follow Steam with the panel
 * closed too.
 *
 * Used for: `src/index.tsx` starts it when the plugin loads and stops it on unload;
 * `screenshotNoticeWatch.ts` reads `kidsLockReadAtLoad()` before it shows a notice.
 *
 * Solves: The back end starts every load believing the lock is off (main.py sets it so) and the
 * screenshot watch waits for its first report, so a notice could not work without this.
 *
 * Does not: Report anything while Steam has not answered ("not known yet" sends nothing, so a slow
 * or missing answer can never unlock what was locked). Does not replace `useKidsLock`, which still
 * decides the open panel's own view; both follow the same Steam answers.
 *
 * How it works:
 * 1. `subscribeSteamParental` calls back with `{ locked }` or `undefined`; only the first is used.
 * 2. Each answer is queued, so the back end hears them in Steam's order; an answer that is no longer
 *    Steam's newest when its turn comes (or between retries) is dropped, never sent late.
 * 3. The first report of a load is retried (four tries in about 30 seconds) because the back end
 *    may still be starting; later reports get `pushKidsLockState`'s own one retry.
 */
import { subscribeSteamParental } from "./steamParental";
import { pushKidsLockState } from "./useKidsLock";

/** Waits between the tries of the first report: tries at 0, 5, 15 and 30 seconds. */
export const FIRST_REPORT_RETRY_DELAYS_MS = [5_000, 10_000, 15_000] as const;

let lockRead: boolean | undefined;

/** What Steam last said since the plugin loaded: true locked, false not, undefined not known yet. */
export function kidsLockReadAtLoad(): boolean | undefined {
  return lockRead;
}

/** Start listening and reporting. Returns the stop function (safe to call twice). */
export function startKidsLockReport(): () => void {
  let stopped = false;
  let firstLanded = false;
  let queue: Promise<void> = Promise.resolve();
  const timers = new Set<number>();

  const wait = (ms: number) =>
    new Promise<void>((resolve) => {
      const id = window.setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });

  const report = async (locked: boolean): Promise<void> => {
    // Only Steam's newest answer is ever sent: a queued or retried older one is dropped, so a slow
    // back end can never hear a stale "unlocked" after "locked" (audit of lane NB).
    if (stopped || lockRead !== locked) return;
    if (firstLanded) {
      await pushKidsLockState(locked);
      return;
    }
    for (let attempt = 0; ; attempt += 1) {
      if (await pushKidsLockState(locked)) break;
      if (stopped || attempt >= FIRST_REPORT_RETRY_DELAYS_MS.length) break;
      await wait(FIRST_REPORT_RETRY_DELAYS_MS[attempt]);
      if (stopped || lockRead !== locked) return; // a newer answer is queued and takes over the retries
    }
    firstLanded = true;
  };

  const unsubscribe = subscribeSteamParental((snapshot) => {
    if (stopped || snapshot === undefined) return;
    lockRead = snapshot.locked;
    const locked = snapshot.locked;
    queue = queue.then(() => report(locked));
  });

  return () => {
    if (stopped) return;
    stopped = true;
    for (const id of timers) window.clearTimeout(id);
    timers.clear();
    lockRead = undefined;
    unsubscribe();
  };
}

/**
 * Title: The "Offer to ask about new screenshots" switch, read and changed without a new prop
 *
 * Purpose: The Settings switch that turns on bonsAI's notice after each Steam screenshot (plan 110d, lane NC;
 * the setting `screenshot_notice_enabled`, off until a person turns it on, pick d2-off). Its row sits several
 * files below usePluginSettings, and it also needs to know whether "Read game & screenshot context" is on,
 * because the switch is greyed while that permission is off. Both values, and the way to change the switch,
 * are read from here.
 *
 * Used for: usePluginSettings.ts publishes the switch's value, the permission and the switch's change function
 * whenever one of them changes; src/index.tsx publishes Steam's Kids lock beside them (it owns the lock, and
 * runs after the settings hook); SettingsTabScreenshotNoticeRow.tsx (the switch) and SettingsTab.tsx (the
 * section's summary line) read them through useScreenshotNotice.
 *
 * Solves: Threading a value, a permission and a setter down through index.tsx and the Settings tab's payload
 * hook would add three to what scripts/shell_seam.mjs counts as "things the main screen hands down to its
 * tabs", a number that may only shrink. The shape of openSectionsAsYouWalkSignal.ts.
 *
 * Does not: Save anything itself (the change function is usePluginSettings' own setter, so the setting saves
 * like every other), or start the folder watch (the back end does that inside the save). The permission here
 * is the saved one. While the lock is on the value read is off and a change is dropped; the saved value stays
 * and comes back when the lock ends. The back end keeps the watch off under the lock whatever is saved. Before
 * the hook has published (a test drawing a tab alone), the switch is off, the permission is off, there is no
 * lock and a change does nothing.
 */
import { useSyncExternalStore } from "react";

/** What the switch's row needs: whether it shows on, whether the permission lets it work, the lock, and how to change it. */
export type ScreenshotNoticeState = {
  /** What the switch shows: the saved value, or off while Steam's Kids lock is on (the saved value is kept). */
  on: boolean;
  /** "Read game & screenshot context" (the back end's media_library_access); the switch is greyed without it. */
  permission: boolean;
  /** Steam's Kids lock is on: the switch is greyed and off, and a press changes nothing (plan 111, card k4-A). */
  locked: boolean;
};

let saved = false;
let state: ScreenshotNoticeState = { on: false, permission: false, locked: false };
let change: ((value: boolean) => void) | null = null;
const listeners = new Set<() => void>();

function setState(next: ScreenshotNoticeState): void {
  if (state.on === next.on && state.permission === next.permission && state.locked === next.locked) return;
  state = next;
  listeners.forEach((listener) => listener());
}

/** Called by usePluginSettings each time the value or the permission changes, with its own setter for the setting. */
export function publishScreenshotNotice(on: boolean, permission: boolean, setter: (value: boolean) => void): void {
  change = setter;
  saved = on;
  setState({ on: on && !state.locked, permission, locked: state.locked });
}

/** Called by the plugin entry each time Steam's Kids lock turns on or off; the saved switch value is not touched. */
export function publishScreenshotNoticeLock(locked: boolean): void {
  setState({ on: saved && !locked, permission: state.permission, locked });
}

function read(): ScreenshotNoticeState {
  return state;
}

/** Turn the switch on or off through the settings hook; nothing happens before the hook has published. */
function changeScreenshotNotice(value: boolean): void {
  if (state.locked) return;
  change?.(value);
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** The switch's state and the way to change it, re-rendering the caller whenever either value changes. */
export function useScreenshotNotice(): [ScreenshotNoticeState, (value: boolean) => void] {
  return [useSyncExternalStore(subscribe, read), changeScreenshotNotice];
}

/** Test-only reset: off, the permission off, no lock, no change function, no listeners. */
export function resetScreenshotNoticeForTests(): void {
  saved = false;
  state = { on: false, permission: false, locked: false };
  change = null;
  listeners.clear();
}

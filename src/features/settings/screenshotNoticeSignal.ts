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
 * whenever one of them changes; SettingsTabScreenshotNoticeRow.tsx (the switch) and SettingsTab.tsx (the
 * section's summary line) read them through useScreenshotNotice.
 *
 * Solves: Threading a value, a permission and a setter down through index.tsx and the Settings tab's payload
 * hook would add three to what scripts/shell_seam.mjs counts as "things the main screen hands down to its
 * tabs", a number that may only shrink. The shape of openSectionsAsYouWalkSignal.ts.
 *
 * Does not: Save anything itself (the change function is usePluginSettings' own setter, so the setting saves
 * like every other), or start the folder watch (the back end does that inside the save). The permission here
 * is the saved one: the Kids lock is applied by the back end, which keeps the watch off under the lock
 * whatever this switch shows. Before the hook has published (a test drawing a tab alone), the switch is off,
 * the permission is off and a change does nothing.
 */
import { useSyncExternalStore } from "react";

/** What the switch's row needs: whether it is on, whether the permission lets it work, and how to change it. */
export type ScreenshotNoticeState = {
  on: boolean;
  /** "Read game & screenshot context" (the back end's media_library_access); the switch is greyed without it. */
  permission: boolean;
};

let state: ScreenshotNoticeState = { on: false, permission: false };
let change: ((value: boolean) => void) | null = null;
const listeners = new Set<() => void>();

/** Called by usePluginSettings each time the value or the permission changes, with its own setter for the setting. */
export function publishScreenshotNotice(on: boolean, permission: boolean, setter: (value: boolean) => void): void {
  change = setter;
  if (state.on === on && state.permission === permission) return;
  state = { on, permission };
  listeners.forEach((listener) => listener());
}

function read(): ScreenshotNoticeState {
  return state;
}

/** Turn the switch on or off through the settings hook; nothing happens before the hook has published. */
function changeScreenshotNotice(value: boolean): void {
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

/** Test-only reset: off, the permission off, no change function, no listeners. */
export function resetScreenshotNoticeForTests(): void {
  state = { on: false, permission: false };
  change = null;
  listeners.clear();
}

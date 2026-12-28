/**
 * Title: Change one of bonsAI's settings because a sentence asked for it
 *
 * Purpose: The one function that applies such a change, `changeSettingByAsking()`. It saves through the same setter
 * the Settings tab's own row uses, and hands back how to undo it.
 *
 * Used for: askSettingsAnswer.ts (a short plain order, done at once) and whatever offers a change under an answer.
 * usePluginSettings.ts hands in the settings as they stand and the setters.
 *
 * Solves: The Ask bar and the chat are far from the settings, and a change made there must not have rules of its own.
 *
 * Does not: Read a sentence (askSettingsMatch.ts) or draw the line (AskSettingLine.tsx).
 *
 * How it works: The laws are checked here, at the moment of the change, whoever asks. Only a setting the list marks
 * "change", only a value the list knows, never a move that would show more spoilers, and nothing the Kids lock
 * forbids. The way back it hands out puts back exactly what was there, a spoiler setting too: what that uncovers was in
 * view before. It asks the Kids lock again.
 */
import { useSyncExternalStore } from "react";

import { kidsLocked } from "../permissions/pressedAllow";
import { askSetting, showsMoreSpoilers, type AskSettingValue } from "./askSettingsList";
import type { AskSettingsNow } from "./askSettingsMatch";

type Setters = Partial<Record<string, (value: never) => void>>;

/** What stands in the settings now, and the setters; null until they are loaded, and with no plugin on screen. */
let live: { now: AskSettingsNow; setters: Setters } | null = null;
const listeners = new Set<() => void>();

function setLive(next: typeof live): void {
  live = next;
  listeners.forEach((tell) => tell());
}

/** Called by usePluginSettings each time a setting changes. In: null where nothing may be changed yet. */
export function publishSettingsForAsking(now: AskSettingsNow | null, setters: object): void {
  setLive(now && { now, setters: setters as Setters });
}

export function settingsForAsking(): AskSettingsNow | null {
  return live?.now ?? null;
}

/** The same, for a screen: it is drawn again when a setting changes. */
export function useSettingsForAsking(): AskSettingsNow | null {
  return useSyncExternalStore((tell) => {
    listeners.add(tell);
    return () => listeners.delete(tell);
  }, settingsForAsking);
}

/** Where one setting stands now. */
export function askSettingValueNow(setting: string, now: AskSettingsNow | null): AskSettingValue | undefined {
  const entry = askSetting(setting);
  return entry.may === "change" ? now?.[entry.field as keyof AskSettingsNow] : undefined;
}

/** The setter's own call. False: no such setting to change, nothing loaded, or the Kids lock forbids it. */
function save(setting: string, value: AskSettingValue): boolean {
  const entry = askSetting(setting);
  if (entry.may !== "change" || !live || (kidsLocked() && !entry.underKidsLock)) return false;
  (live.setters[entry.setter] as (value: AskSettingValue) => void)(value);
  /* The next question may come before the screen is drawn again. */
  setLive({ ...live, now: { ...live.now, [entry.field]: value } });
  return true;
}

export type SettingChange = { setting: string; from: AskSettingValue; to: AskSettingValue; undo: () => boolean };

/** In: a setting's id in the list, and the new value. Out: what was changed, with its way back; null when nothing was. */
export function changeSettingByAsking(setting: string, to: AskSettingValue): SettingChange | null {
  const from = askSettingValueNow(setting, settingsForAsking());
  if (from === undefined || from === to || showsMoreSpoilers(setting, from, to)) return null;
  if (!askSetting(setting).values?.some((v) => v.value === to) || !save(setting, to)) return null;
  return { setting, from, to, undo: () => save(setting, from) };
}

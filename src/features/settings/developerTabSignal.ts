/**
 * Title: Whether the Developer tab is turned on — read without a new prop
 *
 * Purpose: A control that should show only when the Developer tab is on, and sits several files below
 * usePluginSettings with no prop carrying this value, reads it from here. (Find LAN was the first; it now
 * shows for everyone, so nothing reads this at the moment.) Same shape and same reason as
 * settingsLoadedSignal.ts: threading a new value through index.tsx and the tab's payload hook
 * raises the shell-seam count, which is only supposed to shrink.
 *
 * Used for: usePluginSettings.ts writes it whenever its own showDeveloperTab value changes;
 * code that needs the value at the moment it runs reads it with peekDeveloperTabShown.
 *
 * Does not: replace the showDeveloperTab setting. Anywhere that already receives it as a prop
 * (the Settings tab, the Developer tab) should keep using the prop.
 */
let shown = false;

/** Called by usePluginSettings each time its showDeveloperTab value changes. */
export function publishDeveloperTabShown(value: boolean): void {
  if (shown === value) return;
  shown = value;
}

/** A synchronous read, for code that only needs the value at the moment it runs. */
export function peekDeveloperTabShown(): boolean {
  return shown;
}

/** Test-only reset. */
export function resetDeveloperTabSignalForTests(): void {
  shown = false;
}

/**
 * Title: The Settings tab's chain of folded sections
 *
 * Purpose: Lists the Settings tab's sections in order with where the ring enters each one from above
 * (its first control) and from below (its last), which the section lines use for Down into an open
 * section and Up into the open section above (FoldedSection.tsx). Also hands each section
 * body a ref, so those two entries find their control inside that body and nowhere else. Each entry also
 * carries finders for the same two controls (`firstStop`, `lastStop`), which find without moving: "Open
 * sections as you walk" (autoFold.ts) reads them to know a section's first and last setting.
 *
 * Used for: SettingsTab.tsx.
 *
 * Solves: The sections are separate files and Steam's own guess at Up and Down between them does not
 * follow the tab's order once a section can be closed. A section's body registers its element here; the
 * entry looks only inside that element (never the page: under Decky the global document is the wrong
 * one) and gives focus through `focusInTabBody`, which plans the pane's place first so the browser's own
 * scroll on focus never jumps it (useTabBodyFocusScroll.ts).
 *
 * Does not: Move the ring across containers (the section lines do that through Steam's own transfer), or
 * decide which control is greyed: a section that must skip one knows its own state and does not call
 * these.
 *
 * Gotchas: A control is "the innermost thing Steam navigates": a Focusable wrapped around a button is not
 * a stop of its own, the button inside it is. The single-row choice sections (Text size, Suggestion chips)
 * enter on their first button from either side, so Up from the line below does not land on the far end of the
 * row; the spoiler tier row enters on its Default button.
 */
import { useCallback, useMemo, useRef } from "react";

import { focusInTabBody } from "../../shared/dpad/useTabBodyFocusScroll";
import { plainHop } from "../../shared/dpad/lostFocusHop";
import type { FoldChainSection } from "../folded-tabs/FoldedSection";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { CLEAR_CACHE_STOP } from "./SettingsTabDataSection";
import { ABOUT_LAST_STOP } from "./sections/AboutSection";
import { settingsSectionIds, type SettingsSectionId } from "./settingsTabFolds";

/** What Steam navigates inside a section body. */
const STOP_SELECTOR = "[tabindex], button, input";

/**
 * Sections that are one row of buttons: the ring enters on the first button from above and from below. Screenshot
 * quality is not in this set: its last control is the screenshot notice's switch, entered from below.
 */
const FIRST_BUTTON_BOTH_WAYS: ReadonlySet<SettingsSectionId> = new Set(["textsize", "chips"]);

/**
 * Sections whose last row is a row of buttons with a button it is always entered on: coming up from the line below,
 * the ring enters on that button (Default, in the spoiler tier row), not on the far end of the row. The value is the
 * entry button's own marker, read inside the section body only. Data is entered from below on Clear cache..., the
 * button Down leaves from. About is entered from below on its last link button, not on the QR code beside the
 * buttons, which the walk reaches only sideways.
 */
const ENTRY_BUTTON_OF_LAST_ROW: Readonly<Partial<Record<SettingsSectionId, string>>> = {
  spoilers: '[data-bonsai-spoiler-tier-row="true"] [data-bonsai-choice-entry="true"]',
  data: '.bonsai-settings-cache-row [data-bonsai-choice-entry="true"]',
  about: '[data-bonsai-about-link="bugs"]',
};

/** The stops inside `host`, top to bottom: the innermost matches only. */
function stopsIn(host: HTMLElement): HTMLElement[] {
  // focus-patterns-allow: element-scoped query on the section body's own ref, the sanctioned pattern (useOllamaTabFocus.ts).
  const all = Array.from(host.querySelectorAll<HTMLElement>(STOP_SELECTOR));
  // focus-patterns-allow: element-scoped query on the section body's own ref, the sanctioned pattern (useOllamaTabFocus.ts).
  return all.filter((el) => !el.querySelector(STOP_SELECTOR));
}

/** The stop a section is entered on, found without moving anything (the walk's rule reads it too, autoFold.ts). */
function findStop(host: HTMLElement | null | undefined, last: boolean, entryOfLastRow?: string): HTMLElement | null {
  if (!host) return null;
  const stops = stopsIn(host);
  // A section ending in a row of buttons enters on that row's entry button from below.
  // focus-patterns-allow: element-scoped query on the section body's own ref, the sanctioned pattern (useOllamaTabFocus.ts).
  const entry = entryOfLastRow && last ? host.querySelector<HTMLElement>(entryOfLastRow) : null;
  return (entry && stops.includes(entry) ? entry : last ? stops[stops.length - 1] : stops[0]) ?? null;
}

/**
 * The row a section's last control is in, as a Steam node: only the tab's last section needs one, for Up from the
 * floating Open all button while the page has lost the browser's focus. That is Data today, and About once listed.
 */
const LAST_ROW_NODE: Readonly<Partial<Record<SettingsSectionId, string>>> = {
  data: CLEAR_CACHE_STOP,
  about: ABOUT_LAST_STOP,
};

function focusStop(host: HTMLElement | null | undefined, last: boolean, entryOfLastRow?: string): boolean {
  const target = findStop(host, last, entryOfLastRow);
  if (!target) return false;
  return plainHop(target, last ? "settings-line-up-into-section" : "settings-line-down", () => focusInTabBody(target));
}

/** The tab's section chain, and the ref each section body registers itself with. */
export function useSettingsTabFocus() {
  const hosts = useRef(new Map<string, HTMLElement>());
  const refs = useRef(new Map<string, (el: HTMLElement | null) => void>());

  /** A stable ref callback for section `id`'s body (a new function each render would unregister and re-register it). */
  const bodyRef = useCallback((id: string) => {
    let ref = refs.current.get(id);
    if (!ref) {
      ref = (el) => {
        if (el) hosts.current.set(id, el);
        else hosts.current.delete(id);
      };
      refs.current.set(id, ref);
    }
    return ref;
  }, []);

  const chain = useMemo<FoldChainSection[]>(
    () =>
      settingsSectionIds().map((id) => ({
        id,
        enterFromTop: () => focusStop(hosts.current.get(id), false),
        enterFromBottom: () => focusStop(hosts.current.get(id), !FIRST_BUTTON_BOTH_WAYS.has(id), ENTRY_BUTTON_OF_LAST_ROW[id]),
        firstStop: () => findStop(hosts.current.get(id), false),
        lastStop: () => findStop(hosts.current.get(id), !FIRST_BUTTON_BOTH_WAYS.has(id), ENTRY_BUTTON_OF_LAST_ROW[id]),
        ...(LAST_ROW_NODE[id] ? { lastNav: () => bonsaiSettingRowNav(LAST_ROW_NODE[id]!) } : null),
      })),
    [],
  );

  return { chain, bodyRef };
}

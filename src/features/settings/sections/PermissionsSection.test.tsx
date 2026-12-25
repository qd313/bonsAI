/**
 * Title: The Permissions rows inside Settings, on the real tab
 * Purpose: With the switch for the section on, the four permissions are drawn in board 22's words and wired like
 *          any other section: A on one saves it, Steam's Kids lock greys all four and saves nothing, the longer line
 *          is in the strip, and the D-pad walks line, four switches, next line and back under Steam's scroll. While
 *          a download's bar shows, Down from the last switch still goes to the next line: the bar is reached from the
 *          tab's end, as from every folded tab, or the sections below could not be reached at all.
 * Used for: sections/PermissionsSection.tsx.
 * Does not: Walk with the page's focus lost (SettingsTab.newSections.lostFocus.test.tsx), or follow a link here
 *           (permissionLinks.test.tsx).
 */
import React, { useState } from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  /* Steam's switch row: a stop of its own, greyed or not; a click is A, which hands the switch the flipped value. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked, onChange, description: _d, disabled, ...rest } = p;
    return (
      <SteamRingFocusable
        {...rest}
        focusable
        aria-label={stubs.wordsOf(label)}
        aria-checked={String(Boolean(checked))}
        aria-disabled={String(Boolean(disabled))}
        data-decky-ui="ToggleField"
        onClick={() => (onChange as (v: boolean) => void)(!checked)}
      />
    );
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { SettingsTab } from "../SettingsTab";
import { SETTINGS_FOLD_TAB } from "../settingsTabFolds";
import type { BonsaiCapabilities } from "../bonsaiSettingsSchema";
import { JobBar } from "../../downloads/JobBar";
import { resetRunningJobsForTests } from "../../downloads/runningJobs";
import { stripHeightFor } from "../../folded-tabs/foldedTabs";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { walkFoldedTab, type FoldedLanding } from "../../../test-harness/foldedTabWalk";
import { settingsProps } from "../../../test-harness/ringTestProps";
import { openAllSettingsSections } from "../../../test-harness/settingsFoldOpen";
import { startDownload } from "../../../test-harness/tabEndBarSuite";
import type { SteamFocusScroll } from "../../../test-harness/tabBodyWalk";

/* docs/demos/mockup-board-22/src/78-four-tabs.js, fPerm, letter for letter. */
const INTRO = "Everything here starts off until you turn it on.";
const ROWS: Array<[name: string, help: string, saved: Array<keyof BonsaiCapabilities>]> = [
  ["Screenshots and game logs", "Lets bonsAI attach them to your questions for the AI.", ["media_library_access", "steam_logs_read"]],
  ["Save files to Desktop", "Saves notes and logs in the folder bonsAI_logs.", ["filesystem_write"]],
  ["Microphone", "You speak your question. The sound stays on this Deck and is never saved.", ["microphone_access"]],
  ["Internet downloads", "Lets bonsAI download the AI, its models and the game notes. Off: nothing downloads.", ["internet_downloads"]],
];
const NAMES = ROWS.map(([name]) => name);
const all = (on: boolean): BonsaiCapabilities => ({
  filesystem_write: on,
  media_library_access: on,
  steam_logs_read: on,
  microphone_access: on,
  internet_downloads: on,
});

let saved: BonsaiCapabilities;
function Tab({ start, kidsLock = false }: { start: BonsaiCapabilities; kidsLock?: boolean }): React.ReactElement {
  const [capabilities, setCapabilities] = useState(start);
  saved = capabilities;
  return (
    <SettingsTab
      {...settingsProps()}
      movedSections={{
        permissions: { capabilities, setCapabilities, kidsLockActive: kidsLock },
        about: { replyLanguage: "follow_system", onReplyLanguageChange: () => {}, effectiveLang: "en", steamClientLanguageLabel: "English", t: (k) => k },
      }}
    />
  );
}

const section = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-bonsai-fold-section="permissions"]')!;
const switches = (c: HTMLElement) => Array.from(section(c).querySelectorAll<HTMLElement>('[data-decky-ui="ToggleField"]'));
const walk = (tab: React.ReactElement, steam: SteamFocusScroll = "centerIfHidden", afterPane?: React.ReactNode) =>
  walkFoldedTab({ tabId: SETTINGS_FOLD_TAB, tab, viewport: 430, steam, stripHeight: stripHeightFor, tail: 120, afterPane });
const names = (landings: FoldedLanding[]) => landings.map((l) => l.name.replace(/ section(:.*)?$/, ""));

beforeEach(() => {
  resetNavFocusRegistry();
  openAllSettingsSections();
});
afterEach(() => {
  cleanup();
  resetRunningJobsForTests();
});

describe("the four permissions inside Settings", () => {
  it("are board 22's rows, under its one line of words", () => {
    const { container } = render(<Tab start={all(false)} />);
    expect(section(container).textContent).toContain(INTRO);
    expect(switches(container).map((s) => s.getAttribute("aria-label"))).toEqual(NAMES);
    const help = switches(container).map((s) => s.closest("[data-bonsai-help]")?.getAttribute("data-bonsai-help"));
    expect(help).toEqual(ROWS.map(([, words]) => words));
  });

  it.each(ROWS)("A on %s turns it on, and only it", (name, _help, keys) => {
    const { container } = render(<Tab start={all(false)} />);
    const row = switches(container).find((s) => s.getAttribute("aria-label") === name)!;
    fireEvent.click(row);
    const on = Object.entries(saved).filter(([, v]) => v).map(([k]) => k);
    expect(on.sort()).toEqual([...keys].sort());
    expect(row.getAttribute("aria-checked")).toBe("true");
    fireEvent.click(row);
    expect(saved).toEqual(all(false));
  });

  it("under Steam's Kids lock: the banner, four grey switches that show off, and A saves nothing", () => {
    const { container } = render(<Tab start={all(true)} kidsLock />);
    expect(section(container).querySelector("[data-bonsai-kids-lock-banner]")?.textContent).toMatch(/^Parental controls active/);
    for (const s of switches(container)) {
      expect(s.getAttribute("aria-disabled")).toBe("true");
      expect(s.getAttribute("aria-checked")).toBe("false");
      fireEvent.click(s);
    }
    expect(saved).toEqual(all(true));
  });

  it("without the lock there is no banner", () => {
    const { container } = render(<Tab start={all(false)} />);
    expect(container.querySelector("[data-bonsai-kids-lock-banner]")).toBeNull();
  });
});

describe("the D-pad through the section", () => {
  const RULES: SteamFocusScroll[] = ["nearest", "centerIfHidden", "center"];
  for (const kidsLock of [false, true]) {
    it.each(RULES)(`line, four switches, next line, and back${kidsLock ? ", with the Kids lock" : ""} (Steam's scroll: %s)`, (steam) => {
      const w = walk(<Tab start={all(false)} kidsLock={kidsLock} />, steam);
      const down = [w.enter(), ...w.walk("down")];
      const at = names(down).indexOf("Permissions");
      expect(names(down).slice(at, at + 6)).toEqual(["Permissions", ...NAMES, "Data"]);
      expect(new Set(down.map((l) => l.stop)).size, "no stop twice").toBe(down.length);
      const up = names(w.walk("up"));
      const back = up.indexOf("Internet downloads");
      expect(up.slice(back - 1, back + 5)).toEqual(["Data", ...[...NAMES].reverse(), "Permissions"]);
      for (const l of down.slice(at + 1, at + 5)) {
        expect(l.stripTop, `${l.name}: its longer line shows`).not.toBeNull();
        expect(l.bottom, `${l.name} is clear of the strip`).toBeLessThanOrEqual(l.stripTop!);
      }
    });
  }

  it("while a download's bar shows, Down from the last switch goes to the next line, and the bar comes at the tab's end", () => {
    const w = walk(<Tab start={all(false)} />, "centerIfHidden", <JobBar activeTab="settings" />);
    startDownload();
    const down = names([w.enter(), ...w.walk("down")]);
    expect(down[down.indexOf("Internet downloads") + 1]).toBe("Data");
    expect(down[down.length - 1]).toMatch(/^Cancel/);
  });
});

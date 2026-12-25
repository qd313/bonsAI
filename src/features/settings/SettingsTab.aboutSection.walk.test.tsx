/**
 * Title: About inside Settings -- a bounded D-pad walk of the open section, with Steam's scroll (plan 117, lane 8b)
 * Purpose: With the switch on and About open, Down must meet the answer-language list, the three link buttons and
 *          the floating button once each; Up must retrace exactly those stops (not end on the QR code, which is only
 *          reached sideways); Right from a button reaches the QR code and Left comes back to the same button. The walk
 *          runs under each of Steam's three ways of scrolling a landing into view.
 * Used for: sections/AboutSection.tsx, about/AboutLinks.tsx, useSettingsTabFocus.ts (where Up enters the section).
 * Does not: Know the Deck's heights (foldedTabWalk.tsx's flow model places the stops, and the links block as one
 *           row), or walk with the panel's focus gone (SettingsTab.aboutSection.lostFocus.test.tsx).
 */
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./sections/permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true }),
);

import { SettingsTab } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { closeAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import { steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { englishUiString } from "../../shared/i18n/catalog";
import { resetAboutLinksMemory } from "../about/AboutLinks";
import { clearBonsaiSettingRowNavs } from "../search-tab/bonsaiSettingRowNav";
import { setOpenSections } from "../folded-tabs/foldedTabsStore";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { SETTINGS_FOLD_TAB, settingsSectionIds } from "./settingsTabFolds";

const tab = () => (
  <SettingsTab
    {...settingsProps()}
    movedSections={{
      permissions: {
        capabilities: {
          filesystem_write: false,
          media_library_access: false,
          steam_logs_read: false,
          microphone_access: false,
          internet_downloads: false,
        },
        setCapabilities: () => {},
        kidsLockActive: false,
      },
      about: {
        replyLanguage: "follow_system",
        onReplyLanguageChange: () => {},
        effectiveLang: "en",
        steamClientLanguageLabel: "English",
        t: englishUiString,
      },
    }}
  />
);

const walk = (steam: "centerIfHidden" | "nearest" | "center") =>
  walkFoldedTab({ tabId: SETTINGS_FOLD_TAB, tab: tab(), viewport: 430, steam, stripHeight: stripHeightFor, tail: 120 });

/** A stop's name in this test: the list and the links by their markers, a section line by its title. */
function nameOf(el: HTMLElement): string {
  if (el.closest("[data-bonsai-about-language-dropdown]")) return "Answer language";
  if (el.closest("[data-bonsai-about-qr]")) return "QR code";
  const link = el.closest<HTMLElement>("[data-bonsai-about-link]");
  if (link) return link.textContent ?? "";
  return (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/ section(:.*)?$/, "");
}
const names = (landings: FoldedLanding[]) => landings.map((l) => nameOf(l.stop));
const q = (root: HTMLElement, selector: string) => root.querySelector<HTMLElement>(selector)!;

/** Steam's call of the move handler on the Focusable around a link or the QR code. */
function press(root: HTMLElement, selector: string, handler: string): void {
  const wrap = q(root, selector).parentElement as SteamEl;
  act(() => {
    wrap.__nav?.[handler]?.();
  });
}
const ringName = () => {
  const ring = steamRingHolder();
  return ring ? nameOf(ring) : "nothing";
};

const LINES = [
  "Screenshot quality",
  "Text size",
  "Remember what I typed",
  "Story spoilers (Strategy mode)",
  "Suggestion chips",
  "Voice input",
  "AI voice & personality",
  "Permissions",
  "Data",
  "About",
];
const ABOUT_STOPS = ["Answer language", "GitHub", "Built on Ollama!", "Bugs and requests"];

beforeEach(() => {
  closeAllSettingsSections();
  setOpenSections(SETTINGS_FOLD_TAB, settingsSectionIds(), new Set(["about"]));
  resetNavFocusRegistry();
  clearBonsaiSettingRowNavs();
  resetAboutLinksMemory();
});
afterEach(() => cleanup());

describe.each(["centerIfHidden", "nearest", "center"] as const)("About inside Settings, Steam scrolls %s", (steam) => {
  it("Down meets every stop once and ends on the Open all button; Up retraces the same stops", () => {
    const w = walk(steam);
    const down = [w.enter(), ...w.walk("down")];
    expect(names(down)).toEqual([...LINES, ...ABOUT_STOPS, "Open all sections"]);
    const up = w.walk("up");
    expect(names(up)).toEqual([...LINES, ...ABOUT_STOPS].reverse());
    expect(new Set(up.map((l) => l.stop)).size).toBe(up.length);
    for (const l of [...down, ...up]) {
      if (!l.stop.closest("[data-bonsai-tab-body]")) continue;
      expect(l.top, `${nameOf(l.stop)} top`).toBeGreaterThanOrEqual(23.5);
      expect(l.bottom, `${nameOf(l.stop)} bottom`).toBeLessThanOrEqual(24 + 430 + 0.5);
    }
    w.unmount();
  });
});

describe("About inside Settings, sideways to the QR code", () => {
  it("Right from any button reaches the QR code and Left returns to that button", () => {
    const w = walk("centerIfHidden");
    w.enter();
    for (const [id, name] of [["github", "GitHub"], ["ollama", "Built on Ollama!"], ["bugs", "Bugs and requests"]]) {
      press(w.container, `[data-bonsai-about-link="${id}"]`, "onMoveRight");
      expect(ringName()).toBe("QR code");
      press(w.container, "[data-bonsai-about-qr]", "onMoveLeft");
      expect(ringName()).toBe(name);
    }
    w.unmount();
  });

  it("Down from the QR code goes to the Open all button too", () => {
    const w = walk("centerIfHidden");
    w.enter();
    press(w.container, '[data-bonsai-about-link="github"]', "onMoveRight");
    press(w.container, "[data-bonsai-about-qr]", "onMoveDown");
    expect(steamRingHolder()?.closest("[data-bonsai-fold-all]")).not.toBeNull();
    w.unmount();
  });

  it("shows board 22's link words", () => {
    const w = walk("centerIfHidden");
    const links = Array.from(w.container.querySelectorAll("[data-bonsai-about-link]")).map((b) => b.textContent);
    expect(links).toEqual(["GitHub", "Built on Ollama!", "Bugs and requests"]);
    expect(q(w.container, "[data-bonsai-about-qr]").textContent).toBe("Support my Steam Sale habit");
    w.unmount();
  });
});

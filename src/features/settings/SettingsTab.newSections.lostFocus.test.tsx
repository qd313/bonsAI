/**
 * Title: Settings' two new sections while the panel's page has lost the browser's focus (plan 117, lane G3)
 * Purpose: With the switch for Permissions and About turned on and the page's focus gone (lostFocusPanel.tsx), the
 *          D-pad must still walk through the Permissions switches, and Up from the floating button
 *          must land on About's last row, not stop on its line (the trap plan 114 fixed for the reset section).
 * Used for: useSettingsTabFocus.ts (About's last-row node), sections/AboutSection.tsx (ABOUT_LAST_STOP).
 * Does not: Model the pane's scroll (SettingsTab.newSections.test.tsx walks with it).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

const standIn = vi.hoisted(() => ({ rows: false }));

vi.mock("./sections/permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Focusable = withPanelNav(stubs.Focusable);
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <Focusable {...rest} focusable tabIndex={0} aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable, ToggleField, Button: withPanelNav(stubs.Button) };
});
/* About's last row, stood in, wired as the filled section must be: its own Steam node under ABOUT_LAST_STOP. */
vi.mock("./sections/AboutSection", async (importOriginal) => {
  const real = await importOriginal<typeof import("./sections/AboutSection")>();
  const { Button, Focusable } = await import("@decky/ui");
  const { bonsaiSettingRowNav } = await import("../search-tab/bonsaiSettingRowNav");
  const AboutSection: typeof real.AboutSection = (p) =>
    standIn.rows ? (
      <>
        <Button>About first row</Button>
        <Focusable {...({ navRef: bonsaiSettingRowNav(real.ABOUT_LAST_STOP), onMoveDown: p.onMoveDownFromLast } as object)}>
          <Button>About last row</Button>
        </Focusable>
      </>
    ) : (
      null
    );
  return { ...real, AboutSection };
});

import { SettingsTab } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { openAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { clearBonsaiSettingRowNavs } from "../search-tab/bonsaiSettingRowNav";

let page: PanelPage;

const STOPS = "[tabindex], button, input";

/** Every stop of the column, top to bottom, the floating button's own left out. */
function stops(): HTMLElement[] {
  const all = Array.from(page.host.querySelectorAll<HTMLElement>(STOPS));
  return all.filter((el) => !el.querySelector(STOPS) && !el.closest("[data-bonsai-fold-all]"));
}
function steamColumnStep(key: MoveKey) {
  return (from: HTMLElement): HTMLElement | null => {
    const list = stops();
    const at = list.indexOf(from);
    if (at < 0) return null;
    return (key === "onMoveDown" ? list[at + 1] : list[at - 1]) ?? null;
  };
}
const nameOf = (el: HTMLElement | null) => (el ? (el.getAttribute("aria-label") ?? el.textContent ?? "").replace(/ section(:.*)?$/, "") : "nothing");
const line = (id: string) => page.host.querySelector<HTMLElement>(`[data-bonsai-fold-line="${id}"]`)!;
function press(key: MoveKey): void {
  act(() => {
    page.press(key, steamColumnStep(key));
  });
}
function mount() {
  openAllSettingsSections();
  render(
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
          t: (key) => key,
        },
      }}
    />,
    { container: page.host },
  );
  page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line").forEach((el) => el.setAttribute("tabindex", "0"));
}

beforeEach(() => {
  standIn.rows = false;
  resetNavFocusRegistry();
  clearBonsaiSettingRowNavs();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

const PERMISSIONS = ["Screenshots and game logs", "Save files to Desktop", "Microphone", "Internet downloads"];

describe("the open Permissions section with the page's focus gone", () => {
  it.each([
    ["onMoveDown", "permissions", [...PERMISSIONS, "Data"]],
    ["onMoveUp", "data", [...PERMISSIONS].reverse().concat("Permissions")],
  ] as const)("%s from the %s line meets every switch once, the page's focus with the ring", (key, from, stops) => {
    mount();
    act(() => page.steamMove(line(from)));
    page.setFocused(false);
    for (const stop of stops) {
      press(key);
      expect(nameOf(page.ring())).toBe(stop);
      expect(page.active()).toBe(page.ring());
    }
  });
});

describe("Up from the floating button with About open and the page's focus gone", () => {
  it("lands on About's last row", () => {
    standIn.rows = true;
    mount();
    const last = Array.from(page.host.querySelectorAll<HTMLElement>("button")).find((b) => b.textContent === "About last row")!;
    act(() => page.steamMove(last));
    page.setFocused(false);
    press("onMoveDown");
    expect(page.ring()?.closest("[data-bonsai-fold-all]"), nameOf(page.ring())).not.toBeNull();
    press("onMoveUp");
    expect(nameOf(page.ring())).toBe("About last row");
  });
});

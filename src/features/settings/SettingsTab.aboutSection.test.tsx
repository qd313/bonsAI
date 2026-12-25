/**
 * Title: About inside Settings -- the words and the answer-language list (plan 117, lane 8b)
 * Purpose: The drawing is board 22's `fAbout`: two shorter lines of text, "Answer language" with the list, and the
 *          links. This turns the switch on and pins the words letter for letter, that the list calls following
 *          Steam "Same as Steam", and Deck check TABS-LANGUAGE: a language picked from Steam's list survives the
 *          screen being rebuilt, and the About section is still open afterwards.
 * Used for: sections/AboutSection.tsx, about/AboutReplyLanguageSection.tsx, about/useReplyLanguagePick.ts.
 * Does not: Walk the D-pad (SettingsTab.aboutSection.walk.test.tsx), draw Steam's real list, or prove Steam calls
 *           `onMenuOpened` (the Deck pick of 2026-10-22 showed it does).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

vi.mock("./sections/permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const kit = await import("../../test-harness/aboutDeckyUi");
  return { ...stubs, Focusable: kit.KeepNavFocusable, Button: kit.KeepNavButton, Dropdown: kit.StopDropdown };
});

import { dropdownPickLater, openDropdownMenu } from "../../test-harness/aboutDeckyUi";
import { dispatchFakeRpc, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { repoRoot } from "../../test-harness/repoPaths";
import { settingsProps } from "../../test-harness/ringTestProps";
import { closeAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { englishUiString } from "../../shared/i18n/catalog";
import {
  captureBonsaiSessionForModal,
  clearBonsaiSessionSurvival,
  consumeBonsaiSessionAfterRemount,
  type BonsaiSessionSurvivalSnapshot,
} from "../plugin-shell/bonsaiSessionSurvival";
import { useSettingsTabPayload } from "../plugin-shell/tabs/useSettingsTabPayload";
import { usePluginSettings } from "./usePluginSettings";

const CONTRACT = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "settings-defaults.json"), "utf8"),
) as Record<string, unknown>;

/** A settings file kept in memory. */
function installDisk(): { current: () => Record<string, unknown> } {
  let disk: Record<string, unknown> = { ...CONTRACT, reply_language: "follow_system" };
  setRpcHandler("load_settings", async () => disk);
  setRpcHandler("save_settings", (...args: unknown[]) => {
    disk = { ...disk, ...((args[0] as Record<string, unknown>) ?? {}) };
    return disk;
  });
  setRpcHandler("dbg_fe_log", () => ({ ok: true }));
  return { current: () => disk };
}

type Settings = ReturnType<typeof usePluginSettings>;

/** One Settings screen: the real settings hook feeding the real Settings tab, like the shell does. */
function Screen({ out }: { out: { current: Settings | null } }) {
  const settings = usePluginSettings();
  out.current = settings;
  return useSettingsTabPayload({
    ...settingsProps(),
    movedSections: {
      permissions: {
        capabilities: settings.capabilities,
        setCapabilities: () => {},
        kidsLockActive: false,
      },
      about: {
        replyLanguage: settings.replyLanguage,
        onReplyLanguageChange: settings.setReplyLanguage,
        // Stands in for the shell's `captureSessionBeforeModal`: the whole session as it is when the list opens.
        onReplyLanguageMenuOpened: () =>
          captureBonsaiSessionForModal({
            currentTab: "settings",
            settingsSnapshot: settings.settingsSnapshot,
          } as unknown as BonsaiSessionSurvivalSnapshot),
        effectiveLang: "en",
        steamClientLanguageLabel: "English",
        t: englishUiString,
      },
    },
  });
}

const aboutLine = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-bonsai-fold-line="about"]')!;
const openAbout = (root: HTMLElement) => act(() => void fireEvent.click(aboutLine(root)));
/** The About section's own box (its line and its rows). */
const aboutSection = (root: HTMLElement) => aboutLine(root).parentElement!;
const dropdownOf = (root: HTMLElement) =>
  root.querySelector<HTMLElement>('[data-bonsai-about-language-dropdown] [data-decky-ui="Dropdown"]')!;
type ListProps = { strDefaultLabel: string; rgOptions: Array<{ label: string; data: string }> };
/** What the stand-in list was handed: the words on its button, and its lines. */
const listProps = (root: HTMLElement) => (dropdownOf(root) as unknown as { __dropdown: ListProps }).__dropdown;

beforeEach(() => {
  window.localStorage.clear();
  clearBonsaiSessionSurvival();
  closeAllSettingsSections();
  resetFakeDeckyRpc();
  vi.mocked(call).mockImplementation(
    (method: string, ...args: unknown[]) => dispatchFakeRpc(method, args) as ReturnType<typeof call>,
  );
});
afterEach(() => cleanup());

async function mountLoaded() {
  const out: { current: Settings | null } = { current: null };
  const view = render(<Screen out={out} />);
  await waitFor(() => expect(out.current?.settingsLoaded).toBe(true));
  return { out, view };
}

describe("About inside Settings: board 22's words", () => {
  it("shows the two shorter lines of text and the Answer language label, and none of the About tab's old words", async () => {
    installDisk();
    const { view } = await mountLoaded();
    openAbout(view.container);
    const words = aboutSection(view.container).textContent ?? "";
    expect(words).toContain("An AI helper inside the Quick Access Menu. Ask about your game, your Deck and its settings.");
    expect(words).toContain("bonsAI is in beta. Check what the AI tells you before you rely on it.");
    expect(words).toContain("Answer language");
    for (const old of ["Reply language", "Backend Ollama Node", "This plugin is in beta", "What bonsAI is"]) {
      expect(words, old).not.toContain(old);
    }
  });

  it("calls following Steam \"Same as Steam\", on the list's button and among its lines", async () => {
    installDisk();
    const { view } = await mountLoaded();
    openAbout(view.container);
    const list = listProps(view.container);
    expect(list.strDefaultLabel).toBe("Same as Steam");
    expect(list.rgOptions[0]).toEqual({ label: "Same as Steam", data: "follow_system" });
    expect(list.rgOptions.map((o) => o.label)).not.toContain("Follow system");
    /* The other lines are unchanged. */
    expect(list.rgOptions.map((o) => o.label)).toContain("Always English");
  });
});

describe("Deck check TABS-LANGUAGE: a pick from Steam's list, then the screen is rebuilt", () => {
  it("the file says czech, the rebuilt screen reads Czech, and About is still open", async () => {
    const disk = installDisk();
    const { view } = await mountLoaded();
    openAbout(view.container);

    openDropdownMenu(dropdownOf(view.container));
    const pick = dropdownPickLater(dropdownOf(view.container), "czech");
    // Closing Steam's list rebuilds the screen in the same breath as the pick: no draw in between, and the
    // 400 ms automatic save never gets to run.
    await act(async () => {
      pick();
      view.unmount();
    });

    await waitFor(() => expect(disk.current().reply_language).toBe("czech"));
    // The shell takes the note as the rebuilt screen mounts.
    expect(consumeBonsaiSessionAfterRemount()?.settingsSnapshot.replyLanguage).toBe("czech");

    const second = await mountLoaded();
    expect(second.out.current?.replyLanguage).toBe("czech");
    expect(aboutLine(second.view.container).getAttribute("data-open")).toBe("true");
    expect(listProps(second.view.container).strDefaultLabel).toBe("Czech");
    expect(disk.current().reply_language).toBe("czech");
  });
});

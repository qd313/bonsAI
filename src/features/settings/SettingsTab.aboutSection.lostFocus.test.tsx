/**
 * Title: About inside Settings while the panel's page has lost the browser's focus (plan 117, lane 8b)
 * Purpose: The same walk as SettingsTab.aboutSection.walk.test.tsx with the page's focus gone
 *          (lostFocusPanel.tsx): every press moves the ring, the page's focus with it, down through the
 *          answer-language list and the links to the floating button and back the same way, and Right and Left
 *          still cross to the QR code and back. Then what follows Steam's own list of languages, with the page's
 *          focus and without: the ring comes back to the list's row, never while the list is open, and never
 *          against a press.
 * Used for: sections/AboutSection.tsx, about/AboutLinks.tsx (the last button's own Steam node, which Up from the
 *           floating button needs), useSettingsTabFocus.ts, about/languageRowReturn.ts.
 * Does not: Model the pane's scroll, or draw Steam's list.
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const steamsList = vi.hoisted(() => ({ onMenuOpened: () => {} }));

vi.mock("@decky/ui", async () => {
  const { createElement, forwardRef } = await import("react");
  const ui = await (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds();
  const Dropdown = forwardRef<unknown, { onMenuOpened: () => void }>((props, ref) => {
    steamsList.onMenuOpened = props.onMenuOpened;
    return createElement(ui.Dropdown as never, { ...props, ref } as never);
  });
  return { ...ui, Dropdown };
});

import { mountPanelPage, type MoveKey, type PanelPage } from "../../test-harness/lostFocusPanel";
import { SettingsTab } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { closeAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { englishUiString } from "../../shared/i18n/catalog";
import { resetAboutLinksMemory } from "../about/AboutLinks";
import { resetLanguageRowReturn } from "../about/languageRowReturn";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { clearBonsaiSettingRowNavs } from "../search-tab/bonsaiSettingRowNav";
import { setOpenSections } from "../folded-tabs/foldedTabsStore";
import { SETTINGS_FOLD_TAB, settingsSectionIds } from "./settingsTabFolds";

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
    return (key === "onMoveDown" ? list[at + 1] : key === "onMoveUp" ? list[at - 1] : null) ?? null;
  };
}
function ringName(): string {
  const el = page.ring();
  if (!el) return "nothing";
  if (el.closest("[data-bonsai-fold-all]")) return "Open all sections";
  if (el.closest("[data-bonsai-about-language-dropdown]")) return el.getAttribute("aria-label") ?? "";
  if (el.closest("[data-bonsai-about-qr]")) return "QR code";
  const link = el.closest<HTMLElement>("[data-bonsai-about-link]");
  if (link) return link.textContent ?? "";
  return (el.getAttribute("aria-label") ?? "").replace(/ section(:.*)?$/, "");
}
function press(key: MoveKey): string {
  act(() => {
    page.press(key, steamColumnStep(key));
  });
  const name = ringName();
  expect(page.active(), name).toBe(page.ring());
  return name;
}

const LIST = "Dropdown: Same as Steam";

/** The Settings tab with About open, in the panel. Again after a cleanup: the new screen Decky builds. */
function drawTab(): void {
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
          t: englishUiString,
        },
      }}
    />,
    { container: page.host },
  );
  page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line").forEach((el) => el.setAttribute("tabindex", "0"));
}

beforeEach(() => {
  closeAllSettingsSections();
  setOpenSections(SETTINGS_FOLD_TAB, settingsSectionIds(), new Set(["about"]));
  resetNavFocusRegistry();
  clearBonsaiSettingRowNavs();
  resetAboutLinksMemory();
  resetLanguageRowReturn();
  resetModalReturnFocusRegistry();
  page = mountPanelPage();
  drawTab();
  /* The ring on the About line by Steam's own move, then the page loses the focus. */
  act(() => page.steamMove(page.host.querySelector<HTMLElement>('[data-bonsai-fold-line="about"]')!));
  page.setFocused(false);
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

describe("About inside Settings with the page's focus gone", () => {
  it("Down goes through the section to the floating button, and Up retraces it to the line", () => {
    const down = Array.from({ length: 5 }, () => press("onMoveDown"));
    expect(down).toEqual([LIST, "GitHub", "Built on Ollama!", "Bugs and requests", "Open all sections"]);
    const up = Array.from({ length: 5 }, () => press("onMoveUp"));
    expect(up).toEqual(["Bugs and requests", "Built on Ollama!", "GitHub", LIST, "About"]);
  });

  it("Right from a button reaches the QR code and Left comes back", () => {
    press("onMoveDown");
    press("onMoveDown");
    press("onMoveDown");
    expect(press("onMoveRight")).toBe("QR code");
    expect(press("onMoveLeft")).toBe("Built on Ollama!");
  });
});

/*
 * Steam's list of languages covers the screen: bonsAI's page is hidden while it is open, and Decky builds the screen
 * anew around its closing. Steam leaves the ring on the Settings tab at the top (Deck, picks and B alike).
 */
describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("Steam's list of languages closes, %s", (_label, focused) => {
  let topTab: HTMLElement;
  const setPage = (state: "hidden" | "visible") =>
    Object.defineProperty(page.doc, "visibilityState", { get: () => state, configurable: true });
  const tell = () => act(() => void page.doc.dispatchEvent(new Event("visibilitychange")));
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  const steamPutsRingOnTopTab = () => act(() => page.steamMove(topTab));

  function openList(): void {
    page.setFocused(focused);
    topTab = page.doc.createElement("button");
    topTab.setAttribute("aria-label", "Settings tab");
    page.doc.body.prepend(topTab);
    expect(press("onMoveDown")).toBe(LIST);
    act(() => steamsList.onMenuOpened());
    setPage("hidden");
    tell();
  }
  function rebuild(): void {
    cleanup();
    drawTab();
  }

  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  it("the screen is built anew as the page shows again: the ring is on the row, and the walk goes on from there", () => {
    openList();
    setPage("visible");
    rebuild();
    steamPutsRingOnTopTab();
    wait(500);
    expect(ringName()).toBe(LIST);
    expect(press("onMoveDown")).toBe("GitHub");
    expect(press("onMoveUp")).toBe(LIST);
    expect(press("onMoveUp")).toBe("About");
  });

  it("the screen is built while the list is still open: nothing moves until the page shows", () => {
    openList();
    rebuild();
    const before = page.transfers.length;
    wait(5000);
    expect(page.transfers.length).toBe(before);
    setPage("visible");
    tell();
    steamPutsRingOnTopTab();
    wait(500);
    expect(ringName()).toBe(LIST);
  });

  it("the page shows first and the old screen goes a moment later: the ring ends on the new row", () => {
    openList();
    setPage("visible");
    tell();
    wait(100);
    rebuild();
    steamPutsRingOnTopTab();
    wait(500);
    expect(ringName()).toBe(LIST);
  });

  it("a press made meanwhile wins, and a later drawing of the row takes nothing", () => {
    openList();
    setPage("visible");
    rebuild();
    steamPutsRingOnTopTab();
    page.doc.dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button: 9 } }));
    wait(3000);
    rebuild();
    steamPutsRingOnTopTab();
    wait(3000);
    expect(ringName()).toBe("Settings tab");
  });
});

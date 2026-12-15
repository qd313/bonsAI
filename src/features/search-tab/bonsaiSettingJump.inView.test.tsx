/**
 * Title: A jump from the Search tab leaves its setting where it can be seen
 * Purpose: Pin, in boxes, that after A on any of the "bonsAI settings" results the ringed control sits whole between
 *          the pane's top and the band with the Open all button. The numbers are the Deck's own (2026-12-15,
 *          workshop:test-evidence/plan111-P107-M2-AI-MODELS-01-pc.json): the pane runs from 24 to 454, the band starts
 *          at 410, and with the AI on a PC the AI models button sat at 446 to 482 with the page never scrolled. The
 *          real tabs are drawn in a scroll pane, the jump is the Search tab's own, and the shell's real arrival code
 *          puts the page at its top, starting 40 ms after the press as a tab that takes a moment to draw does.
 * Used for: bonsaiSettingJump.ts, useTabBodyFocusScroll.ts (keepTabBodyStopInView).
 * Does not: Lay the tabs out. jsdom has no layout, so every box in the pane is given the one place under test.
 */
import { act, cleanup, render } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { OllamaTab } from "../ai-connection/OllamaTab";
import { scheduleFoldedTabArrival } from "../folded-tabs/foldedTabArrival";
import { resetAutoFoldForTests } from "../folded-tabs/autoFold";
import { allSectionsOpen, closeAllFoldedSections, resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { PermissionsTab } from "../permissions/PermissionsTab";
import { resetPermissionJumpRegistry } from "../permissions/permissionJumpRegistry";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { publishOpenSectionsAsYouWalk, resetOpenSectionsAsYouWalkForTests } from "../settings/openSectionsAsYouWalkSignal";
import { SettingsTab } from "../settings/SettingsTab";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { ollamaProps, settingsProps } from "../../test-harness/ringTestProps";
import { putSteamRingOn, steamRingHolder } from "../../test-harness/steamRing";
import { bonsaiSettingRowNav } from "./bonsaiSettingRowNav";
import { resetBonsaiSettingJump, startBonsaiSettingJump } from "./bonsaiSettingJump";
import { BONSAI_SETTINGS_INDEX, bonsaiSectionIds, type BonsaiSettingEntry, type BonsaiSettingTab } from "./bonsaiSettingsIndex";
import { registerSearchTabSwitch, resetSearchJump } from "./searchJumpStore";

const PANE_TOP = 24;
const PANE_BOTTOM = 454;
const DOCK_TOP = 410;
/** Where the Deck measured the AI models button with the page at its top. */
const BUTTON_TOP = 446;
const BUTTON_HEIGHT = 36;
/** The shell's arrival code starts once the new tab has been drawn, a moment after the press. */
const TAB_DRAWN_MS = 40;

const ALL_ON = { filesystem_write: true, media_library_access: true, steam_logs_read: true, microphone_access: true, internet_downloads: true };
const TABS: Record<BonsaiSettingTab, () => React.ReactElement> = {
  settings: () => <SettingsTab {...settingsProps()} />,
  ollama: () => <OllamaTab {...ollamaProps()} ollamaLocalOnDeck={false} ollamaIp="192.168.1.20" effectiveOllamaPcIp="192.168.1.20" />,
  permissions: () => <PermissionsTab capabilities={ALL_ON} setCapabilities={() => {}} />,
};

let scrollTop = 0;
/** How far the rows have been pushed down by something drawn above them since the tab opened. */
let pushedDown = 0;

const rect = (top: number, height: number) =>
  ({ top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** Gives the pane the Deck's height and 400 px of room to scroll. */
function asDeckPane(pane: HTMLDivElement | null): void {
  if (!pane) return;
  Object.defineProperty(pane, "scrollTop", { configurable: true, get: () => scrollTop, set: (v: number) => void (scrollTop = Math.max(0, Math.min(400, v))) });
  Object.defineProperty(pane, "clientHeight", { configurable: true, value: PANE_BOTTOM - PANE_TOP });
  Object.defineProperty(pane, "scrollHeight", { configurable: true, value: PANE_BOTTOM - PANE_TOP + 400 });
}

/** A on `entry`'s result: the tab is drawn in the Deck's pane, every row in it at the place under test. */
function jumpTo(entry: BonsaiSettingEntry): void {
  registerSearchTabSwitch((id) => {
    closeAllFoldedSections();
    render(
      <div className="TabContentsScroll" data-pane="" ref={asDeckPane}>
        <TabBodyFocusRoot id={entry.tab}>{TABS[entry.tab]()}</TabBodyFocusRoot>
      </div>,
    );
    setTimeout(() => scheduleFoldedTabArrival(id), TAB_DRAWN_MS);
  });
  act(() => void startBonsaiSettingJump(entry, { word: "x", game: null, matchKey: "k" }));
}

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
const ringBox = () => steamRingHolder()!.getBoundingClientRect();
function expectRingInView(): void {
  expect(ringBox().top).toBeGreaterThanOrEqual(PANE_TOP);
  expect(ringBox().bottom).toBeLessThanOrEqual(DOCK_TOP);
}
const entryFor = (label: string) => BONSAI_SETTINGS_INDEX.find((e) => e.label === label)!;

beforeEach(() => {
  vi.useFakeTimers();
  scrollTop = 0;
  pushedDown = 0;
  resetFoldedTabsForTests();
  resetAutoFoldForTests();
  resetOpenSectionsAsYouWalkForTests();
  resetNavFocusRegistry();
  resetPermissionJumpRegistry();
  resetFakeDeckyRpc();
  resetSearchJump();
  resetBonsaiSettingJump();
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.hasAttribute("data-pane")) return rect(PANE_TOP, PANE_BOTTOM - PANE_TOP);
    return rect(BUTTON_TOP + pushedDown - scrollTop, BUTTON_HEIGHT);
  });
});
afterEach(() => {
  resetBonsaiSettingJump();
  cleanup();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("the ringed setting after a jump from Search, in the Deck's numbers", () => {
  for (const entry of BONSAI_SETTINGS_INDEX) {
    it(`${entry.tab} > ${entry.label}: whole between the pane's top and the Open all band`, () => {
      jumpTo(entry);
      wait(1000);
      expect(steamRingHolder()?.closest(`[data-bonsai-tab-body="${entry.tab}"]`)).not.toBeNull();
      expectRingInView();
    });
  }

  for (const label of ["AI models", "Internet downloads"]) {
    it(`${label}: still in view when lines drawn above it later push it down`, () => {
      jumpTo(entryFor(label));
      wait(800);
      pushedDown = 150;
      wait(1000);
      expectRingInView();
    });
  }

  it("a row that is drawn after the last ring try still gets the ring, in view", () => {
    jumpTo(entryFor("AI models"));
    const holder = bonsaiSettingRowNav("ai-models");
    const node = holder.current;
    holder.current = null;
    wait(900);
    expect(steamRingHolder()?.hasAttribute("data-bonsai-fold-line")).toBe(true);
    holder.current = node;
    wait(1000);
    expect(steamRingHolder()?.getAttribute("aria-label") ?? steamRingHolder()?.querySelector("[aria-label]")?.getAttribute("aria-label")).toBe("AI models");
    expectRingInView();
  });
});

describe("once the person has moved on", () => {
  it("the page is left alone after the ring goes to another control", () => {
    jumpTo(entryFor("AI models"));
    wait(800);
    act(() => putSteamRingOn(document.querySelector<HTMLElement>("[data-bonsai-fold-line]")));
    scrollTop = 0;
    wait(5000);
    expect(scrollTop).toBe(0);
  });

  it("the page is left alone after a touch on it", () => {
    jumpTo(entryFor("AI models"));
    wait(800);
    document.querySelector("[data-bonsai-tab-body]")!.dispatchEvent(new Event("pointerdown", { bubbles: true }));
    scrollTop = 0;
    wait(5000);
    expect(scrollTop).toBe(0);
  });
  it("a page scrolled with the ring left where it was (the right stick) is left alone for good", () => {
    jumpTo(entryFor("AI models"));
    wait(1200);
    scrollTop = 0;
    wait(400);
    expect(scrollTop).toBe(0);
    pushedDown = 150;
    wait(4000);
    expect(scrollTop).toBe(0);
  });

  it("a row drawn late does not take the ring once the page has been scrolled", () => {
    jumpTo(entryFor("AI models"));
    const holder = bonsaiSettingRowNav("ai-models");
    const node = holder.current;
    holder.current = null;
    wait(1200);
    scrollTop = 0;
    holder.current = node;
    wait(4000);
    expect(steamRingHolder()?.hasAttribute("data-bonsai-fold-line")).toBe(true);
    expect(scrollTop).toBe(0);
  });

  it("a section line that holds the ring is not taken again by the later looks", () => {
    jumpTo(entryFor("Reply style"));
    wait(800);
    const line = steamRingHolder()!;
    expect(line.hasAttribute("data-bonsai-fold-line")).toBe(true);
    const focused = vi.spyOn(line, "focus");
    wait(5000);
    expect(focused).not.toHaveBeenCalled();
  });

  for (const label of ["AI models", "Reply style"]) {
    it(`${label}: with "Open sections as you walk" on, sections opened by a tap on Open all stay open`, () => {
      publishOpenSectionsAsYouWalk(true, () => {});
      jumpTo(entryFor(label));
      wait(800);
      const ids = bonsaiSectionIds("ollama");
      act(() => setAllSections("ollama", ids, true));
      wait(5000);
      expect(allSectionsOpen("ollama", ids)).toBe(true);
    });
  }
});

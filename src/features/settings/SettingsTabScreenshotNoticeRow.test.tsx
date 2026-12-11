/**
 * Title: The "Offer to ask about new screenshots" switch on the Settings tab (plan 110d, lane NC)
 * Purpose: Pin the switch as board 9 draws it (tab 6, call d2, the "Off" card, picked d2-off): one switch right under
 *          the three Screenshot quality buttons, in the same section; off at the start; its longer line in the strip
 *          at the bottom while the ring is on it; the section's summary "<quality> · Offer to ask about new
 *          screenshots on|off"; greyed, with the line "Turn on 'Read game & screenshot context' first." under it,
 *          while that permission is off. Then the D-pad: the real Settings tab walked Down from the tab bar and back
 *          Up under the stand-in's model of Steam's scroll (three rules, the Deck's own 430-point pane), with only
 *          the Screenshot quality section open (the state the Deck measured, row P110D-S0-ROOM) and with every
 *          section open, the permission on and off: the switch is visited exactly once each way, no stop twice, and
 *          every landing wholly on screen and clear of the strip.
 * Used for: SettingsTabScreenshotNoticeRow.tsx, its place in SettingsTab.tsx, the section's summary in
 *           settingsTabFolds.ts, and the Up-into-the-section entry in useSettingsTabFocus.ts.
 * Does not: Know the Deck's real heights (foldedTabWalk.tsx's flow model); the Deck walk is the real check
 *           (P110D-SWITCH-01). The saved value's path is screenshotNoticeSignal.test.ts.
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  /* Steam's switch row: a stop of its own; a click is A, which hands Steam's switch the flipped value. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked, onChange, description: _d, disabled: _x, ...rest } = p;
    return (
      <SteamRingFocusable
        {...rest}
        focusable
        aria-label={stubs.wordsOf(label)}
        aria-checked={String(Boolean(checked))}
        data-decky-ui="ToggleField"
        onClick={() => (onChange as (v: boolean) => void)?.(!checked)}
      />
    );
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { SettingsTab, type SettingsTabProps } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { closeAllSettingsSections, openAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { openSection } from "../folded-tabs/foldedTabsStore";
import { SETTINGS_FOLD_TAB, SETTINGS_ROW_HELP, settingsSectionIds } from "./settingsTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { stripHeightFor } from "../folded-tabs/foldedTabs";
import { walkFoldedTab, type FoldedLanding } from "../../test-harness/foldedTabWalk";
import type { SteamFocusScroll } from "../../test-harness/tabBodyWalk";
import { publishScreenshotNotice, resetScreenshotNoticeForTests } from "./screenshotNoticeSignal";
import { matchBonsaiSettings, bonsaiSettingCrumb } from "../search-tab/bonsaiSettingsIndex";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../test-harness/steamRing";

/* The card's words, read from docs/demos/mockup-board-9/src/76-shot-notice.js (B9T6_SW, B9T6_SW_HELP, B9T6_SW_GREY). */
const SWITCH = "Offer to ask about new screenshots";
const HELP = "A notice after each Steam screenshot. Needs 'Read game & screenshot context'.";
const GREY = "Turn on 'Read game & screenshot context' first.";

const DECK_PANE = 430;
const RULES: SteamFocusScroll[] = ["nearest", "centerIfHidden", "center"];
const TAIL = 120;
const RING_REACH = 4;

const props = (o: Partial<SettingsTabProps> = {}): SettingsTabProps => ({ ...settingsProps(), ...o });
const switchOf = (c: HTMLElement) => c.querySelector<HTMLElement>(`[data-decky-ui="ToggleField"][aria-label="${SWITCH}"]`)!;
const lineOf = (c: HTMLElement, id: string) => c.querySelector<HTMLElement>(`[data-bonsai-fold-line="${id}"]`)!;

beforeEach(() => {
  resetNavFocusRegistry();
  resetScreenshotNoticeForTests();
});
afterEach(() => cleanup());

describe("the switch, as board 9 draws it", () => {
  beforeEach(() => openAllSettingsSections());

  it("sits right under the three quality buttons, inside the Screenshot quality section, off at the start", () => {
    const { container } = render(<SettingsTab {...props()} />);
    const body = lineOf(container, "screenshot").closest(".bonsai-fold-section") ?? container;
    const stops = Array.from(container.querySelectorAll<HTMLElement>('button, [data-decky-ui="ToggleField"]'));
    const names = stops.map((s) => s.getAttribute("aria-label") ?? s.textContent ?? "");
    const at = names.indexOf(SWITCH);
    expect(names.slice(at - 3, at + 1)).toEqual([
      "Set screenshot quality to Save memory",
      "Set screenshot quality to Balanced",
      "Set screenshot quality to Best detail",
      SWITCH,
    ]);
    expect(body.contains(switchOf(container))).toBe(true);
    expect(switchOf(container).getAttribute("aria-checked")).toBe("false");
  });

  it("carries its longer line for the strip, and prints nothing under it while the permission is on", () => {
    publishScreenshotNotice(false, true, () => {});
    const { container } = render(<SettingsTab {...props()} />);
    const row = switchOf(container).closest<HTMLElement>("[data-bonsai-help-label]")!;
    expect(row.getAttribute("data-bonsai-help-label")).toBe(SWITCH);
    expect(row.getAttribute("data-bonsai-help")).toBe(HELP);
    expect(SETTINGS_ROW_HELP.screenshotNotice).toBe(HELP);
    expect(container.textContent).not.toContain(GREY);
    expect(container.querySelector('[data-bonsai-screenshot-notice-row="true"]')?.getAttribute("data-greyed")).toBeNull();
  });

  it("A flips it and saves through the settings hook while the permission is on", () => {
    const set = vi.fn();
    publishScreenshotNotice(false, true, set);
    const jump = vi.fn();
    const { container } = render(<SettingsTab {...props({ onJumpToPermission: jump })} />);
    fireEvent.click(switchOf(container));
    expect(set).toHaveBeenCalledWith(true);
    act(() => publishScreenshotNotice(true, true, set));
    expect(switchOf(container).getAttribute("aria-checked")).toBe("true");
    fireEvent.click(switchOf(container));
    expect(set).toHaveBeenLastCalledWith(false);
    expect(jump).not.toHaveBeenCalled();
  });

  it("while the permission is off: greyed, the drawn line under it, and A saves nothing but opens the permission", () => {
    const set = vi.fn();
    publishScreenshotNotice(false, false, set);
    const jump = vi.fn();
    const { container } = render(<SettingsTab {...props({ onJumpToPermission: jump })} />);
    const row = container.querySelector<HTMLElement>('[data-bonsai-screenshot-notice-row="true"]')!;
    expect(row.getAttribute("data-greyed")).toBe("true");
    expect(container.textContent).toContain(GREY);
    fireEvent.click(switchOf(container));
    expect(set).not.toHaveBeenCalled();
    expect(jump).toHaveBeenCalledWith("media_library_access");
  });

  it("the section's line sums it up after the quality, by the plugin's rule: the switch's name, then on or off", () => {
    publishScreenshotNotice(false, true, () => {});
    const { container } = render(<SettingsTab {...props({ screenshotAttachmentPreset: "low" })} />);
    expect(lineOf(container, "screenshot").textContent).toContain(`Save memory · ${SWITCH} off`);
    act(() => publishScreenshotNotice(true, true, () => {}));
    expect(lineOf(container, "screenshot").textContent).toContain(`Save memory · ${SWITCH} on`);
  });

  it("is found by the Search tab under Settings > Screenshot quality", () => {
    const hits = matchBonsaiSettings("notice");
    const entry = hits.find((e) => e.label === SWITCH)!;
    expect(entry).toMatchObject({ tab: "settings", section: "screenshot" });
    expect(bonsaiSettingCrumb(entry)).toBe("bonsAI Settings > Screenshot quality");
    expect(matchBonsaiSettings("new screenshots").map((e) => e.label)).toContain(SWITCH);
  });
});

describe("the section's two ends, now that it has two rows", () => {
  beforeEach(() => openAllSettingsSections());
  const handlersOf = (el: Element | null) => {
    const nav = (el as SteamEl | null)?.__nav ?? {};
    return Object.keys(nav).filter((k) => nav[k]);
  };

  it("the buttons hand Up to the line and nothing else; the switch's wrapper hands Down to Text size's line and nothing else", () => {
    const { container } = render(<SettingsTab {...props()} />);
    const buttons = switchOf(container).closest(".bonsai-fold-body")!.querySelector<SteamEl>('[flow-children="horizontal"]')!;
    const moves = switchOf(container).closest<SteamEl>('[data-bonsai-switch-moves="true"]')!;
    expect(handlersOf(buttons)).toEqual(["onMoveUp"]);
    /* A ToggleField's own handler cannot claim a press on the Deck (2026-10-25): the switch itself carries none. */
    expect(handlersOf(switchOf(container))).toEqual([]);
    expect(handlersOf(moves)).toEqual(["onMoveDown"]);
    act(() => putSteamRingOn(buttons.querySelector("button")));
    act(() => void buttons.__nav?.onMoveUp?.());
    expect(steamRingHolder()?.getAttribute("data-bonsai-fold-line")).toBe("screenshot");
    act(() => putSteamRingOn(switchOf(container)));
    act(() => void moves.__nav?.onMoveDown?.());
    expect(steamRingHolder()?.getAttribute("data-bonsai-fold-line")).toBe("textsize");
  });

  it("hands the Search tab's jump the switch's own node: Steam's transfer onto it puts the ring on the switch", () => {
    const { container } = render(<SettingsTab {...props()} />);
    const node = bonsaiSettingRowNav("screenshot-notice").current as { TakeFocus: () => boolean } | null;
    expect(node).not.toBeNull();
    act(() => void node!.TakeFocus());
    expect(steamRingHolder()).toBe(switchOf(container));
  });
});

function walk(steam: SteamFocusScroll, o: Partial<SettingsTabProps> = {}) {
  return walkFoldedTab({
    tabId: SETTINGS_FOLD_TAB,
    tab: <SettingsTab {...props(o)} />,
    viewport: DECK_PANE,
    steam,
    stripHeight: stripHeightFor,
    tail: TAIL,
  });
}

const names = (landings: FoldedLanding[]) => landings.map((l) => l.name);
const visits = (landings: FoldedLanding[]) => names(landings).filter((n) => n === SWITCH).length;
const repeats = (landings: FoldedLanding[]) => landings.length - new Set(landings.map((l) => l.stop)).size;

function checkLandings(landings: FoldedLanding[], label: string) {
  for (const l of landings) {
    if (Number.isNaN(l.top)) continue;
    expect(l.moved, `${label}: press ${l.press} onto ${l.name}`).toBeLessThanOrEqual(DECK_PANE / 3);
    expect(l.top, `${label}: ${l.name} top`).toBeGreaterThanOrEqual(24 - 0.5);
    expect(l.bottom, `${label}: ${l.name} bottom`).toBeLessThanOrEqual(24 + DECK_PANE + 0.5);
    if (l.stripTop !== null) expect(l.bottom + RING_REACH + 6, `${label}: ${l.name} clear of the strip`).toBeLessThanOrEqual(l.stripTop);
  }
}

describe("the D-pad walk through the switch", () => {
  for (const permission of [true, false]) {
    for (const steam of RULES) {
      it(`only Screenshot quality open (the Deck's measured state), permission ${permission ? "on" : "off"}, rule "${steam}": line, quality buttons, the switch, Text size; and back up, the switch once each way`, () => {
        closeAllSettingsSections();
        openSection(SETTINGS_FOLD_TAB, settingsSectionIds(), "screenshot");
        publishScreenshotNotice(false, permission, () => {});
        const w = walk(steam, { onJumpToPermission: () => {} });
        const down = [w.enter(), ...w.walk("down")];
        const got = names(down);
        expect(got.slice(0, 4), got.join(" | ")).toEqual([
          expect.stringMatching(/^Screenshot quality/),
          "Set screenshot quality to Save memory",
          SWITCH,
          expect.stringMatching(/^Text size/),
        ]);
        expect(visits(down)).toBe(1);
        expect(repeats(down), got.join(" | ")).toBe(0);
        /* With the strip up on the switch, it shows the switch's own words. */
        expect(down[2]!.stripText).toBe(`${SWITCH}${HELP}`);
        checkLandings(down, `${steam} down`);

        const up = w.walk("up");
        const upNames = names(up);
        expect(visits(up), upNames.join(" | ")).toBe(1);
        expect(repeats(up), upNames.join(" | ")).toBe(0);
        expect(upNames.slice(-4)).toEqual([
          expect.stringMatching(/^Text size/),
          SWITCH,
          "Set screenshot quality to Save memory",
          expect.stringMatching(/^Screenshot quality/),
        ]);
        checkLandings(up, `${steam} up`);
        w.unmount();
      });
    }

    it(`every section open, permission ${permission ? "on" : "off"}: Down and Up each visit the switch once, between Save memory and Text size`, () => {
      openAllSettingsSections();
      publishScreenshotNotice(true, permission, () => {});
      const w = walk("centerIfHidden", { onJumpToPermission: () => {}, microphoneAccessEnabled: true });
      const down = [w.enter(), ...w.walk("down")];
      const got = names(down);
      expect(visits(down)).toBe(1);
      expect(repeats(down), got.join(" | ")).toBe(0);
      const at = got.indexOf(SWITCH);
      expect(got[at - 1]).toBe("Set screenshot quality to Save memory");
      expect(got[at + 1]).toMatch(/^Text size/);
      checkLandings(down, "open down");
      const up = w.walk("up");
      expect(visits(up)).toBe(1);
      expect(repeats(up), names(up).join(" | ")).toBe(0);
      checkLandings(up, "open up");
      w.unmount();
    });
  }
});

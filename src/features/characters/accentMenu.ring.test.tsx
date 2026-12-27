/**
 * Title: The highlight and the page while the Accent intensity menu is open
 * Purpose: Open the menu on the real Characters section, in the boxes the Deck measured on 2026-12-26
 *          (workshop:test-evidence/plan118-B0-LOST-MENUS.json): the panel's pane, the accent row's place in the page, and
 *          the page at 137.3 or 233.3 points. The highlight starts on the choice that is set, Up and Down meet each choice
 *          once, and Up from the first, B and a pick give it back to the accent control. The page turns by no more than
 *          it takes to bring the lit choice into view, where it used to go to its top on the frame the menu appeared.
 * Used for: SettingsTabAccentIntensityMenuPopover.tsx and focusAccentIntensityTrigger in SettingsTabCharacterSection.tsx.
 * Solves: The page is lostFocusPanel.tsx's, with its browser's focus present and gone. A focus() without `preventScroll`,
 *         and Steam's transfer, scroll the pane by Steam's own rule (three of them) when the control is outside the band.
 * Does not: Prove what the Deck's Steam scrolls: that is the Deck row.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { watchTabBodyLandings } from "../../shared/dpad/useTabBodyFocusScroll";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { SettingsTabCharacterSection } from "./SettingsTabCharacterSection";

const PANE = { top: 24, height: 430, scrollHeight: 1100 };
const BAND = { top: PANE.top + 116, bottom: PANE.top + PANE.height - 80 };
const HELP_STRIP_PX = 44;
/** The accent control's place on the screen with the page at its top, and the four rows' heights. */
const CONTROL = { top: 434.6, height: 26 };
const ROW_HEIGHTS = [52.1, 52, 66.9, 52];
const ROWS = ["subtle", "balanced", "heavy", "unleashed"] as const;
const CONTROL_NAME = "the accent control";
const SCROLLS = ["nearest", "center", "centerIfHidden"] as const;

let page: PanelPage;
let pane: HTMLElement;
/** Every place the page was put at, in order. */
let places: number[] = [];
let scroll: (typeof SCROLLS)[number] = "nearest";
/** The Deck keeps the page's place in steps of two thirds of a point (130.667 read back, plan118-T2-ACCENT). */
let coarse = false;
let stopWatching = () => {};

const items = () => Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-accent-intensity-menu-item"));
const control = () => page.host.querySelector<HTMLElement>("button.bonsai-accent-intensity-trigger")!;
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 60))));

function ringOn(): string {
  const el = page.ring();
  const at = items().indexOf(el as HTMLElement);
  return at >= 0 ? ROWS[at]! : el && (el === control() || el.contains(control())) ? CONTROL_NAME : "something else";
}
async function press(key: MoveKey): Promise<string> {
  act(() => void page.press(key));
  await settle();
  return ringOn();
}

/** A on the accent control. Decky gives every row a tabindex as it is drawn, the stand-in does not. */
async function pressA(beforeOurAsk?: () => void) {
  act(() => void fireEvent.click(control()));
  items().forEach((el) => el.setAttribute("tabindex", "0"));
  if (beforeOurAsk) act(beforeOurAsk);
  await settle();
}

/** The section in its scrolling pane, the menu opened with A on the accent control. */
async function openMenu(chosen: (typeof ROWS)[number], focused: boolean, beforeOurAsk?: () => void) {
  const nothing = () => {};
  const Section = () => {
    const [intensity, setIntensity] = React.useState(chosen);
    return (
      <SettingsTabCharacterSection
        aiCharacterEnabled setAiCharacterEnabled={nothing} aiCharacterRandom aiCharacterPresetId="" aiCharacterCustomText=""
        aiCharacterAccentIntensity={intensity} setAiCharacterAccentIntensity={(id) => setIntensity(id as typeof chosen)}
        onOpenCharacterPicker={nothing} onMoveUpFromFirst={() => true} onMoveDownFromLast={() => false}
      />
    );
  };
  render(
    <div className="Tabs_TabContentsScroll" data-pane=""><TabBodyFocusRoot id="settings"><Section /></TabBodyFocusRoot></div>,
    { container: page.host },
  );
  pane = page.host.querySelector<HTMLElement>("[data-pane]")!;
  let at = focused ? 137.3 : 233.3;
  Object.defineProperty(pane, "clientHeight", { value: PANE.height });
  Object.defineProperty(pane, "scrollHeight", { value: PANE.scrollHeight });
  Object.defineProperty(pane, "scrollTop", {
    get: () => at,
    set: (v: number) => {
      const inRange = Math.max(0, Math.min(PANE.scrollHeight - PANE.height, v));
      places.push((at = coarse ? Math.floor(inRange * 1.5) / 1.5 : inRange));
    },
  });
  page.setFocused(true);
  act(() => page.steamMove(control()));
  at = focused ? 137.3 : 233.3;
  page.setFocused(focused);
  await settle();
  places = [at];
  await pressA(beforeOurAsk);
}

beforeEach(() => {
  places = [];
  coarse = false;
  page = mountPanelPage();
  stopWatching = watchTabBodyLandings("settings", () => HELP_STRIP_PX, { coverOf: () => HELP_STRIP_PX });
  const El = (page.doc.defaultView as unknown as { HTMLElement: typeof HTMLElement }).HTMLElement;
  const box = (top: number, height: number) => ({ top, bottom: top + height, height, left: 60, right: 340, width: 280 }) as DOMRect;
  Object.defineProperty(El.prototype, "offsetHeight", {
    configurable: true,
    get(this: HTMLElement) {
      return this.className.includes("menu-surface") ? 225 : 0;
    },
  });
  El.prototype.getBoundingClientRect = function (this: HTMLElement) {
    if (this === pane) return box(PANE.top, PANE.height);
    const top = CONTROL.top - (pane?.scrollTop ?? 0);
    if (this === control()) return box(top, CONTROL.height);
    if (this.matches(".bonsai-ai-character-picker-open")) return box(top - 38, 32);
    const i = items().indexOf(this);
    if (i < 0) return box(top, 0);
    const floater = parseFloat(this.closest<HTMLElement>(".bonsai-accent-intensity-menu-floater")!.style.top);
    return box(top + floater + 1 + ROW_HEIGHTS.slice(0, i).reduce((a, b) => a + b, 0), ROW_HEIGHTS[i]!);
  };
  /* The scroll a focus() brings, the browser's own or Steam's: only for a control outside the band. */
  const focus = El.prototype.focus;
  El.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
    if (page.doc.defaultView!.getComputedStyle(this).visibility === "hidden") return;
    const r = this.getBoundingClientRect();
    if (!options?.preventScroll && r.height > 0 && pane?.contains(this) && (r.top < BAND.top || r.bottom > BAND.bottom)) {
      const hidden = r.bottom <= BAND.top || r.top >= BAND.bottom;
      if (scroll === "center" || (scroll === "centerIfHidden" && hidden)) pane.scrollTop += r.top + r.height / 2 - (PANE.top + PANE.height / 2);
      else pane.scrollTop += r.top < BAND.top ? r.top - BAND.top : r.bottom - BAND.bottom;
    }
    focus.call(this, options);
  };
});
afterEach(() => {
  cleanup();
  stopWatching();
  page.remove();
  document.body.innerHTML = "";
});

const CASES = [true, false].flatMap((focused) => SCROLLS.map((rule) => ({ focused, focus: focused ? "present" : "gone", rule })));

describe.each(CASES)("the page's focus $focus, Steam's scroll $rule", ({ focused, rule }) => {
  beforeEach(() => void (scroll = rule));

  it.each(ROWS)("opens with the ring on the choice that is set: %s", async (chosen) => {
    await openMenu(chosen, focused);
    expect(ringOn()).toBe(chosen);
  });

  it("Down holds on the last, Up meets each choice once, and Up from the first gives the ring to the accent control", async () => {
    await openMenu("balanced", focused);
    expect([await press("onMoveDown"), await press("onMoveDown"), await press("onMoveDown")]).toEqual(["heavy", "unleashed", "unleashed"]);
    expect([await press("onMoveUp"), await press("onMoveUp"), await press("onMoveUp")]).toEqual(["heavy", "balanced", "subtle"]);
    expect(await press("onMoveUp")).toBe(CONTROL_NAME);
    expect(items()).toEqual([]);
  });

  it("B, and a pick, close it and give the ring to the accent control", async () => {
    await openMenu("balanced", focused);
    const list = page.host.querySelector<PanelNavEl>(".bonsai-accent-intensity-menu-list")!;
    act(() => void list.__nav!.onCancel!());
    await settle();
    expect([items().length, ringOn()]).toEqual([0, CONTROL_NAME]);

    await pressA();
    await press("onMoveDown");
    act(() => void (page.ring() as PanelNavEl).__nav!.onOKButton!({ stopPropagation: () => {} }));
    await settle();
    expect([items().length, ringOn(), control().textContent]).toEqual([0, CONTROL_NAME, "Strong▾"]);
  });

  it("the page never turns further than the lit choice needs, and every choice lands in view", async () => {
    await openMenu("balanced", focused);
    /* "Default" stands at 256.7 here with the page at its top (257.3 on the Deck): at 114.7 it is just inside the band. */
    expect(new Set(places.map((at) => at.toFixed(1)))).toEqual(new Set([focused ? "137.3" : "233.3", "114.7"]));
    for (const key of ["onMoveDown", "onMoveDown", "onMoveUp", "onMoveUp", "onMoveUp", "onMoveUp"] as const) {
      const before = pane.scrollTop;
      places = [];
      const on = await press(key);
      const lit = page.ring()!.getBoundingClientRect();
      expect([lit.top >= BAND.top, lit.bottom <= BAND.bottom], on).toEqual([true, true]);
      for (const at of places) expect(Math.abs(at - before), `${on}: the page went to ${at} from ${before}`).toBeLessThan(75);
    }
    expect(ringOn()).toBe(CONTROL_NAME);
  });

  it("open with the ring still on the accent control: Down goes into it", async () => {
    await openMenu("heavy", focused);
    act(() => page.steamMove(control()));
    expect(await press("onMoveDown")).toBe("heavy");
  });
});

/* The second test build on the Deck (workshop:test-evidence/plan118-T2-ACCENT.json): the page still went to 0. */
describe.each(CASES)("a choice that gets the ring by another way, the page's focus $focus, Steam's scroll $rule", ({ focused, rule }) => {
  beforeEach(() => void (scroll = rule));

  /* The ring is on a choice before the menu has turned the page for it: Steam's own move, or its own landing. */
  it("opening the menu never throws the page to its top", async () => {
    await openMenu("balanced", focused, () => page.steamMove(items()[1]!));
    expect(ringOn()).toBe("balanced");
    expect(Math.min(...places), `the page went to ${places.join(", ")}`).toBeGreaterThan(0);
  });

  it("Steam's own step onto a choice turns the page no further than the choice needs", async () => {
    await openMenu("balanced", focused);
    await press("onMoveDown");
    act(() => void (pane.scrollTop = 137.3));
    places = [pane.scrollTop];
    act(() => page.steamMove(items()[1]!));
    await settle();
    expect(Math.min(...places), `the page went to ${places.join(", ")}`).toBeGreaterThan(0);
  });
});

describe.each(CASES)("the Deck's coarse page places, the page's focus $focus, Steam's scroll $rule", ({ focused, rule }) => {
  beforeEach(() => {
    scroll = rule;
    coarse = true;
  });

  it("shutting the menu with Up leaves the page where the control needs it, not a step further on", async () => {
    await openMenu("balanced", focused);
    await press("onMoveUp");
    places = [pane.scrollTop];
    expect(await press("onMoveUp")).toBe(CONTROL_NAME);
    await settle();
    /* The control's end has to clear the help strip: 132.6 by the plan, 132 as the Deck keeps it. Not 270. */
    expect(pane.scrollTop, `the page went to ${places.join(", ")}`).toBeLessThan(134);
  });
});

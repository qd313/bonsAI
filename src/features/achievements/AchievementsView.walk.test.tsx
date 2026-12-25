/**
 * Title: Walking the list of missing achievements with the D-pad
 * Purpose: A stand-in Hollow Knight of 63 entries. Down from the first row to the last and Up back out to the tab
 *          bar, with the hidden ones closed and open: every row met once each way, none twice, no press dead. Once
 *          in a scrolling pane with Steam's scroll modelled three ways, and once with the panel's page without the
 *          browser's focus, where only Steam's own transfer moves the ring.
 * Used for: AchievementsView.tsx.
 * Does not: Know the Deck's real row heights; the Deck row measures the real thing.
 */
import React from "react";
import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ listChatSlotQuestions: vi.fn(), listUserNotes: vi.fn(), saveUserNote: vi.fn(), searchRagCorpusNotes: vi.fn() }));
vi.mock("../search-tab/searchApi", () => api);
const mode = vi.hoisted(() => ({ lost: false }));
vi.mock("@decky/ui", async () => {
  const kit = (await import("../search-tab/searchTabTestKit")).deckyUiForSearch();
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Plain = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Plain({ children, focusable, noFocusRing: _n, flow: _f, ...rest }, ref) {
    const dom = Object.fromEntries(Object.entries(rest).filter(([k]) => !/^on(Move|OK|Cancel|Button|Activate|Gamepad)/.test(k)));
    return (
      <div ref={ref} {...dom} {...(focusable === true ? { tabIndex: 0 } : {})}>
        {children as React.ReactNode}
      </div>
    );
  });
  const Lost = withPanelNav(Plain);
  const Ring = kit.Focusable as React.ElementType;
  const Either = React.forwardRef<HTMLElement, Record<string, unknown>>((p, ref) => (mode.lost ? <Lost {...p} ref={ref} /> : <Ring {...p} ref={ref} />));
  return { ...kit, Focusable: Either };
});

import { hollowKnightAnswer, removeSteamAchievements, stubSteamAchievements } from "./achievementsTestKit";
import { openAchievements, resetAchievementsStore } from "./achievementsStore";
import { pressOn, ringStop } from "../search-tab/searchTabTestKit";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";
import { resetSearchSaved } from "../search-tab/searchTabStore";
import { SearchTab } from "../search-tab/SearchTab";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { MONITOR_PANE_PX, OWN_SCREEN_PANE_PX } from "../../test-harness/tabBodyWalk";
import type { SteamEl } from "../../test-harness/steamRing";

type SteamRule = "nearest" | "centerIfHidden" | "center";
const RULES: SteamRule[] = ["nearest", "centerIfHidden", "center"];
const PANE_TOP = 24;
const ROW = 44;

let tabBar: { TakeFocus: ReturnType<typeof vi.fn> };
let panel: PanelPage | null = null;

beforeEach(() => {
  mode.lost = false;
  resetSearchSaved();
  resetSearchJump();
  resetNavFocusRegistry();
  resetAchievementsStore();
  registerSearchTabSwitch(() => {});
  tabBar = { TakeFocus: vi.fn(() => true) };
  registerNavFocus("tab-bar", { current: tabBar });
  api.listChatSlotQuestions.mockReset().mockResolvedValue([]);
  api.listUserNotes.mockReset().mockResolvedValue([]);
  stubSteamAchievements(hollowKnightAnswer());
  openAchievements("367520", "Hollow Knight");
});

afterEach(() => {
  panel?.remove();
  panel = null;
  removeSteamAchievements();
  resetNavFocusRegistry();
});

const tree = (
  <div data-pane="">
    <TabBodyFocusRoot id="search">
      <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} />
    </TabBodyFocusRoot>
  </div>
);

const rowsIn = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>(".bonsai-search__ach"));
const name = (el: Element | null) => el?.getAttribute("aria-label") ?? "";

/** Lays the rows out in a column and scrolls the pane as Steam does after a landing. */
function pane(root: HTMLElement, viewport: number, steam: SteamRule) {
  const box = root.querySelector<HTMLElement>("[data-pane]")!;
  let scrollTop = 0;
  const content = () => 48 + rowsIn(box).length * (ROW + 4) + 8;
  const clamp = (v: number) => Math.max(0, Math.min(Math.max(0, content() - viewport), v));
  const rect = (top: number, height: number) => ({ top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;
  Object.defineProperty(box, "scrollTop", { configurable: true, get: () => scrollTop, set: (v: number) => (scrollTop = clamp(v)) });
  Object.defineProperty(box, "scrollHeight", { configurable: true, get: content });
  Object.defineProperty(box, "clientHeight", { configurable: true, value: viewport });
  box.getBoundingClientRect = () => rect(PANE_TOP, viewport);
  const layOut = () =>
    rowsIn(box).forEach((el, i) => (el.getBoundingClientRect = () => rect(PANE_TOP + 48 + i * (ROW + 4) - scrollTop, ROW)));
  const settle = (el: HTMLElement) => {
    layOut();
    const [top, bottom] = [PANE_TOP + 116, PANE_TOP + viewport - 80];
    const r = el.getBoundingClientRect();
    if (r.top >= top - 0.5 && r.bottom <= bottom + 0.5) return;
    const overlaps = r.bottom > top && r.top < bottom;
    if (steam === "nearest" || (steam === "centerIfHidden" && overlaps)) scrollTop = clamp(scrollTop + (r.top < top ? r.top - top : r.bottom - bottom));
    else scrollTop = clamp(scrollTop + r.top + r.height / 2 - (PANE_TOP + viewport / 2));
  };
  const visible = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return r.top >= PANE_TOP - 0.5 && r.bottom <= PANE_TOP + viewport + 0.5;
  };
  return { layOut, settle, visible };
}

describe.each([
  ["the hidden ones closed", false, 38],
  ["the hidden ones open", true, 62],
] as const)("walking 63 entries with %s", (_name, openHidden, count) => {
  it.each(
    RULES.flatMap((rule) => [
      [rule, OWN_SCREEN_PANE_PX],
      [rule, MONITOR_PANE_PX],
    ]) as Array<[SteamRule, number]>,
  )("top to bottom and back (%s scroll, %i px pane)", async (rule, viewport) => {
    const view = render(tree);
    await screen.findByText("Hollow Knight · 61 missing");
    if (openHidden) act(() => void pressOn(screen.getByLabelText(/hidden ones/) as SteamEl, "onOKButton"));
    const rows = rowsIn(view.container);
    expect(rows).toHaveLength(count);
    const p = pane(view.container, viewport, rule);
    p.layOut();
    act(() => void pressOn(rows[1] as SteamEl, "onMoveUp"));
    expect(ringStop()).toBe(rows[0]);
    p.settle(rows[0]);

    const walk = (key: "onMoveDown" | "onMoveUp") => {
      const met = [ringStop()!];
      for (let i = 0; i < count + 3; i++) {
        const before = ringStop()!;
        act(() => void pressOn(before, key));
        const after = ringStop()!;
        if (after === before) break;
        p.settle(after);
        expect(p.visible(after), `${name(after)} must be on screen`).toBe(true);
        met.push(after);
      }
      return met;
    };
    expect(walk("onMoveDown")).toEqual(rows);
    expect(walk("onMoveUp")).toEqual([...rows].reverse());
    act(() => void pressOn(ringStop()!, "onMoveUp"));
    expect(tabBar.TakeFocus).toHaveBeenCalled();
  });

  it("top to bottom and back with the panel's page without the browser's focus", async () => {
    mode.lost = true;
    panel = mountPanelPage();
    render(tree, { container: panel.host });
    await act(async () => {});
    const host = panel.host;
    panel.setFocused(false);
    const press = (el: HTMLElement, key: "onOKButton" | "onMoveDown" | "onMoveUp") =>
      act(() => void (el as SteamEl).__nav![key]?.({ stopPropagation: () => {} }));
    if (openHidden) {
      /* The lost-focus stand-in keeps the move and A handlers on the element. */
      press(rowsIn(host).find((r) => /hidden ones/.test(name(r)))!, "onOKButton");
    }
    const rows = rowsIn(host);
    expect(rows).toHaveLength(count);
    act(() => panel!.steamMove(rows[0]));
    const walk = (key: "onMoveDown" | "onMoveUp") => {
      const met = [panel!.ring()!];
      for (let i = 0; i < count + 3; i++) {
        const before = panel!.ring()!;
        act(() => void panel!.press(key));
        const after = panel!.ring()!;
        if (after === before) break;
        met.push(after);
      }
      return met;
    };
    expect(walk("onMoveDown")).toEqual(rows);
    expect(walk("onMoveUp")).toEqual([...rows].reverse());
  });
});

describe("Left and Right", () => {
  it("hold on a row", async () => {
    const view = render(tree);
    await screen.findByText("Hollow Knight · 61 missing");
    const row = rowsIn(view.container)[3];
    act(() => void pressOn(rowsIn(view.container)[4] as SteamEl, "onMoveUp"));
    expect(ringStop()).toBe(row);
    for (const key of ["onMoveLeft", "onMoveRight"] as const) {
      act(() => void pressOn(row as SteamEl, key));
      expect(ringStop()).toBe(row);
    }
  });
});

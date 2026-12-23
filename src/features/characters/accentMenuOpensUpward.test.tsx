/**
 * Title: The Accent intensity menu opens upward, with all four choices in sight
 *
 * Purpose: Lays the real menu out in the boxes the Deck measured on 2026-12-23 (a 766 point pane, the bar with Open all
 *          from 678 down, the four rows' heights at Text size Normal and Large) and checks that every choice lies
 *          between the pane's top and that bar. It used to hang below its row, with "Wild" under the bar. Also the case
 *          where the row is so high in the pane that there is no room above it: the ring landing on the first choice
 *          has to slide the page down, through the plugin's own tab scroll.
 *
 * Does not: Prove what Steam adds on the Deck. jsdom lays nothing out, so the boxes are worked out here from the style
 *           the menu asks for, and Steam's own scroll after the plugin's is not modelled.
 */
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => import("../../test-harness/fakeDeckyUi"));

import { watchTabBodyLandings } from "../../shared/dpad/useTabBodyFocusScroll";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { SettingsTabCharacterSection } from "./SettingsTabCharacterSection";

/* plan114-B1-ACCENT-BEFORE.json: the pane, the bar's top, the help strip's height. */
const PANE_PX = 766;
const BAR_TOP = 678;
const HELP_STRIP_PX = 44;
/** The menu's own border, above its first row and below its last. */
const BORDER_PX = 1;
/** Steam keeps this much clear at the pane's top, so the D-pad brings no row to rest higher. */
const STEAM_PAD_TOP = 116;

/** The four rows' heights, and where the accent row's top and bottom were on the screen, at each Text size. */
const SIZES = {
  Normal: { rows: [52.1, 52, 66.9, 52], rowTop: 467.9, rowBottom: 494.5 },
  Large: { rows: [74.1, 57, 74, 74.1], rowTop: 411.9, rowBottom: 438.5 },
};
type Size = (typeof SIZES)[keyof typeof SIZES];

function box(top: number, height: number): DOMRect {
  return { top, bottom: top + height, left: 70, right: 343, width: 273, height, x: 70, y: top, toJSON: () => ({}) };
}

/** The menu's top from its row's top, as a browser would work it out from the style the menu asks for. */
function floaterTop(floater: HTMLElement, rowHeight: number): number {
  const { top, marginTop } = floater.style;
  return (top.endsWith("%") ? (parseFloat(top) / 100) * rowHeight : parseFloat(top)) + (parseFloat(marginTop) || 0);
}

const ITEM = ".bonsai-accent-intensity-menu-item";
const FLOATER = ".bonsai-accent-intensity-menu-floater";

/** Draws the section in a scrolling pane, the accent row at `rowTop` in the page and the page scrolled by `scrollTop`. */
function openMenu(size: Size, rowTop: number, scrollTop: number) {
  const rowHeight = size.rowBottom - size.rowTop;
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockImplementation(function (this: HTMLElement) {
    return this.className.includes("menu-surface") ? Math.round(size.rows.reduce((a, b) => a + b, 2 * BORDER_PX)) : 0;
  });
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    if (this.hasAttribute("data-pane")) return box(0, PANE_PX);
    const top = rowTop - (this.closest<HTMLElement>("[data-pane]")?.scrollTop ?? 0);
    if (this.matches("button.bonsai-accent-intensity-trigger")) return box(top, rowHeight);
    if (!this.matches(ITEM)) return box(top, 0);
    const i = Array.from(this.parentElement!.children).indexOf(this);
    const above = size.rows.slice(0, i).reduce((a, b) => a + b, 0);
    return box(top + floaterTop(this.closest<HTMLElement>(FLOATER)!, rowHeight) + BORDER_PX + above, size.rows[i]!);
  });
  const nothing = () => {};
  const { container } = render(
    <div className="Tabs_TabContentsScroll" data-pane="">
      <TabBodyFocusRoot id="settings">
        <SettingsTabCharacterSection
          aiCharacterEnabled
          setAiCharacterEnabled={nothing}
          aiCharacterRandom
          aiCharacterPresetId=""
          aiCharacterCustomText=""
          aiCharacterAccentIntensity="balanced"
          setAiCharacterAccentIntensity={nothing}
          onOpenCharacterPicker={nothing}
          onMoveUpFromFirst={() => true}
          onMoveDownFromLast={() => true}
        />
      </TabBodyFocusRoot>
    </div>,
  );
  const pane = container.querySelector<HTMLElement>("[data-pane]")!;
  Object.defineProperty(pane, "clientHeight", { value: PANE_PX });
  Object.defineProperty(pane, "scrollHeight", { value: PANE_PX + 400 });
  pane.scrollTop = scrollTop;
  fireEvent.click(container.querySelector("button.bonsai-accent-intensity-trigger")!);
  const items = Array.from(container.querySelectorAll<HTMLElement>(ITEM));
  /* The stand-in parts leave out the tabindex Decky puts on every row, and without it focus() does nothing. */
  items.forEach((el) => el.setAttribute("tabindex", "0"));
  return {
    pane,
    items,
    floater: container.querySelector<HTMLElement>(FLOATER)!,
  };
}

/** The choices that are not wholly between the pane's top and the bar, by name. */
function outOfSight(items: HTMLElement[]): string[] {
  return items
    .filter((el) => el.getBoundingClientRect().top < 0 || el.getBoundingClientRect().bottom > BAR_TOP)
    .map((el) => el.firstElementChild!.textContent!);
}

const nextFrame = () => act(async () => void (await new Promise((r) => setTimeout(r, 40))));

afterEach(() => vi.restoreAllMocks());

describe.each(Object.entries(SIZES))("the Accent intensity menu at Text size %s", (_name, size) => {
  it("where the Deck measured it: all four choices are between the pane's top and the bar, in their order", async () => {
    const { items, floater } = openMenu(size, size.rowTop, 0);
    await nextFrame();
    expect(items.map((el) => el.firstElementChild!.textContent)).toEqual(["Light", "Default", "Strong", "Wild"]);
    expect(outOfSight(items)).toEqual([]);
    expect(items[3]!.getBoundingClientRect().bottom).toBeLessThan(size.rowTop);
    expect(floater.style.visibility).toBe("visible");
    expect(document.activeElement).toBe(items[0]);
  });

  it("the row high in the pane, no room above it: the page slides down as the ring lands on the first choice", async () => {
    const stop = watchTabBodyLandings("settings", () => HELP_STRIP_PX);
    try {
      /* The row's place in the page (421 with every other section shut), scrolled up as far as the D-pad can leave it. */
      const { pane, items } = openMenu(size, 421, 421 - STEAM_PAD_TOP);
      expect(outOfSight(items)).toContain("Light");
      const before = pane.scrollTop;
      await nextFrame();
      expect(pane.scrollTop).toBeLessThan(before);
      expect(outOfSight(items)).toEqual([]);
      for (const item of items) {
        act(() => item.focus());
        expect(outOfSight([item])).toEqual([]);
      }
    } finally {
      stop();
    }
  });
});

/**
 * Title: The help words at the bottom follow the highlight while the panel's page has lost the browser's focus (plan 114)
 * Purpose: On the Deck the highlight walked the Developer tab and the words at the bottom stayed those of an earlier row
 *          (workshop:test-evidence/plan114-B7F-RC-CLEAR-RING.json). The three real tabs are walked Down and back Up inside
 *          a page whose focus a test takes away, Steam's mark coming a moment after its move, as on the Deck. Every stop
 *          must show the same words as with the focus present, and the page is not written to by us while the focus is
 *          gone: Steam's own glide has begun before its mark comes, so a page placed then jumps there, back, and glides
 *          (workshop:test-evidence/plan114-B7G-HS-JUMP.json: 449 to 212, back to 441, down to 384 in one press).
 * Used for: useTabBodyFocusScroll.ts (hears Steam's ring through ringArrival.ts), useHelpStrip.ts, autoFold.ts.
 * Does not: Know the Deck's heights: each stop is 40 px high with 12 between, the strip 16 px a line. The walk with the
 *           focus present is pinned to the pixel by the tabs' own folded walks.
 */
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { developerProps, ollamaProps, settingsProps } from "../../test-harness/ringTestProps";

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

import { OllamaTab } from "../ai-connection/OllamaTab";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "../ai-connection/ollamaTabFolds";
import { DeveloperTab } from "../developer/DeveloperTab";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS } from "../developer/developerTabFolds";
import { SettingsTab } from "../settings/SettingsTab";
import { SETTINGS_FOLD_TAB, SETTINGS_SECTIONS } from "../settings/settingsTabFolds";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import type { BonsaiTabId } from "../plugin-shell/tabTitles";
import { foldSectionToReturnTo, isSectionOpen, resetFoldedTabsForTests, setAllSections } from "./foldedTabsStore";
import { resetAutoFoldForTests } from "./autoFold";
import { publishOpenSectionsAsYouWalk, resetOpenSectionsAsYouWalkForTests } from "../settings/openSectionsAsYouWalkSignal";
import { HELP_TEXT_ATTR } from "./useHelpStrip";

const STOPS = "[tabindex], button, input";
const VIEWPORT = 430;
const PITCH = 52;
const CASES: { name: string; tab: BonsaiTabId; ids: string[]; draw: () => React.ReactElement }[] = [
  { name: "Ollama", tab: OLLAMA_FOLD_TAB as BonsaiTabId, ids: OLLAMA_SECTIONS.map((s) => s.id), draw: () => <OllamaTab {...ollamaProps()} /> },
  { name: "Settings", tab: SETTINGS_FOLD_TAB as BonsaiTabId, ids: SETTINGS_SECTIONS.map((s) => s.id), draw: () => <SettingsTab {...settingsProps()} /> },
  { name: "Developer", tab: DEVELOPER_FOLD_TAB as BonsaiTabId, ids: DEVELOPER_SECTIONS.map((s) => s.id), draw: () => <DeveloperTab {...developerProps()} /> },
];

let page: PanelPage;
let pane: HTMLElement;
let writes = 0;
/** Every place the page stood at since the last press; `glideTo` is Steam's own scroll, not one of our writes. */
let places: number[] = [];
let glideTo: (at: number) => void;
/** Our writes made after a transfer of Steam's in the same press: its glide is on its way by then, and the two fight. */
let transfersBefore = Infinity;
let lateWrites = 0;

const strip = () => page.host.querySelector<HTMLElement>("[data-bonsai-help-strip]")!;
const words = () => (strip().hidden ? "" : strip().textContent);
const body = () => page.host.querySelector<HTMLElement>("[data-bonsai-tab-body]")!;
const lines = () => Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line"));
/** The tab body's stops, top to bottom, the innermost only: what Steam's own steps walk. */
function stops(): HTMLElement[] {
  /* Only where it is missing: a write tells the page's watchers, and one of them reads a box that asks for the stops again. */
  lines().forEach((el) => el.hasAttribute("tabindex") || el.setAttribute("tabindex", "0"));
  return Array.from(body().querySelectorAll<HTMLElement>(STOPS)).filter((el) => !el.querySelector(STOPS));
}
/** What the strip should say for the stop under the highlight, read off its row. */
const wordsOfRow = (el: HTMLElement) => {
  const row = el.closest(`[${HELP_TEXT_ATTR}]`);
  return row ? `${row.getAttribute("data-bonsai-help-label")}${row.getAttribute(HELP_TEXT_ATTR)}` : "";
};
const box = (top: number, height: number) => ({ top, bottom: top + height, left: 0, right: 300, width: 300, height, x: 0, y: top }) as DOMRect;

function mount({ tab, ids, draw }: (typeof CASES)[number], open = true) {
  setAllSections(tab, ids, open);
  render(
    <div className="bonsai-decky-tabs-root">
      <button data-tab-bar="" />
      <div className="TabContentsScroll" style={{ scrollPaddingTop: "116px", scrollPaddingBottom: "80px" }}>
        <TabBodyFocusRoot id={tab}>{draw()}</TabBodyFocusRoot>
      </div>
    </div>,
    { container: page.host },
  );
  pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  let scrollTop = 0;
  const height = () => stops().length * PITCH + 200;
  glideTo = (at) => {
    scrollTop = Math.max(0, Math.min(height() - VIEWPORT, at));
    places.push(scrollTop);
  };
  Object.defineProperty(pane, "clientHeight", { value: VIEWPORT });
  Object.defineProperty(pane, "scrollHeight", { get: height });
  Object.defineProperty(pane, "scrollTop", {
    get: () => scrollTop,
    set: (v: number) => {
      writes += 1;
      if (page.transfers.length > transfersBefore) lateWrites += 1;
      glideTo(v);
    },
  });
  pane.getBoundingClientRect = () => box(24, VIEWPORT);
  const tall = (el: HTMLElement) => (el.hidden ? 0 : 20 + 16 * Math.ceil((el.textContent ?? "").length / 46));
  for (const el of Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-fold-strip"))) el.getBoundingClientRect = () => box(0, tall(el));
  stops().forEach((el, i) => (el.getBoundingClientRect = () => box(24 + i * PITCH - scrollTop, 40)));
}

/**
 * Steam's own move as the trace shows it: the page's focus, Steam's look at where the control stands (its band is 116
 * clear at the top, 80 at the bottom), the mark a moment later, then its glide from where the page stood at that look.
 */
async function land(el: HTMLElement): Promise<void> {
  places = [pane.scrollTop];
  await act(async () => {
    page.transferTo(el);
    const from = pane.scrollTop;
    const r = el.getBoundingClientRect();
    const by = !body().contains(el) ? 0 : r.top < 140 ? r.top - 140 : Math.max(0, r.bottom - (24 + VIEWPORT - 80));
    await vi.advanceTimersByTimeAsync(10);
    if (by !== 0) for (const part of [0.1, 0.4, 0.7, 1]) glideTo(from + by * part);
  });
}
/** The page went one way only since the press, up or down: no jump there and back. */
const oneWay = () => places.every((p, i) => i === 0 || p >= places[i - 1]!) || places.every((p, i) => i === 0 || p <= places[i - 1]!);

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
  resetNavFocusRegistry();
  resetFoldedTabsForTests();
  resetAutoFoldForTests();
  resetOpenSectionsAsYouWalkForTests();
  page = mountPanelPage();
  writes = 0;
  lateWrites = 0;
  transfersBefore = Infinity;
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe.each(CASES)("the $name tab", (tabCase) => {
  /** Down over every stop and back Up: at each, the words, the page's place and how often the page was moved. */
  async function walk(focused: boolean) {
    resetFoldedTabsForTests();
    mount(tabCase);
    page.setFocused(focused);
    const list = stops();
    const seen: { stop: string; words: string | null; moves: number }[] = [];
    for (const el of [...list, ...[...list].reverse().slice(1)]) {
      writes = 0;
      await land(el);
      const stop = `${seen.length} ${el.getAttribute("aria-label") ?? el.textContent}`;
      expect(words(), stop).toBe(wordsOfRow(el));
      expect(writes, `${stop}: our writes`).toBeLessThanOrEqual(focused ? 1 : 0);
      expect(oneWay(), `${stop}: ${places.join(" ")}`).toBe(true);
      const r = el.getBoundingClientRect();
      if (focused) expect(r.bottom, stop).toBeLessThanOrEqual(24 + VIEWPORT - strip().getBoundingClientRect().height);
      /* Inside Steam's own band, or the page can go no further. */
      expect(r.top >= 24 + 116 || pane.scrollTop === 0, stop).toBe(true);
      expect(r.bottom <= 24 + VIEWPORT - 80 || pane.scrollTop === pane.scrollHeight - VIEWPORT, stop).toBe(true);
      seen.push({ stop, words: words(), moves: writes });
    }
    cleanup();
    return seen;
  }

  it("shows the highlighted row's words and moves the page one way in a press, with the focus gone as with it", async () => {
    const withFocus = await walk(true);
    expect(withFocus.some((s) => s.words) && withFocus.some((s) => !s.words) && withFocus.some((s) => s.moves)).toBe(true);
    expect((await walk(false)).map((s) => [s.stop, s.words])).toEqual(withFocus.map((s) => [s.stop, s.words]));
  });

  it("hides the words when the highlight goes to the tab bar, and shows them on the way back, with the focus gone", async () => {
    mount(tabCase);
    page.setFocused(false);
    const row = stops().find(wordsOfRow)!;
    await land(row);
    expect(words()).toBe(wordsOfRow(row));
    await land(page.host.querySelector<HTMLElement>("[data-tab-bar]")!);
    expect(words()).toBe("");
    await land(row);
    expect(words()).toBe(wordsOfRow(row));
  });

  it("rewrites the words when the row's value changes under the highlight, with the focus gone", async () => {
    mount(tabCase);
    page.setFocused(false);
    const row = stops().find(wordsOfRow)!;
    await land(row);
    await act(async () => row.closest(`[${HELP_TEXT_ATTR}]`)!.setAttribute(HELP_TEXT_ATTR, "The new pick."));
    expect(words()).toContain("The new pick.");
  });

  it("a hop of the tab's own that Steam's highlight did not follow leaves the words alone, with the focus gone", async () => {
    mount(tabCase);
    page.setFocused(false);
    const line = lines()[1]!;
    await land(stops().find(wordsOfRow)!);
    await land(line);
    /* No step of Steam's own after the declined press: the highlight stays on the line. */
    await act(async () => {
      page.press("onMoveDown");
      await vi.advanceTimersByTimeAsync(10);
    });
    expect(page.ring() === line).toBe(true);
    expect(words()).toBe("");
  });

  it("every move of the tab's own places the page before Steam's transfer, never after it, with the focus gone", async () => {
    mount(tabCase);
    page.setFocused(false);
    const late: string[] = [];
    for (const key of ["onMoveDown", "onMoveUp"] as const) {
      for (const end of [0, 1e6]) {
        for (const from of stops()) {
          await act(async () => {
            page.steamMove(from);
            await vi.advanceTimersByTimeAsync(10);
            glideTo(end);
            transfersBefore = page.transfers.length;
            lateWrites = 0;
            page.press(key);
            await vi.advanceTimersByTimeAsync(10);
          });
          if (lateWrites) late.push(`${key} from ${from.getAttribute("aria-label") ?? from.textContent}`);
          expect(page.active() === page.ring() || page.transfers.length === transfersBefore).toBe(true);
          transfersBefore = Infinity;
        }
      }
    }
    expect(late).toEqual([]);
  });

  it.each([true, false])("remembers the section, and 'Open sections as you walk' opens it (focus present: %s)", async (focused) => {
    publishOpenSectionsAsYouWalk(true, () => {});
    mount(tabCase, false);
    page.setFocused(focused);
    const second = lines()[1];
    writes = 0;
    await land(second!);
    const id = second!.closest("[data-bonsai-fold-section]")!.getAttribute("data-bonsai-fold-section")!;
    expect(foldSectionToReturnTo(tabCase.tab)).toBe(id);
    expect(isSectionOpen(tabCase.tab, tabCase.ids, id)).toBe(true);
    /* On into the last section: the ones above close, and the row they push up the page is not put back by us. */
    const last = lines().at(-1)!;
    last.getBoundingClientRect = () => box(24 + stops().indexOf(last) * PITCH - pane.scrollTop, 40);
    writes = 0;
    await land(last);
    if (!focused) expect(writes).toBe(0);
  });
});

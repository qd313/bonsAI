/**
 * Title: The lift off the dock while the panel's page has lost the browser's focus
 * Purpose: Pin the landing the Deck read half hidden (workshop:test-evidence/plan114-B2-DOCK-PADDING-FOCUS-GONE.json):
 *          Up out of the row at the bottom put the ring on the last notes line, its bottom at 685.2 with the dock's top
 *          at 661.6. The test asks what the Deck check asks: is the ringed line wholly above the dock.
 * Used for: useDockClearanceOnFocus.ts and ringArrival.ts.
 * Solves: The page is lostFocusPanel.tsx's, which sends no focus event once its focus is gone. The boxes, the page's
 *         place and its end are the Deck's; Steam's scroll keeps its 80 points clear at the bottom.
 * Does not: Prove that Steam leaves the lifted place alone on the Deck.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, renderHook } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { useDockClearanceOnFocus } from "./useDockClearanceOnFocus";

const PANE_BOTTOM = 765;
const DOCK_TOP = 661.6;
const PAGE_AT = 5918.8;
const PAGE_END = 5950;
const LINE_TOP = 638;
const LINE_BOTTOM = 685.2;

let page: PanelPage;
let scrollTop = PAGE_AT;
let unmount: () => void;

function box(top: number, bottom: number): DOMRect {
  return { top, bottom, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

/** A stop at `top` to `bottom` on the screen with the page at the Deck's place; it moves with the page. */
function stop(parent: HTMLElement, name: string, top: number, bottom: number): HTMLElement {
  const el = page.doc.createElement("div");
  el.tabIndex = 0;
  el.setAttribute("aria-label", name);
  const box_ = () => box(top + PAGE_AT - scrollTop, bottom + PAGE_AT - scrollTop);
  el.getBoundingClientRect = box_;
  el.scrollIntoView = () => {
    const margin = parseFloat(el.style.scrollMarginBottom || "0") || 0;
    scrollTop = Math.min(PAGE_END, scrollTop + box_().bottom + margin - (PANE_BOTTOM - 80));
  };
  parent.appendChild(el);
  return el;
}

let pane: HTMLElement;
let line: HTMLElement;
let above: HTMLElement;
let ask: HTMLElement;

beforeEach(() => {
  vi.useFakeTimers();
  scrollTop = PAGE_AT;
  page = mountPanelPage();
  pane = page.doc.createElement("div");
  pane.className = "TabContentsScroll";
  Object.defineProperty(pane, "scrollTop", { get: () => scrollTop, set: (n: number) => (scrollTop = Math.min(PAGE_END, n)) });
  Object.defineProperty(pane, "scrollHeight", { get: () => PAGE_END + PANE_BOTTOM });
  Object.defineProperty(pane, "clientHeight", { get: () => PANE_BOTTOM });
  pane.getBoundingClientRect = () => box(0, PANE_BOTTOM);
  const column = page.doc.createElement("div");
  pane.appendChild(column);
  page.host.appendChild(pane);
  above = stop(column, "a line higher up", 560, 590);
  line = stop(column, "the last notes line", LINE_TOP, LINE_BOTTOM);
  const dock = page.doc.createElement("div");
  dock.className = "bonsai-main-tab-dock";
  dock.getBoundingClientRect = () => box(DOCK_TOP, PANE_BOTTOM);
  column.appendChild(dock);
  ask = stop(dock, "Ask", 700, 722);
  unmount = renderHook(() => useDockClearanceOnFocus({ current: column })).unmount;
});

afterEach(() => {
  unmount();
  cleanup();
  page.remove();
  vi.useRealTimers();
});

/** Steam's own move onto `el`, then everything that comes of it: the marker's change is heard after the press. */
async function steamMove(el: HTMLElement): Promise<void> {
  page.steamMove(el);
  await vi.advanceTimersByTimeAsync(1000);
}
const bottomOf = (el: HTMLElement) => el.getBoundingClientRect().bottom;

describe("Up out of the dock onto a line half behind it", () => {
  it("the page's focus gone: the line ends wholly above the dock, three times of three", async () => {
    page.setFocused(false);
    for (let round = 1; round <= 3; round++) {
      await steamMove(ask);
      scrollTop = PAGE_AT;
      await steamMove(line);
      expect(page.ring()).toBe(line);
      expect(bottomOf(line), `round ${round}`).toBeLessThanOrEqual(DOCK_TOP);
      expect(line.getBoundingClientRect().top, `round ${round}`).toBeGreaterThanOrEqual(0);
    }
  });

  it("the page's focus present: the same place, by the focus event as before", async () => {
    await steamMove(ask);
    await steamMove(line);
    const withFocus = scrollTop;
    expect(bottomOf(line)).toBeLessThanOrEqual(DOCK_TOP);

    page.setFocused(false);
    await steamMove(ask);
    scrollTop = PAGE_AT;
    await steamMove(line);
    expect(scrollTop).toBe(withFocus);
  });

  it("the page's focus gone: a stop in the dock, or one already clear of it, moves nothing", async () => {
    page.setFocused(false);
    await steamMove(ask);
    await steamMove(above);
    expect(scrollTop).toBe(PAGE_AT);
  });

  it("a redraw that wipes the ring's mark and Steam putting it back is no landing: a page moved by hand stays", async () => {
    page.setFocused(false);
    await steamMove(ask);
    await steamMove(line);
    scrollTop = PAGE_AT;
    line.className = "drawn-again";
    await vi.advanceTimersByTimeAsync(0);
    line.classList.add("gpfocus");
    await vi.advanceTimersByTimeAsync(1000);
    expect(scrollTop).toBe(PAGE_AT);
  });

  it("with the page's focus present the ring's mark alone starts nothing", async () => {
    line.classList.add("gpfocus");
    await vi.advanceTimersByTimeAsync(1000);
    expect(scrollTop).toBe(PAGE_AT);
  });

  it("gone from the screen, it listens no more", async () => {
    page.setFocused(false);
    unmount();
    await steamMove(line);
    expect(scrollTop).toBe(PAGE_AT);
  });
});

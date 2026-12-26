/**
 * Title: The word buttons are as wide as their words
 *
 * Purpose: Four word buttons to a row had one fixed width each, so "galactic" and "survivor" were cut at Text size
 *          Large. A button may not now be narrower than its word, up to a limit for a very long one; words that fit a
 *          quarter of the row keep equal quarters; and when a row's words cannot all fit, the row is marked "tight" and
 *          only the longest give way, so nothing hangs off the side.
 *
 * Does not: Measure real widths. jsdom lays nothing out, so this holds the stylesheet's rules and when the row is
 *           marked. Only the Deck shows that the words are whole.
 */
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => (await import("./searchTabTestKit")).deckyUiForSearch());

import { SearchFindBox } from "./SearchFindBox";
import { SEARCH_TAB_CSS } from "./searchTabStyles";
import type { SearchNav } from "./useSearchNav";

const nav = { stop: () => ({ ref: () => {}, onFocus: () => {} }) } as unknown as SearchNav;
const WORDS = ["portal", "rock", "deep", "galactic"].map((word) => ({ word, count: 36 }));

/** The body of the stylesheet's rule for exactly this selector. */
function rule(selector: string): string {
  const at = SEARCH_TAB_CSS.indexOf(`\n.bonsai-scope .bonsai-search ${selector} {`);
  return at < 0 ? "" : SEARCH_TAB_CSS.slice(at, SEARCH_TAB_CSS.indexOf("}", at));
}

const box = () => <SearchFindBox nav={nav} value="" onType={vi.fn()} onPickWord={vi.fn()} words={WORDS} />;

/** jsdom has no widths: say what the row and its words measure. */
function widths(scroll: number, client: number) {
  const spies = [
    vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(scroll),
    vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(client),
  ];
  return () => spies.forEach((s) => s.mockRestore());
}

const row = (container: HTMLElement) => container.querySelector(".bonsai-search__words")!;

describe("the word buttons' widths", () => {
  it("are equal shares that never go narrower than the word, up to a limit", () => {
    expect(rule(".bonsai-search__word")).toMatch(/flex: 1 1 0;/);
    expect(rule(".bonsai-search__word")).toMatch(/min-width: min-content;/);
    expect(rule(".bonsai-search__word-text")).toMatch(/max-width: 9em;/);
  });

  it("in a tight row, take from the longest words only and stay inside the row", () => {
    expect(rule(".bonsai-search__words[data-tight]")).toMatch(/grid-auto-columns: minmax\(0, max-content\);/);
    expect(rule(".bonsai-search__words[data-tight] .bonsai-search__word")).toMatch(/min-width: 0;/);
  });

  it("mark the row tight only while its words cannot all fit", () => {
    let restore = widths(300, 286);
    const { container, rerender } = render(box());
    expect(row(container).hasAttribute("data-tight")).toBe(true);
    restore();
    restore = widths(286, 286);
    rerender(box());
    expect(row(container).hasAttribute("data-tight")).toBe(false);
    restore();
  });

  it("are measured again when a size changes with no new draw, until the tab is gone", () => {
    const seen: Element[] = [];
    let changed = () => {};
    const disconnect = vi.fn();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          changed = callback;
        }
        observe = (el: Element) => seen.push(el);
        disconnect = disconnect;
      },
    );
    let restore = widths(286, 286);
    const { container, unmount } = render(box());
    restore();
    // The row itself (a hidden tab shown) and each word and count (a bigger text size, a late font).
    expect(seen).toContain(row(container));
    for (const part of Array.from(row(container).querySelectorAll("span, small"))) expect(seen).toContain(part);
    restore = widths(300, 286);
    changed();
    expect(row(container).hasAttribute("data-tight")).toBe(true);
    restore();
    unmount();
    expect(disconnect).toHaveBeenCalled();
    vi.unstubAllGlobals();
  });

  it("leave the mark alone while the panel is hidden and nothing can be measured", () => {
    let restore = widths(300, 286);
    const { container, rerender } = render(box());
    restore();
    restore = widths(0, 0);
    rerender(box());
    expect(row(container).hasAttribute("data-tight")).toBe(true);
    restore();
  });
});

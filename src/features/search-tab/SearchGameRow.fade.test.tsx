/**
 * Title: The game chips' right-edge fade
 * Purpose: Pin board 8 tab 2, card A: while more chips wait to the right the row fades softly at its right
 *          edge (28 px, to clear); once the row is scrolled to its end, or when every chip fits, no fade.
 * Used for: SearchGameRow.tsx and searchTabStyles.ts.
 * Does not: Measure real pixels; the Deck look check does that.
 */
import { act, fireEvent, render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => (await import("./searchTabTestKit")).deckyUiForSearch());

import { SearchGameRow } from "./SearchGameRow";
import { SEARCH_TAB_CSS } from "./searchTabStyles";
import type { SearchNav } from "./useSearchNav";

const nav = { stop: () => ({ ref: () => {}, onFocus: () => {} }) } as unknown as SearchNav;

function layout(row: Element, scrollWidth: number, clientWidth: number, scrollLeft: number) {
  Object.defineProperty(row, "scrollWidth", { value: scrollWidth, configurable: true });
  Object.defineProperty(row, "clientWidth", { value: clientWidth, configurable: true });
  Object.defineProperty(row, "scrollLeft", { value: scrollLeft, configurable: true, writable: true });
}

describe("the game row's right-edge fade", () => {
  it("is switched on by the stylesheet only while more chips wait to the right", () => {
    expect(SEARCH_TAB_CSS).toMatch(/\.bonsai-search__games\[data-fade="more"\] \{[^}]*mask-image: linear-gradient\(90deg, #000 calc\(100% - 28px\), transparent\)/);
    expect(SEARCH_TAB_CSS).not.toMatch(/\.bonsai-search__games \{[^}]*mask-image/);
  });

  it("shows when the chips overflow, and goes once the row is scrolled to its end", () => {
    const { container } = render(<SearchGameRow nav={nav} games={["A", "B"]} game={null} onPick={vi.fn()} />);
    const row = container.querySelector(".bonsai-search__games")!;
    layout(row, 400, 300, 0);
    fireEvent.scroll(row);
    expect(row.getAttribute("data-fade")).toBe("more");
    (row as HTMLElement).scrollLeft = 100;
    act(() => { fireEvent.scroll(row); });
    expect(row.getAttribute("data-fade")).toBe("end");
    (row as HTMLElement).scrollLeft = 40;
    act(() => { fireEvent.scroll(row); });
    expect(row.getAttribute("data-fade")).toBe("more");
  });

  it("shows the first time the row is drawn, before anything is scrolled", () => {
    const sw = vi.spyOn(HTMLElement.prototype, "scrollWidth", "get").mockReturnValue(400);
    const cw = vi.spyOn(HTMLElement.prototype, "clientWidth", "get").mockReturnValue(300);
    try {
      const { container } = render(<SearchGameRow nav={nav} games={["A", "B"]} game={null} onPick={vi.fn()} />);
      expect(container.querySelector(".bonsai-search__games")!.getAttribute("data-fade")).toBe("more");
    } finally {
      sw.mockRestore();
      cw.mockRestore();
    }
  });

  it("does not show when every chip fits", () => {
    const { container } = render(<SearchGameRow nav={nav} games={["A"]} game={null} onPick={vi.fn()} />);
    const row = container.querySelector(".bonsai-search__games")!;
    layout(row, 200, 300, 0);
    fireEvent.scroll(row);
    expect(row.getAttribute("data-fade")).toBe("end");
  });
});

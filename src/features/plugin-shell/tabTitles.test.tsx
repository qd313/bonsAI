/**
 * Title: Decky tab title names
 * Purpose: Pin that every icon-only tab carries an accessible name of its own.
 * Used for: The tab strip at the top of the QAM panel.
 * Solves: Half of the fake-focus-ring confusion found on device 2026-08-28 — with no name on the
 *         icon, anything reading labels fell through to the whole tab's contents, so a probe (and a
 *         screen reader) sitting on the Main tab reported the chip carousel's text.
 * Does not: Assert the wording of any one name; that is a copy decision, not a contract.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  ALL_BONSAI_TAB_IDS,
  BONSAI_TAB_ACCESSIBLE_NAMES,
  BONSAI_TAB_SHORT_NAMES,
  DECKY_TAB_TITLES,
  bonsaiTabIconTitle,
  mountedBonsaiTabIds,
} from "./tabTitles";

describe("decky tab titles", () => {
  it("names every tab, including ones that are not always mounted", () => {
    for (const id of ALL_BONSAI_TAB_IDS) {
      expect(BONSAI_TAB_ACCESSIBLE_NAMES[id]?.trim()).toBeTruthy();
    }
  });

  it("puts the name on the title element itself, not on an ancestor", () => {
    for (const id of ALL_BONSAI_TAB_IDS) {
      const { container, unmount } = render(DECKY_TAB_TITLES[id]);
      const leaf = container.querySelector(".bonsai-tab-title-leaf");
      expect(leaf?.getAttribute("aria-label")).toBe(BONSAI_TAB_ACCESSIBLE_NAMES[id]);
      unmount();
    }
  });

  it("keeps the name when the icon renders text of its own", () => {
    const { container } = render(bonsaiTabIconTitle("settings", <span>ignored</span>));
    const leaf = container.querySelector(".bonsai-tab-title-leaf");
    expect(leaf?.getAttribute("aria-label")).toBe(BONSAI_TAB_ACCESSIBLE_NAMES.settings);
  });
});

describe("the strip's order: four tabs, five with Developer (plan 117)", () => {
  it("puts Search first, left of Main, with the Developer tab off", () => {
    expect(mountedBonsaiTabIds(false)).toEqual(["search", "main", "ollama", "settings"]);
  });

  it("puts Developer last when it is on, and keeps Search first", () => {
    expect(mountedBonsaiTabIds(true)).toEqual(["search", "main", "ollama", "settings", "developer"]);
  });

  it("names Search as the magnifier tab", () => {
    expect(BONSAI_TAB_SHORT_NAMES.search).toBe("Search");
    expect(BONSAI_TAB_ACCESSIBLE_NAMES.search).toBe("Search bonsAI");
    const { container } = render(DECKY_TAB_TITLES.search);
    expect(container.querySelector(".bonsai-tab-title-icon--search svg")).not.toBeNull();
  });
});

describe("tab bar names (plan 30)", () => {
  it("are board 22's four, and Developer", () => {
    expect(ALL_BONSAI_TAB_IDS.map((id) => BONSAI_TAB_SHORT_NAMES[id])).toEqual(["Search", "bonsAI", "AI", "Settings", "Developer"]);
    expect(BONSAI_TAB_ACCESSIBLE_NAMES.ollama).toBe("AI");
  });

  it("gives every tab a short name, including ones not always mounted", () => {
    for (const id of ALL_BONSAI_TAB_IDS) {
      expect(BONSAI_TAB_SHORT_NAMES[id]?.trim()).toBeTruthy();
    }
  });
});

/**
 * Title: Tab bar D-pad and bumper handlers
 * Purpose: Pin what each press on the tab bar does before any of it reaches a Focusable.
 * Used for: plan 30 W4.
 * Solves: The handler table in the plan (§ 4.3) is the contract; this is the cheap half of it.
 * Does not: Prove Steam delivers the presses — that is on-device (TAB-BAR-03, -04).
 */
import { describe, expect, it, vi } from "vitest";

import { buildTabBarNavHandlers, neighbourTab, tabBarSides } from "./tabBarNav";
import { DIR_LEFT, hearPress } from "../../test-harness/steamLeftPress";

/** The tabs in the strip's order: Search first, left of Main. Five with the Developer tab on, four without (plan 117). */
const FIVE = ["search", "main", "ollama", "settings", "developer"] as const;
const FOUR = FIVE.filter((id) => id !== "developer");

/** The shape `deckButtonId` reads: a GamepadEvent with `detail.button`. A = 1, B = 2, LB = 5, RB = 6. */
const press = (button: number) => ({ detail: { button } });

describe("neighbourTab", () => {
  it("steps to the next and previous tab", () => {
    expect(neighbourTab(FIVE, "settings", 1)).toBe("developer");
    expect(neighbourTab(FIVE, "settings", -1)).toBe("ollama");
  });

  it("wraps at both ends, the way LB and RB do on the device: LB on Search goes to the last tab, RB on the last tab to Search", () => {
    for (const ids of [FOUR, FIVE]) {
      const last = ids[ids.length - 1]!;
      expect(neighbourTab(ids, "search", -1)).toBe(last);
      expect(neighbourTab(ids, last, 1)).toBe("search");
    }
  });

  it("steps from Main to Search with LB or Left, and from Search to Main with RB or Right", () => {
    expect(neighbourTab(FIVE, "main", -1)).toBe("search");
    expect(neighbourTab(FIVE, "search", 1)).toBe("main");
  });

  it("resolves an unknown current tab to the first one, and an empty list to nothing", () => {
    expect(neighbourTab(FIVE, "nope", 1)).toBe("search");
    expect(neighbourTab([], "main", 1)).toBeNull();
  });
});

describe("buildTabBarNavHandlers", () => {
  const make = (currentTab = "settings", exitDown: () => boolean = () => true) => {
    const selectTab = vi.fn();
    const h = buildTabBarNavHandlers({ tabIds: FIVE, currentTab, selectTab, exitDown });
    return { h, selectTab };
  };

  it("Left and Right switch to the neighbour and always claim the press", () => {
    const { h, selectTab } = make();
    expect(h.onMoveRight()).toBe(true);
    expect(selectTab).toHaveBeenLastCalledWith("developer");
    expect(h.onMoveLeft()).toBe(true);
    expect(selectTab).toHaveBeenLastCalledWith("ollama");
  });

  it("wraps rather than stopping at the ends, so Left/Right and LB/RB agree", () => {
    const first = make("search");
    expect(first.h.onMoveLeft()).toBe(true);
    expect(first.selectTab).toHaveBeenCalledWith("developer");
    const last = make("developer");
    expect(last.h.onMoveRight()).toBe(true);
    expect(last.selectTab).toHaveBeenCalledWith("search");
  });

  /* Plan 105, lane C5 (call 19): the tab bar keeps wrapping; a run of Lefts there is never handed to Steam. */
  it("keeps wrapping on a run of Lefts: every Left in a row switches tab and claims the press", () => {
    let current = "main";
    const visited: string[] = [];
    for (let i = 0; i < 5; i++) {
      hearPress(document, DIR_LEFT);
      const { h, selectTab } = make(current);
      expect(h.onMoveLeft(), `Left ${i + 1}`).toBe(true);
      current = selectTab.mock.calls[0]![0] as string;
      visited.push(current);
    }
    expect(visited).toEqual(["search", "developer", "settings", "ollama", "main"]);
  });

  it("switches on LB and RB itself, because Steam cannot see a bumper pressed outside its Tabs", () => {
    const { h, selectTab } = make();
    expect(h.onButtonDown(press(6))).toBe(true);
    expect(selectTab).toHaveBeenLastCalledWith("developer");
    expect(h.onButtonDown(press(5))).toBe(true);
    expect(selectTab).toHaveBeenLastCalledWith("ollama");
  });

  it("leaves A and every other button to Steam", () => {
    const { h, selectTab } = make();
    expect(h.onButtonDown(press(1))).toBe(false);
    expect(h.onButtonDown(press(2))).toBe(false);
    expect(selectTab).not.toHaveBeenCalled();
  });

  it("does not re-select the current tab when there is nowhere to go", () => {
    const selectTab = vi.fn();
    const h = buildTabBarNavHandlers({ tabIds: ["main"], currentTab: "main", selectTab, exitDown: () => true });
    expect(h.onMoveRight()).toBe(true);
    expect(selectTab).not.toHaveBeenCalled();
  });

  it("Down claims the press only when the handover moved the ring", () => {
    expect(make("settings", () => true).h.onMoveDown()).toBe(true);
    expect(make("settings", () => false).h.onMoveDown()).toBe(false);
  });

  it("Up never claims, so Steam takes the ring to Decky's Back button as it did from the strip", () => {
    expect(make().h.onMoveUp()).toBe(false);
  });

  it("with upHolds (the bar at the very top, plan 84 step 6) Up claims and switches nothing", () => {
    const selectTab = vi.fn();
    const exitDown = vi.fn(() => true);
    const h = buildTabBarNavHandlers({ tabIds: FOUR, currentTab: "settings", selectTab, exitDown, upHolds: true });
    expect(h.onMoveUp()).toBe(true);
    expect(selectTab).not.toHaveBeenCalled();
    expect(exitDown).not.toHaveBeenCalled();
  });
});

describe("tabBarSides (plan 87 F4: a fixed order, never wrapping round)", () => {
  it.each([
    ["four", FOUR],
    ["five", FIVE],
  ] as const)("at %s tabs, the left is exactly the tabs before the current one and the right the tabs after it, both in strip order", (_n, ids) => {
    ids.forEach((current, index) => {
      const { left, right } = tabBarSides(ids, current);
      expect(left, `${current}: the tabs before`).toEqual(ids.slice(0, index));
      expect(right, `${current}: the tabs after`).toEqual(ids.slice(index + 1));
    });
  });

  it("never wraps: Search has nothing on its left and the last tab nothing on its right, and the shoulder buttons still wrap", () => {
    expect(tabBarSides(FIVE, "search")).toEqual({ left: [], right: ["main", "ollama", "settings", "developer"] });
    expect(tabBarSides(FIVE, "developer")).toEqual({ left: ["search", "main", "ollama", "settings"], right: [] });
    expect(tabBarSides(FOUR, "settings")).toEqual({ left: ["search", "main", "ollama"], right: [] });
    // The drawing stops moving; the buttons do not.
    expect(neighbourTab(FIVE, "search", -1)).toBe("developer");
    expect(neighbourTab(FIVE, "developer", 1)).toBe("search");
  });

  it("from Search the bar shows Search's name with every other tab on its right; from Main only Search is on its left (plan 92, D129 call 3)", () => {
    expect(tabBarSides(FOUR, "search")).toEqual({ left: [], right: ["main", "ollama", "settings"] });
    expect(tabBarSides(FOUR, "main")).toEqual({ left: ["search"], right: ["ollama", "settings"] });
    expect(tabBarSides(FIVE, "main")).toEqual({ left: ["search"], right: ["ollama", "settings", "developer"] });
  });

  it("shows no sides for a tab that is not mounted, so a stale id claims nothing", () => {
    expect(tabBarSides(FOUR, "developer")).toEqual({ left: [], right: [] });
    expect(tabBarSides([], "main")).toEqual({ left: [], right: [] });
  });
});

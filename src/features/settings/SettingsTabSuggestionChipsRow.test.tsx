/**
 * Title: Settings tab -- the suggestion chips row, Two, One or Off
 * Purpose: Pin the suggestion chips row as board 22 draws it (tab 1, choice A): three buttons
 *          "Two", "One" and "Off" in that order, the saved one pressed, no move of its own written on it, and the
 *          Search tab's way onto the row.
 * Used for: SettingsTabSuggestionChipsRow.tsx, SettingsTab.tsx.
 * Does not: Draw the row above the question box (MainTabPresetRow.count.test.tsx), or walk with the panel's focus
 *           lost (SettingsTab.lostFocus.test.tsx) or the whole tab under Steam's scroll
 *           (SettingsTab.foldedWalk.test.tsx).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true }),
);

import { SettingsTab, type SettingsTabProps } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { openAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { bonsaiSettingRowNav, clearBonsaiSettingRowNavs } from "../search-tab/bonsaiSettingRowNav";
import { matchBonsaiSettings } from "../search-tab/bonsaiSettingsIndex";
import type { SuggestionChips } from "./bonsaiSettingsSchema";

beforeEach(() => {
  resetNavFocusRegistry();
  clearBonsaiSettingRowNavs();
  openAllSettingsSections();
});

const BOARD = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-22", "src", "71-chips.js"), "utf8");
const ROW = '[data-bonsai-suggestion-chips-row="true"]';

function draw(value: SuggestionChips = "two", set: (v: SuggestionChips) => void = () => {}) {
  const props: SettingsTabProps = { ...settingsProps(), suggestionChipsSetting: { value, set } };
  return render(<SettingsTab {...props} />);
}
const row = (container: HTMLElement) => container.querySelector<SteamEl>(ROW)!;
const buttons = (container: HTMLElement) => Array.from(row(container).querySelectorAll<HTMLElement>("button"));

describe("the suggestion chips row", () => {
  it("is three buttons in the drawing's words and order, and the old switch is gone", () => {
    const drawn = /\{ o: \[([^\]]+)\], v: 0/.exec(BOARD)![1]!.split(",").map((w) => w.trim().replace(/"/g, ""));
    expect(drawn).toEqual(["Two", "One", "Off"]);
    const { container } = draw();
    expect(buttons(container).map((b) => b.textContent)).toEqual(drawn);
    expect(container.textContent).not.toContain("Show one chip instead of two");
    expect(container.querySelector('[label="Show one chip instead of two"]')).toBeNull();
  });

  it.each([
    ["two", "Two"],
    ["one", "One"],
    ["off", "Off"],
  ] as const)("shows %s as pressed", (value, word) => {
    const { container } = draw(value);
    expect(buttons(container).filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent)).toEqual([word]);
  });

  it("saves what is pressed", () => {
    const set = vi.fn();
    const { container } = draw("two", set);
    for (const button of buttons(container)) fireEvent.click(button);
    expect(set.mock.calls.map((c) => c[0])).toEqual(["two", "one", "off"]);
  });
});

describe("the row's D-pad", () => {
  it("has no move written on it: Up, Down, Left and Right are Steam's own, so no press can be swallowed", () => {
    const { container } = draw();
    expect(row(container).getAttribute("flow-children")).toBe("horizontal");
    expect(Object.entries(row(container).__nav ?? {}).filter(([, h]) => h)).toEqual([]);
  });
});

describe("the Search tab's row", () => {
  it("is found by the words for it and no longer by the old switch's, and the ring can be sent onto the row", () => {
    for (const typed of ["chip", "suggestion", "no chips", "one chip"]) {
      expect(matchBonsaiSettings(typed).map((e) => e.label), typed).toContain("Suggestion chips");
    }
    expect(matchBonsaiSettings("show one chip instead")).toEqual([]);
    const { container } = draw();
    act(() => void takeHolderFocus(bonsaiSettingRowNav("suggestion-chips")));
    expect(row(container).contains(steamRingHolder())).toBe(true);
  });
});

/**
 * Title: Settings tab -- the suggestion chips row, Two, One or Off
 * Purpose: Pin the one row of the "Suggestion chips" section as board 22 draws it (tab 1, choice A): three buttons
 *          "Two", "One" and "Off" in that order, the saved one pressed, the section's line saying that one word, the
 *          D-pad moves the Text size row has, and the Search tab's way onto the row.
 * Used for: SettingsTabSuggestionChipsRow.tsx, SettingsTab.tsx, useSettingsTabFocus.ts, settingsTabFolds.ts.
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
import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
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
const line = (container: HTMLElement, id: string) => container.querySelector<SteamEl>(`[data-bonsai-fold-line="${id}"]`)!;
const nameOf = (el: Element | null) => el?.getAttribute("aria-label") ?? el?.textContent ?? "nothing";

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
  ] as const)("shows %s as pressed, and the section's line says it in one word", (value, word) => {
    const { container } = draw(value);
    expect(buttons(container).filter((b) => b.getAttribute("aria-pressed") === "true").map((b) => b.textContent)).toEqual([word]);
    expect(line(container, "chips").querySelector(".bonsai-fold-line__summary")?.textContent).toBe(word);
  });

  it("saves what is pressed", () => {
    const set = vi.fn();
    const { container } = draw("two", set);
    for (const button of buttons(container)) fireEvent.click(button);
    expect(set.mock.calls.map((c) => c[0])).toEqual(["two", "one", "off"]);
  });
});

describe("the row's D-pad, as the Text size row has it", () => {
  it("carries Up and Down only, so no Left or Right press can be swallowed", () => {
    const { container } = draw();
    expect(row(container).getAttribute("flow-children")).toBe("horizontal");
    const set = Object.entries(row(container).__nav ?? {}).filter(([, h]) => h).map(([k]) => k);
    expect(set).toEqual(["onMoveUp", "onMoveDown"]);
  });

  it("is entered on Two from the line above and from the line below, and left for those lines, with no stop twice", () => {
    const { container } = draw("off");
    const landed: Element[] = [];
    act(() => putSteamRingOn(line(container, "chips")));
    act(() => void line(container, "chips").__nav?.onMoveDown?.());
    expect(nameOf(document.activeElement)).toBe("Set suggestion chips to Two");
    landed.push(document.activeElement!);
    act(() => putSteamRingOn(buttons(container)[0]!));
    act(() => void row(container).__nav?.onMoveDown?.());
    expect(steamRingHolder()?.getAttribute("data-bonsai-fold-line")).toBe("voiceinput");
    landed.push(steamRingHolder()!);

    act(() => void line(container, "voiceinput").__nav?.onMoveUp?.());
    expect(nameOf(document.activeElement)).toBe("Set suggestion chips to Two");
    act(() => putSteamRingOn(buttons(container)[0]!));
    act(() => void row(container).__nav?.onMoveUp?.());
    expect(steamRingHolder()?.getAttribute("data-bonsai-fold-line")).toBe("chips");
    landed.push(steamRingHolder()!);
    expect(new Set(landed).size).toBe(landed.length);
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

/**
 * Title: Settings tab's Clear session... / Clear all data... row: return focus and placement
 * Purpose: Pin that Clear session... and Clear all data... arm and register themselves with the modal
 *          return-focus registry, the same way the character-picker opener already does; and that
 *          their row is inset like every other Settings button (plan 72 free play).
 * Used for: plan 32 bug 4 -- the ring landing on a hidden Steam tab button after either confirmation
 *           closed (runs/CLEAR-CACHE-01-b-after-modal-back-to-main.json,
 *           runs/CLEAR-CACHE-01-c-close-panel-for-remount.json).
 * Solves: Neither button ever called `rememberModalReturnFocus`, so Steam picked the return focus
 *         itself on close. This does not prove Steam's ring moves (jsdom has no gamepad tree); it
 *         proves the wiring the fix depends on is in place.
 * Does not: Exercise the ConfirmModal body itself -- the test harness's `showModal` stub discards its
 *           argument rather than rendering it (src/test-harness/fakeDeckyUi.tsx).
 */
import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SettingsTab, type SettingsTabProps } from "./SettingsTab";
import {
  peekModalReturnFocus,
  resetModalReturnFocusRegistry,
  restoreModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { settingsProps } from "../../test-harness/ringTestProps";
import { openAllSettingsSections } from "../../test-harness/settingsFoldOpen";

/* The tab folds (plan 91 § 2b): these checks are about the rows, so every section is open. */
beforeEach(() => openAllSettingsSections());

function buildProps(overrides: Partial<SettingsTabProps> = {}): SettingsTabProps {
  return {
    ...settingsProps(),
    aiCharacterEnabled: false,
    ...overrides,
  };
}

describe("SettingsTab modal return focus", () => {
  beforeEach(() => {
    resetModalReturnFocusRegistry();
  });

  it("remembers settings-clear-cache when Clear session... is pressed", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    fireEvent.click(getByText("Clear session..."));
    expect(peekModalReturnFocus()).toBe("settings-clear-cache");
  });

  it("remembers settings-clear-all-data when Clear all data... is pressed", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    fireEvent.click(getByText("Clear all data..."));
    expect(peekModalReturnFocus()).toBe("settings-clear-all-data");
  });

  it("registers Clear session... so the registry can focus it back", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    const button = getByText("Clear session...");
    const focus = vi.spyOn(button, "focus");

    fireEvent.click(button);
    restoreModalReturnFocus();

    expect(focus).toHaveBeenCalled();
  });

  it("registers Clear all data... so the registry can focus it back", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    const button = getByText("Clear all data...");
    const focus = vi.spyOn(button, "focus");

    fireEvent.click(button);
    restoreModalReturnFocus();

    expect(focus).toHaveBeenCalled();
  });

  it("does not cross-wire the two buttons", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    const cacheButton = getByText("Clear session...");
    const clearAllButton = getByText("Clear all data...");
    const cacheFocus = vi.spyOn(cacheButton, "focus");
    const clearAllFocus = vi.spyOn(clearAllButton, "focus");

    fireEvent.click(clearAllButton);
    restoreModalReturnFocus();

    expect(clearAllFocus).toHaveBeenCalled();
    expect(cacheFocus).not.toHaveBeenCalled();
  });
});

/*
 * Roadmap "Settings' "Clear session..." sits 16 pixels left of the other buttons" (plan 72 free play,
 * workshop:test-evidence/plan72-Z-FREEPLAY.json finding 14): on the Deck Clear session... started at the
 * column's own left edge while every other Settings button sat inside one of Steam's panel sections,
 * which pads its rows 16 on each side (measured 15.99 by workshop:scripts/probe_deck_ask_row_width.py). The
 * row used to sit outside any section and padded the 16 in by hand. Folded (plan 92 T1) it sits inside
 * the Data section's own panel row like every other control, so Steam's inset applies and the row adds
 * none of its own. jsdom cannot measure where it lands, so this pins what the code does.
 */
describe("SettingsTab Clear session... row lines up with the other buttons", () => {
  it("sits inside a panel row, as every other button does, and adds no inset of its own", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    const row = getByText("Clear session...").closest(".bonsai-settings-cache-row") as HTMLElement | null;
    expect(row).not.toBeNull();
    expect(row!.closest('[data-decky-ui="PanelSectionRow"]')).not.toBeNull();
    expect(row!.style.paddingLeft).toBe("");
    expect(row!.style.paddingRight).toBe("");
    expect(row!.style.boxSizing).toBe("border-box");
    expect(row!.style.width).toBe("100%");
  });

  it("keeps both buttons in that one row, Clear session... first", () => {
    const { getByText } = render(<SettingsTab {...buildProps()} />);
    const row = getByText("Clear session...").closest(".bonsai-settings-cache-row")!;
    expect(Array.from(row.querySelectorAll("button")).map((b) => b.textContent)).toEqual([
      "Clear session...",
      "Clear all data...",
    ]);
  });
});

/**
 * Title: Settings tab -- every row of buttons says its name, once
 * Purpose: Chat holds two rows of buttons, so "Two, One, Off" needs its name over it (board 22). Pin that each row's
 *          name is drawn over its buttons, and only once: the old Screenshot quality section said its name twice.
 * Used for: SettingsTabChoiceRow.tsx, SettingsTab.tsx.
 * Does not: Check the rest of a row or its D-pad walk (SettingsTab.foldedWalk.test.tsx).
 */
import { render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing(),
);

import { SettingsTab } from "./SettingsTab";
import { settingsProps } from "../../test-harness/ringTestProps";
import { openAllSettingsSections } from "../../test-harness/settingsFoldOpen";

/* The tab folds (plan 91 § 2b): these checks are about the rows, so every section is open. */
beforeEach(() => openAllSettingsSections());

describe("the name over a row of buttons", () => {
  it.each(["Text size", "Suggestion chips", "How much to hide", "Screenshot quality"])("%s is drawn once, over its buttons", (name) => {
    const { container } = render(<SettingsTab {...settingsProps()} />);
    const drawn = Array.from(container.querySelectorAll<HTMLElement>("*")).filter((el) => el.children.length === 0 && el.textContent?.trim() === name);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]!.nextElementSibling?.getAttribute("flow-children")).toBe("horizontal");
  });
});

/**
 * Title: Auto is a saved choice of the panel's mode, and not a fourth answer mode
 *
 * Purpose: Plan 110, lane S1. Pins what S1 adds beside Speed, Strategy and Expert: "auto" can be
 * saved and drawn (label, soft violet, grey hint), while the mode menu's own list of three is
 * unchanged until the lane that adds Auto's menu line.
 * Used for: Guarding askMode.ts and askModeHints.ts against a table that lacks the Auto entry.
 * Solves: A missing entry draws the button with no colour and no label ("undefined").
 * Does not: Test the menu itself (MainTabAskModeMenuPopover.test.tsx) or what Auto does.
 */
import { describe, expect, it } from "vitest";
import {
  ASK_MODE_ACCENT,
  ASK_MODE_ACCENT_BREATHE_HIGH,
  ASK_MODE_ACCENT_BREATHE_LOW,
  ASK_MODE_ACCENT_GLOW_HIGH,
  ASK_MODE_ACCENT_GLOW_LOW,
  ASK_MODE_CHOICES,
  ASK_MODE_FILL,
  ASK_MODE_IDS,
  ASK_MODE_LABELS,
} from "./askMode";
import { ASK_MODE_HINTS } from "./askModeHints";

describe("Auto as a saved choice of the panel's mode", () => {
  it("the menu's list stays the three answer modes; the saved choices add auto", () => {
    expect([...ASK_MODE_IDS]).toEqual(["speed", "strategy", "expert"]);
    expect([...ASK_MODE_CHOICES]).toEqual(["speed", "strategy", "expert", "auto"]);
  });

  it("every look table has an entry for each saved choice", () => {
    const tables = [
      ASK_MODE_LABELS,
      ASK_MODE_ACCENT,
      ASK_MODE_FILL,
      ASK_MODE_ACCENT_BREATHE_LOW,
      ASK_MODE_ACCENT_BREATHE_HIGH,
      ASK_MODE_ACCENT_GLOW_LOW,
      ASK_MODE_ACCENT_GLOW_HIGH,
      ASK_MODE_HINTS,
    ];
    for (const table of tables) {
      for (const choice of ASK_MODE_CHOICES) {
        expect(typeof table[choice], `${choice} entry`).toBe("string");
        expect(table[choice].length).toBeGreaterThan(0);
      }
    }
  });

  it("the button reads Auto, in the soft violet, with the card's grey hint (pick b2-B)", () => {
    expect(ASK_MODE_LABELS.auto).toBe("Auto");
    expect(ASK_MODE_ACCENT.auto).toBe("#c4b5fd");
    expect(ASK_MODE_FILL.auto).toContain("196, 181, 253");
    expect(ASK_MODE_HINTS.auto).toBe("Ask anything. bonsAI picks the mode.");
  });
});

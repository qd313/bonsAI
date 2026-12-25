/**
 * Title: Auto, Quick and Deep each have their words and every color
 *
 * Purpose: Pins the looks of the menu's three choices, and that the answer's own modes stay Speed, Strategy and Expert.
 * Used for: Guarding answerControlLook.ts against a table that lacks one of the choices.
 * Solves: A missing entry draws the button with no color and no label ("undefined").
 * Does not: Test the menu itself (MainTabAskModeMenuPopover.test.tsx) or what a choice does.
 */
import { describe, expect, it } from "vitest";
import * as look from "./answerControlLook";
import { ASK_MODE_CHOICES, ASK_MODE_IDS } from "./askMode";
import { ANSWER_CONTROL_OPTIONS } from "../../settings/bonsaiSettingsSchema";

describe("the three choices beside the microphone", () => {
  it("are not the answer modes, which stay three, with auto beside them", () => {
    expect([...ANSWER_CONTROL_OPTIONS]).toEqual(["auto", "quick", "deep"]);
    expect([...ASK_MODE_IDS]).toEqual(["speed", "strategy", "expert"]);
    expect([...ASK_MODE_CHOICES]).toEqual(["speed", "strategy", "expert", "auto"]);
  });

  it("each have an entry in every look table", () => {
    const tables = Object.entries(look);
    expect(tables).toHaveLength(9);
    for (const [name, table] of tables) {
      for (const choice of ANSWER_CONTROL_OPTIONS) {
        expect((table as Record<string, string>)[choice], `${name}: ${choice}`).toMatch(/\S/);
      }
    }
  });

  it("read as the drawing has them: violet Auto, green Quick, red Deep", () => {
    expect(look.ANSWER_CONTROL_LABELS).toEqual({ auto: "Auto", quick: "Quick", deep: "Deep" });
    expect(look.ANSWER_CONTROL_ACCENT).toEqual({ auto: "#c4b5fd", quick: "#4ade80", deep: "#f87171" });
  });
});

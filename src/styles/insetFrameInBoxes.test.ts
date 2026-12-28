/**
 * Title: The frame inside a button's edge is known in boxes too
 * Purpose: A button that ends right at the edge of a scrolling part wears its white frame inside its edge
 *          (FOCUS_RING_INSET_CLASS), or the frame's outer line is cut off. The rule stood in the panel's sheet only. A
 *          box is drawn outside the panel and carries its own sheet, so "Read model policy" in the models box kept a
 *          frame with no bottom line, twice (workshop:test-evidence/plan118-T2-GRAY.json, plan118-T5-GRAY.json).
 * Used for: gamepadFocusRing.ts (the boxes' sheet) and sections/scopeBase.ts (the panel's).
 * Does not: Draw anything: the generated rules are read as text.
 */
import { describe, expect, it } from "vitest";

import { buildGamepadFocusRingStylesheet } from "./gamepadFocusRing";
import { buildScopebaseSection } from "./sections/scopeBase";
import { FOCUS_RING_BTN_CLASS, FOCUS_RING_INSET_CLASS } from "./settingsGlassButton";

const HELD = `button.${FOCUS_RING_BTN_CLASS}.${FOCUS_RING_INSET_CLASS}.gpfocus`;

describe("the frame inside a button's edge", () => {
  for (const [where, css] of [["a box", buildGamepadFocusRingStylesheet()], ["the panel", buildScopebaseSection()]] as const) {
    it(`is drawn in ${where}, after the ordinary frame so that it wins`, () => {
      const at = css.indexOf(HELD);
      expect(at).toBeGreaterThan(css.indexOf(`button.${FOCUS_RING_BTN_CLASS}.gpfocus`));
      expect(css.slice(at, css.indexOf("}", at))).toContain("outline-offset: -2px");
    });
  }
});

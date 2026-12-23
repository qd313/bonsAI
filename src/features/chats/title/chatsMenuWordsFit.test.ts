/**
 * Title: The chats menu's save button shows all its words
 *
 * Purpose: At Text size Large the button read "Save to Desktop no": its words were wider than the button and the end was
 *          cut. This adds up the button's side padding, its icon and the gap from the menu's own stylesheet, takes the
 *          words' width as the Deck drew them on 2026-12-23, and checks that they end inside the padding.
 *
 * Does not: Measure letters. jsdom draws none, so new words need a new width read off a Deck picture. Words with no
 *           width here fail the test.
 */
import { describe, expect, it } from "vitest";

import { CHATS_MENU_ACTIONS } from "./chatsMenuModel";
import { CHATS_MENU_CSS } from "./chatsMenuStyles";

/** One button of the two-column grid, in points (plan114-B1-CHATS-BEFORE.json): the same at every text size. */
const BUTTON_W = 142;
/** The words' widths in points, from the same measure and, for the shorter words, from its two pictures. */
const WORDS_W: Record<string, { normal: number; large: number }> = {
  "Save to Desktop note": { normal: 109.3, large: 125.7 },
  "Save to Desktop": { normal: 82.9, large: 94.6 },
};

/** The first `property: ...px` number in the rule for `selector`; the last one of a `0 8px` pair. */
function points(selector: string, property: string): number {
  const rule = CHATS_MENU_CSS.split(`${selector} {`)[1]!.split("}")[0]!;
  return parseFloat(new RegExp(`\\b${property}:[^;]*?([\\d.]+)px;`).exec(rule)![1]!);
}

describe("the chats menu's save button", () => {
  const label = CHATS_MENU_ACTIONS.find((a) => a.id === "save")!.label;

  it.each(["normal", "large"] as const)("its words end inside the button at Text size %s", (size) => {
    const action = ".bonsai-scope .bonsai-chats-menu .bonsai-chats-menu__action";
    const side = points(action, "padding");
    const wordsStart = side + points(`${action} svg`, "width") + points(action, "gap");
    expect([side, wordsStart]).toEqual([8, 27]);
    expect(wordsStart + WORDS_W[label]![size]).toBeLessThanOrEqual(BUTTON_W - side);
  });
});

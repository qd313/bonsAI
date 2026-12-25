/**
 * Title: The Ask pill is never narrower than its own word and arrow
 * Purpose: Pin plan 96 F25. The Deck measured the pill's content 5 px wider than the pill (56 in 51;
 *          the letter-spacing after the last small-caps letter); by eye nothing was cut, but the look
 *          check and the eye disagreed. The pill now takes at least its content's width. Evidence:
 *          workshop:test-evidence/plan96-P96-F25-ASK-PILL.json.
 *          Also the look of the running game's name while it is a button (plan 117, lane 7b), as board 22 drew it.
 * Used for: the `.bonsai-ask-pill` and `.bonsai-ask-strip-game--button` rules in section-8.ts.
 * Does not: Measure the pill; jsdom has no layout engine. Reads the generated CSS text, as
 *           section-4.test.ts and section-5.test.ts do. The width is checked on the Deck.
 */
import { describe, expect, it } from "vitest";
import { buildBonsaiScopeStylesheet } from "../bonsaiScopeStylesheet";
import { buildSection8Section } from "./section-8";

describe("the Ask pill's width (plan 96 F25)", () => {
  it("takes at least the width of its content, so it is never narrower than its word and arrow", () => {
    const css = buildSection8Section();
    const match = css.match(/\.bonsai-askbar-target\.bonsai-ask-pill\s*\{([^}]*)\}/);
    expect(match, "no rule for the Ask pill").toBeTruthy();
    expect(match![1]).toContain("min-width: max-content");
    expect(match![1]).not.toMatch(/min-width:\s*0\b/);
  });
});

describe("the game's name as a button (plan 117, lane 7b)", () => {
  const rule = (cls: string) => buildSection8Section().match(new RegExp(`\\.bonsai-askbar-target\\.${cls}\\s*\\{([^}]*)\\}`))?.[1] ?? "";

  it("has the drawing's look, and may shrink so a long name pushes nothing out of the strip", () => {
    for (const line of ["height: 22px", "padding: 0 7px", "border-radius: 4px", "border: 1px solid rgba(120, 155, 198, 0.4)", "background: #1a2531", "color: #e4ecf4"])
      expect(rule("bonsai-ask-strip-game--button")).toContain(line);
    expect(rule("bonsai-ask-strip-game--button")).not.toContain("max-content");
  });

  it("resting, it reads like the plain name: no fill, no edge, not dimmed", () => {
    for (const line of ["border-color: transparent", "background: transparent", "color: #8fa8c4", "opacity: 1"])
      expect(rule("bonsai-ask-strip-game--resting")).toContain(line);
  });
});

describe("the mode menu's chosen row (plan 117, lane 4c)", () => {
  it("has its lighter fill on a selector that beats the one which darkens every stop in the menu", () => {
    /* `.bonsai-ask-mode-menu-floater .Panel.Focusable` outweighs the row's class alone (seen in a browser). */
    const rule = buildBonsaiScopeStylesheet().match(/\.bonsai-ask-mode-menu-floater \.bonsai-ask-mode-menu-item--selected\.Panel\.Focusable\s*\{([^}]*)\}/);
    expect(rule?.[1]).toContain("background-color: rgb(50, 64, 78) !important");
  });
});

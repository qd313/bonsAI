/**
 * Title: The page-bottom limit is written as bonsAI's rules read it
 * Purpose: The height of the panel follows Steam's keyboard only while three rules use the limit the measuring
 *          code writes (pageFit.ts): bonsAI's box, a tab's scrolling part, and that part with a download bar.
 *          jsdom works out no `min()` or `vh`, so this holds the text; topStripKeyboard.test.tsx holds the sums.
 */
import { describe, expect, it } from "vitest";

import { buildBonsaiScopeStylesheet } from "../styles/bonsaiScopeStylesheet";
import { upToPageBottom } from "./pageFit";

describe("the page-bottom limit", () => {
  it("is the pinned height or the room down to the page's bottom, whichever is less", () => {
    expect(upToPageBottom(714, 52.3)).toBe("min(714px, max(100vh - 51px, (100px - 100vh) * 9999))");
  });

  it("caps bonsAI's box, the tab's scrolling part and the same with a download bar", () => {
    const css = buildBonsaiScopeStylesheet();
    expect(css).toContain("max-height: var(--bonsai-qam-lock-fit, var(--bonsai-qam-lock-height)) !important;");
    expect(css).toContain("min-height: var(--bonsai-qam-lock-fit, var(--bonsai-qam-lock-height)) !important;");
    expect(css).toContain("max-height: var(--bonsai-tab-body-fit, var(--bonsai-tab-body-height, 100%)) !important;");
    expect(css).toMatch(/max-height: calc\(var\(--bonsai-tab-body-fit, var\(--bonsai-tab-body-height, 100%\)\) - \d+px\)/);
  });

  it("takes the download bar out of the way on the Deck's own screen while the keyboard is open", () => {
    const css = buildBonsaiScopeStylesheet();
    const room = css.slice(css.indexOf("@media (min-height: 100px)"));
    expect(room).toMatch(/\.bonsai-decky-tabs-root > \.bonsai-job-bar \{\s*display: none !important;/);
    /* After the rule that takes the bar's height off the pane, or that one would win. */
    expect(css.indexOf("@media (min-height: 100px)")).toBeGreaterThan(css.lastIndexOf("max-height: calc(var(--bonsai-tab-body-fit"));
  });

  it("holds the dock to the pane on the Deck's own screen, only while the keyboard is open", () => {
    const css = buildBonsaiScopeStylesheet();
    expect(css).toMatch(
      /@media \(min-height: 100px\) and \(max-height: 430px\) \{\s*\.bonsai-scope \.bonsai-main-tab-dock \{\s*max-height: var\(--bonsai-tab-body-fit, none\);\s*justify-content: flex-end;/,
    );
  });
});

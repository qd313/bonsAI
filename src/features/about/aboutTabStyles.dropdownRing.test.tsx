/**
 * Title: About tab, the Reply language dropdown stays dark when the ring is on it
 *
 * Purpose: Plan 111, lane LK (the maintainer's pick, board 10, tab 6, card k1-A, "Dark, like the controls around
 *          it"). On the Deck, Steam paints its own dropdown button white with dark words (rgb(255,255,255) and
 *          rgb(35,38,46)) while the ring is on it, among dark link buttons (workshop evidence
 *          plan111-P111-M9-ABOUT-DROPDOWN-PAINT.json). The plugin now answers with a rule on its own data
 *          attribute, `[data-bonsai-about-language-dropdown]`, and Steam's own ring marker `gpfocus`: ringed, the
 *          dropdown's button keeps its unringed dark look and wears the same white ring as the link buttons.
 *          The test draws the About tab, puts a button shaped like the one measured on the Deck (Steam's
 *          DialogButton classes plus `gpfocus` and `gpfocuswithin`) inside the plugin's own dropdown host,
 *          and checks that the rule in the plugin's real stylesheet matches that button, and what it paints.
 * Used for: aboutTabStyles.ts (the rules for the dropdown's button).
 * Does not: See Steam's colour. jsdom has no cascade against Steam's own stylesheet, so no test here can say
 *           the bar is dark on the screen. The proof is two Deck pictures, ring on and ring off (the check in the
 *           lane report). What these tests prove: the rule is in the stylesheet that ships, it reaches the
 *           element Steam draws, it names no scrambled Steam class, and its colours and ring are the ones drawn.
 */
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const kit = await import("../../test-harness/aboutDeckyUi");
  return { ...stubs, Focusable: kit.KeepNavFocusable, Button: kit.KeepNavButton, Dropdown: kit.StopDropdown };
});

import { buildBonsaiScopeStylesheet } from "../../styles/bonsaiScopeStylesheet";
import { AboutTab } from "./AboutTab";

/** Every rule in the stylesheet that ships: its selectors and its declarations, comments removed. */
function rules(): Array<{ selectors: string[]; body: string }> {
  const css = buildBonsaiScopeStylesheet().replace(/\/\*[\s\S]*?\*\//g, "");
  const out: Array<{ selectors: string[]; body: string }> = [];
  for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    out.push({ selectors: m[1].split(",").map((s) => s.trim()), body: m[2].replace(/\s+/g, " ").trim() });
  }
  return out;
}

/** The dropdown's button as the Deck measured it: Steam's own classes, the ring's two markers, aria-expanded. */
function renderRingedDropdownButton(ringed: boolean): HTMLButtonElement {
  const { container } = render(
    <div className="bonsai-scope">
      <AboutTab
        githubRepoUrl="https://example.invalid/github"
        ollamaRepoUrl="https://example.invalid/ollama"
        githubIssuesUrl="https://example.invalid/issues"
        replyLanguage="follow_system"
        onReplyLanguageChange={() => {}}
        effectiveLang="en"
        steamClientLanguageLabel="English"
        t={(key) => key}
      />
    </div>,
  );
  const host = container.querySelector<HTMLElement>("[data-bonsai-about-language-dropdown]")!;
  const button = document.createElement("button");
  button.className = `v8oJcDOQF6xmlVTw4VhOr DialogButton _DialogLayout Secondary cXzBZxhPBl7fZs9LODEnc Focusable${
    ringed ? " gpfocus gpfocuswithin" : ""
  }`;
  button.setAttribute("aria-expanded", "false");
  button.innerHTML = '<span>Follow system</span><svg viewBox="0 0 24 24"><path d="M5 8h14l-7 8z"/></svg>';
  host.appendChild(button);
  return button;
}

/** The rules whose selector reaches `el` through the plugin's own host. */
function rulesReaching(el: HTMLElement) {
  return rules().filter((r) => r.selectors.some((s) => s.includes("data-bonsai-about-language-dropdown") && el.matches(s)));
}

describe("About tab: the Reply language dropdown, ringed (plan 111, lane LK)", () => {
  it("reaches the ringed dropdown button, and paints it dark with light words and the white ring", () => {
    const button = renderRingedDropdownButton(true);
    const hit = rulesReaching(button);
    expect(hit.length, "a rule on the dropdown's host reaches the ringed button").toBeGreaterThan(0);
    const all = hit.map((r) => r.body).join(" ");
    // The measured Deck state: Steam's white must lose to this rule, so every paint carries !important.
    expect(all).toMatch(/background: rgba\(255, ?255, ?255, ?0\.15\) !important/);
    expect(all).toMatch(/color: #dcdedf !important/);
    expect(all).not.toMatch(/background:\s*(#fff\b|#ffffff|white|rgb\(255, ?255, ?255\))/i);
    // The same ring as the link buttons beside it (scopeBase.ts): a 2 point white outline and a thin inner line.
    expect(all).toMatch(/outline: 2px solid rgba\(255, ?255, ?255, ?0\.88\) !important/);
    expect(all).toMatch(/outline-offset: 2px !important/);
    expect(all).toMatch(/box-shadow: inset 0 0 0 1px rgba\(255, ?255, ?255, ?0\.45\) !important/);
  });

  it("does not reach the button when the ring is off, so the unringed look stays Steam's own", () => {
    const button = renderRingedDropdownButton(false);
    const ringRules = rulesReaching(button).filter((r) => /outline/.test(r.body));
    expect(ringRules).toEqual([]);
  });

  it("keeps the arrow readable: it takes the light text colour", () => {
    const button = renderRingedDropdownButton(true);
    const arrow = button.querySelector("svg")!;
    const hit = rules().filter((r) => r.selectors.some((s) => s.includes("data-bonsai-about-language-dropdown") && arrow.matches(s)));
    expect(hit.length, "a rule reaches the arrow inside the ringed button").toBeGreaterThan(0);
    const all = hit.map((r) => r.body).join(" ");
    expect(all).toMatch(/fill: currentColor !important/);
    expect(all).toMatch(/color: #dcdedf !important/);
  });

  it("also keeps it dark while its list is open (aria-expanded) and names no scrambled Steam class", () => {
    const button = renderRingedDropdownButton(false);
    button.setAttribute("aria-expanded", "true");
    const all = rulesReaching(button).map((r) => r.body).join(" ");
    expect(all).toMatch(/background: rgba\(255, ?255, ?255, ?0\.15\) !important/);
    // docs/design-language.md: never target Steam's scrambled class names. The rule hangs on the plugin's own
    // attribute and Steam's stable markers only.
    for (const r of rules()) {
      for (const s of r.selectors.filter((x) => x.includes("data-bonsai-about-language-dropdown"))) {
        expect(s).not.toMatch(/v8oJcDOQF6xmlVTw4VhOr|cXzBZxhPBl7fZs9LODEnc|_DialogLayout/);
      }
    }
  });
});

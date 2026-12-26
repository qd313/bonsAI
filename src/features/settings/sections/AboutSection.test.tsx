/**
 * Title: About in Settings: the language row, the links and the QR code, and what they wear
 * Purpose: Pin what a person sees inside the open About section: the stops in order, the two lines of text as plain
 *          text and always drawn, the language list the full width of the row with its hint under the ring, and the
 *          three link buttons in the floating Open all button's colours beside an 88-point QR code. Sizes and
 *          colours are read out of the plugin's real stylesheet.
 * Used for: AboutSection.tsx, about/ReplyLanguagePicker.tsx, about/AboutRevealRow.tsx, about/aboutTabStyles.ts.
 * Does not: Check board 22's words or a language pick through a rebuilt screen (SettingsTab.aboutSection.test.tsx),
 *           or walk the D-pad (SettingsTab.aboutSection.walk.test.tsx). jsdom has no layout, so nothing is measured.
 */
import { render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const kit = await import("../../../test-harness/aboutDeckyUi");
  return { ...stubs, Focusable: kit.KeepNavFocusable, Button: kit.KeepNavButton, Dropdown: kit.StopDropdown };
});

import { callNav } from "../../../test-harness/aboutDeckyUi";
import { findFirstSrcFile } from "../../../test-harness/repoPaths";
import { settingsProps } from "../../../test-harness/ringTestProps";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";
import { SETTINGS_GLASS_BTN } from "../../../styles/settingsGlassButton";
import { AboutSection } from "./AboutSection";

const renderAbout = () =>
  render(<AboutSection {...settingsProps().movedSections.about} onMoveUpFromFirst={() => true} onMoveDownFromLast={() => true} />)
    .container;

/** A rule's declarations in the plugin's real stylesheet, found by its selector, on one line. */
function declarations(selector: string): string {
  const css = buildBonsaiScopeStylesheet().replace(/\/\*[\s\S]*?\*\//g, "");
  const at = css.indexOf(selector + " {");
  expect(at, `${selector} has a rule`).toBeGreaterThan(-1);
  return css.slice(at, css.indexOf("}", at)).replace(/\s+/g, " ");
}
const LINK = ".bonsai-scope .bonsai-about-links .bonsai-about-link";
const QR = ".bonsai-scope .bonsai-about-links .bonsai-about-qr";

describe("About's rows", () => {
  it("has the stops in order: the language list, the three links, the QR code", () => {
    const stops = Array.from(renderAbout().querySelectorAll<HTMLElement>('[data-decky-ui="Dropdown"], button'));
    expect(stops.map((el) => el.textContent || el.getAttribute("data-decky-ui"))).toEqual([
      "Dropdown",
      "GitHub",
      "Built on Ollama!",
      "Bugs and requests",
      "Support my Steam Sale habit",
    ]);
  });

  it("draws both lines of text as plain text, with nothing focused, sized by the stylesheet, the beta line in forest green", () => {
    const root = renderAbout();
    for (const hook of ["[data-bonsai-about-blurb]", "[data-bonsai-about-beta]"]) {
      const line = root.querySelector<HTMLElement>(hook)!;
      expect(line.closest("button, [tabindex]"), hook).toBeNull();
      expect(line.getAttribute("style"), hook).toBeNull();
    }
    expect(declarations(".bonsai-scope .bonsai-about-blurb")).toMatch(/font-size: calc\(/);
    expect(declarations(".bonsai-scope .bonsai-about-beta")).toMatch(/color: #2e8753/);
  });

  it("makes the language list as wide as the row, and opens its hint while the ring is on it", () => {
    const root = renderAbout();
    expect(declarations(".bonsai-scope .bonsai-about-lang")).toMatch(/display: flex.*width: 100%/);
    expect(declarations(".bonsai-scope .bonsai-about-lang > :last-child")).toMatch(/flex: 1 1 100%.*width: 100%/);
    const row = root.querySelector<HTMLElement>("[data-bonsai-about-language-dropdown]")!;
    const hint = () => root.querySelector('[data-bonsai-about-reveal="language"]');
    expect(hint()).toBeNull();
    callNav(row, "onGamepadFocus");
    expect(hint()!.textContent).toContain("Steam client language: English");
    callNav(row, "onGamepadBlur");
    expect(hint()).toBeNull();
  });
});

describe("About's links and the QR code", () => {
  it("wear the floating Open all button's colours, from the one shared file, and the white ring", () => {
    // FoldAllButton spreads SETTINGS_GLASS_BTN onto its Button: that object is what is on the Deck.
    const link = declarations(LINK);
    expect(link).toContain(`background: ${SETTINGS_GLASS_BTN.background} !important`);
    expect(link).toContain(`border: ${SETTINGS_GLASS_BTN.border} !important`);
    expect(link).toContain(`color: ${SETTINGS_GLASS_BTN.color} !important`);
    expect(readFileSync(findFirstSrcFile(["aboutTabStyles.ts"]), "utf8")).not.toContain("#e8eef5");
    for (const button of renderAbout().querySelectorAll("[data-bonsai-about-link]")) {
      expect(button.classList.contains("bonsai-settings-focus-btn")).toBe(true);
    }
    expect(declarations(QR)).toMatch(/background: none !important.*color: #b8bcbf/);
  });

  it("draws the QR code 88 points square, sized by the stylesheet alone", () => {
    expect(declarations(".bonsai-scope .bonsai-about-qr-img")).toMatch(/width: 88px; height: 88px/);
    const img = renderAbout().querySelector<HTMLImageElement>("img.bonsai-about-qr-img")!;
    expect(img.getAttribute("style")).toBeNull();
    expect(img.getAttribute("alt")).toBe("Support on PayPal — Support my Steam Sale habit");
  });

  it("the buttons' column is no taller than the QR block, and a long label wraps instead of being cut", () => {
    const link = declarations(LINK);
    const height = Number(link.match(/min-height: (\d+)px/)![1]);
    const gap = Number(declarations(".bonsai-scope .bonsai-about-links-col").match(/gap: (\d+)px/)![1]);
    // Three small buttons and their two gaps stand beside the picture (88) and its caption.
    expect(3 * height + 2 * gap).toBeLessThanOrEqual(88 + 3 + 33);
    expect(link).toMatch(/[^-]height: auto/);
    expect(link).toContain("white-space: normal");
    expect(link).not.toContain("text-overflow: ellipsis");
  });
});

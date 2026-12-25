/**
 * Title: The Settings tab's folded sections: names, summaries and strip words
 * Purpose: Pin plan 91 § 3c / plan 92 T1's first piece: the nine Settings sections in order,
 *          each section's one-line summary against the density board's own drawing
 *          (docs/demos/mockup-board-2/src/44-tabs.js, `sectionSummary`, fed the state 42-tabs-data.js draws),
 *          and every row's longer text word for word against that data file; the screenshot notice's switch
 *          (plan 110d) against board 9's card (docs/demos/mockup-board-9/src/76-shot-notice.js).
 * Used for: settingsTabFolds.ts.
 * Does not: Draw the tab or walk it (SettingsTab.foldedWalk.test.tsx does).
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

import {
  SCREENSHOT_NOTICE_GREYED,
  SCREENSHOT_NOTICE_LOCKED,
  SCREENSHOT_NOTICE_LABEL,
  SETTINGS_FOLD_TAB,
  SETTINGS_ROW_HELP,
  SETTINGS_SECTIONS,
  accentIntensityHelp,
  settingsSectionIds,
  settingsSectionSummaries,
  type SettingsFoldValues,
} from "./settingsTabFolds";

const DRAWING_STATE = join(process.cwd(), "docs", "demos", "mockup-board-2", "src", "42-tabs-data.js");
const drawn = readFileSync(DRAWING_STATE, "utf8");

/**
 * The state the drawing's Settings tab is in: Save memory, Normal, remember off, spoilers on, chip off, base.en, character on,
 * Developer on. The drawing is older than the spoiler tier row (plan 98), so the tier is Default here and the Story spoilers
 * summary is the one place this test reads past the drawing.
 */
const DRAWN: SettingsFoldValues = {
  screenshotAttachmentPreset: "low",
  screenshotNotice: false,
  chatTextSize: "normal",
  rememberTyped: false,
  spoilerMasking: true,
  spoilerTier: "default",
  suggestionChips: "two",
  voiceSttModel: "base.en",
  aiCharacterEnabled: true,
  showDeveloperTab: true,
};

describe("the Settings tab's sections", () => {
  it("belong to the tab the fold store and the tab body know as settings", () => {
    expect(SETTINGS_FOLD_TAB).toBe("settings");
  });

  it("are the drawing's sections, in the drawing's order, under the drawing's names", () => {
    const names = Array.from(drawn.matchAll(/sec\("([^"]+)"\)/g)).map((m) => m[1]!);
    const settingsStart = names.indexOf("Screenshot quality");
    expect(names.slice(settingsStart, settingsStart + SETTINGS_SECTIONS.length)).toEqual(SETTINGS_SECTIONS.map((s) => s.title));
    expect(SETTINGS_SECTIONS.map((s) => s.id)).toEqual([
      "screenshot",
      "textsize",
      "remember",
      "spoilers",
      "chips",
      "voiceinput",
      "character",
      "data",
    ]);
  });
});

describe("Permissions and About while their switch is off (plan 117)", () => {
  /* The D-pad chain and the Open all button count from this list, so hiding them here hides them everywhere. */
  it("are not in the list of section ids", () => {
    expect(settingsSectionIds()).toHaveLength(8);
    expect(settingsSectionIds()).not.toContain("permissions");
    expect(settingsSectionIds()).not.toContain("about");
  });
});

describe("the Settings tab's summaries, by the drawing's rule", () => {
  it("read exactly as the drawing's sectionSummary reads them in the state it draws", () => {
    expect(settingsSectionSummaries(DRAWN)).toEqual({
      /* The switch under the quality buttons is newer than this drawing: its words are board 9's (the test below). */
      screenshot: "Save memory · Offer to ask about new screenshots off",
      textsize: "Normal",
      remember: "off",
      spoilers: "How much to hide: Default · Hide spoilers until I tap on",
      /* Board 22 turned the old switch into one row, and the line says its pick in one word. */
      chips: "Two",
      voiceinput: "STT model: base.en",
      character: "on",
      data: "Show Developer tab on",
    });
  });

  it("follow each setting: a choice shows its pick, a lone switch shows on or off, the section's own name is dropped", () => {
    const flipped = settingsSectionSummaries({
      screenshotAttachmentPreset: "max",
      screenshotNotice: true,
      chatTextSize: "large",
      rememberTyped: true,
      spoilerMasking: false,
      spoilerTier: "open",
      suggestionChips: "off",
      voiceSttModel: "tiny.en",
      aiCharacterEnabled: false,
      showDeveloperTab: false,
    });
    expect(flipped).toEqual({
      screenshot: "Best detail · Offer to ask about new screenshots on",
      textsize: "Large",
      remember: "on",
      spoilers: "How much to hide: Hide less · Hide spoilers until I tap off",
      chips: "Off",
      voiceinput: "STT model: tiny.en",
      character: "off",
      data: "Show Developer tab off",
    });
  });
});

describe("the screenshot notice's switch, as board 9 draws it (plan 110d, call d2)", () => {
  const board9 = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-9", "src", "76-shot-notice.js"), "utf8");
  const drawnConst = (name: string) => new RegExp(`const ${name} = "([^"]+)";`).exec(board9)?.[1];

  it("keeps the card's name, strip line and greyed line word for word", () => {
    expect(SCREENSHOT_NOTICE_LABEL).toBe(drawnConst("B9T6_SW"));
    expect(SETTINGS_ROW_HELP.screenshotNotice).toBe(drawnConst("B9T6_SW_HELP"));
    expect(SCREENSHOT_NOTICE_GREYED).toBe(drawnConst("B9T6_SW_GREY"));
  });

  it("keeps the Kids lock's line word for word (plan 111)", () => {
    expect(SCREENSHOT_NOTICE_LOCKED).toBe("Parental controls keep screenshot notices off.");
  });

  it("keeps the section's name: the drawing leaves it \"Screenshot quality\"", () => {
    expect(SETTINGS_SECTIONS[0]).toEqual({ id: "screenshot", title: "Screenshot quality" });
  });
});

describe("the Settings tab's strip words", () => {
  it("are the drawing's words, row by row, except the Text size row (the words plan 89 gave it) and the suggestion chips row (newer than the drawing)", () => {
    const fromDrawing: Array<[string, string]> = [
      ["Screenshot quality", SETTINGS_ROW_HELP.screenshot],
      ["Remember what I typed", SETTINGS_ROW_HELP.remember],
      ["Story spoilers", SETTINGS_ROW_HELP.spoilers],
      ["Voice input", SETTINGS_ROW_HELP.voiceInput],
      ["AI voice & personality", SETTINGS_ROW_HELP.character],
      ["Show Developer tab", SETTINGS_ROW_HELP.developerTab],
    ];
    for (const [row, words] of fromDrawing) expect(drawn, row).toContain(words);
  });

  it("keep the Text size words the row has had since plan 89 (the drawing's copy is older)", () => {
    expect(SETTINGS_ROW_HELP.textSize).toMatch(/^How big the words are, everywhere in bonsAI:/);
    expect(SETTINGS_ROW_HELP.textSize).not.toMatch(/stay the same|only the chat/i);
  });

  it("name the accent level then point at the menu", () => {
    expect(accentIntensityHelp("balanced")).toMatch(/ — use the menu for full descriptions\.$/);
  });
});

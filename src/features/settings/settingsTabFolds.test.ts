/**
 * Title: The Settings tab's folded sections: names, summaries and strip words
 * Purpose: Pin the eight sections in order under board 22's names, and each one's summary line in its words
 *          (`fNew` in docs/demos/mockup-board-22/src/78-four-tabs.js); every row's longer text word for word against
 *          the density board's data file (docs/demos/mockup-board-2/src/42-tabs-data.js); the screenshot notice's
 *          switch against board 9's card (docs/demos/mockup-board-9/src/76-shot-notice.js).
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
  settingsSectionSummaries,
  type SettingsFoldValues,
} from "./settingsTabFolds";
import type { BonsaiCapabilities } from "./bonsaiSettingsSchema";
import { PLUGIN_VERSION } from "../../pluginVersion";

const drawn = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-2", "src", "42-tabs-data.js"), "utf8");

const NONE: BonsaiCapabilities = {
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
};
/** Board 22's state, but for the permissions, which it draws as 2 of 4. */
const DRAWN: SettingsFoldValues = {
  chatTextSize: "normal",
  spoilerMasking: true,
  aiCharacterEnabled: false,
  screenshotAttachmentPreset: "low",
  voiceSttModel: "base.en",
  permissions: { capabilities: NONE, kidsLockActive: false },
};

describe("the Settings tab's sections", () => {
  it("belong to the tab the fold store and the tab body know as settings", () => {
    expect(SETTINGS_FOLD_TAB).toBe("settings");
  });

  it("are board 22's sections, in its order, under its names; the ids the links and the Deck's walks know stay", () => {
    const board = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-22", "src", "78-four-tabs.js"), "utf8");
    const from = board.indexOf("const fNew");
    const list = board.slice(from, board.indexOf("const fAi"));
    const drawnTitles = Array.from(list.matchAll(/^ {2}(?:\{ t: "([^"]+)"|f(Perm|About)\()/gm)).map((m) => m[1] ?? { Perm: "Permissions", About: "About" }[m[2]!]);
    expect(drawnTitles).toHaveLength(8);
    expect(SETTINGS_SECTIONS.map((s) => s.title)).toEqual(drawnTitles);
    expect(SETTINGS_SECTIONS.map((s) => s.id)).toEqual(["chat", "spoilers", "character", "screenshot", "voiceinput", "permissions", "data", "about"]);
  });
});

describe("the Settings tab's summaries", () => {
  it("read as board 22 draws them", () => {
    expect(settingsSectionSummaries(DRAWN)).toEqual({
      chat: "Normal text",
      spoilers: "hidden until you tap",
      character: "off",
      screenshot: "save memory",
      voiceinput: "more accurate",
      permissions: "0 of 4 on",
      data: "",
      about: `Version ${PLUGIN_VERSION}`,
    });
  });

  it("follow each setting", () => {
    const { data: _data, about: _about, ...flipped } = settingsSectionSummaries({
      chatTextSize: "large",
      spoilerMasking: false,
      aiCharacterEnabled: true,
      screenshotAttachmentPreset: "max",
      voiceSttModel: "tiny.en",
      permissions: { capabilities: { ...NONE, media_library_access: true, steam_logs_read: true, internet_downloads: true }, kidsLockActive: false },
    });
    expect(flipped).toEqual({
      chat: "Large text",
      spoilers: "shown",
      character: "on",
      screenshot: "best detail",
      voiceinput: "faster",
      permissions: "2 of 4 on",
    });
  });
});

describe("the screenshot notice's switch, as board 9 draws it (plan 110d, call d2)", () => {
  const board9 = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-9", "src", "76-shot-notice.js"), "utf8");
  const drawnConst = (name: string) => new RegExp(`const ${name} = "([^"]+)";`).exec(board9)?.[1];

  it("keeps the card's name, strip line and greyed line word for word", () => {
    expect(SCREENSHOT_NOTICE_LABEL).toBe(drawnConst("B9T6_SW"));
    /* Board 9 is older than the switch's name on board 22 (tab "names"); the rest of each line is still board 9's. */
    const renamed = (words?: string) => words?.replace("Read game & screenshot context", "Screenshots and game logs");
    expect(SETTINGS_ROW_HELP.screenshotNotice).toBe(renamed(drawnConst("B9T6_SW_HELP")));
    expect(SCREENSHOT_NOTICE_GREYED).toBe(renamed(drawnConst("B9T6_SW_GREY")));
  });

  it("keeps the Kids lock's line word for word (plan 111)", () => {
    expect(SCREENSHOT_NOTICE_LOCKED).toBe("Parental controls keep screenshot notices off.");
  });
});

describe("the Settings tab's strip words", () => {
  it("are the drawing's words, row by row, except the Text size row (the words plan 89 gave it) and the suggestion chips row (newer than the drawing)", () => {
    const fromDrawing: Array<[string, string]> = [
      ["Picture quality", SETTINGS_ROW_HELP.screenshot],
      ["Remember what I typed", SETTINGS_ROW_HELP.remember],
      ["Show Developer tab", SETTINGS_ROW_HELP.developerTab],
    ];
    for (const [row, words] of fromDrawing) expect(drawn, row).toContain(words);
    /* Board 22 drew the spoiler and character rows again, without the old mode name and with where Caveman went. */
    const board22 = readFileSync(join(process.cwd(), "docs", "demos", "mockup-board-22", "src", "78-four-tabs.js"), "utf8");
    expect(board22).toContain(SETTINGS_ROW_HELP.spoilers);
    expect(board22).toContain(SETTINGS_ROW_HELP.character);
    /* The voice row is board 2's, with the microphone's place said as it is now. */
    const voice = drawn.replace("Enable the microphone permission in Permissions first", "Enable Microphone in Settings, under Permissions, first");
    expect(voice).toContain(SETTINGS_ROW_HELP.voiceInput);
  });

  it("keep the Text size words the row has had since plan 89 (the drawing's copy is older)", () => {
    expect(SETTINGS_ROW_HELP.textSize).toMatch(/^How big the words are, everywhere in bonsAI:/);
    expect(SETTINGS_ROW_HELP.textSize).not.toMatch(/stay the same|only the chat/i);
  });

  it("name the accent level then point at the menu", () => {
    expect(accentIntensityHelp("balanced")).toMatch(/ — use the menu for full descriptions\.$/);
  });
});

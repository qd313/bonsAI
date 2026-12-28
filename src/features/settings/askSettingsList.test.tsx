/**
 * Title: The list of settings a typed sentence can be about, tied to the real rows and to Search
 * Purpose: Pin askSettingsList.ts to what a person sees. Every row of Search's index of bonsAI's settings is in the
 *          list, and every row the Settings tab and the AI tab draw is in the list, under the drawn name and in the
 *          section the index gives it. So a new row, a moved row or a renamed row turns one of these red.
 * Used for: askSettingsList.ts (plan 118, package 37a).
 * Does not: Match any sentence (askSettingsMatch.test.ts).
 */
import { cleanup, render } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true }),
);

import { setupButtonWords, type DeckAiState } from "../ai-connection/deckAiState";
import { OllamaTab } from "../ai-connection/OllamaTab";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "../ai-connection/ollamaTabFolds";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { BONSAI_SETTINGS_INDEX } from "../search-tab/bonsaiSettingsIndex";
import { ollamaProps, settingsProps } from "../../test-harness/ringTestProps";
import { findSrcFile } from "../../test-harness/repoPaths";
import { openAllSettingsSections } from "../../test-harness/settingsFoldOpen";
import { ASK_SETTINGS, askSetting, askSettingValueWords, type AskSettingEntry } from "./askSettingsList";
import { SettingsTab } from "./SettingsTab";
import { SETTINGS_FIELD_BACKEND_KEY } from "./settingsPayload";

afterEach(() => cleanup());

/** Index rows that are only a section's line, with no setting behind them. */
const LINES_ONLY = ["about-line"];

/** Drawn rows whose label is a status line that changes with what happened, not a setting's name. */
const STATUS_ROWS = ["Not tested yet: A tests it"];

/** One button of the AI tab is named after what the last check found. The list knows it by one of those names. */
const SETUP_BUTTON = "Install Ollama";
const SETUP_BUTTON_NAMES = (["unchecked", "ready", "missing", "silent", "broken"] satisfies DeckAiState[]).map(
  (state) => setupButtonWords(state).name,
);

/** Names in the list that are not drawn as a one-line row: buttons, a drop-down, a box, a menu by the microphone. */
const NOT_A_ROW = [
  "Auto or Quick",
  "Answer language",
  "Permissions",
  "Clear session",
  "Clear all data",
  "Test connection to Ollama",
  "PC address",
];

const placeOf = (row: string) => {
  const entry = BONSAI_SETTINGS_INDEX.find((e) => e.row === row);
  return entry ? `${entry.tab}/${entry.section}` : null;
};

/** Every drawn row of the open tab: its section and its label. */
function drawnRows(container: HTMLElement, tab: "settings" | "ollama"): Array<{ place: string; label: string }> {
  return Array.from(container.querySelectorAll<HTMLElement>("[data-bonsai-fold-section]")).flatMap((section) =>
    Array.from(section.querySelectorAll<HTMLElement>("[data-bonsai-help-label]")).map((row) => ({
      place: `${tab}/${section.getAttribute("data-bonsai-fold-section")}`,
      label: row.getAttribute("data-bonsai-help-label")!,
    })),
  );
}

function everyDrawnRow(): Array<{ place: string; label: string }> {
  openAllSettingsSections();
  const settings = render(
    <SettingsTab {...settingsProps()} showDeveloperTab aiCharacterEnabled microphoneAccessEnabled />,
  );
  const rows = drawnRows(settings.container, "settings");
  cleanup();
  /* The AI tab draws a few different rows with the AI on this Deck and with it on a PC, so both are read. */
  for (const onDeck of [true, false]) {
    resetFoldedTabsForTests();
    setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
    const ai = render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={onDeck} />);
    rows.push(...drawnRows(ai.container, "ollama"));
    cleanup();
  }
  for (const row of rows) if (SETUP_BUTTON_NAMES.includes(row.label)) row.label = SETUP_BUTTON;
  return rows;
}

describe("the list and Search's index of settings", () => {
  it("has a setting for every row of the index, and no row the index does not have", () => {
    const rowsInList = new Set(ASK_SETTINGS.map((s) => s.row).filter(Boolean));
    for (const entry of BONSAI_SETTINGS_INDEX) {
      if (LINES_ONLY.includes(entry.row)) continue;
      expect(rowsInList.has(entry.row), `the index row "${entry.row}" (${entry.label}) has no setting`).toBe(true);
    }
    for (const row of rowsInList) {
      expect(placeOf(row!), `"${row}" is in the list but not in the index`).not.toBeNull();
    }
  });

  it("stands where it stood when the wording of each card was written", () => {
    const places = Object.fromEntries(ASK_SETTINGS.map((s) => [s.id, s.row ? placeOf(s.row) : null]));
    expect(places).toEqual({
      textSize: "settings/chat",
      suggestionChips: "settings/chat",
      hideSpoilers: "settings/spoilers",
      spoilerTier: "settings/spoilers",
      answerControl: null,
      character: "settings/character",
      pictureQuality: "settings/screenshot",
      answerLanguage: "settings/about",
      rememberTyped: "settings/chat",
      characterPick: "settings/character",
      accentIntensity: "settings/character",
      screenshotNotice: "settings/screenshot",
      speechModel: "settings/voiceinput",
      permissions: "settings/permissions",
      permScreenshots: "settings/permissions",
      permSaveFiles: "settings/permissions",
      permMicrophone: "settings/permissions",
      permDownloads: "settings/permissions",
      developerTab: "settings/data",
      clearCache: "settings/data",
      clearAllData: "settings/data",
      runOnDeck: "ollama/where",
      autostart: "ollama/where",
      installAi: "ollama/where",
      testConnection: "ollama/where",
      pcAddress: "ollama/where",
      aiModels: "ollama/where",
      knowledgeBase: "ollama/kb",
      waitLimits: "ollama/tuning",
      keepReady: "ollama/tuning",
      aiMemory: "ollama/tuning",
    });
  });
});

describe("the list and the rows the tabs draw", () => {
  it("calls the button that installs, updates or repairs the AI by a name it really has", () => {
    expect(SETUP_BUTTON_NAMES).toContain(askSetting("installAi").name);
    expect(askSetting("installAi").name).toBe(SETUP_BUTTON);
  });

  it("knows every drawn row by its drawn name, in the section it is drawn in", () => {
    for (const { place, label } of everyDrawnRow()) {
      if (STATUS_ROWS.includes(label)) continue;
      const found = ASK_SETTINGS.filter((s) => s.name === label);
      expect(found.length, `the row "${label}" on ${place} is not in the list`).toBe(1);
      expect(placeOf(found[0].row!), `"${label}" is drawn on ${place}`).toBe(place);
    }
  });

  it("draws every name in the list that is a row", () => {
    const drawn = new Set(everyDrawnRow().map((r) => r.label));
    for (const s of ASK_SETTINGS) {
      if (NOT_A_ROW.includes(s.name)) continue;
      expect(drawn.has(s.name), `"${s.name}" is drawn on no tab`).toBe(true);
    }
  });

  it("calls the two clearing buttons what they read, as Search does", () => {
    openAllSettingsSections();
    const view = render(<SettingsTab {...settingsProps()} />);
    const read = Array.from(view.container.querySelectorAll("button")).map((b) => b.textContent);
    for (const id of ["clearCache", "clearAllData"]) {
      const { name, row } = askSetting(id);
      expect(read, id).toContain(`${name}...`);
      expect(BONSAI_SETTINGS_INDEX.find((e) => e.row === row)!.label).toBe(name);
    }
  });

  it("uses the words on the rows' own buttons for the values", () => {
    openAllSettingsSections();
    const view = render(<SettingsTab {...settingsProps()} />);
    const words = Array.from(view.container.querySelectorAll("button")).map((b) => b.textContent);
    for (const id of ["textSize", "suggestionChips", "spoilerTier", "pictureQuality", "speechModel"]) {
      for (const value of askSetting(id).values!) expect(words, `${id}: ${value.words}`).toContain(value.words);
    }
    /* The drop-down does not draw its choice in a test, so its one word of its own is read from its file. */
    expect(readFileSync(findSrcFile("ReplyLanguagePicker.tsx"), "utf8")).toContain('"Same as Steam"');
  });
});

describe("Steam's parental lock", () => {
  it("closes a row on the tab exactly where the list says a change is not allowed under it", () => {
    openAllSettingsSections();
    const props = settingsProps();
    props.movedSections.permissions.kidsLockActive = true;
    const view = render(<SettingsTab {...props} aiCharacterEnabled />);
    const closed = (name: string) => {
      const row = view.container.querySelector(`[data-bonsai-help-label="${name}"]`);
      return row && (row.matches('[aria-disabled="true"]') || row.querySelector('[aria-disabled="true"]') !== null);
    };
    expect(closed("Internet downloads"), "a permission, to see that a closed row is seen").toBe(true);
    for (const s of ASK_SETTINGS) {
      if (s.may !== "change" || NOT_A_ROW.includes(s.name)) continue;
      expect(closed(s.name), s.name).toBe(!s.underKidsLock);
    }
  });
});

describe("what each entry says", () => {
  const changeable = ASK_SETTINGS.filter((s): s is AskSettingEntry & { may: "change" } => s.may === "change");

  it("may change exactly the settings board 25 names, and only shows the way to the rest", () => {
    expect(changeable.map((s) => s.name)).toEqual([
      "Text size",
      "Suggestion chips",
      "Hide spoilers until I tap",
      "How much to hide",
      "Auto or Quick",
      "Answer as a character",
      "Picture quality",
      "Answer language",
    ]);
    for (const s of ASK_SETTINGS) {
      if (s.may === "show") expect(s, s.id).not.toHaveProperty("setter");
    }
  });

  it("names a changeable setting's saved name, screen field and setter as the settings file has them", () => {
    for (const s of changeable) {
      expect(SETTINGS_FIELD_BACKEND_KEY[s.field], s.id).toBe(s.saved);
      expect(s.setter, s.id).toBe(`set${s.field[0].toUpperCase()}${s.field.slice(1)}`);
      expect(s.values!.length, s.id).toBeGreaterThan(1);
    }
  });

  it("names a saved name the settings file really has, wherever it names one", () => {
    const saved = Object.values(SETTINGS_FIELD_BACKEND_KEY) as string[];
    for (const s of ASK_SETTINGS) if (s.saved) expect(saved, s.id).toContain(s.saved);
  });

  it("has each id once, and gives a value the screen's words", () => {
    expect(new Set(ASK_SETTINGS.map((s) => s.id)).size).toBe(ASK_SETTINGS.length);
    expect(askSettingValueWords("textSize", "large")).toBe("Large");
    expect(askSettingValueWords("spoilerTier", "strict")).toBe("Hide more");
    expect(askSettingValueWords("hideSpoilers", true)).toBe("On");
    expect(askSettingValueWords("answerLanguage", "follow_system")).toBe("Same as Steam");
    expect(askSettingValueWords("answerLanguage", "en")).toBe("Always English");
    expect(askSettingValueWords("pictureQuality", "max")).toBe("Best detail");
  });
});

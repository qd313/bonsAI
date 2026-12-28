/**
 * Title: The settings a typed sentence can be about
 *
 * Purpose: One table for "settings by asking": for each of bonsAI's settings its name as the screen draws it, the
 * name it is saved under, its values in the screen's words, and whether a sentence may change it or may only take
 * a person to it. Only the entries marked "change" name a setter, so nothing else can be changed by asking.
 *
 * Used for: askSettingsMatch.ts (what a sentence asks for), and the line and cards that answer it (the setter to
 * call, the words to show, the Search row to jump to).
 *
 * Solves: The names and values stand in several tabs and files, and a card must say them letter for letter.
 *
 * Does not: Read a sentence, save anything or draw anything.
 *
 * How it works: `ASK_SETTINGS` is the whole table. `row` is the row's id in Search's index
 * (bonsaiSettingsIndex.ts), which is where the tab, the folded section and the jump come from; Auto or Quick sits
 * beside the microphone and has no row. askSettingsList.test.tsx draws both tabs and reads the index, so a new,
 * moved or renamed row fails a test. `fromNextQuestion` is true where a change counts from the next question.
 */
import { ANSWER_CONTROL_LABELS } from "../ask/bar/answerControlLook";
import { AI_CHARACTER_ACCENT_INTENSITY_OPTIONS } from "../characters/aiCharacterAccentIntensity";
import { PERMISSION_TOGGLE_LABELS } from "../permissions/permissionDeepLink";
import { buildReplyLanguageDropdownOptions, REPLY_LANGUAGE_FOLLOW_SYSTEM } from "../../shared/i18n/replyLanguage";
import {
  ANSWER_CONTROL_OPTIONS,
  CHAT_TEXT_SIZE_OPTIONS,
  SCREENSHOT_ATTACHMENT_PRESET_OPTIONS,
  SPOILER_TIER_OPTIONS,
  SUGGESTION_CHIPS_OPTIONS,
  VOICE_STT_MODEL_OPTIONS,
  type BonsaiSettingsSnapshotInput,
} from "./bonsaiSettingsSchema";
import {
  CHAT_TEXT_SIZE_LABEL,
  SCREENSHOT_NOTICE_LABEL,
  SCREENSHOT_PRESET_LABEL,
  SPOILER_TIER_LABEL,
  SUGGESTION_CHIPS_LABEL,
  VOICE_STT_MODEL_SHORT_LABEL,
} from "./settingsTabFolds";

/** A value as it is saved, and as a setter takes it. */
export type AskSettingValue = string | boolean;

type ValueInWords = { value: AskSettingValue; words: string };

type EntryBase = {
  id: string;
  /** The setting's name as the screen draws it. */
  name: string;
  /** Its name in settings.json; null for a button or a box that saves nothing there. */
  saved: string | null;
  /** Its row in Search's index of settings; null only for Auto or Quick. */
  row: string | null;
  values?: readonly ValueInWords[];
};

export type AskSettingEntry = EntryBase &
  (
    | {
        may: "change";
        saved: string;
        /** The screen's name of the setting, and of the function that saves it (usePluginSettings.ts). */
        field: keyof BonsaiSettingsSnapshotInput;
        setter: `set${Capitalize<keyof BonsaiSettingsSnapshotInput>}`;
        values: readonly ValueInWords[];
        fromNextQuestion: boolean;
        /** Whether it may be changed while Steam's parental lock is on, as its row on the tab may. */
        underKidsLock: boolean;
      }
    | { may: "show" }
  );

const inWords = <T extends string>(options: readonly T[], labels: Record<T, string>): ValueInWords[] =>
  options.map((value) => ({ value, words: labels[value] }));

const ON_OFF: readonly ValueInWords[] = [
  { value: true, words: "On" },
  { value: false, words: "Off" },
];

/** The drop-down's choices, with the one word the drop-down draws differently (ReplyLanguagePicker.tsx). */
const LANGUAGES: readonly ValueInWords[] = buildReplyLanguageDropdownOptions()
  /* "English" and "Always English" are saved as one choice. */
  .filter((o) => o.data !== "english")
  .map((o) => ({ value: o.data, words: o.data === REPLY_LANGUAGE_FOLLOW_SYSTEM ? "Same as Steam" : o.label }));

const show = (id: string, name: string, row: string, saved: string | null, values?: readonly ValueInWords[]) =>
  ({ may: "show", id, name, row, saved, values }) as const;

export const ASK_SETTINGS: readonly AskSettingEntry[] = [
  {
    may: "change",
    id: "textSize",
    name: "Text size",
    row: "text-size",
    saved: "chat_text_size",
    field: "chatTextSize",
    setter: "setChatTextSize",
    values: inWords(CHAT_TEXT_SIZE_OPTIONS, CHAT_TEXT_SIZE_LABEL),
    fromNextQuestion: false,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "suggestionChips",
    name: "Suggestion chips",
    row: "suggestion-chips",
    saved: "suggestion_chips",
    field: "suggestionChips",
    setter: "setSuggestionChips",
    values: inWords(SUGGESTION_CHIPS_OPTIONS, SUGGESTION_CHIPS_LABEL),
    fromNextQuestion: false,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "hideSpoilers",
    name: "Hide spoilers until I tap",
    row: "spoiler-tier",
    saved: "strategy_spoiler_masking_enabled",
    field: "strategySpoilerMaskingEnabled",
    setter: "setStrategySpoilerMaskingEnabled",
    values: ON_OFF,
    fromNextQuestion: false,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "spoilerTier",
    name: "How much to hide",
    row: "spoiler-tier",
    saved: "spoiler_tier",
    field: "spoilerTier",
    setter: "setSpoilerTier",
    values: inWords(SPOILER_TIER_OPTIONS, SPOILER_TIER_LABEL),
    fromNextQuestion: true,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "answerControl",
    name: "Auto or Quick",
    row: null,
    saved: "answer_control",
    field: "answerControl",
    setter: "setAnswerControl",
    values: inWords(ANSWER_CONTROL_OPTIONS, ANSWER_CONTROL_LABELS),
    fromNextQuestion: true,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "character",
    name: "Answer as a character",
    row: "ai-personality",
    saved: "ai_character_enabled",
    field: "aiCharacterEnabled",
    setter: "setAiCharacterEnabled",
    values: ON_OFF,
    fromNextQuestion: true,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "pictureQuality",
    name: "Picture quality",
    row: "screenshot-quality",
    saved: "screenshot_attachment_preset",
    field: "screenshotAttachmentPreset",
    setter: "setScreenshotAttachmentPreset",
    values: inWords(SCREENSHOT_ATTACHMENT_PRESET_OPTIONS, SCREENSHOT_PRESET_LABEL),
    fromNextQuestion: true,
    underKidsLock: true,
  },
  {
    may: "change",
    id: "answerLanguage",
    name: "Answer language",
    row: "answer-language",
    saved: "reply_language",
    field: "replyLanguage",
    setter: "setReplyLanguage",
    values: LANGUAGES,
    fromNextQuestion: true,
    underKidsLock: true,
  },

  show("rememberTyped", "Remember what I typed", "remember-typed", "unified_input_persistence_mode", ON_OFF),
  show("characterPick", "Character", "character-picker", "ai_character_preset_id"),
  show(
    "accentIntensity",
    "Accent intensity",
    "accent-intensity",
    "ai_character_accent_intensity",
    AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.map((o) => ({ value: o.id, words: o.shortLabel })),
  ),
  show("screenshotNotice", SCREENSHOT_NOTICE_LABEL, "screenshot-notice", "screenshot_notice_enabled", ON_OFF),
  show("speechModel", "Speech model", "stt-model", "voice_stt_model", inWords(VOICE_STT_MODEL_OPTIONS, VOICE_STT_MODEL_SHORT_LABEL)),
  show("permissions", "Permissions", "permissions-line", "capabilities"),
  show("permScreenshots", PERMISSION_TOGGLE_LABELS.game_context_read, "game_context_read", "capabilities", ON_OFF),
  show("permSaveFiles", PERMISSION_TOGGLE_LABELS.filesystem_write, "filesystem_write", "capabilities", ON_OFF),
  show("permMicrophone", PERMISSION_TOGGLE_LABELS.microphone_access, "microphone_access", "capabilities", ON_OFF),
  show("permDownloads", PERMISSION_TOGGLE_LABELS.internet_downloads, "internet_downloads", "capabilities", ON_OFF),
  show("developerTab", "Show Developer tab", "developer-tab", "show_developer_tab", ON_OFF),
  show("clearCache", "Clear session", "clear-cache", null),
  show("clearAllData", "Clear all data", "clear-all-data", null),
  show("runOnDeck", "Run the AI on this Deck", "run-on-deck", "ollama_local_on_deck", ON_OFF),
  show("autostart", "Start the AI with the Deck", "autostart", "ollama_local_autostart", ON_OFF),
  show("installAi", "Install Ollama", "install-ollama", null),
  show("testConnection", "Test connection to Ollama", "test-connection", null),
  /* The address box has no Search row of its own; Find LAN, beside it, is the nearest one everybody has. */
  show("pcAddress", "PC address", "find-on-lan", null),
  show("aiModels", "AI models", "ai-models", null),
  show("knowledgeBase", "Use the knowledge base", "use-kb", "use_local_knowledge_base", ON_OFF),
  show("waitLimits", "Set my own wait limits", "custom-timeouts", "latency_timeouts_custom_enabled", ON_OFF),
  show("keepReady", "Keep the AI ready", "keep-alive", "ollama_keep_alive"),
  show("aiMemory", "AI in memory", "memory-bar", null),
];

/** The entry with this id; a wrong id is a mistake in the code, so it throws. */
export function askSetting(id: string): AskSettingEntry {
  const found = ASK_SETTINGS.find((s) => s.id === id);
  if (!found) throw new Error(`No setting "${id}" in the list`);
  return found;
}

/** A saved value in the screen's words, for the line and the card. */
export function askSettingValueWords(id: string, value: AskSettingValue): string {
  return askSetting(id).values?.find((v) => v.value === value)?.words ?? String(value);
}

/** How much each choice hides. */
const HIDES: Partial<Record<string, readonly AskSettingValue[]>> = {
  hideSpoilers: [false, true],
  spoilerTier: ["open", "default", "strict"],
};

/** Whether the change would leave less of a story covered. Asking never does that. */
export function showsMoreSpoilers(setting: string, from: AskSettingValue, to: AskSettingValue): boolean {
  const order = HIDES[setting];
  return order !== undefined && order.indexOf(to) < order.indexOf(from);
}

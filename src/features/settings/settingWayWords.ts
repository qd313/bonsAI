/**
 * Title: Where one of bonsAI's settings is, in one sentence
 *
 * Purpose: "Answer language is on the Settings tab, under About.", from Search's index of settings, with the row it
 * leads to. And "Change Text size to Large?", the other sentence a card about a setting says.
 *
 * Used for: useSettingWayCard.tsx (the words), goToSetting.ts (the row), bonsaiReplyReadyToast.ts (an offer's words).
 *
 * Does not: Go there, or say that anybody asked where it is.
 */
import { setupButtonNameNow } from "../ai-connection/deckAiState";
import { BONSAI_SETTINGS_INDEX, bonsaiSectionTitle, type BonsaiSettingEntry } from "../search-tab/bonsaiSettingsIndex";
import { askSetting, askSettingValueWords, type AskSettingValue } from "./askSettingsList";

/* The names on the screen that stand for more than one thing. */
const SEVERAL = /^(?:Suggestion chips|Spoilers|Characters|Permissions|Screenshots and game logs|Internet downloads|AI models)$/;

/** Its row in Search's index; null for Auto or Quick, which stands beside the microphone. */
export const settingRow = (setting: string): BonsaiSettingEntry | null =>
  BONSAI_SETTINGS_INDEX.find((entry) => entry.row === askSetting(setting).row) ?? null;

/** Where a setting is, in one sentence. A section that is all about it is named alone. Null: it has no row on a tab. */
export function settingWayWords(setting: string): string | null {
  /* One button of the AI tab changes its name with what the last check found. */
  const name = (setting === "installAi" && setupButtonNameNow()) || askSetting(setting).name;
  const entry = settingRow(setting);
  if (!entry) return null;
  const section = bonsaiSectionTitle(entry);
  const what = entry.label === section ? section : name;
  const tab = entry.tab === "settings" ? "Settings tab" : "AI tab";
  return `${what} ${SEVERAL.test(what) ? "are" : "is"} on the ${tab}${what === section ? "" : `, under ${section}`}.`;
}

/** The title of the card that offers a change. */
export const changeQuestion = (setting: string, to: AskSettingValue): string =>
  `Change ${askSetting(setting).name} to ${askSettingValueWords(setting, to)}?`;

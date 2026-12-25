/**
 * Title: The index of bonsAI's own settings
 *
 * Purpose: One plain table of the settings a player can change in bonsAI itself, so the Search tab can find
 * them the way it finds Steam's: typing "mic" lists Voice input, "spoiler" lists Story spoilers, "text size"
 * lists Text size. Each entry says what the setting is called as drawn, a few other words a person might type
 * for it, and where it lives: the tab, the folded section on it and the row inside that section. Every row of the Settings, Ollama and Permissions tabs a
 * person can change has an entry.
 *
 * Used for: SearchTab.tsx (the "bonsAI settings" group) and bonsaiSettingJump.ts (where A goes).
 *
 * Solves: bonsAI's settings had no index: section names are in the two fold tables, row names are inline in the
 * tabs, and permission names are in permissionDeepLink.ts. The test beside this file checks every entry's tab
 * and section against those tables, so a renamed or removed section fails a test instead of sending A nowhere.
 *
 * Does not: Search Steam's settings (settingsDatabase.ts and searchModel.ts do), switch tabs or move the ring
 * (bonsaiSettingJump.ts), or draw anything.
 */
import { SETTINGS_SEARCH_MIN_QUERY_LENGTH } from "../../shared/constants";
import { OLLAMA_SECTIONS } from "../ai-connection/ollamaTabFolds";
import { PERMISSION_TOGGLE_LABELS, PERMISSIONS_PLACE } from "../permissions/permissionDeepLink";
import { PERMISSIONS_AND_ABOUT_IN_SETTINGS } from "../settings/sections/permissionsAndAboutSwitch";
import { SETTINGS_SECTIONS } from "../settings/settingsTabFolds";

/** The tabs the index points into: the two folded ones, and the old Permissions tab (not folded) until it goes. */
export type BonsaiSettingTab = "settings" | "ollama" | "permissions";

export type BonsaiSettingEntry = {
  /** The setting's name as the tab draws it. */
  label: string;
  /** Other words a person might type for it, in lower case. A typed word matches when it is inside the label or inside one of these. */
  words: readonly string[];
  tab: BonsaiSettingTab;
  /** The folded section's id in that tab's fold table; null on the old Permissions tab, which has no sections. */
  section: string | null;
  /**
   * The row inside the section. A row whose control registers itself with bonsaiSettingRowNav (bonsaiSettingJump.ts)
   * gets the ring; any other row gets it on its section's line. For a permission this is the switch's focus id.
   */
  row: string;
};

const TAB_NAME: Record<BonsaiSettingTab, string> = { settings: "Settings", ollama: "Ollama", permissions: "Permissions" };

/**
 * Permissions and About themselves, once they are sections of Settings; the old tabs have no entry. "Permissions" and
 * "About" name no row, so they put the ring on the section's line. The old names stay among the words.
 */
const MOVED_SECTIONS_ENTRIES: readonly BonsaiSettingEntry[] = PERMISSIONS_AND_ABOUT_IN_SETTINGS
  ? [
      { label: "Permissions", words: ["permission", "allow", "privacy", "bonsai permissions"], tab: "settings", section: "permissions", row: "permissions-line" },
      { label: "About", words: ["version", "beta", "github", "built on ollama", "bugs and requests", "bug", "support"], tab: "settings", section: "about", row: "about-line" },
      { label: "Answer language", words: ["reply language", "language", "translate", "same as steam"], tab: "settings", section: "about", row: "answer-language" },
    ]
  : [];

/** In the order a person meets them: the Settings tab top to bottom, then Ollama, then the permissions and About. */
export const BONSAI_SETTINGS_INDEX: readonly BonsaiSettingEntry[] = [
  { label: "Screenshot quality", words: ["screenshot", "screenshots", "picture", "image", "vision", "detail", "save memory", "balanced"], tab: "settings", section: "screenshot", row: "screenshot-quality" },
  { label: "Offer to ask about new screenshots", words: ["notice", "notification", "new screenshot", "screenshot taken", "offer", "ask about", "steam screenshot"], tab: "settings", section: "screenshot", row: "screenshot-notice" },
  { label: "Text size", words: ["text", "font", "bigger", "smaller", "large", "small", "zoom", "readable"], tab: "settings", section: "textsize", row: "text-size" },
  { label: "Remember what I typed", words: ["remember", "typed", "draft", "question box", "keep", "forget"], tab: "settings", section: "remember", row: "remember-typed" },
  { label: "Story spoilers", words: ["spoiler", "spoilers", "story", "strategy mode", "hide", "mask", "reveal", "hide spoilers until i tap"], tab: "settings", section: "spoilers", row: "spoiler-tier" },
  { label: "How much to hide", words: ["hide more", "hide less", "spoiler tier", "how much to hide"], tab: "settings", section: "spoilers", row: "spoiler-tier" },
  { label: "Suggestion chips", words: ["chip", "chips", "suggestion", "suggestions", "one chip", "two chips", "no chips"], tab: "settings", section: "chips", row: "suggestion-chips" },
  { label: "Voice input", words: ["mic", "microphone", "voice", "speech", "speak", "talk", "dictate", "whisper", "stt", "transcribe", "voice engine"], tab: "settings", section: "voiceinput", row: "stt-model" },
  { label: "AI voice & personality", words: ["character", "personality", "persona", "tone", "voice"], tab: "settings", section: "character", row: "ai-personality" },
  { label: "Character", words: ["character", "persona", "picker", "preset", "random", "custom"], tab: "settings", section: "character", row: "character-picker" },
  { label: "Accent intensity", words: ["accent", "intensity", "personality", "strength"], tab: "settings", section: "character", row: "accent-intensity" },
  { label: "Show Developer tab", words: ["developer", "dev", "logs", "advanced", "export", "tuning"], tab: "settings", section: "data", row: "developer-tab" },
  { label: "Clear cache", words: ["clear", "cache", "session", "reset session"], tab: "settings", section: "data", row: "clear-data" },
  { label: "Clear all data", words: ["clear", "wipe", "reset", "delete", "erase", "fresh install", "factory"], tab: "settings", section: "data", row: "clear-all-data" },

  { label: "Run AI on this Deck", words: ["ollama", "local", "on-device", "offline", "host", "run ai", "this deck"], tab: "ollama", section: "where", row: "run-on-deck" },
  { label: "Start the AI with the Deck", words: ["autostart", "startup", "boot", "launch", "start the ai", "ollama"], tab: "ollama", section: "where", row: "autostart" },
  { label: "Install Ollama", words: ["install", "update", "setup", "set up", "engine", "update ai", "ollama"], tab: "ollama", section: "where", row: "install-ollama" },
  { label: "Test connection to Ollama", words: ["test", "connection", "reachable", "ping", "ollama"], tab: "ollama", section: "where", row: "test-connection" },
  { label: "Find Ollama on your network", words: ["find", "lan", "network", "mdns", "discover", "address", "host", "home pc", "wifi", "ollama"], tab: "ollama", section: "where", row: "find-on-lan" },
  { label: "Use local knowledge base", words: ["knowledge", "library", "offline", "cards", "retrieval", "hybrid", "meaning search", "grounding"], tab: "ollama", section: "kb", row: "use-kb" },
  { label: "Reply style", words: ["reply", "style", "terse", "verbose", "balanced", "detailed", "caveman", "short", "length", "wordy"], tab: "ollama", section: "reply", row: "reply-style" },
  { label: "Thinking", words: ["think", "effort", "reasoning", "reason"], tab: "ollama", section: "reply", row: "thinking" },
  { label: "Custom timeouts", words: ["timeout", "timeouts", "slow", "warning", "abort", "patience"], tab: "ollama", section: "tuning", row: "custom-timeouts" },
  { label: "Keep models loaded", words: ["keep alive", "keep-alive", "memory", "vram", "unload", "loaded"], tab: "ollama", section: "tuning", row: "keep-alive" },
  /* The memory bar under that slider, drawn only with the AI on this Deck; with the AI on a PC the jump lands on the section's line. */
  { label: "AI in memory", words: ["free memory", "free the ai", "free", "memory", "ram", "unload now", "let go", "nothing loaded"], tab: "ollama", section: "tuning", row: "memory-bar" },
  { label: "AI models", words: ["model", "models", "pull", "download", "browse", "qwen", "llama", "ollama"], tab: "ollama", section: "where", row: "ai-models" },

  { label: PERMISSION_TOGGLE_LABELS.game_context_read, words: ["read game & screenshot context", "context", "screenshot", "screenshots", "logs", "proton", "permission", "media"], ...PERMISSIONS_PLACE, row: "game_context_read" },
  { label: PERMISSION_TOGGLE_LABELS.filesystem_write, words: ["save", "files", "desktop", "export", "write", "permission"], ...PERMISSIONS_PLACE, row: "filesystem_write" },
  { label: PERMISSION_TOGGLE_LABELS.microphone_access, words: ["voice input (microphone)", "mic", "speech", "permission"], ...PERMISSIONS_PLACE, row: "microphone_access" },
  { label: PERMISSION_TOGGLE_LABELS.internet_downloads, words: ["internet", "download", "downloads", "online", "permission"], ...PERMISSIONS_PLACE, row: "internet_downloads" },
  ...MOVED_SECTIONS_ENTRIES,
];

/**
 * The entries a typed word finds: the word (two letters at least, the same rule as Steam's) is inside the label or
 * inside one of the entry's words, in any case. In the table's order.
 */
export function matchBonsaiSettings(word: string): BonsaiSettingEntry[] {
  const needle = word.trim().toLowerCase();
  if (needle.length < SETTINGS_SEARCH_MIN_QUERY_LENGTH) return [];
  return BONSAI_SETTINGS_INDEX.filter((e) => e.label.toLowerCase().includes(needle) || e.words.some((w) => w.includes(needle)));
}

/** The folded sections of a tab, in order: what the fold store keys a tab's open set by. */
export function bonsaiSectionIds(tab: BonsaiSettingTab): string[] {
  if (tab === "settings") return SETTINGS_SECTIONS.map((s) => s.id);
  if (tab === "ollama") return OLLAMA_SECTIONS.map((s) => s.id);
  return [];
}

/** Where the setting lives, as the line under its result: "bonsAI Settings > Voice input", or "bonsAI Permissions". */
export function bonsaiSettingCrumb(entry: BonsaiSettingEntry): string {
  const tab = `bonsAI ${TAB_NAME[entry.tab]}`;
  const sections: ReadonlyArray<{ id: string; title: string }> =
    entry.tab === "settings" ? SETTINGS_SECTIONS : entry.tab === "ollama" ? OLLAMA_SECTIONS : [];
  const title = sections.find((s) => s.id === entry.section)?.title;
  return title ? `${tab} > ${title}` : tab;
}

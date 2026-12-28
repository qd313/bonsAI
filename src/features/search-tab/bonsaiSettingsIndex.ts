/**
 * Title: The index of bonsAI's own settings
 *
 * Purpose: One plain table of the settings a player can change in bonsAI itself, so the Search tab can find
 * them the way it finds Steam's: typing "mic" lists Voice input, "spoiler" lists Spoilers, "text size"
 * lists Text size. Each entry says what the setting is called as drawn, a few other words a person might type
 * for it, and where it lives: the tab, the folded section on it and the row inside that section. Every row of the Settings and
 * AI tabs a person can change has an entry.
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
import { SETTINGS_SECTIONS } from "../settings/settingsTabFolds";

/** The tabs the index points into, both folded. */
export type BonsaiSettingTab = "settings" | "ollama";

export type BonsaiSettingEntry = {
  /** The setting's name as the tab draws it. */
  label: string;
  /** Other words a person might type for it, in lower case. A typed word matches when it is inside the label or inside one of these. */
  words: readonly string[];
  tab: BonsaiSettingTab;
  /** The folded section's id in that tab's fold table. */
  section: string;
  /**
   * The row inside the section. The row's control must register itself with bonsaiSettingRowNav (bonsaiSettingJump.ts
   * sends the ring there; SearchTab.bonsaiRows.test.tsx fails for a row that does not). "permissions-line" and
   * "about-line" name no control on purpose: the ring goes onto the section's line. A row that is not drawn just now
   * (Find LAN with the AI on this Deck) gets the line too. For a permission this is the switch's focus id.
   */
  row: string;
};

/** The tab, as the line under a result names it. */
const TAB_NAME: Record<BonsaiSettingTab, string> = { settings: "bonsAI Settings", ollama: "AI tab" };

/** In the order a person meets them: the Settings tab top to bottom, then the AI tab. */
export const BONSAI_SETTINGS_INDEX: readonly BonsaiSettingEntry[] = [
  { label: "Text size", words: ["chat", "text", "font", "bigger", "smaller", "large", "small", "zoom", "readable"], tab: "settings", section: "chat", row: "text-size" },
  { label: "Suggestion chips", words: ["chip", "chips", "suggestion", "suggestions", "one chip", "two chips", "no chips"], tab: "settings", section: "chat", row: "suggestion-chips" },
  { label: "Remember what I typed", words: ["remember", "typed", "draft", "question box", "keep", "forget"], tab: "settings", section: "chat", row: "remember-typed" },
  { label: "Spoilers", words: ["story spoilers", "strategy mode", "hide", "mask", "reveal", "hide spoilers until i tap"], tab: "settings", section: "spoilers", row: "spoiler-tier" },
  { label: "How much to hide", words: ["hide more", "hide less", "spoiler tier", "how much to hide"], tab: "settings", section: "spoilers", row: "spoiler-tier" },
  { label: "Characters", words: ["ai voice & personality", "caveman", "personality", "persona", "tone", "voice"], tab: "settings", section: "character", row: "ai-personality" },
  { label: "Character", words: ["character", "persona", "picker", "preset", "random", "custom"], tab: "settings", section: "character", row: "character-picker" },
  { label: "Accent intensity", words: ["accent", "intensity", "personality", "strength"], tab: "settings", section: "character", row: "accent-intensity" },
  { label: "Picture quality", words: ["screenshot quality", "screenshot", "screenshots", "picture", "image", "vision", "detail", "save memory", "balanced"], tab: "settings", section: "screenshot", row: "screenshot-quality" },
  { label: "Offer to ask about new screenshots", words: ["notice", "notification", "new screenshot", "screenshot taken", "offer", "ask about", "steam screenshot"], tab: "settings", section: "screenshot", row: "screenshot-notice" },
  { label: "Voice input", words: ["mic", "microphone", "voice", "speech", "speak", "talk", "dictate", "whisper", "stt", "stt model", "speech model", "transcribe", "voice engine"], tab: "settings", section: "voiceinput", row: "stt-model" },
  /* "Permissions" and "About" name no row, so they put the ring on the section's line. The old names stay among the words. */
  { label: "Permissions", words: ["permission", "allow", "privacy", "bonsai permissions"], tab: "settings", section: "permissions", row: "permissions-line" },
  { label: PERMISSION_TOGGLE_LABELS.game_context_read, words: ["read game & screenshot context", "context", "screenshot", "screenshots", "logs", "proton", "permission", "media"], ...PERMISSIONS_PLACE, row: "game_context_read" },
  { label: PERMISSION_TOGGLE_LABELS.filesystem_write, words: ["save", "files", "desktop", "export", "write", "permission"], ...PERMISSIONS_PLACE, row: "filesystem_write" },
  { label: PERMISSION_TOGGLE_LABELS.microphone_access, words: ["voice input (microphone)", "mic", "speech", "permission"], ...PERMISSIONS_PLACE, row: "microphone_access" },
  { label: PERMISSION_TOGGLE_LABELS.internet_downloads, words: ["internet", "download", "downloads", "online", "permission"], ...PERMISSIONS_PLACE, row: "internet_downloads" },
  { label: "Show Developer tab", words: ["developer", "dev", "logs", "advanced", "export", "tuning"], tab: "settings", section: "data", row: "developer-tab" },
  { label: "Clear session", words: ["clear", "cache", "session", "reset session"], tab: "settings", section: "data", row: "clear-cache" },
  { label: "Clear all data", words: ["clear", "wipe", "reset", "delete", "erase", "fresh install", "factory"], tab: "settings", section: "data", row: "clear-all-data" },
  { label: "About", words: ["version", "beta", "github", "built on ollama", "bugs and requests", "bug", "support"], tab: "settings", section: "about", row: "about-line" },
  { label: "Answer language", words: ["reply language", "language", "translate", "same as steam"], tab: "settings", section: "about", row: "answer-language" },

  { label: "Run the AI on this Deck", words: ["run ai on this deck", "ai & models", "ai and models", "ollama", "local", "on-device", "offline", "host", "run ai", "this deck"], tab: "ollama", section: "where", row: "run-on-deck" },
  { label: "Start the AI with the Deck", words: ["autostart", "startup", "boot", "launch", "start the ai", "ollama"], tab: "ollama", section: "where", row: "autostart" },
  { label: "Install Ollama", words: ["install", "update", "repair", "setup", "set up", "engine", "update ai", "update ai & models", "update the ai", "ollama"], tab: "ollama", section: "where", row: "install-ollama" },
  { label: "Test connection to Ollama", words: ["test", "connection", "reachable", "ping", "ollama"], tab: "ollama", section: "where", row: "test-connection" },
  { label: "Find Ollama on your network", words: ["find", "lan", "network", "mdns", "discover", "address", "host", "home pc", "wifi", "ollama"], tab: "ollama", section: "where", row: "find-on-lan" },
  { label: "Use the knowledge base", words: ["use local knowledge base", "knowledge base (offline)", "download knowledge base", "update knowledge base", "use the game notes", "game notes", "notes library", "knowledge library", "knowledge", "library", "offline", "cards", "retrieval", "hybrid", "meaning search", "grounding"], tab: "ollama", section: "kb", row: "use-kb" },
  { label: "Set my own wait limits", words: ["custom timeouts", "waiting and memory", "connection tuning", "timeout", "timeouts", "slow", "warning", "abort", "patience"], tab: "ollama", section: "tuning", row: "custom-timeouts" },
  { label: "Keep the AI ready", words: ["keep models loaded", "keep alive", "keep-alive", "memory", "vram", "unload", "loaded"], tab: "ollama", section: "tuning", row: "keep-alive" },
  /* The memory bar under that slider, drawn only with the AI on this Deck; with the AI on a PC the jump lands on the section's line. */
  { label: "AI in memory", words: ["free memory", "free the ai", "free", "memory", "ram", "unload now", "let go", "nothing loaded"], tab: "ollama", section: "tuning", row: "memory-bar" },
  { label: "AI models", words: ["model", "models", "pull", "download", "browse", "qwen", "llama", "ollama"], tab: "ollama", section: "where", row: "ai-models" },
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

const SECTIONS_OF: Record<BonsaiSettingTab, ReadonlyArray<{ id: string; title: string }>> = { settings: SETTINGS_SECTIONS, ollama: OLLAMA_SECTIONS };

/** The folded sections of a tab, in order: what the fold store keys a tab's open set by. */
export function bonsaiSectionIds(tab: BonsaiSettingTab): string[] {
  return SECTIONS_OF[tab].map((s) => s.id);
}

/** The title of the folded section the setting is in. */
export function bonsaiSectionTitle(entry: BonsaiSettingEntry): string {
  return SECTIONS_OF[entry.tab].find((s) => s.id === entry.section)?.title ?? "";
}

/** Where the setting lives, as the line under its result: "bonsAI Settings > Voice input", "AI tab > Knowledge base". */
export function bonsaiSettingCrumb(entry: BonsaiSettingEntry): string {
  return `${TAB_NAME[entry.tab]} > ${bonsaiSectionTitle(entry)}`;
}

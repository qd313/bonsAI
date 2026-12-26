/**
 * Title: The Developer tab's folded sections: their names, their summaries, and the rows' longer text
 *
 * Purpose: What the folded Developer tab says about itself: the five
 * sections in order (Answer tuning, Knowledge base, Diagnostics, Navigation, Logging & exports),
 * each one's summary line from the current settings, the labels the tab's choice rows
 * show, and the longer text of each row that the strip shows (the density board's data file,
 * docs/demos/mockup-board-2/src/42-tabs-data.js, lists every one).
 *
 * Used for: DeveloperTab.tsx and the Developer section files (the sections and summaries, the rows'
 * text), and developerTabFolds.test.ts (which checks the words against the board's data file).
 *
 * Solves: Keeping the words in one place the strip, the tab and the tests all read, so a row's text cannot
 * drift between the tab and the checklist. Also takes the label tables out of DeveloperTab.tsx, which
 * is the file that was 666 lines.
 *
 * Does not: Draw anything or wire the D-pad (DeveloperTab.tsx and useDeveloperTabFocus.ts do).
 */
import {
  TAB_RESUME_RECENT_WINDOW_MS,
  type DesktopAppLogLevel,
  type TabResumeMode,
  type TuneLength,
  type TuneMode,
  type TuneThinking,
} from "../settings/bonsaiSettingsSchema";
import { ASK_THINK_EFFORT_LABELS } from "../settings/askThinkEffort";
import { summarizeSection } from "../folded-tabs/sectionSummary";
import { FROZEN_TEST_CHIPS_MIN } from "../preset-carousel/presets";

/** The Developer tab's id, as its TabBodyFocusRoot and the fold store know it. */
export const DEVELOPER_FOLD_TAB = "developer";

export const DEVELOPER_SECTIONS = [
  { id: "tune", title: "Answer tuning" },
  { id: "kb", title: "Knowledge base" },
  { id: "diagnostics", title: "Diagnostics" },
  { id: "navigation", title: "Navigation" },
  { id: "logging", title: "Logging & exports" },
] as const;

export type DeveloperSectionId = (typeof DEVELOPER_SECTIONS)[number]["id"];

/** The sections on screen: the knowledge-base one only when a seed-install callback was passed in. */
export function developerSectionsShown(hasSeedKb: boolean): (typeof DEVELOPER_SECTIONS)[number][] {
  return DEVELOPER_SECTIONS.filter((s) => s.id !== "kb" || hasSeedKb);
}

export function developerSectionTitle(id: DeveloperSectionId): string {
  return DEVELOPER_SECTIONS.find((s) => s.id === id)?.title ?? id;
}

/* The words of the Answer tuning choices (mock-up board 22, tab 4). */
export const tuneModeLabel: Record<TuneMode, string> = { auto: "Auto", speed: "Speed", strategy: "Strategy", expert: "Expert" };
export const tuneLengthLabel: Record<TuneLength, string> = { auto: "Auto", terse: "Terse", balanced: "Balanced", detailed: "Detailed" };
export const tuneThinkingLabel: Record<TuneThinking, string> = { auto: "Auto", ...ASK_THINK_EFFORT_LABELS };

export const desktopAppLogLevelLabel: Record<DesktopAppLogLevel, string> = {
  off: "Off",
  default: "Default",
  verbose: "Verbose",
};
export const desktopAppLogLevelDescription: Record<DesktopAppLogLevel, string> = {
  off: "No app activity log file on Desktop.",
  default: "Summary events (connection tests, asks, settings changes).",
  verbose: "Default events plus RPC details, setup log lines, and frontend errors.",
};

const TAB_RESUME_RECENT_WINDOW_MINUTES = Math.round(TAB_RESUME_RECENT_WINDOW_MS / 60000);

// Labelled by option letter on purpose: this control exists to compare the three modes
// on-device, so the mapping back to the option list should be readable from the Deck.
export const tabResumeModeLabel: Record<TabResumeMode, string> = {
  always_main: "A · Main",
  resume: "B · Resume",
  resume_recent: `C · ${TAB_RESUME_RECENT_WINDOW_MINUTES} min`,
};
export const tabResumeModeDescription: Record<TabResumeMode, string> = {
  always_main: "Every reopen starts on Main, whatever tab you left from.",
  resume: "Reopen lands on the tab you left. Shipped default.",
  resume_recent: `Reopen resumes the tab within ${TAB_RESUME_RECENT_WINDOW_MINUTES} minutes, then falls back to Main.`,
};

/** The rows' names, as the tab draws them and the summary writes them. */
export const DEVELOPER_ROW_LABELS = {
  answerStyle: "Answer style",
  answerLength: "Length",
  thinking: "Thinking",
  installSeedKb: "Install seed knowledge base",
  hybrid: "Hybrid retrieval (meaning search)",
  hud: "On-screen debug HUD",
  warm: "Warm the Ask model at boot",
  steamInput: "Jump to Steam Input (running game)",
  tabToOpenOn: "Tab to open on",
  openSectionsAsYouWalk: "Open sections as you walk",
  appLog: "App activity logging to Desktop",
  autoSave: "Auto-save chat to Desktop notes",
  verbose: "Verbose Ask logging to Desktop notes",
  forceChips: "Force session RAG chips",
  frozenChips: "Frozen test chips",
} as const;

/** The rows' longer text (the strip shows it while the ring is on the row), as the tab printed it before it folded. */
export const DEVELOPER_ROW_HELP = {
  installSeedKb:
    "Installs the library built with this plugin, for testing. Players download the library from the AI tab.",
  hybrid:
    "On, the knowledge base ranks cards by keyword match and meaning together. Off, it uses keyword match only — cards still attach, and Show details says Keyword search (hybrid disabled). Turn it off to tell a retrieval problem apart from an embedding one.",
  hud: "Shows a small translucent log at the bottom of the plugin (focus, tab changes, ingest). Off by default so Settings and connection UI stay readable.",
  warm: "Loads the default Ask model into memory when the plugin starts, so the first question skips the cold load. Only ever warms a model of 3B parameters or under, and skips quietly if memory is tight — no error, no stuck status line.",
  steamInput:
    "Experimental: opens per-game controller configuration for the running game. Requires a focused/running title.",
  tabToOpenOnTail: "Takes effect the next time you close and reopen the plugin.",
  openSectionsAsYouWalk:
    "With the D-pad, reaching the last setting of a section opens the next one, and the one you left closes once you reach the next one's second setting. Going up works the same way. Off by default.",
  appLogTail: "Writes bonsai-app-YYYY-MM-DD.log under Desktop/bonsAI_logs/.",
  appLogNeedsPermission: "Enable Save files to Desktop in Settings, under Permissions, to save logs.",
  autoSave: "Append Q+A to Desktop/bonsAI_logs/bonsai-chat-YYYY-MM-DD.md (UTC). Needs Save files to Desktop.",
  verbose: "Full Ollama trace to bonsai-ask-trace-*.md under Desktop/bonsAI_logs. Can be large/sensitive.",
  forceChips:
    "Every suggestion chip comes from the game's notes. Normally about 3 in 10 do. The chips change at once. Needs Use the knowledge base on, and a running game that has notes.",
  frozenNone:
    "No list is pinned, so the chips are picked as usual. A pinned list shows its own questions, in order, and they stay put. The list is set from a PC, for testing.",
  frozenPinned: (count: number) =>
    count < FROZEN_TEST_CHIPS_MIN
      ? `A list works from ${FROZEN_TEST_CHIPS_MIN} questions on, and this one has ${count}. Until then the chips are picked as usual. Add more from a PC.`
      : `${count} pinned. The chips show these questions, in order, and stay put. No chips come from the game's notes until you clear the list.`,
} as const;

/** The frozen-chips row's own value for a list that is not empty: a list too short to work says how many it takes. */
export function frozenPinnedValue(count: number): string {
  return count < FROZEN_TEST_CHIPS_MIN ? `${count} of ${FROZEN_TEST_CHIPS_MIN} pinned` : `${count} pinned`;
}

/** The strip's words for "Tab to open on": the picked mode's line, then when it takes effect. */
export function tabToOpenOnHelp(mode: TabResumeMode): string {
  return `${tabResumeModeDescription[mode]} ${DEVELOPER_ROW_HELP.tabToOpenOnTail}`;
}

/** The strip's words for "App activity logging": the picked level's line, where it writes, and the permission it needs. */
export function appLogHelp(level: DesktopAppLogLevel, filesystemWrite: boolean): string {
  const base = `${desktopAppLogLevelDescription[level]} ${DEVELOPER_ROW_HELP.appLogTail}`;
  return filesystemWrite ? base : `${base} ${DEVELOPER_ROW_HELP.appLogNeedsPermission}`;
}

/** The values the section summaries read: the tab's current settings, nothing else. */
export interface DeveloperFoldValues {
  tuneMode: TuneMode;
  tuneLength: TuneLength;
  tuneThinking: TuneThinking;
  hasSeedKb: boolean;
  ragHybridRetrievalEnabled: boolean;
  showOnscreenDebugHud: boolean;
  devPreloadAskModel: boolean;
  tabResumeMode: TabResumeMode;
  desktopAppLogLevel: DesktopAppLogLevel;
  desktopDebugNoteAutoSave: boolean;
  desktopAskVerboseLogging: boolean;
  devForceSessionRagChips: boolean;
}

/** Each section's summary line, from the tab's current settings. */
export function developerSectionSummaries(v: DeveloperFoldValues): Record<DeveloperSectionId, string> {
  const title = developerSectionTitle;
  return {
    /* One word for the three: either the control beside the microphone decides, or something here does. */
    tune: v.tuneMode === "auto" && v.tuneLength === "auto" && v.tuneThinking === "auto" ? "Auto" : "changed",
    kb: summarizeSection(title("kb"), [
      { kind: "button", label: DEVELOPER_ROW_LABELS.installSeedKb },
      { kind: "switch", label: DEVELOPER_ROW_LABELS.hybrid, on: v.ragHybridRetrievalEnabled },
    ]),
    diagnostics: summarizeSection(title("diagnostics"), [
      { kind: "switch", label: DEVELOPER_ROW_LABELS.hud, on: v.showOnscreenDebugHud },
      { kind: "switch", label: DEVELOPER_ROW_LABELS.warm, on: v.devPreloadAskModel },
      { kind: "button", label: DEVELOPER_ROW_LABELS.steamInput },
    ]),
    /* The Open sections as you walk switch is left out, so the line stays the drawn one and short. */
    navigation: summarizeSection(title("navigation"), [
      { kind: "choice", label: DEVELOPER_ROW_LABELS.tabToOpenOn, value: tabResumeModeLabel[v.tabResumeMode] },
    ]),
    logging: summarizeSection(title("logging"), [
      { kind: "choice", label: DEVELOPER_ROW_LABELS.appLog, value: desktopAppLogLevelLabel[v.desktopAppLogLevel] },
      { kind: "switch", label: DEVELOPER_ROW_LABELS.autoSave, on: v.desktopDebugNoteAutoSave },
      { kind: "switch", label: DEVELOPER_ROW_LABELS.verbose, on: v.desktopAskVerboseLogging },
      { kind: "switch", label: DEVELOPER_ROW_LABELS.forceChips, on: v.devForceSessionRagChips },
    ]),
  };
}

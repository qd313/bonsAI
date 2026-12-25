/**
 * Title: The Settings tab's folded sections: their names, their summaries, and the rows' longer text
 *
 * Purpose: What the folded Settings tab says about itself: its
 * sections in board 22's order and names (`fNew` in docs/demos/mockup-board-22/src/78-four-tabs.js), each one's
 * summary line from the current settings, and the longer text of each row that the help strip shows (the strip at the
 * bottom of the panel, not a line under or above the row).
 *
 * Used for: SettingsTab.tsx (the sections and summaries), the Settings section files (their rows' text),
 * useSettingsTabFocus.ts (the chain of sections) and Search (bonsaiSettingsIndex.ts).
 *
 * Solves: Keeping the words in one place the strip, the tab and the tests all read.
 *
 * Does not: Draw anything or wire the D-pad (SettingsTab.tsx and useSettingsTabFocus.ts do).
 *
 * Gotchas: The links to a permission (permissionLinks.ts) and the Deck's saved walks know a section by its id, so a
 * section keeps its id when its name changes ("data" is Reset and developer).
 */
import {
  AI_CHARACTER_ACCENT_INTENSITY_OPTIONS,
  type AiCharacterAccentIntensityId,
} from "../characters/aiCharacterAccentIntensity";
import type {
  BonsaiCapabilities,
  ChatTextSize,
  ScreenshotAttachmentPreset,
  SpoilerTier,
  SuggestionChips,
  VoiceSttModelId,
} from "./bonsaiSettingsSchema";
import { PLUGIN_VERSION } from "../../pluginVersion";

/** The Settings tab's id, as its TabBodyFocusRoot and the fold store know it. */
export const SETTINGS_FOLD_TAB = "settings";

/** The sections Settings draws, in order. */
export const SETTINGS_SECTIONS = [
  { id: "chat", title: "Chat" },
  { id: "spoilers", title: "Spoilers" },
  { id: "character", title: "Characters" },
  { id: "screenshot", title: "Screenshots" },
  { id: "voiceinput", title: "Voice input" },
  { id: "permissions", title: "Permissions" },
  { id: "data", title: "Reset and developer" },
  { id: "about", title: "About" },
] as const;

export type SettingsSectionId = (typeof SETTINGS_SECTIONS)[number]["id"];

/** The sections a tab draws, in order. */
export function settingsSectionIds(): SettingsSectionId[] {
  return SETTINGS_SECTIONS.map((s) => s.id);
}

export const SCREENSHOT_PRESET_LABEL: Record<ScreenshotAttachmentPreset, string> = {
  low: "Save memory",
  mid: "Balanced",
  max: "Best detail",
};

export const CHAT_TEXT_SIZE_LABEL: Record<ChatTextSize, string> = {
  tiny: "Tiny",
  small: "Small",
  normal: "Normal",
  large: "Large",
};

/** The suggestion chips row's three buttons, in the drawing's words. */
export const SUGGESTION_CHIPS_LABEL: Record<SuggestionChips, string> = {
  two: "Two",
  one: "One",
  off: "Off",
};

/** The spoiler tier row's three buttons: the pick that hides the most first. */
export const SPOILER_TIER_LABEL: Record<SpoilerTier, string> = {
  strict: "Hide more",
  default: "Default",
  open: "Hide less",
};

/** The speech-to-text models' short names and their full words (the buttons' labels for a screen reader). */
export const VOICE_STT_MODEL_SHORT_LABEL: Record<VoiceSttModelId, string> = {
  "tiny.en": "tiny.en · faster",
  "base.en": "base.en · better",
};
export const VOICE_STT_MODEL_FULL_LABEL: Record<VoiceSttModelId, string> = {
  "tiny.en": "tiny.en (faster, less accurate)",
  "base.en": "base.en (more accurate, recommended)",
};

/**
 * The switch under the Screenshot quality buttons and the line under it while "Read game &
 * screenshot context" is off.
 */
export const SCREENSHOT_NOTICE_LABEL = "Offer to ask about new screenshots";
export const SCREENSHOT_NOTICE_GREYED = "Turn on 'Read game & screenshot context' first.";
/** The line under the greyed switch while Steam's Kids lock is on. */
export const SCREENSHOT_NOTICE_LOCKED = "Parental controls keep screenshot notices off.";

/** The rows' longer text, which the help strip shows while the ring is on the row. */
export const SETTINGS_ROW_HELP = {
  screenshot: "For vision questions — lower quality uses less memory.",
  screenshotNotice: "A notice after each Steam screenshot. Needs 'Read game & screenshot context'.",
  textSize:
    "How big the words are, everywhere in bonsAI: the tabs, the chat, the chips, the question box and Settings. Rows keep their height, so a long chat name is cut off sooner on Large.",
  remember: "On puts back what you typed in the question box when you reopen the plugin. Off clears it each time.",
  spoilers: "Strategy mode masks spoiler sections until you choose to reveal them.",
  spoilerTier:
    "How much a Strategy answer keeps hidden. Hide more also covers bosses, endings and chapters, in every game. Default covers story twists and endings, as it always has. Hide less covers nothing. Naming a boss in your question always shows that one.",
  chips:
    "The suggestion buttons above the question box. One gets the whole row, so more of its words show. Off takes them away. The help button and the screenshot offer still show.",
  voiceInput:
    "Local speech-to-text for the Ask bar mic button. Enable the microphone permission in Permissions first. Audio is processed on-device and never saved.",
  character: "Preset, random, or custom character tone in replies.",
  developerTab: "Adds a Developer tab with logs, exports, and advanced tuning. Default off.",
} as const;

/** The accent row's strip text: the level in use, then the pointer to the menu. */
export function accentIntensityHelp(id: AiCharacterAccentIntensityId): string {
  const short = AI_CHARACTER_ACCENT_INTENSITY_OPTIONS.find((o) => o.id === id)?.shortLabel ?? "";
  return `${short} — use the menu for full descriptions.`;
}

export interface SettingsFoldValues {
  chatTextSize: ChatTextSize;
  spoilerMasking: boolean;
  aiCharacterEnabled: boolean;
  screenshotAttachmentPreset: ScreenshotAttachmentPreset;
  voiceSttModel: VoiceSttModelId;
  permissions: { capabilities: BonsaiCapabilities; kidsLockActive: boolean };
}

/**
 * Each section's summary line, from the tab's current settings, in board 22's words. Permissions counts the switches
 * that show on: the first ("Screenshots and game logs") is two settings and shows on only with both, and under
 * Steam's parental lock every switch shows off (PermissionsSection.tsx).
 */
export function settingsSectionSummaries(v: SettingsFoldValues): Record<SettingsSectionId, string> {
  const c = v.permissions.capabilities;
  const switches = [c.media_library_access && c.steam_logs_read, c.filesystem_write, c.microphone_access, c.internet_downloads];
  const on = v.permissions.kidsLockActive ? 0 : switches.filter(Boolean).length;
  return {
    chat: `${CHAT_TEXT_SIZE_LABEL[v.chatTextSize]} text`,
    spoilers: v.spoilerMasking ? "hidden until you tap" : "shown",
    character: v.aiCharacterEnabled ? "on" : "off",
    screenshot: SCREENSHOT_PRESET_LABEL[v.screenshotAttachmentPreset].toLowerCase(),
    voiceinput: v.voiceSttModel === "tiny.en" ? "faster" : "more accurate",
    permissions: `${on} of 4 on`,
    data: "",
    about: `Version ${PLUGIN_VERSION}`,
  };
}

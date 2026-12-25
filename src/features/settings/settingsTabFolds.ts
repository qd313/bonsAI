/**
 * Title: The Settings tab's folded sections: their names, their summaries, and the rows' longer text
 *
 * Purpose: What the folded Settings tab says about itself: its
 * sections in order (Screenshot quality, which also holds the screenshot notice's switch,
 * Text size, Remember what I typed, Story spoilers,
 * Suggestion chips, Voice input, AI voice & personality, Data; and, behind a switch that is still off,
 * Permissions before Data and About after it), each one's summary line
 * from the current settings, and the longer text of each row that the help strip shows (the strip at the
 * bottom of the panel, not a line under or above the row).
 *
 * Used for: SettingsTab.tsx (the sections and summaries), the Settings section files (their rows' text),
 * and useSettingsTabFocus.ts (the chain of sections).
 *
 * Solves: Keeping the words in one place the strip, the tab and the tests all read, so a row's text
 * cannot drift between the tab and the checklist (the density mock-up's data file,
 * docs/demos/mockup-board-2/src/42-tabs-data.js). Where the code's own words differ from that
 * file (the Text size row), the code's words are the ones kept here.
 *
 * Does not: Draw anything or wire the D-pad (SettingsTab.tsx and useSettingsTabFocus.ts do).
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
import { summarizeSection } from "../folded-tabs/sectionSummary";
import { PLUGIN_VERSION } from "../../pluginVersion";
import { PERMISSIONS_AND_ABOUT_IN_SETTINGS } from "./sections/permissionsAndAboutSwitch";

/** The Settings tab's id, as its TabBodyFocusRoot and the fold store know it. */
export const SETTINGS_FOLD_TAB = "settings";

const EVERY_SECTION = [
  { id: "screenshot", title: "Screenshot quality" },
  { id: "textsize", title: "Text size" },
  { id: "remember", title: "Remember what I typed" },
  { id: "spoilers", title: "Story spoilers (Strategy mode)" },
  { id: "chips", title: "Suggestion chips" },
  { id: "voiceinput", title: "Voice input" },
  { id: "character", title: "AI voice & personality" },
  { id: "permissions", title: "Permissions" },
  { id: "data", title: "Data" },
  { id: "about", title: "About" },
] as const;

export type SettingsSectionId = (typeof EVERY_SECTION)[number]["id"];

/** The sections Settings draws, in order. Permissions and About are in the list only while their switch is on. */
export const SETTINGS_SECTIONS: ReadonlyArray<{ id: SettingsSectionId; title: string }> = EVERY_SECTION.filter(
  (s) => PERMISSIONS_AND_ABOUT_IN_SETTINGS || (s.id !== "permissions" && s.id !== "about"),
);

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
  screenshotAttachmentPreset: ScreenshotAttachmentPreset;
  /** The "Offer to ask about new screenshots" switch, in the same section as the quality buttons. */
  screenshotNotice: boolean;
  chatTextSize: ChatTextSize;
  rememberTyped: boolean;
  spoilerMasking: boolean;
  spoilerTier: SpoilerTier;
  suggestionChips: SuggestionChips;
  voiceSttModel: VoiceSttModelId;
  aiCharacterEnabled: boolean;
  showDeveloperTab: boolean;
}

/**
 * The Permissions and About lines' summaries, in board 22's words: how many of the four switches show on, and
 * the version. The first switch ("Read game & screenshot context") is two settings and shows on only with both;
 * under Steam's parental lock every switch shows off (PermissionsTab.tsx).
 */
export function newSectionSummaries(
  permissions: { capabilities: BonsaiCapabilities; kidsLockActive: boolean } | undefined,
): Record<"permissions" | "about", string> {
  let on = 0;
  if (permissions && !permissions.kidsLockActive) {
    const c = permissions.capabilities;
    on = [c.media_library_access && c.steam_logs_read, c.filesystem_write, c.microphone_access, c.internet_downloads].filter(
      Boolean,
    ).length;
  }
  return { permissions: `${on} of 4 on`, about: `Version ${PLUGIN_VERSION}` };
}

/** Each older section's summary line, from the tab's current settings. */
export function settingsSectionSummaries(
  v: SettingsFoldValues,
): Record<Exclude<SettingsSectionId, "permissions" | "about">, string> {
  return {
    screenshot: summarizeSection("Screenshot quality", [
      { kind: "choice", label: "Screenshot quality", value: SCREENSHOT_PRESET_LABEL[v.screenshotAttachmentPreset] },
      { kind: "switch", label: SCREENSHOT_NOTICE_LABEL, on: v.screenshotNotice },
    ]),
    textsize: summarizeSection("Text size", [{ kind: "choice", label: "Text size", value: CHAT_TEXT_SIZE_LABEL[v.chatTextSize] }]),
    remember: summarizeSection("Remember what I typed", [{ kind: "switch", label: "Remember what I typed", on: v.rememberTyped }]),
    spoilers: summarizeSection("Story spoilers (Strategy mode)", [
      { kind: "choice", label: "How much to hide", value: SPOILER_TIER_LABEL[v.spoilerTier] },
      { kind: "switch", label: "Hide spoilers until I tap", on: v.spoilerMasking },
    ]),
    chips: summarizeSection("Suggestion chips", [
      { kind: "choice", label: "Suggestion chips", value: SUGGESTION_CHIPS_LABEL[v.suggestionChips] },
    ]),
    voiceinput: summarizeSection("Voice input", [{ kind: "choice", label: "STT model", value: v.voiceSttModel }]),
    character: summarizeSection("AI voice & personality", [
      { kind: "switch", label: "AI voice & personality", on: v.aiCharacterEnabled },
    ]),
    data: summarizeSection("Data", [{ kind: "switch", label: "Show Developer tab", on: v.showDeveloperTab }]),
  };
}

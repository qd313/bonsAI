/**
 * Title: Every setting the plugin has, in one place
 *
 * Purpose: Everything a person can change in Settings, Permissions, and the
 * Ollama tab — around fifty settings in all — is listed here exactly once,
 * with its starting value and, for anything with limits (a slider, a number
 * field), the smallest and largest value it can hold. Each setting appears
 * under two names: the name the saved settings file on disk uses (snake_case,
 * e.g. `latency_warning_seconds`) in `BonsaiSettings`, which is the one list
 * written by hand, and the name the screen code uses (camelCase, e.g.
 * `latencyWarningSeconds`) in `BonsaiSettingsSnapshotInput`, which TypeScript
 * works out from `BonsaiSettings` by one naming rule. `settingsPayload.ts`
 * holds that rule at run time and the table of every pair.
 *
 * Used for: every place that reads or writes a setting — the settings hook
 * that holds the current values while the plugin is open, saving and
 * loading over the connection to the computer or Deck side, and the
 * clean-up file (`bonsaiSettingsNormalizers.ts`) that makes sense of
 * whatever a saved file actually contains.
 *
 * Solves: one list that both spellings, the default, and the legal range
 * (if any) come from, instead of each of those living in whichever file
 * happens to need it. Adding a new setting means adding one field to
 * `BonsaiSettings` here: the screen's name and type, the table of names, the
 * save message and the settings hook follow from it with no edit. A new setting
 * still needs its starting value and rule in `bonsaiSettingsNormalizers.ts`
 * (a row in `SIMPLE_FIELDS`, or its own function) and the same rule in the back
 * end's `settings_service.py`, its row in `tests/contracts/settings-defaults.json`,
 * its row in `NON_DEFAULT` in `usePluginSettings.readBack.test.ts`, and a value in
 * every test file that builds a whole `BonsaiSettingsSnapshotInput` (the type
 * check names them). Its control on a tab is separate work.
 *
 * Does not: check that a value it is handed is actually legal.
 * `BonsaiSettings` and `BonsaiSettingsSnapshotInput` are just shapes —
 * TypeScript enforces that every field is present when a value is built, but
 * nothing here stops a slider's default from being set past its own
 * declared maximum, and nothing here cleans up a value that arrived from an
 * old or hand-edited settings file. That clean-up is
 * `bonsaiSettingsNormalizers.ts`'s job, done after a settings file is read,
 * not while it is being described here.
 */
import {
  DEFAULT_AI_CHARACTER_ACCENT_INTENSITY,
  type AiCharacterAccentIntensityId,
} from "../characters/aiCharacterAccentIntensity";
import type { AskModeChoice, AskModeId } from "../ask/bar/askMode";
import { DEFAULT_OLLAMA_KEEP_ALIVE, type OllamaKeepAliveDuration } from "../ai-connection/ollamaKeepAlive";
import { DEFAULT_REPLY_VERBOSITY, type ReplyVerbosityId } from "./replyVerbosity";
import { type AskThinkEffortId } from "./askThinkEffort";
import { type ReplyLanguageId } from "../../shared/i18n/replyLanguage";
import {
  DEFAULT_MODEL_POLICY_TIER,
  type ModelPolicyTierId,
} from "../models/modelPolicy";

export type { AskModeChoice, AskModeId };
export type { OllamaKeepAliveDuration };
export type { AskThinkEffortId };
export { DEFAULT_OLLAMA_KEEP_ALIVE };
export { DEFAULT_REPLY_VERBOSITY };
export { DEFAULT_MODEL_POLICY_TIER };

/** "Remember what I typed" is one on/off switch: on is `persist_all`. The old "Search only" choice is retired; a saved one loads as off (bonsaiSettingsNormalizers.ts). */
export type UnifiedInputPersistenceMode = "persist_all" | "no_persist";
/**
 * How big the words are drawn, everywhere in the plugin: the chat, the
 * tab bar, the chat's name, the chips, the question box and every other tab. Tiny and Small step below
 * Normal, Large above it; the rows keep their heights.
 */
export type ChatTextSize = "tiny" | "small" | "normal" | "large";
/**
 * How much a Strategy answer hides: `strict` also covers bosses, endings and chapters,
 * `default` is the long-standing rule, `open` covers nothing. The row's buttons read Hide more, Default, Hide less.
 */
export type SpoilerTier = "strict" | "default" | "open";
export type DesktopAppLogLevel = "off" | "default" | "verbose";
/**
 * Which tab a reopen lands on. `always_main`: always Main. `resume`: the tab you left (the default).
 * `resume_recent`: the tab you left, but only within `TAB_RESUME_RECENT_WINDOW_MS`, then Main. All three
 * are kept as stops so they can be compared on-device without another code change.
 */
export type TabResumeMode = "always_main" | "resume" | "resume_recent";
/** How long and how hard the AI answers: the one choice that takes over from Ask mode and Reply style. */
export type AnswerControl = "auto" | "quick" | "deep";
/** The Developer tab's three tuning rows; anything but `auto` wins over what `AnswerControl` would pick. */
export type TuneMode = "auto" | "speed" | "strategy" | "expert";
export type TuneLength = "auto" | "terse" | "balanced" | "detailed";
export type TuneThinking = "auto" | "off" | "low" | "medium" | "high";
/** How many suggestion buttons stand above the question box. */
export type SuggestionChips = "two" | "one" | "off";
export type ScreenshotAttachmentPreset = "low" | "mid" | "max";

/** High-impact capability toggles; keep keys aligned with backend `capabilities` and Permission Center UI. */
export type BonsaiCapabilities = {
  filesystem_write: boolean;
  media_library_access: boolean;
  steam_logs_read: boolean;
  /** Local microphone capture for speech-to-text in the Ask bar. */
  microphone_access: boolean;
  /** Downloads from the internet (Ollama, models, voice engine, knowledge library). */
  internet_downloads: boolean;
};

export type VoiceSttModelId = "tiny.en" | "base.en";

export type NamedOllamaHost = {
  label: string;
  host: string;
};

export type BonsaiSettings = {
  latency_warning_seconds: number;
  request_timeout_seconds: number;
  /** When true, stored warning/timeout apply; when false, defaults (60s / 180s) for Ask + Ollama. */
  latency_timeouts_custom_enabled: boolean;
  unified_input_persistence_mode: UnifiedInputPersistenceMode;
  /** How big the words are drawn, everywhere: tiny, small, normal (the default) or large. */
  chat_text_size: ChatTextSize;
  /** How much a Strategy answer hides: strict, default (today's rule) or open. */
  spoiler_tier: SpoilerTier;
  /** Vision attachment downscale and JPEG quality preset. */
  screenshot_attachment_preset: ScreenshotAttachmentPreset;
  /** When true, append Ask and AI response lines to daily chat files under Desktop/bonsAI_logs (requires filesystem_write). */
  desktop_debug_note_auto_save: boolean;
  /** When true, append full Ask/Ollama transparency blocks to Desktop trace files (requires filesystem_write). */
  desktop_ask_verbose_logging: boolean;
  /** App activity log level written to Desktop/bonsAI_logs/bonsai-app-YYYY-MM-DD.log (requires filesystem_write). */
  desktop_app_log_level: DesktopAppLogLevel;
  /**
   * When true, the suggestion row shows one chip with the whole 300px column instead of two side
   * by side. Off (two chips) is the default.
   */
  preset_single_chip: boolean;
  /** Takes over from `preset_single_chip`, which stays in the file and is read once while this one is missing. */
  suggestion_chips: SuggestionChips;
  /** When true, Ask input sanitizer lane is off (set with a magic phrase from the troubleshooting guide, not the Settings UI). */
  input_sanitizer_user_disabled: boolean;
  capabilities: BonsaiCapabilities;
  /** Opt-in character tone for model replies (system prompt augmentation on the backend). */
  ai_character_enabled: boolean;
  ai_character_random: boolean;
  /** Known catalog id when not using random/custom. */
  ai_character_preset_id: string;
  ai_character_custom_text: string;
  /** How strongly to lean into accent/dialect for character replies (backend system prompt). */
  ai_character_accent_intensity: AiCharacterAccentIntensityId;
  /** Main-tab Ask inference mode (ordered Ollama model fallbacks on the backend). */
  ask_mode: AskModeChoice;
  /** Ollama `keep_alive` for each Ask (how long the model stays in VRAM on the host after the request). */
  ollama_keep_alive: OllamaKeepAliveDuration;
  /**
   * Global reply prose style (Terse / Caveman / Balanced / Detailed); Balanced = no verbosity inject.
   * Terse is the short answer (about 40 words, then a menu) in every Ask mode. An older saved file
   * may hold it as a separate `terse_mode` switch.
   */
  reply_verbosity: ReplyVerbosityId;
  /** Hidden model reasoning before the reply; `off` sends `think: false`. Off by default. */
  ask_think_effort: AskThinkEffortId;
  /**
   * Auto, Quick or Deep. While none is saved it is read from `ask_mode`, `reply_verbosity` and
   * `ask_think_effort`, which stay in the file so that going back to an older version loses nothing.
   */
  answer_control: AnswerControl;
  tune_mode: TuneMode;
  tune_length: TuneLength;
  tune_thinking: TuneThinking;
  /** "Not now" on the offer to read the game's log. Turning the logs permission on clears it. */
  log_question_off: boolean;
  /** Ask reply language: follow Steam client, always English, or a fixed Steam language code. */
  reply_language: ReplyLanguageId;
  /** When true, show the Developer tab in the LB/RB strip (default off for typical users). */
  show_developer_tab: boolean;
  /** Which Ollama model families the backend may try (see README model policy). */
  model_policy_tier: ModelPolicyTierId;
  /** Tier 3 requires explicit acknowledgment for non-FOSS and unclassified tags. */
  model_policy_non_foss_unlocked: boolean;
  /** When true, append large-model tags to fallback chains (may exceed ~16GB VRAM). */
  model_allow_high_vram_fallbacks: boolean;
  /** User-ordered text model try order (empty = shipped defaults intersect installed). */
  text_model_routing_order: string[];
  /** User-ordered vision model try order (empty = shipped defaults intersect installed). */
  vision_model_routing_order: string[];
  /** When true, route Ollama to this device only (fixed 127.0.0.1:11434); LAN PC IP field ignored for Ask/Test. */
  ollama_local_on_deck: boolean;
  /**
   * When true, a per-user Deck startup entry starts local Ollama at boot with the loaded-model
   * limit raised to two. Off by default -- it changes how the Deck starts, so it only happens
   * when the person turns it on. See `apply_ollama_local_autostart` (main.py).
   */
  ollama_local_autostart: boolean;
  /** When false, Strategy ```bonsai-spoiler``` blocks render as visible text (no tap-to-reveal). Default on. */
  strategy_spoiler_masking_enabled: boolean;
  /** When true, spoiler blocks start expanded after the user consented on that Ask (still collapsible). */
  strategy_spoiler_auto_reveal_after_consent: boolean;
  /** When true, show the translucent on-screen ingest debug HUD (Developer tab opt-in). */
  show_onscreen_debug_hud: boolean;
  /**
   * QA only: force every eligible preset-carousel slot to a session RAG chip instead of rolling
   * `SESSION_RAG_CHIP_PROBABILITY`. Makes a QA run deterministic; not a user feature.
   */
  dev_force_session_rag_chips: boolean;
  /**
   * Developer-tab switch: warm the default Ask model into memory at plugin boot so the first
   * question does not pay the cold-load cost. Off by default; the backend only ever warms a
   * model of 3B parameters or under and skips silently when memory is tight.
   */
  dev_preload_ask_model: boolean;
  /** Which tab a reopen lands on — the three stops of `TabResumeMode`, behind one Developer-tab control. */
  tab_resume_mode: TabResumeMode;
  /**
   * Developer-tab switch: a folded tab's sections open and close as the D-pad walks through them
   * (folded-tabs/autoFold.ts). Off by default.
   */
  sections_open_as_you_walk: boolean;
  /** Settings switch: offer a notice after each Steam screenshot. Off by default; needs screenshot access. */
  screenshot_notice_enabled: boolean;
  /** Labeled ``host:port`` presets for quick Connection switching (max 4). */
  named_ollama_hosts: NamedOllamaHost[];
  dev_frozen_test_chips: string[];
  /** Local whisper.cpp model for voice Ask (base.en default: it keeps up on the Deck and repeats fewer words than tiny.en). */
  voice_stt_model: VoiceSttModelId;
  /** When true, inject retrieved offline strategy/compat cards into Strategy/troubleshooting Asks. */
  use_local_knowledge_base: boolean;
  /**
   * When false, knowledge retrieval runs keyword-only — no query embedding, no vector fusion.
   * Defaults on; the off state is a diagnosis aid, not a way to disable the knowledge base.
   */
  rag_hybrid_retrieval_enabled: boolean;
  /** Absolute path to installed corpus directory (contains corpus.db). */
  rag_corpus_path: string;
  /** Installed corpus manifest version string. */
  rag_corpus_version: string;
};

/**
 * The screen's name for a saved name: every underscore followed by a letter or a digit is dropped
 * and that character is made a capital (`latency_warning_seconds` becomes `latencyWarningSeconds`).
 * The same rule as `screenNameOf` in settingsPayload.ts, which applies it while the program runs.
 */
type CamelCase<S extends string> = S extends `${infer Head}_${infer Tail}`
  ? `${Head}${Capitalize<CamelCase<Tail>>}`
  : S;

/**
 * Fields mirrored from React state / hook before `save_settings` RPC: every field of
 * `BonsaiSettings` under its screen name, with the type it has there. Nothing is written by hand
 * here. A field added to `BonsaiSettings` appears in this type at once.
 */
export type BonsaiSettingsSnapshotInput = {
  [K in keyof BonsaiSettings as CamelCase<K & string>]: BonsaiSettings[K];
};

export type AppliedResultLike = {
  tdp_watts: number | null;
  gpu_clock_mhz: number | null;
  errors: string[];
};

export const DEFAULT_LATENCY_WARNING_SECONDS = 60;
export const DEFAULT_REQUEST_TIMEOUT_SECONDS = 180;
export const MIN_LATENCY_WARNING_SECONDS = 5;
export const MAX_LATENCY_WARNING_SECONDS = 300;
export const MIN_REQUEST_TIMEOUT_SECONDS = 10;
export const MAX_REQUEST_TIMEOUT_SECONDS = 600;
export const LATENCY_WARNING_STEP_SECONDS = 5;
export const REQUEST_TIMEOUT_STEP_SECONDS = 10;
export const DEFAULT_UNIFIED_INPUT_PERSISTENCE_MODE: UnifiedInputPersistenceMode = "no_persist";
export const DEFAULT_CHAT_TEXT_SIZE: ChatTextSize = "normal";
export const CHAT_TEXT_SIZE_OPTIONS: ChatTextSize[] = ["tiny", "small", "normal", "large"];
export const DEFAULT_SPOILER_TIER: SpoilerTier = "default";
/** In the order the row draws them: Hide more, Default, Hide less. */
export const SPOILER_TIER_OPTIONS: SpoilerTier[] = ["strict", "default", "open"];
export const SCREENSHOT_ATTACHMENT_PRESET_OPTIONS: ScreenshotAttachmentPreset[] = ["low", "mid", "max"];
export const DEFAULT_SCREENSHOT_ATTACHMENT_PRESET: ScreenshotAttachmentPreset = "low";
/** A fresh install resumes the tab you left. */
export const DEFAULT_TAB_RESUME_MODE: TabResumeMode = "resume";
export const TAB_RESUME_MODE_OPTIONS: TabResumeMode[] = ["always_main", "resume", "resume_recent"];
/**
 * How long `resume_recent` keeps the tab you left. Long enough to cover popping out of the QAM to check something
 * mid-task, short enough that tomorrow's first open is a fresh start on Main.
 */
export const TAB_RESUME_RECENT_WINDOW_MS = 5 * 60 * 1000;
export const ANSWER_CONTROL_OPTIONS: AnswerControl[] = ["auto", "quick", "deep"];
export const TUNE_MODE_OPTIONS: TuneMode[] = ["auto", "speed", "strategy", "expert"];
export const TUNE_LENGTH_OPTIONS: TuneLength[] = ["auto", "terse", "balanced", "detailed"];
export const TUNE_THINKING_OPTIONS: TuneThinking[] = ["auto", "off", "low", "medium", "high"];
export const SUGGESTION_CHIPS_OPTIONS: SuggestionChips[] = ["two", "one", "off"];
export const MAX_NAMED_OLLAMA_HOSTS = 4;

/** Mirrors `MAX_FROZEN_TEST_CHIPS` / `FROZEN_TEST_CHIP_MAX_LEN` in `settings_service.py`. */
export const MAX_FROZEN_TEST_CHIPS = 12;
export const FROZEN_TEST_CHIP_MAX_LEN = 160;
export const DEFAULT_DESKTOP_APP_LOG_LEVEL: DesktopAppLogLevel = "off";
export const DESKTOP_APP_LOG_LEVEL_OPTIONS: DesktopAppLogLevel[] = ["off", "default", "verbose"];
/** Fixed host:port for on-device Ollama (matches `refactor_helpers.DEFAULT_OLLAMA_*`). */
export const OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP = "127.0.0.1:11434";
export const DEFAULT_ASK_MODE: AskModeChoice = "speed";
export const DEFAULT_STRATEGY_SPOILER_MASKING_ENABLED = true;

export const DEFAULT_CAPABILITIES: BonsaiCapabilities = {
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
};

export const DEFAULT_VOICE_STT_MODEL: VoiceSttModelId = "base.en";
export const VOICE_STT_MODEL_OPTIONS: VoiceSttModelId[] = ["tiny.en", "base.en"];

export const DEFAULT_AI_CHARACTER_PRESET_ID = "";
export const DEFAULT_AI_CHARACTER_CUSTOM_TEXT = "";
export { DEFAULT_AI_CHARACTER_ACCENT_INTENSITY };


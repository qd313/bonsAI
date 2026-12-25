/**
 * Title: Shared props and a ring reader for the focus-ring tests
 *
 * Purpose: The two ring tests (SettingsDeveloperWrappedRing, SettingsDeveloperLeftoverRing) both
 *          render the real Settings and Developer tabs and read back a computed outline. This holds
 *          the props those tabs need and the one function that puts Steam's focus class on a single
 *          element, so the two tests do not each carry a copy.
 * Used for: The focus-ring tests under src/components, and the folded tabs' D-pad tests (the Ollama tab's walk
 *           and its lost-focus test, plan 97).
 * Does not: Render anything or assert anything itself.
 */
import type { DeveloperTabProps } from "../features/developer/DeveloperTab";
import type { SettingsTabProps } from "../features/settings/SettingsTab";
import { englishUiString } from "../shared/i18n/catalog";
import type { OllamaTabProps } from "../features/ai-connection/OllamaTab";

export function settingsProps(): SettingsTabProps {
  return {
    screenshotAttachmentPreset: "mid",
    setScreenshotAttachmentPreset: () => {},
    unifiedInputPersistenceMode: "persist_all",
    setUnifiedInputPersistenceMode: () => {},
    chatTextSizeSetting: { value: "normal", set: () => {} },
    spoilerTierSetting: { value: "default", set: () => {} },
    aiCharacterEnabled: true,
    setAiCharacterEnabled: () => {},
    aiCharacterRandom: false,
    aiCharacterPresetId: "",
    aiCharacterCustomText: "",
    aiCharacterAccentIntensity: "balanced",
    setAiCharacterAccentIntensity: () => {},
    showDeveloperTab: false,
    setShowDeveloperTab: () => {},
    strategySpoilerMaskingEnabled: true,
    setStrategySpoilerMaskingEnabled: () => {},
    suggestionChipsSetting: { value: "two", set: () => {} },
    voiceSttModel: "tiny.en",
    setVoiceSttModel: () => {},
    microphoneAccessEnabled: false,
    onOpenCharacterPicker: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
    onResetSession: () => {},
    onClearAllPluginData: () => {},
    movedSections: {
      permissions: {
        capabilities: {
          filesystem_write: false,
          media_library_access: false,
          steam_logs_read: false,
          microphone_access: false,
          internet_downloads: false,
        },
        setCapabilities: () => {},
        kidsLockActive: false,
      },
      about: {
        replyLanguage: "follow_system",
        onReplyLanguageChange: () => {},
        effectiveLang: "en",
        steamClientLanguageLabel: "English",
        t: englishUiString,
      },
    },
  };
}

export function developerProps(): DeveloperTabProps {
  return {
    capturedErrors: [],
    onClearErrors: () => {},
    desktopDebugNoteAutoSave: false,
    setDesktopDebugNoteAutoSave: () => {},
    desktopAskVerboseLogging: false,
    setDesktopAskVerboseLogging: () => {},
    desktopAppLogLevel: "default",
    setDesktopAppLogLevel: () => {},
    filesystemWrite: false,
    showOnscreenDebugHud: false,
    setShowOnscreenDebugHud: () => {},
    devForceSessionRagChips: false,
    setDevForceSessionRagChips: () => {},
    devPreloadAskModel: false,
    setDevPreloadAskModel: () => {},
    devFrozenTestChips: [],
    setDevFrozenTestChips: () => {},
    ragHybridRetrievalEnabled: false,
    setRagHybridRetrievalEnabled: () => {},
    tabResumeMode: "resume",
    setTabResumeMode: () => {},
    tuning: {
      tuneMode: "auto",
      setTuneMode: () => {},
      tuneLength: "auto",
      setTuneLength: () => {},
      tuneThinking: "auto",
      setTuneThinking: () => {},
    },
  };
}

/** The Ollama tab's props for the D-pad tests: AI on this Deck, the knowledge base on, nothing running. */
export function ollamaProps(): OllamaTabProps {
  return {
    ollamaIp: "",
    effectiveOllamaPcIp: "127.0.0.1",
    onOllamaIpChange: (() => {}),
    onPersistOllamaIp: (() => {}),
    ollamaLocalOnDeck: true,
    setOllamaLocalOnDeck: (() => {}),
    ollamaLocalAutostart: true,
    setOllamaLocalAutostart: (() => {}),
    namedOllamaHosts: [],
    setNamedOllamaHosts: (() => {}),
    onBeforeDeckyModal: (() => {}),
    onCompleteDeckyModalClose: (close) => close(),
    onOpenOllamaModelsHub: (() => {}),
    latencyWarningSeconds: 60,
    requestTimeoutSeconds: 180,
    latencyTimeoutsCustomEnabled: false,
    setLatencyTimeoutsCustomEnabled: (() => {}),
    setLatencyWarningSeconds: (() => {}),
    setRequestTimeoutSeconds: (() => {}),
    ollamaKeepAlive: "5m",
    setOllamaKeepAlive: (() => {}),
    modelPolicyTier: "open_source_only",
    useLocalKnowledgeBase: true,
    setUseLocalKnowledgeBase: (() => {}),
    ragCorpusVersion: "",
  };
}

/** Put Steam's focus class on `only` (and nowhere else in `all`), read each element's outline. */
export function outlines(all: HTMLElement[], only: HTMLElement | null): string[] {
  for (const el of all) el.classList.toggle("gpfocus", el === only);
  const out = all.map((el) => getComputedStyle(el).outline);
  for (const el of all) el.classList.remove("gpfocus");
  return out;
}

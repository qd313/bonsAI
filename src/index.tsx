/**
 * Title: Plugin root
 *
 * Purpose: The file Decky loads to build bonsAI's whole panel — the one a
 * person opens from the Quick Access Menu. `definePlugin()` at the very
 * bottom hands Decky the plugin's name, icon, and its whole React tree;
 * everything above that builds the tree. `Content` is that tree: it wires
 * together every setting and every tab — Main, Ollama, Settings,
 * Permissions, Developer, About — and the many hooks each one needs, then
 * draws the tab strip and whichever tab is open.
 *
 *     Decky Quick Access Menu
 *          │ opens the panel
 *          ▼
 *     definePlugin()  ──►  { content: <Root/> }
 *          │
 *          ▼
 *     <Root>  (an error boundary — a crash in one tab does not take the
 *              whole panel down silently)
 *          │
 *          ▼
 *     <Content>
 *          │
 *          ├─ usePluginSettings() and friends: load settings, watch for
 *          │    changes, and save them back
 *          ├─ useBonsaiAskOrchestration(): the whole Ask flow — see its own
 *          │    header for how a question travels from press to answer
 *          ├─ useChatSlots(), useIntentPacks(), useKidsLock(), and a dozen
 *          │    more: one hook per self-contained piece of behavior
 *          │
 *          ▼
 *     one useXxxTabPayload() per tab, each turning the state above into the
 *     exact props that tab's components need
 *          │
 *          ▼
 *     <Tabs> draws the tab strip and whichever tab's props are on screen
 *
 * Used for: mounted once by Decky when the panel opens.
 *
 * Solves: One composition root, so the plugin's actual behavior — settings,
 * the Ask flow, chat slots, and the rest — lives in hooks and feature files
 * instead of being written inline in the file Decky happens to load first.
 *
 * Does not: Run the Ask flow itself — useBonsaiAskOrchestration does that,
 * and this file only wires its returned state into the Main tab's props.
 * Does not talk to the backend for anything routine either; the handful of
 * direct calls left here (clearing all plugin data, for instance) are the
 * ones too one-off to belong in any more specific hook. See main.py for the
 * backend side of everything this file wires up.
 *
 * Split note (plan 65): the empty starting snapshot moved to
 * features/plugin-shell/initialSessionSnapshot.ts; the two "clear the session" /
 * "clear everything" actions moved to features/plugin-shell/useSessionResetActions.tsx; the
 * post-remount session restore moved to
 * features/plugin-shell/useSessionRestoreAfterRemount.ts; the chat-slot activity refs moved to
 * features/plugin-shell/useChatSlotActivityState.ts; the accent and Text size scope style moved to
 * features/plugin-shell/useBonsaiScopeStyle.ts; voice input plus its Ask glue moved to
 * features/voice/useVoiceAskWithReadAloud.ts; the two Developer-tab actions moved to
 * features/plugin-shell/useDeveloperToolActions.ts; the slow-warning timer and the unified-input
 * persistence effects moved to features/plugin-shell/useUnifiedInputBehaviors.ts; the two
 * leave-the-panel navigation actions (and the SteamUrlApi type) moved to
 * features/plugin-shell/useExternalNavigationActions.ts; the desktop-log prefs, captured
 * frontend errors, and the tab-open log line moved to
 * features/plugin-shell/useAppLogPrefsAndCapturedErrors.ts; the two small settings-driven guard
 * effects moved to features/plugin-shell/useTabAndModeGuardEffects.ts.
 *
 * How it works:
 * 1. Load every hook Content depends on: settings, the one-time disclaimer
 *    and local-AI warning pop-ups, kids-lock, chat slots, intent
 *    packs, voice input, and, centrally, useBonsaiAskOrchestration for the
 *    whole Ask flow.
 * 2. Track the handful of pieces of state that belong to Content itself
 *    rather than to any one hook: which tab is open, which chat slot is
 *    currently generating an answer, and a few refs used to survive a
 *    re-render or a remount without losing track of an in-flight question.
 * 3. Wire up session survival: a function that takes a copy of the whole
 *    screen, detailed enough to rebuild it, for when the panel closes and
 *    reopens mid-question — and, the deliberate opposite of that,
 *    resetPluginSession and onClearAllPluginData, the two ways a session can
 *    be thrown away on purpose.
 * 4. Build one useXxxTabPayload() call per tab — useSearchTabPayload,
 *    useMainTabPayload, useSettingsTabPayload, useOllamaTabPayload,
 *    usePermissionsTabPayload, useDeveloperTabPayload, useAboutTabPayload — each one turning the state
 *    gathered above into exactly the props that tab's own components need.
 * 5. Assemble deckyTabs, the list Steam's own Tabs component draws from, and
 *    render the tab strip above it.
 * 6. definePlugin(), at the very end, is the actual handoff to Decky: the
 *    plugin's name, its title (ChatTitleView: the chat's name on the Main
 *    tab, plan 84) and icon, and content: <Root />.
 *
 * Gotchas:
 * - The order these hooks are declared in matters. Several are declared
 *   after another one specifically because they need a value or a setter
 *   that earlier hook produced — useChatSlots, for instance, needs the Ask
 *   flow's own thread setters. Reordering risks a hook reading a ref that
 *   has not been filled in yet.
 * - Several refs exist purely so a stable callback can read a later render's
 *   value without changing identity itself on every render. Passing a
 *   freshly created function directly instead of going through a ref was
 *   measured, in one case documented inline, to re-arm an effect on every
 *   render and produce an update loop.
 */
import React, { useCallback, useState, useMemo, useEffect, useLayoutEffect, useRef } from "react";
import { definePlugin, useQuickAccessVisible } from "@decky/api";
import { Tabs } from "@decky/ui";

import { buildInitialSessionSnapshot } from "./features/plugin-shell/initialSessionSnapshot";
import { DEFAULT_LATENCY_WARNING_SECONDS } from "./features/settings/bonsaiSettingsSchema";
import { setFrozenTestChips } from "./features/preset-carousel/presets";
import { BonsaiPluginShell } from "./features/plugin-shell/BonsaiPluginShell";
import { BonsaiDebugOverlay } from "./features/developer/BonsaiDebugOverlay";
import { activeOllamaRoutingTag } from "./features/models/activeOllamaRoutingTag";
import { appendAppDesktopLogWithPrefs } from "./features/developer/appDesktopLog";
import {
  getPluginDataClearedGeneration,
  peekBonsaiSessionPendingRestore,
  type BonsaiSessionSurvivalSnapshot,
} from "./features/plugin-shell/bonsaiSessionSurvival";
import {
  consumePendingFocusMainTab,
  useBonsaiPanelVisibility,
  useReplySurfaceVisibility,
} from "./features/answer/notices/bonsaiReplySurface";
import {
  BonsaiSvgIcon,
} from "./shared/icons/icons";
import { useUnifiedInputSurface } from "./features/ask/bar/useUnifiedInputSurface";
import { PluginErrorBoundary } from "./features/plugin-shell/PluginErrorBoundary";
import { startGameSessionWatch } from "./features/ai-connection/gameSessionWatch";
import { startKidsLockReport } from "./features/permissions/kidsLockAtLoad";
import { startScreenshotNoticeWatch } from "./features/media/screenshotNoticeWatch";
import { DECKY_TAB_TITLES, type BonsaiTabId } from "./features/plugin-shell/tabTitles";
import { TabIndicatorBar } from "./features/plugin-shell/TabIndicatorBar";
import { HiddenTabHeaderTrap } from "./features/plugin-shell/useHiddenTabHeaderTrap";
import { SteamTabRowGuard } from "./features/plugin-shell/useSteamTabRowGuard";
import { TabBodyFocusRoot } from "./features/plugin-shell/TabBodyFocusRoot";
import { takeNavFocus } from "./shared/dpad/navFocusRegistry";
import { loadSavedSearchQuery, persistSearchQuery, saveIp } from "./features/plugin-shell/pluginStorage";
import { saveSettingsNowOrPatch } from "./features/ai-connection/first-run/saveSettingsNowOrPatch";
import { useOllamaConnectionState } from "./features/ai-connection/useOllamaConnectionState";
import { useDeveloperTabPayload } from "./features/plugin-shell/tabs/useDeveloperTabPayload";
import { useAboutTabPayload } from "./features/plugin-shell/tabs/useAboutTabPayload";
import { useSearchTabPayload } from "./features/plugin-shell/tabs/useSearchTabPayload";
import { usePermissionsTabPayload } from "./features/plugin-shell/tabs/usePermissionsTabPayload";
import { useSettingsTabPayload } from "./features/plugin-shell/tabs/useSettingsTabPayload";
import { useOllamaTabPayload } from "./features/plugin-shell/tabs/useOllamaTabPayload";
import { useMainTabPayload } from "./features/plugin-shell/tabs/useMainTabPayload";
import { useQamPanelHeightGuard } from "./features/plugin-shell/useQamPanelHeightGuard";
import { useQamPanelSideBleed } from "./features/plugin-shell/useQamPanelSideBleed";
import { useTabStripBodyOffset } from "./features/plugin-shell/useTabStripBodyOffset";
import { usePluginSettings } from "./features/settings/usePluginSettings";
import { useReplyLanguage } from "./shared/i18n/useReplyLanguage";
import { useIntentPacks } from "./features/search-tab/useIntentPacks";
import { useScreenshotBrowser } from "./features/media/useScreenshotBrowser";
import { useSteamSettingsSearch } from "./features/search-tab/useSteamSettingsSearch";
import { useBonsaiPluginShell } from "./features/plugin-shell/useBonsaiPluginShell";
import { usePermissionJump } from "./features/permissions/usePermissionJump";
import { effectiveCapabilities, useKidsLock } from "./features/permissions/useKidsLock";
import { publishScreenshotNoticeLock } from "./features/settings/screenshotNoticeSignal";
import { useDownloadPermissionBridge } from "./features/downloads/downloadNotice";
import { useVoiceAskWithReadAloud } from "./features/voice/useVoiceAskWithReadAloud";
import { useDeveloperToolActions } from "./features/developer/useDeveloperToolActions";
import { useSlowResponseWarningTimer, useUnifiedInputPersistence } from "./features/ask/bar/useUnifiedInputBehaviors";
import { useOllamaModelsHubModal } from "./features/models/useOllamaModelsHubModal";
import { useCharacterPickerModal } from "./features/characters/useCharacterPickerModal";
import { desktopNoteExchangeFor, useDesktopNoteSaveModal } from "./features/user-notes/useDesktopNoteSaveModal";
import { usePluginHelpModal } from "./features/about/usePluginHelpModal";
import { useBonsaiAskOrchestration } from "./features/ask/flow/useBonsaiAskOrchestration";
import { chipModeHandler } from "./features/ask/auto/effectiveAskMode";
import { useChatSlots } from "./features/chats/slots/useChatSlots";
import { useAskAtChatLimit } from "./features/chats/slots/useAskAtChatLimit";
import { useDisclaimerAndLocalRuntimeGates } from "./features/plugin-shell/useDisclaimerAndLocalRuntimeGates";
import { useSessionResetActions } from "./features/settings/useSessionResetActions";
import { useSessionRestoreAfterRemount } from "./features/plugin-shell/useSessionRestoreAfterRemount";
import { useChatSlotActivityState } from "./features/chats/slots/useChatSlotActivityState";
import { useBonsaiScopeStyle } from "./features/plugin-shell/useBonsaiScopeStyle";
import { withTextScale } from "./shared/text-size/chatTextSize";
import { usePublishTextScale } from "./shared/text-size/usePublishTextScale";
import { useExternalNavigationActions } from "./features/plugin-shell/useExternalNavigationActions";
import { useAppLogPrefsAndCapturedErrors } from "./features/developer/useAppLogPrefsAndCapturedErrors";
import { useTabAndModeGuardEffects } from "./features/plugin-shell/useTabAndModeGuardEffects";
import { ChatTitleView } from "./features/chats/title/ChatTitleView";
import { setChatTitleLitColor } from "./features/chats/title/chatTitleStore";
import { tabBarExitDownFor, useTopStripTabBar } from "./features/chats/title/useTopStripTabBar";
import { JobBar } from "./features/downloads/JobBar";

/*
 * In: nothing — no props. Every value Content needs, it reads from settings,
 * from Router.MainRunningApp, or from its own hooks.
 * Out: the whole panel's JSX, as drawn in the file header above.
 * What can go wrong: heavy logic lives in the hooks under src/hooks/
 * (`usePluginSettings`, `useBackgroundGameAi`, `useDisclaimerAndLocalRuntimeGates`,
 * `useBonsaiAskOrchestration`, `useCapturedFrontendErrors`) and the feature
 * modules under src/features/, on purpose, so a fault in one of them is a
 * fault in a small, separately readable file rather than in this one — and
 * Root wraps this whole component in an error boundary, so a fault that does
 * happen here shows a recoverable error instead of a blank panel.
 *
 * See the file header's How it works for the full step order; in short:
 * 1. Load every hook this component depends on.
 * 2. Track the state that belongs to Content itself.
 * 3. Wire up session survival, and the two ways to deliberately throw one
 *    away.
 * 4. Build one useXxxTabPayload() call per tab.
 * 5. Assemble the tab list and render the tab strip.
 * 6. (Outside this function) definePlugin() hands the finished tree to
 *    Decky.
 */
const Content: React.FC = () => {
  const sessionSnapshotRef = useRef<() => BonsaiSessionSurvivalSnapshot>(buildInitialSessionSnapshot);

  const {
    activeSlotIdRef,
    generatingSlotId,
    onGeneratingSlotChange,
    isSlotGenerating,
    unreadSlotIds,
    setUnreadSlotIds,
    reloadSlotTranscriptRef,
    ensureActiveSlotForAskRef,
  } = useChatSlotActivityState();

  const {
    currentTab,
    setCurrentTab,
    characterPickerReturnTabRef,
    finalizeShowModalAndRestoreActiveTab,
    onCompleteDeckyModalClose,
    captureSessionBeforeModal,
    onTabsShowTab,
    selectTab,
  } = useBonsaiPluginShell({
    getSessionSnapshot: () => sessionSnapshotRef.current(),
  });

  const quickAccessVisible = useQuickAccessVisible();

  useReplySurfaceVisibility(quickAccessVisible && currentTab === "main");
  useBonsaiPanelVisibility(quickAccessVisible); // no screenshot notice while the panel shows (plan 110d d4-A)

  useLayoutEffect(() => {
    if (consumePendingFocusMainTab()) {
      setCurrentTab("main");
    }
  }, [setCurrentTab]);

  const pendingSessionRestoreFinalizeRef = useRef(false);
  /* Ten chats and none open: the Ask asks which chat to delete first (useAskAtChatLimit, filled in below). */
  const holdAskAtChatLimitRef = useRef<((question: string, opts?: { threadQuestionDisplay?: string }) => boolean) | null>(null);
  const pluginDataClearSeenRef = useRef(getPluginDataClearedGeneration());

  // --- Unified input/search state ---
  const [unifiedInput, setUnifiedInput] = useState(() => {
    const snap = peekBonsaiSessionPendingRestore();
    if (snap?.unifiedInput != null) return snap.unifiedInput;
    return loadSavedSearchQuery();
  });
  const [isUnifiedInputFocused, setIsUnifiedInputFocused] = useState(false);
  const [navigationMessage, setNavigationMessage] = useState(
    () => peekBonsaiSessionPendingRestore()?.navigationMessage ?? ""
  );
  const {
    bonsaiScopeRef,
    unifiedInputHostRef,
    unifiedInputFieldLayerRef,
    unifiedInputMeasureRef,
    askBarHostRef,
    unifiedInputSurfacePx,
    usesNativeMultilineField,
  } = useUnifiedInputSurface(currentTab, unifiedInput);

  const {
    pluginHelpDismissed,
    openPluginHelpModal,
    restorePluginHelpDismissed,
    resetPluginHelpDismissed,
  } = usePluginHelpModal({
    currentTab,
    captureSessionBeforeModal,
    finalizeShowModalAndRestoreActiveTab,
    returnTabRef: characterPickerReturnTabRef,
  });

  const attachActionHostRef = useRef<HTMLDivElement>(null);

  const {
    latencyWarningSeconds,
    requestTimeoutSeconds,
    latencyTimeoutsCustomEnabled,
    unifiedInputPersistenceMode,
    chatTextSize,
    setChatTextSize,
    spoilerTier,
    setSpoilerTier,
    screenshotAttachmentPreset,
    desktopDebugNoteAutoSave,
    desktopAskVerboseLogging,
    capabilities,
    setCapabilities,
    aiCharacterEnabled,
    aiCharacterRandom,
    aiCharacterPresetId,
    aiCharacterCustomText,
    aiCharacterAccentIntensity,
    setAiCharacterEnabled,
    setAiCharacterRandom,
    setAiCharacterPresetId,
    setAiCharacterCustomText,
    setAiCharacterAccentIntensity,
    setLatencyWarningSeconds,
    setRequestTimeoutSeconds,
    setLatencyTimeoutsCustomEnabled,
    setUnifiedInputPersistenceMode,
    setScreenshotAttachmentPreset,
    setDesktopDebugNoteAutoSave,
    setDesktopAskVerboseLogging,
    desktopAppLogLevel,
    setDesktopAppLogLevel,
    presetSingleChip,
    setPresetSingleChip,
    askMode,
    setAskMode,
    ollamaKeepAlive,
    setOllamaKeepAlive,
    replyVerbosity,
    setReplyVerbosity,
    askThinkEffort,
    setAskThinkEffort,
    replyLanguage,
    setReplyLanguage,
    showDeveloperTab,
    setShowDeveloperTab,
    modelPolicyTier,
    setModelPolicyTier,
    modelPolicyNonFossUnlocked,
    setModelPolicyNonFossUnlocked,
    modelAllowHighVramFallbacks,
    setModelAllowHighVramFallbacks,
    textModelRoutingOrder,
    visionModelRoutingOrder,
    ollamaLocalOnDeck,
    setOllamaLocalOnDeck,
    ollamaLocalAutostart,
    setOllamaLocalAutostart,
    strategySpoilerMaskingEnabled,
    setStrategySpoilerMaskingEnabled,
    strategySpoilerAutoRevealAfterConsent,
    showOnscreenDebugHud,
    devForceSessionRagChips,
    devPreloadAskModel,
    devFrozenTestChips,
    setShowOnscreenDebugHud,
    setDevForceSessionRagChips,
    setDevPreloadAskModel,
    setDevFrozenTestChips,
    tabResumeMode,
    setTabResumeMode,
    namedOllamaHosts,
    setNamedOllamaHosts,
    voiceSttModel,
    setVoiceSttModel,
    useLocalKnowledgeBase,
    setUseLocalKnowledgeBase,
    ragHybridRetrievalEnabled,
    setRagHybridRetrievalEnabled,
    ragCorpusVersion,
    settingsLoaded,
    settingsFirstRun,
    hydrateFromSettings,
    pauseDebouncedSettingsSave,
    buildChangedSettingsPayload,
    persistChangedSettingsNow,
    syncSettingsFromDisk,
    settingsSnapshot,
  } = usePluginSettings();

  // Frozen QA chips live in a module-level register in `presets.ts` because the sampler is called
  // from several places that have no access to settings. Syncing it here keeps settings the single
  // source of truth: change the list on disk (or clear it in the Developer tab) and the carousel
  // follows on the next render, with no rebuild.
  useEffect(() => {
    setFrozenTestChips(devFrozenTestChips);
  }, [devFrozenTestChips]);

  const kidsLockActive = useKidsLock();
  // The Settings switch for the screenshot notice greys and reads off while the lock is on (screenshotNoticeSignal.ts).
  useEffect(() => publishScreenshotNoticeLock(kidsLockActive), [kidsLockActive]);
  const gatedCapabilities = useMemo(
    () => effectiveCapabilities(capabilities, kidsLockActive),
    [capabilities, kidsLockActive]
  );
  // The notice before every download reads the permission, and turns it on, through this.
  useDownloadPermissionBridge({
    enabled: gatedCapabilities.internet_downloads,
    kidsLockActive,
    capabilities,
    setCapabilities,
    onBeforeDeckyModal: captureSessionBeforeModal,
    onCompleteDeckyModalClose: finalizeShowModalAndRestoreActiveTab,
  });

  const { effectiveLang, steamClientLanguageLabel, t: uiT } = useReplyLanguage(replyLanguage);

  const isAskingRef = useRef(false);
  const {
    screenshotBrowserHostRef,
    isScreenshotBrowserOpen,
    mediaError,
    recentScreenshots,
    isLoadingRecentScreenshots,
    isCapturingScreenshot,
    selectedAttachment,
    setSelectedAttachment,
    loadRecentScreenshots,
    onTakeScreenshot,
    onOpenScreenshotBrowser,
    onCloseScreenshotBrowser,
    onSelectRecentScreenshot,
    restoreScreenshotBrowserSnapshot,
  } = useScreenshotBrowser({
    getIsAsking: () => isAskingRef.current,
    mediaLibraryAccess: gatedCapabilities.media_library_access,
    filesystemWrite: gatedCapabilities.filesystem_write,
  });

  useQamPanelHeightGuard(bonsaiScopeRef);
  useQamPanelSideBleed(bonsaiScopeRef);
  useTabStripBodyOffset(bonsaiScopeRef);

  const intentPacks = useIntentPacks();

  const { onSettingClick } = useSteamSettingsSearch({ setNavigationMessage });

  const { appLogPrefs, capturedErrors, setCapturedErrors } = useAppLogPrefsAndCapturedErrors({
    desktopAppLogLevel,
    filesystemWrite: gatedCapabilities.filesystem_write,
    currentTab,
    settingsLoaded,
  });

  // --- Connection / host state (Ask + poll state: ``useBonsaiAskOrchestration``) ---
  const {
    ollamaIp,
    setOllamaIp,
    effectiveOllamaPcIp,
    persistOllamaIpIfRoutingToLan,
    lastConnectionStatus,
    setLastConnectionStatus,
    ollamaTabResetKey,
    resetOllamaTab,
  } = useOllamaConnectionState({ ollamaLocalOnDeck });

  const {
    ollamaResponse,
    ollamaContext,
    lastExchange,
    strategyGuideBranches,
    strategyChecklist,
    modelPolicyDisclosure,
    presetCarouselInject,
    shortcutSetupVariant,
    suggestedPrompts,
    showSlowWarning,
    setShowSlowWarning,
    elapsedSeconds,
    lastTransparency,
    thinkingSummary,
    liveReasoning,
    kbAttachedNotes,
    lastRequestId,
    askThreadCollapsed,
    expandedTurnKey,
    onTurnActivate,
    askThreadDisplayQuestion,
    isAsking,
    askStopped,
    isForeignPendingAsk,
    isStreamingPreview,
    isStreamSettling,
    streamDisplayText,
    lastApplied,
    clearUnifiedInput,
    onCancelAsk,
    onAskOllama,
    onRetryLastResponse,
    onReplyFeedback,
    onReplyMicroAction,
    liveReplyFeedbackRating,
    liveReplyChipUsed,
    liveReplyChipError,
    onStrategyBranchPick,
    onStrategyChecklistToggle,
    resetAskSessionSlice,
    resetLiveAskPresentation,
    restoreLastExchangeFromSavedChat,
    setStrategyGuideBranches,
    reseedSuggestedPrompts,
    restoreSessionSnapshot,
    setAskThreadCollapsed,
    setAskThreadDisplayQuestion,
    setExpandedTurnKey,
  } = useBonsaiAskOrchestration({
    desktopDebugNoteAutoSave,
    filesystemWrite: gatedCapabilities.filesystem_write,
    strategySpoilerMaskingEnabled,
    askMode,
    unifiedInput,
    setUnifiedInput,
    unifiedInputPersistenceMode,
    effectiveOllamaPcIp,
    selectedAttachment,
    setSelectedAttachment,
    syncSettingsFromDisk,
    unifiedInputFieldLayerRef,
    unifiedInputHostRef,
    setNavigationMessage,
    saveIp: persistOllamaIpIfRoutingToLan,
    onExternalFailure: (source, message, detail) => {
      appendAppDesktopLogWithPrefs(appLogPrefs, "verbose", "external.failure", message, {
        source,
        ...detail,
      });
    },
    aiCharacterEnabled,
    aiCharacterPresetId,
    useLocalKnowledgeBase,
    settingsLoaded,
    devForceSessionRagChips,
    activeSlotIdRef,
    ensureActiveSlotForAsk: (question) =>
      ensureActiveSlotForAskRef.current?.(question) ?? Promise.resolve(null),
    holdAskAtChatLimit: (question, opts) => holdAskAtChatLimitRef.current?.(question, opts) ?? false,
    onSlotTurnsChanged: () => {
      void reloadSlotTranscriptRef.current?.();
    },
    onGeneratingSlotChange,
    onSlotAnswerFinished: (slotId) => {
      setUnreadSlotIds((prev) => {
        if (prev.has(slotId)) return prev;
        const next = new Set(prev);
        next.add(slotId);
        return next;
      });
    },
  });

  const chatSlots = useChatSlots({
    activeSlotIdRef,
    initialActiveSlotId: activeSlotIdRef.current,
    setAskThreadCollapsed,
    setAskThreadDisplayQuestion,
    setExpandedTurnKey,
    resetLiveAskPresentation,
    restoreLastExchange: restoreLastExchangeFromSavedChat,
    isSlotGenerating,
    isAskInFlight: () => isAskingRef.current,
    ollamaPcIp: effectiveOllamaPcIp,
  });
  reloadSlotTranscriptRef.current = chatSlots.reloadActiveSlotTranscript;
  ensureActiveSlotForAskRef.current = chatSlots.ensureActiveSlotForAsk;
  holdAskAtChatLimitRef.current = useAskAtChatLimit({
    summaries: chatSlots.summaries,
    activeSlotIdRef,
    createSlot: chatSlots.createSlot,
    deleteSlot: chatSlots.deleteSlot,
    ask: onAskOllama,
    onBeforeNestedDeckyModal: captureSessionBeforeModal,
    onCompleteNestedDeckyModalClose: finalizeShowModalAndRestoreActiveTab,
  });

  useEffect(() => {
    void chatSlots.refreshSummaries();
  }, [chatSlots.refreshSummaries]);

  /* Arriving at a slot is what marks it read. */
  useEffect(() => {
    const id = chatSlots.activeSlotId;
    if (!id) return;
    setUnreadSlotIds((prev) => {
      if (!prev.has(id)) return prev;
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
  }, [chatSlots.activeSlotId]);

  isAskingRef.current = isAsking;

  useSessionRestoreAfterRemount({
    pluginDataClearSeenRef,
    pendingSessionRestoreFinalizeRef,
    activeSlotIdRef,
    chatSlots,
    setCurrentTab,
    setUnifiedInput,
    setNavigationMessage,
    restoreScreenshotBrowserSnapshot,
    restorePluginHelpDismissed,
    setOllamaIp,
    hydrateFromSettings,
    restoreSessionSnapshot,
  });

  const effectiveLatencyWarningSeconds = useMemo(
    () => (latencyTimeoutsCustomEnabled ? latencyWarningSeconds : DEFAULT_LATENCY_WARNING_SECONDS),
    [latencyTimeoutsCustomEnabled, latencyWarningSeconds]
  );

  /* The Text size step, in its own variable: every font size reads it. It goes into the style handed to
     useBonsaiScopeStyle, which publishes the merged style for popups, so a popup's words follow the
     setting too. */
  const textScaleStyle = useMemo(() => withTextScale({}, chatTextSize), [chatTextSize]);
  const bonsaiScopeStyle = useBonsaiScopeStyle({
    aiCharacterEnabled,
    aiCharacterRandom,
    aiCharacterPresetId,
    aiCharacterCustomText,
    textScaleStyle,
  });
  /* The chat's name in Decky's bar is drawn outside this box (plan 84 step 5): it learns the
     character's lit colour (the tab bar's own) through its store, not through props; the tab showing
     goes the same way, with the tab bar's data (useTopStripTabBar, below). */
  const tabLitColor = (bonsaiScopeStyle as Record<string, unknown>)["--bonsai-ui-tab-lit"];
  useEffect(() => setChatTitleLitColor(typeof tabLitColor === "string" ? tabLitColor : null), [tabLitColor]);
  /* The same goes for the Text size step: Decky's bar draws the chat's name and the tab bar outside the box,
     and plain popups sit in Steam's shared page (usePublishTextScale.ts). */
  usePublishTextScale(chatTextSize);

  useTabAndModeGuardEffects({
    settingsLoaded,
    showDeveloperTab,
    currentTab,
    setCurrentTab,
    askMode,
    setStrategyGuideBranches,
  });

  const { jumpToPermission, returnFromPermissionJump, permissionJumpReturnTab } = usePermissionJump({
    currentTab,
    setCurrentTab,
  });

  const goToOllamaTab = useCallback(() => {
    setCurrentTab("ollama");
  }, []);

  /* Changed fields plus the patch, never a full copy: see buildChangedSettingsPayload. */
  const buildSettingsPayload = buildChangedSettingsPayload;

  sessionSnapshotRef.current = () => ({
    currentTab,
    unifiedInput,
    navigationMessage,
    selectedAttachment,
    isScreenshotBrowserOpen,
    mediaError,
    recentScreenshots,
    isLoadingRecentScreenshots,
    pluginHelpDismissed,
    ollamaIp,
    settingsSnapshot,
    ollamaResponse,
    ollamaContext,
    lastExchange,
    askThreadCollapsed,
    askThreadDisplayQuestion,
    expandedTurnKey,
    suggestedPrompts,
    lastTransparency,
    modelPolicyDisclosure,
    strategyGuideBranches,
    strategyChecklist,
    elapsedSeconds,
    lastApplied,
    shortcutSetupVariant,
    presetCarouselInject,
    showSlowWarning,
    lastRequestId,
    thinkingSummary,
    liveReasoning,
    activeSlotId: chatSlots.activeSlotId,
  });

  const {
    showDisclaimerModalAgain,
    ollamaLocalOnDeckPrevRef,
    localRuntimeBetaPromptIssuedRef,
  } = useDisclaimerAndLocalRuntimeGates(settingsLoaded, ollamaLocalOnDeck, {
    onBeforeDeckyModal: captureSessionBeforeModal,
    onCompleteDeckyModalClose,
    saveSettingsNow: (patch) => saveSettingsNowOrPatch(patch, persistChangedSettingsNow, buildSettingsPayload),
    whereAiRuns: {
      ollamaLocalAutostart,
      ollamaIp,
      setOllamaLocalOnDeck,
      setOllamaLocalAutostart,
      setOllamaIp,
      persistOllamaIp: saveIp,
    },
    firstRun: settingsFirstRun,
    onFirstRunFlagsCleared: resetPluginHelpDismissed,
  });

  const { openModelPolicyReadme, onOpenControllerSettingsForShortcut } = useExternalNavigationActions();

  // --- Ask bar timers and persistence ---
  useSlowResponseWarningTimer({
    isAsking,
    isStreamingPreview,
    effectiveLatencyWarningSeconds,
    setShowSlowWarning,
  });

  useUnifiedInputPersistence({
    unifiedInput,
    unifiedInputPersistenceMode,
    setUnifiedInput,
  });


  const { resetPluginSession, onClearAllPluginData } = useSessionResetActions({
    chatSlots,
    resetAskSessionSlice,
    reseedSuggestedPrompts,
    uiT,
    setUnifiedInput,
    setNavigationMessage,
    setSelectedAttachment,
    setLastConnectionStatus,
    resetOllamaTab,
    pauseDebouncedSettingsSave,
    syncSettingsFromDisk,
    setOllamaIp,
    localRuntimeBetaPromptIssuedRef,
    ollamaLocalOnDeckPrevRef,
    resetPluginHelpDismissed,
    intentPacks,
    showDisclaimerModalAgain,
  });

  const {
    voiceRecording,
    voiceStarting,
    voiceFinishing,
    onMicInput,
    micPermissionDenied,
    dismissMicPermissionDeny,
    onAskOllamaWithReadAloud,
  } = useVoiceAskWithReadAloud({
    setUnifiedInput,
    unifiedInput,
    microphoneAccess: gatedCapabilities.microphone_access,
    isAsking,
    uiT,
    onAskOllama,
  });

  const showSearchClearButton = Boolean(unifiedInput.trim());

  const openDesktopNoteSaveModal = useDesktopNoteSaveModal({
    filesystemWrite: gatedCapabilities.filesystem_write,
    lastExchange,
    loadedTurns: askThreadCollapsed,
    strategyChecklist,
    jumpToPermission,
    currentTab,
    finalizeShowModalAndRestoreActiveTab,
    returnTabRef: characterPickerReturnTabRef,
  });

  const openCharacterPickerModal = useCharacterPickerModal({
    aiCharacterRandom,
    aiCharacterPresetId,
    aiCharacterCustomText,
    setAiCharacterRandom,
    setAiCharacterPresetId,
    setAiCharacterCustomText,
    buildSettingsPayload,
    hydrateFromSettings,
    captureSessionBeforeModal,
    finalizeShowModalAndRestoreActiveTab,
  });

  // A suggestion chip's preferred mode never turns Auto off (plan 110b, lane AK).
  const onPresetPreferAskMode = useMemo(() => chipModeHandler(askMode, setAskMode), [askMode, setAskMode]);
  const tryOrderHost = useMemo(
    () => ({ ollamaLocalOnDeck, ollamaIp, textModelRoutingOrder, visionModelRoutingOrder, modelAllowHighVramFallbacks }),
    [ollamaLocalOnDeck, ollamaIp, textModelRoutingOrder, visionModelRoutingOrder, modelAllowHighVramFallbacks],
  );
  const { openOllamaModelsHub, onApplyTier2MultimodalPolicy } = useOllamaModelsHubModal({
    modelPolicyTier,
    modelPolicyNonFossUnlocked,
    modelAllowHighVramFallbacks,
    setModelPolicyTier,
    setModelPolicyNonFossUnlocked,
    setModelAllowHighVramFallbacks,
    activeRoutingTag: activeOllamaRoutingTag(isAsking, modelPolicyDisclosure),
    tryOrderHost,
    buildSettingsPayload,
    hydrateFromSettings,
    pauseDebouncedSettingsSave,
    goToOllamaTab,
    openModelPolicyReadme,
    captureSessionBeforeModal,
    finalizeShowModalAndRestoreActiveTab,
  });

  // =====================================================================
  // TAB CONTENT
  // =====================================================================

  const mainTab = useMainTabPayload({
    suggestedPrompts,
    showPluginHelpChip: !pluginHelpDismissed,
    useLocalKnowledgeBase,
    onOpenPluginHelp: openPluginHelpModal,
    presetSingleChip,
    onRetryLastResponse,
    liveReplyFeedbackRating,
    onReplyFeedback,
    onReplyMicroAction,
    liveReplyChipUsed,
    liveReplyChipError,
    setUnifiedInput,
    unifiedInputHostRef: unifiedInputHostRef as React.Ref<HTMLDivElement>,
    unifiedInputFieldLayerRef: unifiedInputFieldLayerRef as React.Ref<HTMLDivElement>,
    unifiedInputMeasureRef: unifiedInputMeasureRef as React.Ref<HTMLDivElement>,
    attachActionHostRef: attachActionHostRef as React.Ref<HTMLDivElement>,
    askBarHostRef: askBarHostRef as React.Ref<HTMLDivElement>,
    screenshotBrowserHostRef: screenshotBrowserHostRef as React.Ref<HTMLDivElement>,
    unifiedInputSurfacePx,
    unifiedInput,
    usesNativeMultilineField,
    setIsUnifiedInputFocused,
    isUnifiedInputFocused,
    isAsking,
    ollamaIp: effectiveOllamaPcIp,
    onAskOllama: onAskOllamaWithReadAloud,
    onOpenScreenshotBrowser,
    onTakeScreenshot,
    onCancelAsk,
    onMicInput,
    voiceRecording,
    /* The mic button is amber while the voice server starts and while Stop reads the recording once more. */
    voiceBusy: voiceStarting ? "starting" : voiceFinishing ? "finishing" : null,
    selectedAttachment,
    setSelectedAttachment,
    clearUnifiedInput,
    showSearchClearButton,
    isScreenshotBrowserOpen,
    onCloseScreenshotBrowser,
    loadRecentScreenshots,
    mediaError,
    isCapturingScreenshot,
    recentScreenshots,
    isLoadingRecentScreenshots,
    onSelectRecentScreenshot,
    navigationMessage,
    showSlowWarning,
    latencyWarningSeconds: effectiveLatencyWarningSeconds,
    ollamaResponse,
    elapsedSeconds,
    lastApplied,
    ollamaContext,
    canSaveDesktopNote: desktopNoteExchangeFor(lastExchange, askThreadCollapsed) !== null,
    onOpenDesktopNoteSave: openDesktopNoteSaveModal,
    mediaLibraryEnabled: gatedCapabilities.media_library_access,
    gameContextReadEnabled: gatedCapabilities.media_library_access && gatedCapabilities.steam_logs_read,
    onNavigateToPermissions: jumpToPermission,
    onNavigateToOllama: goToOllamaTab,
    micPermissionDenied,
    onDismissMicPermissionDeny: dismissMicPermissionDeny,
    desktopNoteSaveEnabled: gatedCapabilities.filesystem_write,
    aiCharacterEnabled,
    aiCharacterRandom,
    aiCharacterPresetId,
    aiCharacterCustomText,
    aiCharacterAccentIntensity,
    openCharacterPickerModal,
    transparencySnapshot: lastTransparency,
    onRunOriginalAsk: (text) => {
      setUnifiedInput(text);
      if (unifiedInputPersistenceMode === "persist_all") {
        persistSearchQuery(text);
      }
    },
    askMode,
    onAskModeChange: setAskMode,
    strategyGuideBranches,
    strategyChecklist,
    onStrategyChecklistToggle,
    onStrategyBranchPick,
    onPresetPreferAskMode,
    askThreadCollapsed,
    askThreadDisplayQuestion,
    expandedTurnKey,
    onTurnActivate,
    modelPolicyDisclosure,
    onOpenModelPolicyReadme: openModelPolicyReadme,
    shortcutSetupVariant,
    onOpenControllerSettings: onOpenControllerSettingsForShortcut,
    strategySpoilerMaskingEnabled,
    spoilerTier,
    strategySpoilerAutoRevealAfterConsent,
    presetCarouselInject,
    isStreamingPreview: isStreamingPreview || isStreamSettling,
    streamDisplayText,
    askStopped,
    isForeignPendingAsk,
    /* The waiting phrase, the model's own thinking, and (plan 58 phase 1) the "From the notes"
       block's own material all travel together while the live turn still streams — see
       LiveThinkingSnapshot. */
    liveThinking: { summary: thinkingSummary, reasoning: liveReasoning, kbAttachedNotes },
    desktopAskVerboseLogging,
    lastRequestId,
    lastExchange,
    chatSlotSummaries: chatSlots.summaries,
    activeChatSlotId: chatSlots.activeSlotId,
    onChatSlotCreate: chatSlots.createSlot,
    onChatSlotSelect: chatSlots.selectSlot,
    onChatSlotRename: chatSlots.renameSlot,
    onChatSlotDelete: chatSlots.deleteSlot,
    onBeforeNestedDeckyModal: captureSessionBeforeModal,
    onCompleteNestedDeckyModalClose: finalizeShowModalAndRestoreActiveTab,
    generatingSlotId,
    unreadSlotIds,
  });


  // One prop for the Settings tab, not a value and a setter: the hand-down to the tabs is counted.
  const chatTextSizeSetting = useMemo(
    () => ({ value: chatTextSize, set: setChatTextSize }),
    [chatTextSize, setChatTextSize],
  );

  const spoilerTierSetting = useMemo(
    () => ({ value: spoilerTier, set: setSpoilerTier }),
    [spoilerTier, setSpoilerTier],
  );

  const settingsTab = useSettingsTabPayload({
    screenshotAttachmentPreset,
    setScreenshotAttachmentPreset,
    unifiedInputPersistenceMode,
    setUnifiedInputPersistenceMode,
    chatTextSizeSetting,
    spoilerTierSetting,
    aiCharacterEnabled,
    setAiCharacterEnabled,
    aiCharacterRandom,
    aiCharacterPresetId,
    aiCharacterCustomText,
    aiCharacterAccentIntensity,
    setAiCharacterAccentIntensity,
    showDeveloperTab,
    setShowDeveloperTab,
    strategySpoilerMaskingEnabled,
    setStrategySpoilerMaskingEnabled,
    voiceSttModel,
    setVoiceSttModel,
    microphoneAccessEnabled: gatedCapabilities.microphone_access,
    onJumpToPermission: jumpToPermission,
    onOpenCharacterPicker: openCharacterPickerModal,
    onBeforeDeckyModal: captureSessionBeforeModal,
    onCompleteDeckyModalClose: finalizeShowModalAndRestoreActiveTab,
    onResetSession: resetPluginSession,
    onClearAllPluginData,
    presetSingleChip,
    setPresetSingleChip,
  });

  const ollamaTab = useOllamaTabPayload({
    ollamaTabResetKey,
    ollamaIp,
    effectiveOllamaPcIp,
    onOllamaIpChange: setOllamaIp,
    ollamaLocalOnDeck,
    setOllamaLocalOnDeck,
    ollamaLocalAutostart,
    setOllamaLocalAutostart,
    onLastConnectionStatus: setLastConnectionStatus,
    namedOllamaHosts,
    setNamedOllamaHosts,
    onBeforeDeckyModal: captureSessionBeforeModal,
    onCompleteDeckyModalClose: finalizeShowModalAndRestoreActiveTab,
    onOpenOllamaModelsHub: openOllamaModelsHub,
    latencyWarningSeconds,
    requestTimeoutSeconds,
    latencyTimeoutsCustomEnabled,
    setLatencyTimeoutsCustomEnabled,
    setLatencyWarningSeconds,
    setRequestTimeoutSeconds,
    ollamaKeepAlive,
    setOllamaKeepAlive,
    replyVerbosity,
    setReplyVerbosity,
    askThinkEffort,
    setAskThinkEffort,
    modelPolicyTier,
    onApplyTier2MultimodalPolicy,
    useLocalKnowledgeBase,
    setUseLocalKnowledgeBase,
    ragCorpusVersion,
  });

  const permissionsTab = usePermissionsTabPayload({
    capabilities,
    setCapabilities,
    permissionJumpReturnTab,
    onReturnFromPermissionJump: returnFromPermissionJump,
    kidsLockActive,
  });

  const { onSteamInputPhase1Jump, installSeedKnowledgeBase } = useDeveloperToolActions({
    syncSettingsFromDisk,
  });

  const developerTab = useDeveloperTabPayload({
    capturedErrors,
    setCapturedErrors,
    onSteamInputPhase1Jump,
    lastConnectionStatus,
    desktopDebugNoteAutoSave,
    setDesktopDebugNoteAutoSave,
    desktopAskVerboseLogging,
    setDesktopAskVerboseLogging,
    desktopAppLogLevel,
    setDesktopAppLogLevel,
    filesystemWrite: gatedCapabilities.filesystem_write,
    onJumpToPermission: jumpToPermission,
    showOnscreenDebugHud,
    setShowOnscreenDebugHud,
    devForceSessionRagChips,
    setDevForceSessionRagChips,
    devPreloadAskModel,
    setDevPreloadAskModel,
    devFrozenTestChips,
    setDevFrozenTestChips,
    ragHybridRetrievalEnabled,
    setRagHybridRetrievalEnabled,
    tabResumeMode,
    setTabResumeMode,
    installSeedKnowledgeBase,
    showDeveloperTab,
  });

  const aboutTab = useAboutTabPayload({
    replyLanguage,
    onReplyLanguageChange: setReplyLanguage,
    onReplyLanguageMenuOpened: captureSessionBeforeModal,
    effectiveLang,
    steamClientLanguageLabel,
    t: uiT,
  });

  const searchTab = useSearchTabPayload({
    active: currentTab === "search",
    isAsking,
    intentPackIndex: intentPacks.index,
    onSettingClick,
    currentTab,
    selectTab,
    selectSlot: chatSlots.selectSlot,
  });

  const deckyTabs = useMemo(
    () => {
      const rows: Array<{ id: string; title: React.ReactElement; content: React.ReactNode }> = [
        // Search is the first tab, left of Main (plan 92, D129 call 3).
        {
          id: "search",
          title: DECKY_TAB_TITLES.search,
          content: (
            <TabBodyFocusRoot id="search">
              <div
                className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight"
                data-bonsai-tab-panel="search"
              >
                {searchTab}
              </div>
            </TabBodyFocusRoot>
          ),
        },
        {
          id: "main",
          title: DECKY_TAB_TITLES.main,
          // `display: contents` rather than the panel shell the other tabs use. Main lays out
          // with `bonsai-full-bleed-row` and negative margins, and the `--tight` modifier sets
          // `overflow-x: hidden` (styles/sections/scopeBase.ts), which would clip it. A
          // contents box generates no box at all, so this is queryable with provably zero
          // layout effect — it exists only so `snapshotDom` can scope to this panel.
          content: (
            <div data-bonsai-tab-panel="main" style={{ display: "contents" }}>
              {mainTab}
            </div>
          ),
        },
        // Every body but Main sits in a TabBodyFocusRoot so the tab bar can hand the
        // ring down into it and the body can hand it back up (plan 30 W4). Main hands the ring to
        // the chat's own first stop (tabBarExitDown below), and the top of the chat hands it back.
        {
          id: "ollama",
          title: DECKY_TAB_TITLES.ollama,
          content: <TabBodyFocusRoot id="ollama">{ollamaTab}</TabBodyFocusRoot>,
        },
        {
          id: "settings",
          title: DECKY_TAB_TITLES.settings,
          content: <TabBodyFocusRoot id="settings">{settingsTab}</TabBodyFocusRoot>,
        },
        {
          id: "permissions",
          title: DECKY_TAB_TITLES.permissions,
          content: (
            <TabBodyFocusRoot id="permissions">
              <div
                className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight bonsai-settings-section-stack"
                data-bonsai-tab-panel="permissions"
              >
                {permissionsTab}
              </div>
            </TabBodyFocusRoot>
          ),
        },
      ];
      if (showDeveloperTab) {
        rows.push({
          id: "developer",
          title: DECKY_TAB_TITLES.developer,
          content: <TabBodyFocusRoot id="developer">{developerTab}</TabBodyFocusRoot>,
        });
      }
      rows.push({
        id: "about",
        title: DECKY_TAB_TITLES.about,
        content: (
          <TabBodyFocusRoot id="about">
            <div
              className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight"
              data-bonsai-tab-panel="about"
            >
              {aboutTab}
            </div>
          </TabBodyFocusRoot>
        ),
      });
      return rows;
    },
    [showDeveloperTab, searchTab, mainTab, ollamaTab, settingsTab, permissionsTab, developerTab, aboutTab]
  );
  /** The bar's dash count follows the mounted tabs — six without Developer, seven with. */
  const tabBarIds = useMemo(() => deckyTabs.map((row) => row.id as BonsaiTabId), [deckyTabs]);
  /**
   * Down from the tab bar (plan 30 W4). On Main, the chat's first stop, or the question box
   * when the chat is empty (plan 84 step 5: the saved-chats row that used to sit there is gone; the Main
   * tab's own action, through the chat title store). Every other body is wrapped in a TabBodyFocusRoot.
   * False when the target is not registered, and the bar lets Steam decide (the hidden-header trap
   * covers that landing).
   */
  const tabBarExitDown = useCallback(() => tabBarExitDownFor(currentTab), [currentTab]);
  /**
   * The tab bar in Steam's strip at the top of the panel, drawn by the title view in Decky's bar (plan 84
   * step 6): true once Decky's bar has been reshaped for it. Until then, and whenever Decky's bar is not
   * the shape that needs, the bar is drawn here in bonsAI's box as before.
   */
  const barInStrip = useTopStripTabBar({
    tab: currentTab,
    tabIds: tabBarIds,
    selectTab,
    exitDown: tabBarExitDown,
  });
  /**
   * B inside a tab body. Steam's `Tabs` would focus its own header — hidden now, so that is the
   * ghost stop — unless `cancelSkipTabHeader` is set, in which case the press reaches this handler on
   * the page's outer Focusable (read from Steam's source 2026-09-02, plan 30 § 8). The bar takes the
   * ring and the press is consumed the way DrgGlossaryTermChip consumes B; if the bar is not
   * registered the press is left alone and Steam backs out of the panel as it always could.
   */
  const onCancelFromTabHeader = useCallback((evt: unknown) => {
    if (takeNavFocus("tab-bar")) {
      (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
    }
  }, []);

  return (
    <BonsaiPluginShell scopeRef={bonsaiScopeRef} scopeStyle={bonsaiScopeStyle}>
      <BonsaiDebugOverlay enabled={showOnscreenDebugHud} />
      {/*
        data-bonsai-active-tab drives the persistent active-tab marker in section-1.ts.
        Measured on device 2026-08-04: SteamOS does not put `.Active` on these tab buttons, it
        uses a build-hashed class, so the marker cannot be keyed on Steam's own classes. This
        attribute is the only thing that changes on a tab switch — DECKY_TAB_TITLES stays
        referentially identical, so the strip itself does not re-render.
      */}
      {/*
        The tab bar (plan 30) and the tabs root share one fragment, and the bar comes before the
        root so the scope's flex column puts it on top; Steam's own header inside the root is hidden
        by section-1.ts.
      */}
      <React.Fragment>
        {barInStrip ? null : (
          <TabIndicatorBar
            tabIds={tabBarIds}
            currentTab={currentTab}
            selectTab={selectTab}
            exitDown={tabBarExitDown}
          />
        )}
        <HiddenTabHeaderTrap />
        <SteamTabRowGuard />
        <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={currentTab}>
          <Tabs
            activeTab={currentTab}
            onShowTab={onTabsShowTab}
            tabs={deckyTabs}
            {...({
              autoFocusContents: false,
              cancelSkipTabHeader: true,
              onCancelFromTabHeader,
            } as Record<string, unknown>)}
          />
          {/* A download's bar while its card is out of sight, on every tab (plan 105 D4): last in the column, under the pane. */}
          <JobBar activeTab={currentTab} />
        </div>
      </React.Fragment>
    </BonsaiPluginShell>
  );
};

// Mount the content tree inside an error boundary to keep plugin recovery user-accessible.
const Root: React.FC = () => (
  <PluginErrorBoundary>
    <Content />
  </PluginErrorBoundary>
);

export default definePlugin(() => {
  const stopGameSessionWatch = startGameSessionWatch(); // Steam's game notices reach the back end while the panel is closed
  const stopKidsLockReport = startKidsLockReport(); // the back end hears Steam's Kids lock from load, panel open or not (plan 110d d5-A)
  const stopScreenshotNotice = startScreenshotNoticeWatch(); // bonsAI's notice after a Steam screenshot (plan 110d)
  return {
    name: "bonsAI",
    /* The chat's name on the Main tab, the bonsAI wordmark elsewhere (plan 84 step 5). */
    titleView: <ChatTitleView />,
    content: <Root />,
    icon: (
      <span style={{ display: "inline-flex", transform: "translateX(-5px)" }}>
        <BonsaiSvgIcon size={26} />
      </span>
    ),
    onDismount() {
      stopGameSessionWatch();
      stopKidsLockReport();
      stopScreenshotNotice();
    },
  };
});

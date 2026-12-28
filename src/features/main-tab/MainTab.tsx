/**
 * Title: Main tab shell
 *
 * Purpose: This is the Main tab a person sees when they open bonsAI: the chat
 * history above, and a dock below it holding the suggestion chips and the
 * question box. This file only arranges those pieces — the transcript, the
 * suggestion row, the Ask bar, the chats menu when it is open, the screenshot
 * picker when it is open, and a couple of status lines. It does not ask a
 * question or produce an answer itself. The chat's name and LT/RT live in
 * Decky's title bar; this file tells them which chat is
 * open (useChatTitlePublisher) and hands them the chat moves.
 *
 * Used for: The Main tab panel (tabs/useMainTabPayload.tsx), fed by the large bundle of state and
 * callbacks the Ask logic builds elsewhere.
 *
 * Solves: Keeps the Main tab's layout in one place, separate from the logic
 * of asking a question and tracking where the D-pad's ring should go, which
 * live in hooks and the child pieces instead.
 *
 * Does not: Submit a question, poll for the answer, or manage the D-pad's
 * path between controls — see MainTabUnifiedAskBar and MainTabChatTranscript
 * for those.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PanelSection, PanelSectionRow } from "@decky/ui";
import type { PresetPrompt } from "../preset-carousel/presets";
import type {
  AppliedResult,
  AskAttachment,
  AskThreadCollapsedTurn,
  OllamaContextUi,
  ScreenshotItem,
  StrategyGuideBranchesPayload,
  StrategyChecklistState,
} from "../../types/bonsaiUi";
import type { TransparencySnapshot } from "../../types/inputTransparency";
import type { AskModeChoice } from "../ask/bar/askMode";
import type { SpoilerTier } from "../settings/bonsaiSettingsSchema";
import type { ModelPolicyDisclosurePayload } from "../models/modelPolicy";
import type { AskThreadExpandedTurnKey } from "../../types/bonsaiUi";
import type { LastExchangeSnapshot, LiveThinkingSnapshot } from "../../types/backgroundAsk";
import type { ReplyMicroActionId } from "../answer/reply-actions/replyMicroActions";
import type { ReplyFeedback } from "../answer/reply-actions/useReplyFeedbackChips";
import { MainTabPresetRow } from "../preset-carousel/MainTabPresetRow";
import type { SuggestionCount } from "../preset-carousel/presetRowLayout";
import { MainTabUnifiedAskBar } from "../ask/bar/MainTabUnifiedAskBar";
import { useGameNameButton } from "../achievements/useGameNameButton";
import type { AnswerMenu } from "../ask/bar/MainTabUnifiedAskBar.types";
import { MainTabScreenshotBrowser } from "../media/MainTabScreenshotBrowser";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { MainTabMicPermissionHintRow } from "./MainTabMicPermissionHintRow";
import { useMainTabColumnFill } from "./useMainTabColumnFill";
import { useDockClearanceOnFocus } from "../../shared/dpad/useDockClearanceOnFocus";
import { useChatTitlePublisher } from "../chats/title/useChatTitlePublisher";
import { useChatSwitchActions } from "../chats/title/useChatSwitchActions";
import { useChatRowActions } from "../chats/title/useChatRowActions";
import { useChatTriggerSwitch } from "../chats/title/useChatTriggerSwitch";
import { takeFirstChatStop } from "../chats/title/takeFirstChatStop";
import { liveStoppedBeforeAnyWords, stoppedBeforeAnyWords } from "../answer/transcript/stoppedLine";
import { ChatsMenu } from "../chats/title/ChatsMenu";
import { useChatTitleValue } from "../chats/title/chatTitleStore";
import type { ChatListRow } from "../chats/sum-up/chatSumUpModel";
import type { SelectChatSlotOptions } from "../chats/slots/useChatSlots";
import type { BonsaiCapabilityKey } from "../permissions/permissionDeepLink";
import {
  STREAM_SCRAMBLE_OFF,
  STREAM_SCRAMBLE_STOCK,
  StreamScrambleContext,
  type StreamScrambleContextValue,
  type StreamScrambleSettings,
} from "../answer/stream/streamScrambleContext";
import { gameIsRunning, lighterWhileGameRuns } from "../answer/stream/lighterWhileGameRuns";
import { textPx } from "../../styles/textPx";
import { useLogQuestionCard } from "../permissions/useLogQuestionCard";
import { useProtonFolderCard } from "../proton-folder/useProtonFolderCard";
import { kidsLocked } from "../permissions/pressedAllow";
import { useMicAllowCard } from "../voice/useMicAllowCard";
import type { AskOllamaOpts } from "../ask/flow/askOrchestration";
import { leaveHeldLogQuestion } from "../ask/flow/heldLogQuestion";
import { useDidItWork } from "../strategy/useDidItWork";
import { settingsAsk } from "../settings/askSettingsAnswer";
import { useSettingLineCard } from "../settings/useSettingLineCard";
import { useSettingOfferRow } from "../settings/useSettingOfferRow";
import { useSettingWayCard } from "../settings/useSettingWayCard";
import { useUserNotesBridge } from "../user-notes/useUserNotesBridge";

export type MainTabProps = {
  fullBleedRowStyle: React.CSSProperties;
  presetButtonSurface: React.CSSProperties;
  suggestedPrompts: PresetPrompt[];
  showPluginHelpChip: boolean;
  useLocalKnowledgeBase?: boolean;
  onOpenPluginHelp: () => void;
  /** How many suggestions the row above the question box shows. Two by default. */
  suggestionCount?: SuggestionCount;
  onRetryLastResponse?: () => void;
  liveReplyFeedbackRating?: "up" | "down" | null;
  onReplyFeedback?: (...args: Parameters<ReplyFeedback>) => void;
  onReplyMicroAction?: (chipId: ReplyMicroActionId) => void;
  liveReplyChipUsed?: boolean;
  liveReplyChipError?: string | null;
  setUnifiedInput: React.Dispatch<React.SetStateAction<string>>;
  unifiedInputHostRef: React.Ref<HTMLDivElement>;
  unifiedInputFieldLayerRef: React.Ref<HTMLDivElement>;
  unifiedInputMeasureRef: React.Ref<HTMLDivElement>;
  attachActionHostRef: React.Ref<HTMLDivElement>;
  askBarHostRef: React.Ref<HTMLDivElement>;
  screenshotBrowserHostRef: React.Ref<HTMLDivElement>;
  unifiedInputSurfacePx: number;
  unifiedInput: string;
  usesNativeMultilineField: boolean;
  setIsUnifiedInputFocused: (v: boolean) => void;
  isUnifiedInputFocused: boolean;
  isAsking: boolean;
  ollamaIp: string;
  onAskOllama: (overrideQuestion?: string, opts?: AskOllamaOpts) => void | Promise<void>;
  onOpenScreenshotBrowser: () => void | Promise<void>;
  onTakeScreenshot: () => void | Promise<void>;
  onCancelAsk: () => void;
  onMicInput: (allowed?: boolean) => void;
  voiceRecording?: boolean;
  voiceBusy?: "starting" | "finishing" | null;
  selectedAttachment: AskAttachment | null;
  setSelectedAttachment: React.Dispatch<React.SetStateAction<AskAttachment | null>>;
  clearUnifiedInput: () => void;
  showSearchClearButton: boolean;
  isScreenshotBrowserOpen: boolean;
  onCloseScreenshotBrowser: () => void;
  loadRecentScreenshots: (limit?: number) => Promise<void>;
  mediaError: string;
  isCapturingScreenshot?: boolean;
  recentScreenshots: ScreenshotItem[];
  isLoadingRecentScreenshots: boolean;
  onSelectRecentScreenshot: (item: ScreenshotItem) => void;
  navigationMessage: string;
  showSlowWarning: boolean;
  latencyWarningSeconds: number;
  ollamaResponse: string;
  elapsedSeconds: number | null;
  lastApplied: AppliedResult | null;
  ollamaContext: OllamaContextUi;
  canSaveDesktopNote: boolean;
  onOpenDesktopNoteSave: () => void;
  mediaLibraryEnabled?: boolean;
  desktopNoteSaveEnabled?: boolean;
  aiCharacterPadClass?: boolean;
  aiCharacterAvatarPresetId?: string | null;
  aiCharacterAvatarBadgeLetter?: string | null;
  onOpenCharacterPicker?: () => void;
  aiCharacterDebugLine?: string | null;
  transparencySnapshot?: TransparencySnapshot | null;
  onRunOriginalAsk?: (rawQuestion: string) => void;
  askMode: AskModeChoice;
  answerMenu: AnswerMenu;
  strategyGuideBranches?: StrategyGuideBranchesPayload | null;
  onStrategyBranchPick?: (opt: { id: string; label: string }) => void;
  strategyChecklist?: StrategyChecklistState | null;
  onStrategyChecklistToggle?: (itemId: string, checked: boolean) => void;
  askThreadCollapsed?: AskThreadCollapsedTurn[];
  askThreadDisplayQuestion?: string;
  expandedTurnKey?: AskThreadExpandedTurnKey;
  onTurnActivate?: (key: string | "live") => void;
  modelPolicyDisclosure?: ModelPolicyDisclosurePayload | null;
  onOpenModelPolicyReadme?: () => void;
  shortcutSetupVariant?: "deck" | "stadia" | null;
  onOpenControllerSettings?: () => void;
  strategySpoilerMaskingEnabled?: boolean;
  /** Settings -> "How much to hide"; handed on to the transcript. */
  spoilerTier?: SpoilerTier | null;
  strategySpoilerAutoRevealAfterConsent?: boolean;
  presetCarouselInject?: { text: string } | null;
  isStreamingPreview?: boolean;
  streamDisplayText?: string;
  /** Stop was pressed on this turn: show the Stopped notice beside whatever text was kept. */
  askStopped?: boolean;
  /** A pending Ask belongs to another chat slot: the ask bar shows busy, the transcript does not. */
  isForeignPendingAsk?: boolean;
  /** What fills the space under your question while the answer is being made, including
   *  the "From the notes" block's own material — see LiveThinkingSnapshot. */
  liveThinking?: LiveThinkingSnapshot | null;
  desktopAskVerboseLogging?: boolean;
  lastRequestId?: number | null;
  lastExchange?: LastExchangeSnapshot | null;
  /** "Not now" on the card that asks for the game's log: do not ask about it again. */
  setLogQuestionOff?: (off: boolean) => void;
  onNavigateToPermissions?: (capability: BonsaiCapabilityKey) => void;
  /** Jumps to the AI tab (the "Open the AI tab" row under the "AI is not set up" answer). */
  onNavigateToOllama?: () => void;
  micPermissionDenied?: boolean;
  onDismissMicPermissionDeny?: () => void;
  /** The chat list; the open chat's row also carries its summary and the Sum up job. */
  chatSlotSummaries?: ChatListRow[];
  activeChatSlotId?: string | null;
  /** "New chat": shows an unsaved one (useChatSlots' openNewChat). The first question saves it. */
  onChatSlotCreate?: () => Promise<unknown>;
  onChatSlotSelect?: (slotId: string | null, options?: SelectChatSlotOptions) => Promise<void>;
  onChatSlotRename?: (slotId: string, label: string) => Promise<boolean>;
  onChatSlotDelete?: (slotId: string) => Promise<boolean>;
  onBeforeNestedDeckyModal?: () => void;
  onCompleteNestedDeckyModalClose?: (close: () => void) => void;
  /** Slot the backend is generating for, or null. Drives the hollow cyan ring in the slot row. */
  generatingSlotId?: string | null;
  /** Slots that finished an answer while the user was elsewhere. Drives the solid green dot. */
  unreadSlotIds?: ReadonlySet<string>;
};

/*
 * In: MainTabProps — essentially every piece of state and callback the Main
 * tab's pieces need: the chat history, the focus refs, the current question
 * text, whether an Ask is running, the screenshot browser's state, and so on.
 * Out: the assembled screen — the transcript, then a dock holding the chats
 * menu while it is open, the suggestion row and the Ask bar, and, depending on
 * what the props say, a mic-permission notice, the screenshot browser and a
 * plain navigation message. The game in context is a tag in the Ask bar's own
 * strip, not a footnote under it.
 * What can go wrong: almost nothing is computed here — one wrapped callback
 * aside, this file only arranges props into JSX. A missing optional prop
 * (say, no onChatSlotCreate) just hides the piece that needed it rather than
 * breaking the rest of the screen.
 *
 * 1. Set up what this file itself needs to track: which function currently
 *    focuses the question box, whether the new-chat spot is showing (LT from
 *    the newest chat reaches it), and
 *    the ref that stretches the dock down to the bottom of the screen; then
 *    publish the open chat and its moves for the name in Decky's bar, and
 *    listen for LT and RT.
 * 2. Wrap the real onAskOllama in one that creates a new chat slot first when
 *    asking from the "+" position, so the answer plays out on the new tab
 *    instead of landing behind the tab the person started on — see the
 *    comment on this wrapper for the bug it fixes.
 * 3. Nothing is drawn here for switching chats: that is the chats menu, opened
 *    from the chat's name in Decky's bar.
 * 4. Draw the chat transcript, wrapped in `StreamScrambleContext.Provider` so the
 *    answer bubble inside it can read the scramble setting without it being threaded
 *    through as a prop — both the transcript and the Ask hook that feeds it are already
 *    at their size limit, with no room for one more.
 * 4. Draw the dock (marked while an answer's text is arriving, see
 *    mainTabDockClassName): the suggestion row, the Ask bar (which hands its own
 *    focus-jump functions back up through onFocusHandlersReady), a
 *    mic-permission notice if the microphone was refused, the screenshot
 *    browser if it is open, and a plain navigation message. The game bonsAI
 *    thinks it is talking about is the Ask bar's game tag (AskStripGameTag.tsx).
 */

/**
 * In: whether a game runs.
 * Out: the `StreamScrambleSettings` object the context provides: every answer scrambles with the
 * shared `STREAM_SCRAMBLE_STOCK` values (there is no setting), except while the Deck's
 * A/B switch asks for the scramble to be skipped with a game running (lighterWhileGameRuns.ts): with
 * a game running the panel drew 10 to 20 frames a second while an answer arrived
 * (workshop:test-evidence/plan70-FPS-baseline.json), and the scramble alone cost about 10 with
 * nothing running (workshop:test-evidence/plan69-answer-frame-rate-2026-09-25.json).
 * Can go wrong: nothing.
 */
export function resolveStreamScrambleSettings(gameRunning = false): StreamScrambleSettings {
  if (lighterWhileGameRuns(gameRunning).scramble) return STREAM_SCRAMBLE_OFF;
  return STREAM_SCRAMBLE_STOCK;
}

/**
 * The dock's class: marked while an answer's text is arriving, which holds the question box's glow
 * steady instead of breathing (section-6.ts). The thinking before the text keeps the breathing --
 * on the Deck it cost nothing there, and about 5 frames a second with the answer's text arriving.
 */
export function mainTabDockClassName(isStreamingPreview: boolean | undefined, streamDisplayText: string | undefined): string {
  const answerArriving = isStreamingPreview === true && Boolean(streamDisplayText?.trim());
  return answerArriving ? "bonsai-main-tab-dock bonsai-main-tab-dock--answer-arriving" : "bonsai-main-tab-dock";
}

/**
 * The column's class: marked while a game runs and a question is in flight, which holds the
 * panel's small animations still (gameRunningLighter.ts) -- with a game running the panel drew
 * 10 to 20 frames a second while an answer arrived (see resolveStreamScrambleSettings). Unmarked otherwise.
 */
export function mainTabColumnClassName(gameRunning: boolean, isAsking: boolean): string {
  const steady = isAsking && lighterWhileGameRuns(gameRunning).steady;
  return steady ? "bonsai-main-tab-column bonsai-main-tab-column--game-steady" : "bonsai-main-tab-column";
}

/** The Main tab itself — assembles the transcript and dock (the chats menu lives in Decky's title bar). See the file header above for the full flow. */
export function MainTab(props: MainTabProps) {
  const presetCarouselHostRef = useRef<HTMLDivElement | null>(null);
  const [focusUnifiedTextField, setFocusUnifiedTextField] = useState(() => () => false);
  /* The new-chat spot: a view of an empty chat, before the first question makes it a saved one. */
  const [atNewChatSpot, setAtNewChatSpot] = useState(false);
  /* Any change of the open chat (a chat made from the spot, picked in the menu, a delete) leaves the
     spot. */
  useEffect(() => setAtNewChatSpot(false), [props.activeChatSlotId]);
  /* Bottom-pins the preset/Ask dock: the column stretches to the scroll viewport's bottom edge
     (measured — the offset crosses hashed Steam wrappers) and the dock carries margin-top: auto. */
  const columnRef = useRef<HTMLDivElement | null>(null);
  /*
   * The open chat's summary state rides on its own row of the chat list. While the Sum up
   * button's own job runs (no question in flight), the Ask bar shows Stop and Stop ends that job —
   * never the Ask hook's own Stop, which would mark the last answer as stopped.
   */
  const chatSumUp = props.chatSlotSummaries?.find((row) => row.id === props.activeChatSlotId)?.sumUp ?? null;
  const sumUpOnly = Boolean(chatSumUp?.summingUp) && !props.isAsking;
  /* The chat's name in Decky's bar reads the open chat from here, and LT and RT step through the
     chats in the chat list's order from anywhere on this tab. */
  const transcriptEmpty = (props.askThreadCollapsed?.length ?? 0) === 0 && !props.askThreadDisplayQuestion?.trim();
  const chatActions = useChatSwitchActions({
    summaries: props.chatSlotSummaries,
    activeSlotId: props.activeChatSlotId,
    atCreate: atNewChatSpot,
    setAtCreate: setAtNewChatSpot,
    onSelectSlot: props.onChatSlotSelect,
    /* Down from above the chat (the chat's name in Decky's bar; the tab bar when it is in bonsAI's box): the
       chat's first stop, or the question box. */
    takeFirstStop: () =>
      takeFirstChatStop({
        firstTurnId: props.askThreadCollapsed?.[0]?.id ?? "live",
        openTurnId: props.expandedTurnKey,
        firstTurnStoppedNoWords: props.askThreadCollapsed?.[0] ? stoppedBeforeAnyWords(props.askThreadCollapsed[0]) : liveStoppedBeforeAnyWords(props),
        chatEmpty: atNewChatSpot || (transcriptEmpty && !props.isAsking),
      }),
  });
  useChatTriggerSwitch();
  useChatTitlePublisher(
    {
      summaries: props.chatSlotSummaries,
      activeSlotId: props.activeChatSlotId,
      atCreate: atNewChatSpot,
      generatingSlotId: props.generatingSlotId,
      unreadSlotIds: props.unreadSlotIds,
      answerInFlight: props.isAsking,
      transcriptEmpty,
    },
    chatActions,
  );
  /* The note card and the notes line open popups from deep in the transcript: hand them the shell's hooks. */
  useUserNotesBridge({ activeSlotId: props.activeChatSlotId, before: props.onBeforeNestedDeckyModal, complete: props.onCompleteNestedDeckyModalClose });
  /* The + and the delete icon on the chat's name row make a new chat and open the Delete chat? box. */
  useChatRowActions({
    activeSlotId: props.activeChatSlotId ?? null,
    createSlot: props.onChatSlotCreate,
    deleteSlot: props.onChatSlotDelete,
    setAtCreate: setAtNewChatSpot,
    onBeforeNestedDeckyModal: props.onBeforeNestedDeckyModal,
    onCompleteNestedDeckyModalClose: props.onCompleteNestedDeckyModalClose,
  });
  /* The chats menu, opened from the name in Decky's bar, drops over the answer from the dock's top edge. */
  const chatsMenuOpen = useChatTitleValue((s) => s.menuOpen);
  const titleChat = useChatTitleValue((s) => s.chat);
  useMainTabColumnFill(columnRef);
  /* Focus landing behind the bottom dock gets lifted above it — see the hook's header. */
  useDockClearanceOnFocus(columnRef);

  /*
   * Asking at the new-chat spot (the [+] position) leaves the chat underneath FIRST, so the question
   * makes a new chat and the whole answer plays out where the user is looking: thinking blurbs, then
   * the stream, then the chips. Cycling to the spot leaves the active slot alone by design — so an Ask
   * submitted from it would otherwise go into whichever slot the user came from, behind an empty-state
   * screen that hides that slot's transcript. Seen on the device: the answer "never showed up" until the
   * user cycled back and found it in the old chat. `onChatSlotCreate` saves nothing: the Ask makes the chat.
   *
   * Words about one of bonsAI's own settings are no question, so they leave the chat underneath where it is. While the
   * microphone still listens the words are not final, so they count as a question.
   */
  const { onAskOllama: submitAsk, onChatSlotCreate, unifiedInput, selectedAttachment, isAsking } = props;
  const stillHearing = Boolean(props.voiceRecording || props.voiceBusy);
  const onAskOllama = useCallback(
    async (overrideQuestion?: string, opts?: AskOllamaOpts) => {
      const aboutASetting =
        overrideQuestion === undefined &&
        !stillHearing &&
        settingsAsk(unifiedInput.trim(), { pictureAttached: Boolean(selectedAttachment), answerBeingWritten: isAsking }) !== null;
      if (atNewChatSpot && onChatSlotCreate && !aboutASetting) {
        await onChatSlotCreate();
      }
      return submitAsk(overrideQuestion, opts);
    },
    [atNewChatSpot, onChatSlotCreate, submitAsk, unifiedInput, selectedAttachment, isAsking, stillHearing],
  );

  /* The card that asks for the game's log before a crash question is sent; the new-chat spot is another chat. */
  const logQuestionCard = useLogQuestionCard(onAskOllama, props.setLogQuestionOff);
  useEffect(() => {
    if (atNewChatSpot) leaveHeldLogQuestion();
  }, [atNewChatSpot]);

  const mic = useMicAllowCard({ asked: props.micPermissionDenied, onMicInput: props.onMicInput, onDone: props.onDismissMicPermissionDeny });
  /* "I beat ..." and "Still stuck", once, when the panel is opened again after a fight. */
  const howItWent = useDidItWork({
    turns: props.askThreadCollapsed,
    slotId: props.activeChatSlotId,
    busy: props.isAsking || sumUpOnly || atNewChatSpot,
    checklist: props.strategyChecklist,
    ask: onAskOllama,
    rating: props.liveReplyFeedbackRating,
    rate: props.onReplyFeedback,
  });

  /* Words about a setting: the card that shows the way, and the line that says what became of them. The new-chat spot and a chat not saved yet are one place: an empty chat. */
  const settingWayCard = useSettingWayCard(onAskOllama);
  const chatOnScreen = atNewChatSpot ? null : props.activeChatSlotId ?? null;
  const settingLine = useSettingLineCard(chatOnScreen, howItWent.whichStep !== null);

  /* "Look up the folder of <game>?", after an answer about a game's Proton data. */
  const protonFolder = useProtonFolderCard(
    howItWent.turns,
    props.isAsking || sumUpOnly || atNewChatSpot || Boolean(mic.card ?? logQuestionCard ?? settingWayCard ?? settingLine ?? howItWent.whichStep),
  );

  /* "Change Text size to Large?", under the newest answer, once it is saved with the chat. It gives way to all else that
     asks the person something. */
  const settingOffer = useSettingOfferRow({
    chat: chatOnScreen,
    newestTurn: props.isAsking || props.askThreadDisplayQuestion?.trim() ? null : protonFolder.turns[protonFolder.turns.length - 1]?.id ?? null,
    givesWay: Boolean(howItWent.pair ?? howItWent.whichStep ?? mic.card ?? logQuestionCard ?? settingWayCard ?? settingLine ?? protonFolder.card),
  });

  const gameRunning = gameIsRunning(props.ollamaContext);
  /* The game's name in the question box is a button while it has achievements still to win. */
  const gameButton = useGameNameButton(props.ollamaContext, props.strategySpoilerMaskingEnabled);
  /* A dependency below so the Deck's A/B switch, read on every render, takes effect mid-answer. */
  const scrambleSkipped = lighterWhileGameRuns(gameRunning).scramble;
  /* Plus whether the answer on screen was stopped: its scrambled letters then turn real at once. */
  const streamScrambleContextValue: StreamScrambleContextValue = useMemo(
    () => ({ ...resolveStreamScrambleSettings(gameRunning), stopped: props.askStopped === true }),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- scrambleSkipped: see above
    [props.askStopped, gameRunning, scrambleSkipped],
  );

  return (
    <>
      <PanelSection>
        <div ref={columnRef} className={mainTabColumnClassName(gameRunning, props.isAsking)}>
        <StreamScrambleContext.Provider value={streamScrambleContextValue}>
          <MainTabChatTranscript
            {...props}
            askThreadCollapsed={protonFolder.turns}
            showEmptySlotPreview={atNewChatSpot}
            chatSumUp={chatSumUp}
            underAnswerRows={(turnKey) => [settingOffer(turnKey)]}
            chatEndCards={{
              heldQuestion: mic.card ?? logQuestionCard ?? settingWayCard,
              setting: settingLine,
              whichStep: howItWent.whichStep,
              protonFolder: protonFolder.card,
              words: protonFolder.words ?? howItWent.words,
            }}
          />
        </StreamScrambleContext.Provider>
        <div className={mainTabDockClassName(props.isStreamingPreview, props.streamDisplayText)}>
        {chatsMenuOpen && titleChat ? (
          <ChatsMenu
            chat={titleChat}
            activeSlotId={props.activeChatSlotId ?? null}
            setAtCreate={setAtNewChatSpot}
            onSelectSlot={props.onChatSlotSelect}
            onCreateSlot={props.onChatSlotCreate}
            onRenameSlot={props.onChatSlotRename}
            onDeleteSlot={props.onChatSlotDelete}
            onBeforeNestedDeckyModal={props.onBeforeNestedDeckyModal}
            onCompleteNestedDeckyModalClose={props.onCompleteNestedDeckyModalClose}
            canSaveChat={props.canSaveDesktopNote}
            saveChatEnabled={props.desktopNoteSaveEnabled ?? true}
            onSaveChat={props.onOpenDesktopNoteSave}
            sumUp={chatSumUp}
            answerInFlight={props.isAsking}
          />
        ) : null}
        {/* Draws its own PanelSectionRow: with no suggestions an empty chat has no row at all. */}
        <MainTabPresetRow
          suggestedPrompts={props.suggestedPrompts}
          showPluginHelpChip={props.showPluginHelpChip}
          useLocalKnowledgeBase={props.useLocalKnowledgeBase}
          onOpenPluginHelp={props.onOpenPluginHelp}
          suggestionCount={props.suggestionCount}
          pair={howItWent.pair}
          /* As the transcript has it: another chat's question on its way leaves this one empty. */
          chatEmpty={atNewChatSpot || (transcriptEmpty && !(props.isAsking && !props.isForeignPendingAsk))}
          setUnifiedInput={props.setUnifiedInput}
          presetCarouselInject={props.presetCarouselInject}
          isAsking={props.isAsking}
          focusUnifiedTextField={focusUnifiedTextField}
          presetCarouselHostRef={presetCarouselHostRef}
          /* mediaLibraryEnabled is already the permission after the Kids lock (index.tsx's gatedCapabilities). */
          screenshotOffer={{
            allowed: props.mediaLibraryEnabled === true,
            hasAttachment: Boolean(props.selectedAttachment),
            setSelectedAttachment: props.setSelectedAttachment,
          }}
        />

        <MainTabUnifiedAskBar
          {...props}
          onMicInput={mic.onMicPress}
          gameButton={gameButton}
          isAsking={props.isAsking || sumUpOnly}
          onCancelAsk={sumUpOnly && chatSumUp ? chatSumUp.stopSumUp : props.onCancelAsk}
          onAskOllama={onAskOllama}
          presetCarouselHostRef={presetCarouselHostRef}
          onFocusHandlersReady={({ focusUnifiedTextField: fn }) => {
            setFocusUnifiedTextField(() => fn);
          }}
        />

        {/* Only under the Kids lock: otherwise the card at the chat's end asks (useMicAllowCard.tsx). */}
        {props.micPermissionDenied && kidsLocked() && props.onNavigateToPermissions ? (
          <PanelSectionRow>
            <MainTabMicPermissionHintRow
              fullBleedRowStyle={props.fullBleedRowStyle}
              onNavigateToPermissions={props.onNavigateToPermissions}
              onDismiss={props.onDismissMicPermissionDeny}
            />
          </PanelSectionRow>
        ) : null}

        {props.isScreenshotBrowserOpen && (
          <PanelSectionRow>
            <MainTabScreenshotBrowser
              fullBleedRowStyle={props.fullBleedRowStyle}
              presetButtonSurface={props.presetButtonSurface}
              screenshotBrowserHostRef={props.screenshotBrowserHostRef}
              onCloseScreenshotBrowser={props.onCloseScreenshotBrowser}
              loadRecentScreenshots={props.loadRecentScreenshots}
              mediaError={props.mediaError}
              mediaLibraryEnabled={props.mediaLibraryEnabled}
              recentScreenshots={props.recentScreenshots}
              isLoadingRecentScreenshots={props.isLoadingRecentScreenshots}
              onSelectRecentScreenshot={props.onSelectRecentScreenshot}
              setUnifiedInput={props.setUnifiedInput}
              onNavigateToPermissions={props.onNavigateToPermissions}
            />
          </PanelSectionRow>
        )}

        {props.navigationMessage && (
          <PanelSectionRow>
            <div style={{ color: "#81c784", fontSize: textPx(13) }}>{props.navigationMessage}</div>
          </PanelSectionRow>
        )}
        {/* The game in context is the game tag in the question box's strip, not a line here. */}
        </div>
        </div>
      </PanelSection>
    </>
  );
}

/**
 * Title: Clearing a session, and clearing everything
 *
 * Purpose: The two ways a person can deliberately throw a session away —
 * `resetPluginSession` (the Settings tab's *Clear session*, which forgets the current
 * question and answer but keeps every setting) and `onClearAllPluginData` (*Clear all
 * plugin data*, which resets settings, local Ollama models, and everything else, then
 * runs the same session clear as one of its last steps, without its notice).
 *
 * Used for: The Settings tab's two clear buttons, wired through `useSettingsTabPayload`.
 *
 * Solves: Both actions touch a lot of state that lives in `Content` — the Ask thread, the
 * active chat slot, the modal-survival snapshot, the unified input box, several local-storage
 * caches — and each step exists because, without it, one of these buttons was
 * measured on device to leave something behind. The two sit together in one file so those
 * reasons stay in one place instead of split across two.
 *
 * Does not: Decide when either button is pressed, or draw the confirmation modal — the
 * Settings tab does both. Does not touch settings.json, Ollama, or image files on disk itself
 * for `resetPluginSession`; that promise is why it detaches the chat slot pointer rather than
 * deleting the slot (see the comment inline).
 */
import { useCallback } from "react";
import { call, toaster } from "@decky/api";

import { callDeckyWithTimeout } from "../../shared/deckyCall";
import {
  acknowledgePluginDataClearHandled,
  clearBonsaiSessionSurvival,
  markPluginDataCleared,
} from "../plugin-shell/bonsaiSessionSurvival";
import { clearBonsaiBrowserStorage } from "./clearBonsaiBrowserStorage";
import { clearOllamaTabLocalSurvival } from "../ai-connection/ollamaTabLocalSurvival";
import { clearSettingsTabLocalSurvival } from "./settingsTabLocalSurvival";
import { IP_DEFAULT } from "../../shared/storageKeys";
import { persistSearchQuery } from "../plugin-shell/pluginStorage";
import type { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import type { useChatSlots } from "../chats/slots/useChatSlots";
import type { useIntentPacks } from "../search-tab/useIntentPacks";
import { leaveHeldLogQuestion, takeHeldLogQuestion } from "../ask/flow/heldLogQuestion";
import { dropKeptWords } from "../ask/flow/questionBox";
import { setSettingLine } from "./askSettingLineStore";
import type { useReplyLanguage } from "../../shared/i18n/useReplyLanguage";
import type { useScreenshotBrowser } from "../media/useScreenshotBrowser";
import type { useDisclaimerAndLocalRuntimeGates } from "../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import type { usePluginSettings } from "./usePluginSettings";
import type { OllamaConnectionState } from "../ai-connection/useOllamaConnectionState";
import { toastFailure } from "../../shared/failureToast";

type AskOrchestration = ReturnType<typeof useBonsaiAskOrchestration>;
type ChatSlots = ReturnType<typeof useChatSlots>;
type IntentPacks = ReturnType<typeof useIntentPacks>;
type ReplyLanguage = ReturnType<typeof useReplyLanguage>;
type ScreenshotBrowser = ReturnType<typeof useScreenshotBrowser>;
type DisclaimerGates = ReturnType<typeof useDisclaimerAndLocalRuntimeGates>;
type PluginSettings = ReturnType<typeof usePluginSettings>;

export type UseSessionResetActionsArgs = {
  chatSlots: Pick<ChatSlots, "setActiveSlot">;
  resetAskSessionSlice: AskOrchestration["resetAskSessionSlice"];
  reseedSuggestedPrompts: AskOrchestration["reseedSuggestedPrompts"];
  uiT: ReplyLanguage["t"];
  setUnifiedInput: (value: string) => void;
  setNavigationMessage: (value: string) => void;
  setSelectedAttachment: ScreenshotBrowser["setSelectedAttachment"];
  setLastConnectionStatus: OllamaConnectionState["setLastConnectionStatus"];
  resetOllamaTab: OllamaConnectionState["resetOllamaTab"];
  pauseDebouncedSettingsSave: PluginSettings["pauseDebouncedSettingsSave"];
  syncSettingsFromDisk: PluginSettings["syncSettingsFromDisk"];
  setOllamaIp: OllamaConnectionState["setOllamaIp"];
  localRuntimeBetaPromptIssuedRef: DisclaimerGates["localRuntimeBetaPromptIssuedRef"];
  ollamaLocalOnDeckPrevRef: DisclaimerGates["ollamaLocalOnDeckPrevRef"];
  resetPluginHelpDismissed: () => void;
  intentPacks: Pick<IntentPacks, "refresh">;
  showDisclaimerModalAgain: DisclaimerGates["showDisclaimerModalAgain"];
};

export type SessionResetActions = {
  resetPluginSession: () => void;
  onClearAllPluginData: () => Promise<void>;
};

/*
 * In: every piece of state and every setter either action needs to touch, all owned by
 * `Content` or one of its other hooks.
 * Out: the two clear actions, ready to hand to the Settings tab.
 * What can go wrong: each step's own comment says what comes back or stays behind without it,
 * and the device evidence behind that. Reordering the steps inside either action risks
 * bringing one of those problems back; see each comment before touching the order.
 */
export function useSessionResetActions({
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
}: UseSessionResetActionsArgs): SessionResetActions {
  /*
   * Every step of a session clear, with no notice. *Clear session* adds its own notice below;
   * *Clear all plugin data* runs this and shows its own, so a person sees one notice, not two
   * a moment apart (Steam shows only the first, "Session cleared"). This is a
   * separate function, not an argument of `resetPluginSession`, because that one is handed to
   * a button and would receive the press event as its argument.
   */
  const clearSessionState = useCallback(() => {
    /*
     * Tell Python to forget the last answer *first*, and stop a generation still in flight.
     *
     * Without this the cleared thread still comes back after the chat slot and the modal snapshot
     * (both handled below) are dealt with: the restored turn is tagged `live`, so it comes from neither
     * of them. It comes from the backend — the finished answer lives on in `_background_state` so
     * that a reply survives the user tabbing away mid-generation, and
     * `useBonsaiAskOrchestration.ts` calls `get_background_game_ai_status` on *every* mount to
     * repaint it. If Python is never told, switching tabs is enough to bring the thread back.
     *
     * Dispatched before anything else in this function, and not awaited. The remount that follows
     * the confirmation modal closing sends its own `get_background_game_ai_status`; both travel the
     * same socket in send order, and `forget_background_game_ai` resets the state under
     * `_background_lock` before its first suspension point, so the status call either finds idle
     * state or waits on the lock. Awaiting instead would hold the modal open for the Ollama stop
     * (up to ~1.5s), which is a worse trade for a button that should feel instant.
     */
    void callDeckyWithTimeout<[], { ok?: boolean; stopped?: boolean }>(
      "forget_background_game_ai",
      [],
    ).catch(() => {
      /* Best-effort: the UI is cleared either way, and a failure only means a remount can repaint. */
    });
    resetAskSessionSlice();
    /*
     * Detach the saved chat slot, or the cleared screen fills itself back in.
     *
     * `resetAskSessionSlice` clears React state and stops there, leaving `activeSlotIdRef` pointing
     * at the slot on disk. `reloadActiveSlotTranscript` runs after every completed Ask (via
     * `onSlotTurnsChanged` above), reads that pointer, and calls `setAskThreadCollapsed` with the
     * slot's turns — so the next Ask would bring the whole cleared thread back, and a person
     * could not tell that the clear did anything.
     *
     * Detach rather than delete: it keeps the modal's own promise true — *"Does not change
     * settings.json, Ollama, or image files on disk"* would become false the moment the slot file
     * was removed. Clearing the pointer is enough to keep the cleared thread clean, because
     * `reloadActiveSlotTranscript` blanks the thread rather than restoring anything when the pointer
     * is null, and the session-survival snapshot stores `chatSlots.activeSlotId` — now null — so a
     * QAM reopen has nothing to restore.
     *
     * `ensureActiveSlotForAsk` mints a fresh slot on the next Ask. That is intended: a cleared
     * session is a new session. The slots left behind accumulate; this clear does not remove them,
     * and that is a known open item.
     */
    chatSlots.setActiveSlot(null);
    /*
     * Then throw away the modal survival snapshot, or the confirmation box undoes the clear.
     *
     * Measured on device: detaching the pointer alone does nothing, because *Clear cache* is a
     * `ConfirmModal` and opening any Decky modal remounts the plugin. `onBeforeDeckyModal` snapshots
     * the whole live session — thread and `activeSlotId` — *before* the user presses Clear
     * (SettingsTab.tsx, `captureSessionBeforeModal` in useBonsaiPluginShell.ts). The modal then
     * closes, the plugin remounts, and `finalizeSessionRestoreAfterRemount` restores that pre-clear
     * snapshot over everything this function just cleared. Pressing Clear and asking nothing at all
     * still brings the thread straight back.
     *
     * Discarding the snapshot wholesale has one accepted cost: the
     * remount no longer restores `currentTab` either, so clearing from the Settings tab lands the
     * user back on the default tab. `clear_plugin_data` already does exactly this via
     * `markPluginDataCleared`, so this is the established shape rather than a new mechanism.
     *
     * Known and deliberately not handled: a settings edit still inside its save debounce would be
     * read back from disk on the remount rather than from the discarded snapshot. Reaching that
     * needs a toggle and a Clear press within a few hundred ms of each other, which is several
     * D-pad presses apart in practice; `flushSettingsSnapshotNow` is the lever if it ever bites.
     */
    clearBonsaiSessionSurvival();
    persistSearchQuery("");
    dropKeptWords();
    setSettingLine(null);
    setUnifiedInput("");
    setNavigationMessage("");
    setSelectedAttachment(null);
    /* After the box was emptied: a crash question still waiting on its card was never sent, so its words come back. */
    leaveHeldLogQuestion();
    void reseedSuggestedPrompts("random", undefined, true);
  }, [chatSlots.setActiveSlot, resetAskSessionSlice, reseedSuggestedPrompts]);

  const resetPluginSession = useCallback(() => {
    clearSessionState();
    toaster.toast({
      title: uiT("toast.sessionCleared.title"),
      body: uiT("toast.sessionCleared.body"),
      duration: 3800,
    });
  }, [clearSessionState, uiT]);

  const onClearAllPluginData = useCallback(async () => {
    try {
      markPluginDataCleared();
      clearSettingsTabLocalSurvival();
      clearOllamaTabLocalSurvival();
      setLastConnectionStatus(null);
      resetOllamaTab();
      await pauseDebouncedSettingsSave();
      // Deliberately unwrapped: clear_plugin_data tears down local Ollama models
      // (ollama rm plus multi-GB rmtree), which can far exceed any UI deadline.
      await call("clear_plugin_data");
      clearBonsaiBrowserStorage();
      await syncSettingsFromDisk();
      acknowledgePluginDataClearHandled();
      setOllamaIp(IP_DEFAULT);
      localRuntimeBetaPromptIssuedRef.current = false;
      ollamaLocalOnDeckPrevRef.current = null;
      resetPluginHelpDismissed();
      takeHeldLogQuestion(); // everything goes, a question still waiting on its card too
      clearSessionState();
      await intentPacks.refresh();
      showDisclaimerModalAgain();
      toaster.toast({
        title: "Plugin data cleared",
        body: "Settings and local plugin storage were reset. Re-enter your Ollama host and permissions as needed.",
        duration: 4500,
      });
    } catch (e: unknown) {
      toastFailure(uiT("toast.clearFailed.title"), e);
    }
  }, [
    syncSettingsFromDisk,
    pauseDebouncedSettingsSave,
    clearSessionState,
    showDisclaimerModalAgain,
    intentPacks.refresh,
    uiT,
  ]);

  return { resetPluginSession, onClearAllPluginData };
}

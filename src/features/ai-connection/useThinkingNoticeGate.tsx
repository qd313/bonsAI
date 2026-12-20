/**
 * Title: The one-time notice before Thinking turns on
 *
 * Purpose: The Thinking row on the Ollama tab has four choices: Off, Brief,
 * Balanced, Deep (Off by default). The first time a person moves it off
 * Off, this shows a popup first: "Thinking shows on screen as it happens
 * and is not checked for spoilers. Show it?" Pressing "Show thinking"
 * applies the chosen level and remembers, in this device's own storage,
 * that the popup was seen -- it never shows again after that. Pressing
 * "Keep it off" leaves Thinking off, changes nothing else, and the popup
 * comes back the next time the row is moved off Off.
 *
 * Used for: OllamaTab, wrapping the Thinking row's own change handler.
 *
 * Solves: Without this, moving the row off Off applied instantly, with no
 * warning that the reasoning now appears on screen live and unmasked --
 * including in Strategy mode, where it can describe how a fight or a story
 * ends before a person has a chance to say they would rather not see that.
 * Copies the accept-once storage pattern `useDisclaimerAndLocalRuntimeGates.tsx`
 * already uses for the beta notice and the on-Deck AI notice, so all three
 * "seen it once" flags work the same way and live in the same kind of place.
 *
 * Does not: Decide what each level asks the model to do, or where the level
 * itself is saved -- see `askThinkEffort.ts` and the settings the Ollama tab
 * already owns. This file only decides whether to show the popup before a
 * change lands, and remembers that it has been shown.
 *
 * Two things here depend on Decky rebuilding the plugin's whole screen when this kind of popup closes:
 *
 * (a) The D-pad ring comes back through the shared return-focus registry (modalReturnFocusRegistry.ts):
 *     `rememberModalReturnFocus` before the popup opens, and a registered owner the registry can find
 *     again after the rebuild. A direct reference to the pressed button would be a detached node by the
 *     time the popup closes, so focusing it would do nothing and the ring would land on the tab strip.
 * (b) Accepting must patch the pending session snapshot. `onBeforeDeckyModal` (captureSessionBeforeModal)
 *     snapshots the whole session, every setting included, right before the popup opens, before the
 *     person has chosen anything. The rebuild restores settings from that snapshot in preference to a
 *     fresh read from disk (see `takeRestoredSettingsSnapshot` in usePluginSettings.ts), so without the
 *     patch (`patchPendingSessionSettingsSnapshot`) the still-Off value would always win, however fast
 *     the setting itself saved.
 * (c) The patch makes the rebuilt screen READ the choice, but not save it: the waiting 400 ms save is
 *     cancelled by the rebuild, and the rebuilt screen treats what it restored as already saved. So
 *     "Show thinking" also sends the level straight to `save_settings` (one field) before the box
 *     closes. "Keep it off" sends nothing.
 */
import { useCallback, useEffect, useRef } from "react";
import { showModal } from "@decky/ui";
import { TwoButtonConfirmModal } from "../../shared/TwoButtonConfirmModal";

import type { AskThinkEffortId } from "../settings/askThinkEffort";
import { THINKING_NOTICE_STORAGE_KEY, type DeckyModalSurvivalHooks } from "../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import { rememberModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { patchPendingSessionSettingsSnapshot } from "../plugin-shell/bonsaiSessionSurvival";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";

const THINKING_NOTICE_DESCRIPTION =
  "Thinking shows on screen as it happens and is not checked for spoilers. Show it?";

function hasAcceptedThinkingNotice(): boolean {
  try {
    return window.localStorage.getItem(THINKING_NOTICE_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function markThinkingNoticeAccepted(): void {
  try {
    window.localStorage.setItem(THINKING_NOTICE_STORAGE_KEY, "1");
  } catch {
    /* ignore */
  }
}

/**
 * Sends just the chosen level to the settings file, right now. The settings hook's own save waits
 * 400 ms and the box closing rebuilds the screen first, so the waiting save never runs (the
 * screen would read Brief while the file still said off). The rebuilt screen restores Brief from
 * the patched session copy and counts it as already saved. Same direct-save shape as `turnOnDownloads` in
 * downloadNotice.tsx. A failed send is only logged: the hook's own save still diffs against disk.
 */
async function saveThinkingEffortNow(next: AskThinkEffortId): Promise<void> {
  try {
    await callDeckyWithTimeout<[{ ask_think_effort: AskThinkEffortId }], unknown>(
      "save_settings",
      [{ ask_think_effort: next }],
      DECKY_RPC_TIMEOUT_MS
    );
  } catch (err) {
    console.error("save_settings failed (thinking level)", err);
  }
}

export type ThinkingNoticeGateApi = {
  /**
   * Call this instead of the settings setter directly. The first time this moves the level off
   * Off on this device, it shows the notice and only applies the change if the person presses
   * "Show thinking". Every other change -- Brief/Balanced/Deep between each other, or moving back
   * to Off -- applies right away with no popup.
   */
  requestThinkingEffortChange: (next: AskThinkEffortId) => void;
};

/**
 * In: the level currently saved, the setter that actually saves a new one, and the same two modal
 * lifecycle hooks (`onBeforeDeckyModal`, `onCompleteDeckyModalClose`) the Ollama tab already
 * threads through every other confirm box it opens.
 * Out: a change requester to use in place of the raw setter.
 * Can go wrong: the return-focus registry entry ("ollama-thinking-effort") has to actually be
 * registered by the row for the ring to come back -- if the row is not on screen by the time the
 * popup closes, focus is simply left where it is, the same fallback every other registry entry has.
 */
export function useThinkingNoticeGate(
  askThinkEffort: AskThinkEffortId,
  setAskThinkEffort: (v: AskThinkEffortId) => void,
  modalHooks?: DeckyModalSurvivalHooks
): ThinkingNoticeGateApi {
  const modalHooksRef = useRef(modalHooks);
  useEffect(() => {
    modalHooksRef.current = modalHooks;
  }, [modalHooks]);

  const requestThinkingEffortChange = useCallback(
    (next: AskThinkEffortId) => {
      if (askThinkEffort !== "off" || next === "off" || hasAcceptedThinkingNotice()) {
        setAskThinkEffort(next);
        return;
      }
      modalHooksRef.current?.onBeforeDeckyModal();
      // Remembered before the popup opens, same as every other opener on this screen
      // (modalReturnFocusRegistry.ts) -- `onCompleteDeckyModalClose` below reads this back once
      // the remount has happened and the row exists again.
      rememberModalReturnFocus("ollama-thinking-effort");
      const handle = showModal(
        <TwoButtonConfirmModal
          title="bonsAI - Thinking"
          body={THINKING_NOTICE_DESCRIPTION}
          actionLabel="Show thinking"
          cancelLabel="Keep it off"
          onAction={() => {
            markThinkingNoticeAccepted();
            setAskThinkEffort(next);
            // `onBeforeDeckyModal` already snapshotted the whole session -- including Thinking
            // still at Off -- before this popup ever opened. Decky's remount restores settings
            // from that snapshot in preference to a fresh disk read, so without this patch the
            // choice just made would be silently overwritten with the stale Off the moment the
            // popup closes. downloadNotice.tsx patches the snapshot the same way.
            patchPendingSessionSettingsSnapshot({ askThinkEffort: next });
            // Written to the settings file before the box closes and the screen is rebuilt, so
            // the pick is on disk even though the waiting 400 ms save never gets to run.
            void saveThinkingEffortNow(next);
            modalHooksRef.current?.onCompleteDeckyModalClose(() => handle.Close());
          }}
          onCancel={() => {
            modalHooksRef.current?.onCompleteDeckyModalClose(() => handle.Close());
          }}
        />
      );
    },
    [askThinkEffort, setAskThinkEffort]
  );

  return { requestThinkingEffortChange };
}

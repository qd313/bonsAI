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
 * Used for: OllamaTab, wrapping the Thinking row's own change handler. The box itself (`showThinkingNotice`) is
 * also what picking Deep in the mode menu opens (useAnswerControlChoice.ts).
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
import type { BonsaiSettings, BonsaiSettingsSnapshotInput } from "../settings/bonsaiSettingsSchema";
import { THINKING_NOTICE_STORAGE_KEY, type DeckyModalSurvivalHooks } from "../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import { rememberModalReturnFocus, type ModalReturnFocusId } from "../../shared/dpad/modalReturnFocusRegistry";
import { patchPendingSessionSettingsSnapshot } from "../plugin-shell/bonsaiSessionSurvival";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";

const THINKING_NOTICE_DESCRIPTION =
  "Thinking shows on screen as it happens and is not checked for spoilers. Show it?";

export function hasAcceptedThinkingNotice(): boolean {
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
 * Makes a choice from the notice last. Its box closing rebuilds the plugin's screen, which restores the settings
 * from the copy taken before the box opened and throws away the settings hook's own save, still waiting on its
 * 400 ms. So the choice goes into that copy, and straight to the settings file, just the one field. A failed send
 * is only logged: the hook's own save still compares with the file.
 */
export function keepChoiceFromNotice(
  inSession: Partial<BonsaiSettingsSnapshotInput>,
  inFile: Partial<BonsaiSettings>,
): void {
  patchPendingSessionSettingsSnapshot(inSession);
  callDeckyWithTimeout<[Partial<BonsaiSettings>], unknown>("save_settings", [inFile], DECKY_RPC_TIMEOUT_MS).catch(
    (err: unknown) => console.error("save_settings failed (choice in the thinking notice)", err),
  );
}

/**
 * In: the plugin's two box hooks, the stop that gets the ring back, and what each button does. B and "Keep it
 *     off" are the same answer.
 * Out: nothing; the box is open. "Show thinking" is remembered on this device before `onShow` runs.
 */
export function showThinkingNotice(a: {
  hooks: DeckyModalSurvivalHooks | undefined;
  returnTo: ModalReturnFocusId;
  onShow: () => void;
  onKeepOff?: () => void;
}): void {
  a.hooks?.onBeforeDeckyModal();
  // Remembered before the popup opens, same as every other opener (modalReturnFocusRegistry.ts):
  // the close below reads it back once the screen is rebuilt and the stop exists again.
  rememberModalReturnFocus(a.returnTo);
  const close = () => a.hooks?.onCompleteDeckyModalClose(() => handle.Close());
  const handle = showModal(
    <TwoButtonConfirmModal
      title="bonsAI - Thinking"
      body={THINKING_NOTICE_DESCRIPTION}
      actionLabel="Show thinking"
      cancelLabel="Keep it off"
      onAction={() => {
        markThinkingNoticeAccepted();
        a.onShow();
        close();
      }}
      onCancel={() => {
        a.onKeepOff?.();
        close();
      }}
    />,
  );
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
      showThinkingNotice({
        hooks: modalHooksRef.current,
        returnTo: "ollama-thinking-effort",
        onShow: () => {
          setAskThinkEffort(next);
          keepChoiceFromNotice({ askThinkEffort: next }, { ask_think_effort: next });
        },
      });
    },
    [askThinkEffort, setAskThinkEffort]
  );

  return { requestThinkingEffortChange };
}

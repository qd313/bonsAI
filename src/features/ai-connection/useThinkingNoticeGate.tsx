/**
 * Title: The one-time notice before Thinking turns on
 *
 * Purpose: Thinking is not checked for spoilers, so before a person's first choice that makes the AI think, a box
 * says so: "Thinking shows on screen as it happens and is not checked for spoilers. Show it?" "Show thinking"
 * remembers the yes in this device's own storage, and no box shows again. "Keep it off" (B is the same answer)
 * remembers nothing, so the next such choice asks again.
 *
 * Used for: the Developer tab's Thinking row (developerRowsTuning.tsx) and picking Deep in the mode menu
 * (useAnswerControlChoice.ts). The yes is also read for each question (`thinking_ok`).
 *
 * Solves: Without it a person turns thinking on with no warning that the reasoning appears on screen live and
 * unmasked, including in Strategy mode, where it can describe how a fight or a story ends before they have a chance
 * to say they would rather not see that. The yes is kept the way the beta notice and the on-Deck AI notice are
 * (useDisclaimerAndLocalRuntimeGates.tsx), so all the "seen it once" flags work and live the same way.
 *
 * Does not: Decide what a choice does in either case, or which choices ask: each caller does. Does not decide what
 * a level asks the model to do.
 *
 * Two things here depend on Decky rebuilding the plugin's whole screen when this kind of box closes:
 *
 * (a) The D-pad ring comes back through the shared return-focus registry (modalReturnFocusRegistry.ts):
 *     `rememberModalReturnFocus` before the box opens, and a registered owner the registry can find
 *     again after the rebuild. A direct reference to the pressed button would be a detached node by the
 *     time the box closes, so focusing it would do nothing and the ring would land on the tab strip.
 * (b) A choice made in the box must patch the pending session snapshot. `onBeforeDeckyModal`
 *     (captureSessionBeforeModal) snapshots the whole session, every setting included, right before the box opens,
 *     before the person has chosen anything. The rebuild restores settings from that snapshot in preference to a
 *     fresh read from disk (see `takeRestoredSettingsSnapshot` in usePluginSettings.ts), so without the patch
 *     the old value would always win, however fast the setting itself saved.
 * (c) The patch makes the rebuilt screen READ the choice, but not save it: the waiting 400 ms save is
 *     cancelled by the rebuild, and the rebuilt screen treats what it restored as already saved. So the choice is
 *     also sent straight to `save_settings` (one field) before the box closes (`keepChoiceFromNotice`).
 */
import { showModal } from "@decky/ui";
import { TwoButtonConfirmModal } from "../../shared/TwoButtonConfirmModal";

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

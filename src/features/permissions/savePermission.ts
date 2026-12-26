/**
 * Title: Turning a permission on or off from where it is needed, saved before it is relied on
 *
 * Purpose: The one safe way to change a permission outside the permission switches: a yes to "Turn on internet
 * downloads?", and Allow on the small card in the chat (AllowCard.tsx). The change shows on screen at once and is sent
 * to the back end now, not a moment later like the switches. Only when that save got through does the caller go on.
 *
 * Used for: downloadNotice.tsx and useLogQuestionCard.tsx. index.tsx keeps the shared record current, through
 * `useDownloadPermissionBridge`.
 *
 * Solves: What follows a yes is refused when the back end has not heard of it yet. And when the save fails, the screen
 * goes back to what it showed, so nothing is claimed that the settings file does not have.
 *
 * Does not: Say anything to the person (the caller shows the message). Enforce anything: the back end refuses
 * everything whose permission is off.
 *
 * Gotcha: a Steam box closes the plugin's panel, so the record here is updated by hand after a save. The panel cannot
 * refresh it then. The waiting session note is patched too, or the panel would come back with the old permission.
 */
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import { patchPendingSessionSettingsSnapshot } from "../plugin-shell/bonsaiSessionSurvival";
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";

export type PermissionBridge = {
  /** Internet downloads as they apply now: false while the kids lock is on, and until a yes is saved. */
  enabled: boolean;
  kidsLockActive: boolean;
  /** Stored (not lock-gated) permissions, to save back whole. */
  capabilities: BonsaiCapabilities;
  setCapabilities: (next: BonsaiCapabilities) => void;
  onBeforeDeckyModal: () => void;
  onCompleteDeckyModalClose: (close: () => void) => void;
};

let bridge: PermissionBridge | null = null;

/** The permissions as the plugin's root last said them; null with no root (tests of one screen). */
export function permissionBridge(): PermissionBridge | null {
  return bridge;
}

export function setPermissionBridge(next: PermissionBridge | null): void {
  bridge = next;
}

/**
 * In: the permissions to change, by name.
 * Out: true when the back end took the save. False when it did not, when the kids lock is on, or with no plugin root:
 * the screen is then back to what it was, and nothing was changed on disk.
 */
export async function savePermission(change: Partial<BonsaiCapabilities>): Promise<boolean> {
  const before = bridge;
  if (!before || before.kidsLockActive) return false;
  const next: BonsaiCapabilities = { ...before.capabilities, ...change };
  before.setCapabilities(next);
  patchPendingSessionSettingsSnapshot({ capabilities: next });
  // Off reads as off at once, while its save is on its way. On waits for the save.
  const saving: PermissionBridge = { ...before, capabilities: next, enabled: before.enabled && change.internet_downloads !== false };
  bridge = saving;
  try {
    // The back end tidies the whole permissions block on save, so it is sent whole.
    await callDeckyWithTimeout<[{ capabilities: BonsaiCapabilities }], unknown>(
      "save_settings",
      [{ capabilities: next }],
      DECKY_RPC_TIMEOUT_MS,
    );
    if (bridge === saving) bridge = { ...saving, enabled: saving.enabled || change.internet_downloads === true };
    return true;
  } catch {
    // The screen shows what it showed before, so nothing is sent later behind the person's back.
    if (bridge === saving) bridge = before;
    before.setCapabilities(before.capabilities);
    patchPendingSessionSettingsSnapshot({ capabilities: before.capabilities });
    return false;
  }
}

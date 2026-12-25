/**
 * Title: Knowing which permission switch unblocks which action
 *
 * Purpose: When something a person tries to do is blocked because a permission is off — for
 * example, saving a file when "Save files to Desktop" is off — this file knows which
 * switch in Settings, under Permissions, controls that permission, and the exact sentence to show
 * explaining what to turn on.
 *
 * Used for: the "jump to Permissions" links shown wherever a permission blocks an action, the
 * switches themselves (PermissionsSection.tsx) and Search's list (bonsaiSettingsIndex.ts).
 *
 * Solves: without one shared list, each place that shows a permission-denied message would have
 * to work out on its own which switch to send the person to, and the wording could
 * drift between places that are supposed to say the same thing.
 *
 * Does not: actually move the controller's highlight to that switch or change tabs — that is
 * `usePermissionJump` and bonsaiSettingJump.ts. This file only says where to go.
 *
 * Gotchas: Two separate back-end permissions — reading the media library and reading Steam's own
 * logs — are one switch ("Screenshots and game logs"), so both keys map to the same
 * `game_context_read` target here.
 */
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";

/** Keys aligned with `capabilities.py` CAPABILITY_KEYS and `BonsaiCapabilities`. */
export type BonsaiCapabilityKey = keyof BonsaiCapabilities;

/** The switches, by id. `game_context_read` is the combined media + Proton log switch. */
export type PermissionFocusTargetId =
  | "game_context_read"
  | "filesystem_write"
  | "microphone_access"
  | "internet_downloads";

/** Where the switches are, for the links (usePermissionJump.ts) and Search (bonsaiSettingsIndex.ts). */
export const PERMISSIONS_PLACE = { tab: "settings", section: "permissions" } as const;

const CAPABILITY_TO_FOCUS: Record<BonsaiCapabilityKey, PermissionFocusTargetId> = {
  media_library_access: "game_context_read",
  steam_logs_read: "game_context_read",
  filesystem_write: "filesystem_write",
  microphone_access: "microphone_access",
  internet_downloads: "internet_downloads",
};

/** Standard user-facing deny copy per capability (override per site when context needs it). */
export const PERMISSION_DENY_MESSAGES: Record<BonsaiCapabilityKey, string> = {
  filesystem_write: "Enable Save files to Desktop in Settings, under Permissions, to use this action.",
  media_library_access: "Enable Screenshots and game logs in Settings, under Permissions, to attach screenshots.",
  steam_logs_read:
    "Enable Screenshots and game logs in Settings, under Permissions, to auto-attach Proton logs and screenshots.",
  microphone_access: "Enable Microphone in Settings, under Permissions, to use speech-to-text.",
  internet_downloads: "Enable Internet downloads in Settings, under Permissions, to download.",
};

/** Each switch's name as it is drawn (PermissionsSection.tsx). */
export const PERMISSION_TOGGLE_LABELS: Record<PermissionFocusTargetId, string> = {
  game_context_read: "Screenshots and game logs",
  filesystem_write: "Save files to Desktop",
  microphone_access: "Microphone",
  internet_downloads: "Internet downloads",
};

/** Resolve the switch that unblocks a denied capability. */
export function resolvePermissionFocusTarget(capability: BonsaiCapabilityKey): PermissionFocusTargetId {
  return CAPABILITY_TO_FOCUS[capability];
}

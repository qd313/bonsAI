/**
 * Title: Jumping straight to the permission that was just denied
 *
 * Purpose: When something is blocked because a permission is off, this is what takes the person straight to
 * the matching switch in Settings, under Permissions, instead of dropping them near it and leaving them to
 * find the right row. B goes back to the link.
 *
 * Used for: index.tsx, everywhere a denied permission needs to send the person to turn it on.
 *
 * Solves: The jump itself is the one Search makes (bonsaiSettingJump.ts). What a link adds is the way back to
 * itself (permissionLinks.ts), and that a box closing on the same press must not take the person home again.
 *
 * Does not: Draw the "this needs a permission" message itself — see PermissionDenyAction and wherever each
 * individual feature wires this hook in.
 */
import { useCallback, type MutableRefObject } from "react";

import { clearModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { startSettingJump } from "../search-tab/bonsaiSettingJump";
import { PERMISSIONS_PLACE, resolvePermissionFocusTarget, type BonsaiCapabilityKey } from "./permissionDeepLink";
import { wayBackToLink } from "./permissionLinks";

export type UsePermissionJumpArgs = {
  currentTab: string;
  /** The tab a closing box brings the person back to (useBonsaiPluginShell.ts). */
  returnTabRef: MutableRefObject<string>;
};

/** In: the tab showing, and where a closing box goes back to. Out: the jump, called with the permission that is off. */
export function usePermissionJump({ currentTab, returnTabRef }: UsePermissionJumpArgs): (capability: BonsaiCapabilityKey) => void {
  return useCallback(
    (capability) => {
      /* A link may sit in a box that closes on the same press (saving a note): the close must end here, not at its opener. */
      returnTabRef.current = PERMISSIONS_PLACE.tab;
      clearModalReturnFocus();
      startSettingJump(
        { ...PERMISSIONS_PLACE, row: resolvePermissionFocusTarget(capability) },
        { from: currentTab, goBack: wayBackToLink(currentTab, capability) },
      );
    },
    [currentTab, returnTabRef],
  );
}

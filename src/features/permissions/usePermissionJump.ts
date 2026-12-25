/**
 * Title: Jumping straight to the permission that was just denied
 *
 * Purpose: When something is blocked because a permission is off, this is
 * what takes the person straight to the matching switch — instead of just
 * dropping them near it and leaving them to find the right row themselves —
 * and remembers where to bring them back to afterward. Where the switches are
 * is decided in permissionDeepLink.ts (PERMISSIONS_PLACE): inside Settings,
 * where B goes back to the link, or on the old Permissions tab, with its Back
 * button.
 *
 * Used for: index.tsx, everywhere a denied permission needs to send the
 * person to turn it on.
 *
 * Solves: Two things that have to work together without interfering with
 * each other: remembering which tab to return to, and putting the focus
 * ring on the right switch once the Permissions tab is showing — both
 * while the tab bar's own after-popup-close protections are still in
 * effect.
 *
 * Does not: Draw the "this needs a permission" message itself — see
 * PermissionDenyAction and wherever each individual feature wires this
 * hook in.
 */
import { useCallback, useState, type MutableRefObject } from "react";

import type { BonsaiCapabilityKey } from "./permissionDeepLink";
import { clearModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { startSettingJump } from "../search-tab/bonsaiSettingJump";
import { PERMISSIONS_PLACE, resolvePermissionFocusTarget } from "./permissionDeepLink";
import { wayBackToLink } from "./permissionLinks";
import { armPermissionJump, consumePermissionJumpReturnTab } from "./permissionJumpRegistry";

export type UsePermissionJumpArgs = {
  currentTab: string;
  setCurrentTab: (tabId: string) => void;
  /** The tab a closing box brings the person back to (useBonsaiPluginShell.ts). */
  returnTabRef: MutableRefObject<string>;
};

export function usePermissionJump({ currentTab, setCurrentTab, returnTabRef }: UsePermissionJumpArgs) {
  const [permissionJumpReturnTab, setPermissionJumpReturnTab] = useState<string | null>(null);

  const jumpToPermission = useCallback(
    (capability: BonsaiCapabilityKey) => {
      const focusTarget = resolvePermissionFocusTarget(capability);
      /* A link may sit in a box that closes on the same press (saving a note): the close must end here, not at its opener. */
      returnTabRef.current = PERMISSIONS_PLACE.tab;
      clearModalReturnFocus();
      if (PERMISSIONS_PLACE.section !== null) {
        startSettingJump({ ...PERMISSIONS_PLACE, row: focusTarget }, { from: currentTab, goBack: wayBackToLink(currentTab, capability) });
        return;
      }
      armPermissionJump(currentTab, focusTarget);
      setPermissionJumpReturnTab(currentTab);
      setCurrentTab("permissions");
    },
    [currentTab, setCurrentTab, returnTabRef],
  );

  const returnFromPermissionJump = useCallback(() => {
    const back = consumePermissionJumpReturnTab();
    setPermissionJumpReturnTab(null);
    if (back) setCurrentTab(back);
  }, [setCurrentTab]);

  return {
    jumpToPermission,
    returnFromPermissionJump,
    permissionJumpReturnTab,
  };
}

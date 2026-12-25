/**
 * Title: Settings tab -- the Permissions section's rows
 *
 * Purpose: The rows inside the folded "Permissions" section of Settings. Empty for now: the switches still live
 * on the Permissions tab (permissions/PermissionsTab.tsx), and the section is hidden
 * (permissionsAndAboutSwitch.ts) until they are drawn here.
 *
 * Used for: SettingsTab, inside the "permissions" FoldedSection.
 *
 * Solves: Gives the move its own file and its values, so filling it touches this file and not the tab.
 *
 * Does not: Draw anything yet, or save a permission.
 *
 * Focus: When rows are drawn here, the first one hands Up to the section's line (`onMoveUpFromFirst`) and the
 * last one hands Down to the next line (`onMoveDownFromLast`), as SettingsTabDataSection does. The chain in
 * useSettingsTabFocus.ts enters the section on its first stop from above and its last from below.
 */
import React from "react";

import type { BonsaiCapabilities } from "../bonsaiSettingsSchema";

/** The values the Permissions tab is handed today (PermissionsTab.tsx), passed on to this section. */
export type PermissionsSectionProps = {
  capabilities: BonsaiCapabilities;
  setCapabilities: React.Dispatch<React.SetStateAction<BonsaiCapabilities>>;
  /** Set when the person came here from a "turn this on" link: the tab to go back to. */
  permissionJumpReturnTab?: string | null;
  onReturnFromPermissionJump?: () => void;
  /** Steam's parental lock: every switch shows off. */
  kidsLockActive: boolean;
};

type Props = PermissionsSectionProps & {
  /** Up from the first row: the section's line. */
  onMoveUpFromFirst: () => boolean;
  /** Down from the last row: the next line. */
  onMoveDownFromLast: () => boolean;
};

export const PermissionsSection: React.FC<Props> = () => null;

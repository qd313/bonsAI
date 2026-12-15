/**
 * Title: Settings tab -- the "Offer to ask about new screenshots" switch
 *
 * Purpose: The switch that turns on bonsAI's notice after each Steam screenshot (plan 110d, lane NC). It sits right
 * under the three Screenshot quality buttons, in the same section, and starts off (pick d2-off: nobody gets the
 * notice until they turn it on). Its longer line rides on the row for the help strip at the bottom of the panel.
 * While "Read game & screenshot context" is off the switch is greyed, with one line under it saying what to turn on
 * first, and A on it opens that permission instead of changing anything. While Steam's Kids lock is on it is greyed
 * and shows off, with "Parental controls keep screenshot notices off." under it, and A on it does nothing at all
 * (board 10, tab 6, card k4-A, plan 111); the saved value comes back when the lock ends.
 *
 * Used for: SettingsTab, inside the folded "Screenshot quality" section. The words and the place are board 9's,
 * tab 6, call d2 (docs/demos/mockup-board-9/src/76-shot-notice.js); the words live in settingsTabFolds.ts.
 *
 * Solves: The notice after a screenshot needs a person's yes before it shows, and that yes needs a place to be
 * given and taken back. The value, the permission and the setter come from screenshotNoticeSignal.ts, so nothing
 * new is handed to the tab.
 *
 * Does not: Start or stop the folder watch (the back end does that inside the save), or draw the notice itself.
 *
 * Focus: one stop, Steam's own ToggleField. Its moves sit on a Focusable around it (DenseSwitchRow's `navOnWrapper`,
 * as a ToggleField's own handler cannot claim a press), which carries only Down, handed in by the tab, to the next
 * section's line; Up is Steam's own step to the quality buttons above. The greyed switch is never `disabled`, so it
 * keeps its place in Steam's graph and the walk visits it in both states. The wrapper also hands out its nav node
 * for the Search tab's jump (bonsaiSettingRowNav "screenshot-notice"). See docs/focus-graph.md, "The Settings tab,
 * folded".
 */
import React from "react";
import { PanelSectionRow } from "@decky/ui";

import type { BonsaiCapabilityKey } from "../permissions/permissionDeepLink";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { DenseSwitchRow } from "../folded-tabs/DenseRow";
import { textPx } from "../../styles/textPx";
import { SCREENSHOT_NOTICE_GREYED, SCREENSHOT_NOTICE_LABEL, SCREENSHOT_NOTICE_LOCKED, SETTINGS_ROW_HELP } from "./settingsTabFolds";
import { useScreenshotNotice } from "./screenshotNoticeSignal";

export type SettingsTabScreenshotNoticeRowProps = {
  /** Down (to the next section's line), on the Focusable around the switch. */
  nav?: Record<string, unknown>;
  /** Opens the Permissions tab on "Read game & screenshot context"; A on the greyed switch calls it. */
  onJumpToPermission?: (capability: BonsaiCapabilityKey) => void;
};

/** Greyed rows are 45% opacity and stay stops (docs/design-tokens.md); the line under it is the drawing's 11-point blue-grey. */
const GREYED_OPACITY = 0.45;

export const SettingsTabScreenshotNoticeRow: React.FC<SettingsTabScreenshotNoticeRowProps> = ({ nav, onJumpToPermission }) => {
  const [{ on, permission, locked }, setOn] = useScreenshotNotice();
  const greyed = locked || !permission;
  const onChange = (next: boolean) => {
    if (locked) return;
    if (!permission) {
      onJumpToPermission?.("media_library_access");
      return;
    }
    setOn(next);
  };
  return (
    <PanelSectionRow>
      <div data-bonsai-screenshot-notice-row="true" data-greyed={greyed ? "true" : undefined}>
        <div style={greyed ? { opacity: GREYED_OPACITY } : undefined}>
          <DenseSwitchRow
            label={SCREENSHOT_NOTICE_LABEL}
            help={SETTINGS_ROW_HELP.screenshotNotice}
            checked={on}
            onChange={onChange}
            nav={{ ...nav, navRef: bonsaiSettingRowNav("screenshot-notice") }}
            navOnWrapper
          />
        </div>
        {greyed ? (
          <div
            data-bonsai-screenshot-notice-greyed="true"
            style={{ fontSize: textPx(11), lineHeight: 1.35, color: "#9fb7d5", padding: "0 0 6px", userSelect: "none" }}
          >
            {locked ? SCREENSHOT_NOTICE_LOCKED : SCREENSHOT_NOTICE_GREYED}
          </div>
        ) : null}
      </div>
    </PanelSectionRow>
  );
};

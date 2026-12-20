/**
 * Title: The list of tabs
 *
 * Purpose: Builds the list Steam's own tab component draws from: one row per tab, each with its id, its
 * title and the body shown when that tab is open. Search comes first, then Main, Ollama, Settings and
 * Permissions, then Developer only while the Developer tab is switched on, and About last.
 *
 * Used for: the plugin's main screen (src/index.tsx), which hands in the finished body of each tab and
 * draws the result.
 *
 * Solves: The order of the tabs, which tabs are there, and what each body sits inside (the focus root
 * the tab bar hands the D-pad ring down into, and the panel box where a tab has one) are written once,
 * here, instead of in the middle of the main screen's long wiring.
 *
 * Does not: Build any tab's body (the useXxxTabPayload hooks do), choose which tab is open, or draw
 * the tab bar. The list is rebuilt only when one of the values handed in changes.
 */
import React, { useMemo } from "react";

import { DECKY_TAB_TITLES } from "./tabTitles";
import { TabBodyFocusRoot } from "./TabBodyFocusRoot";

/** One row of the list: what Steam's Tabs component reads. */
type DeckyTabRow = { id: string; title: React.ReactElement; content: React.ReactNode };

/** The finished body of each tab, plus whether the Developer tab is in the list. */
export type UseDeckyTabsArgs = {
  showDeveloperTab: boolean;
  searchTab: React.ReactNode;
  mainTab: React.ReactNode;
  ollamaTab: React.ReactNode;
  settingsTab: React.ReactNode;
  permissionsTab: React.ReactNode;
  developerTab: React.ReactNode;
  aboutTab: React.ReactNode;
};

/**
 * In: the finished body of each tab, and whether the Developer tab is switched on.
 * Out: the rows for Steam's Tabs component, in tab order. The Developer row is there only when
 * `showDeveloperTab` is true.
 * Can go wrong: nothing — it only wraps the bodies it is given.
 */
export function useDeckyTabs({
  showDeveloperTab,
  searchTab,
  mainTab,
  ollamaTab,
  settingsTab,
  permissionsTab,
  developerTab,
  aboutTab,
}: UseDeckyTabsArgs): DeckyTabRow[] {
  return useMemo(
    () => {
      const rows: DeckyTabRow[] = [
        // Search is the first tab, left of Main (plan 92, D129 call 3).
        {
          id: "search",
          title: DECKY_TAB_TITLES.search,
          content: (
            <TabBodyFocusRoot id="search">
              <div
                className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight"
                data-bonsai-tab-panel="search"
              >
                {searchTab}
              </div>
            </TabBodyFocusRoot>
          ),
        },
        {
          id: "main",
          title: DECKY_TAB_TITLES.main,
          // `display: contents` rather than the panel shell the other tabs use. Main lays out
          // with `bonsai-full-bleed-row` and negative margins, and the `--tight` modifier sets
          // `overflow-x: hidden` (styles/sections/scopeBase.ts), which would clip it. A
          // contents box generates no box at all, so this is queryable with provably zero
          // layout effect — it exists only so `snapshotDom` can scope to this panel.
          content: (
            <div data-bonsai-tab-panel="main" style={{ display: "contents" }}>
              {mainTab}
            </div>
          ),
        },
        // Every body but Main sits in a TabBodyFocusRoot so the tab bar can hand the
        // ring down into it and the body can hand it back up (plan 30 W4). Main hands the ring to
        // the chat's own first stop (tabBarExitDown in src/index.tsx), and the top of the chat hands it back.
        {
          id: "ollama",
          title: DECKY_TAB_TITLES.ollama,
          content: <TabBodyFocusRoot id="ollama">{ollamaTab}</TabBodyFocusRoot>,
        },
        {
          id: "settings",
          title: DECKY_TAB_TITLES.settings,
          content: <TabBodyFocusRoot id="settings">{settingsTab}</TabBodyFocusRoot>,
        },
        {
          id: "permissions",
          title: DECKY_TAB_TITLES.permissions,
          content: (
            <TabBodyFocusRoot id="permissions">
              <div
                className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight bonsai-settings-section-stack"
                data-bonsai-tab-panel="permissions"
              >
                {permissionsTab}
              </div>
            </TabBodyFocusRoot>
          ),
        },
      ];
      if (showDeveloperTab) {
        rows.push({
          id: "developer",
          title: DECKY_TAB_TITLES.developer,
          content: <TabBodyFocusRoot id="developer">{developerTab}</TabBodyFocusRoot>,
        });
      }
      rows.push({
        id: "about",
        title: DECKY_TAB_TITLES.about,
        content: (
          <TabBodyFocusRoot id="about">
            <div
              className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight"
              data-bonsai-tab-panel="about"
            >
              {aboutTab}
            </div>
          </TabBodyFocusRoot>
        ),
      });
      return rows;
    },
    [showDeveloperTab, searchTab, mainTab, ollamaTab, settingsTab, permissionsTab, developerTab, aboutTab]
  );
}

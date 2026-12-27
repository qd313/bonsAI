/**
 * Title: Settings tab -- the Reset and developer section's rows
 *
 * Purpose: The rows inside the folded "Reset and developer" section: the Show Developer tab
 * switch, and the two buttons side by side, Clear session... and Clear all data..., each of which opens a
 * Steam confirm box before doing anything.
 *
 * Used for: SettingsTab, inside the "data" FoldedSection.
 *
 * Solves: Keeps the two Clear buttons out of SettingsTab.tsx. Both remember which
 * button to return the ring to once the box closes (modalReturnFocusRegistry) and both tell the plugin
 * shell which tab to come back to (`onBeforeDeckyModal`). The confirm boxes are the shared two-button box
 * (TwoButtonConfirmModal): the clearing on the left and Cancel on the right, where the ring starts, so an A
 * pressed by habit clears nothing.
 *
 * Does not: Clear anything itself: the caller's `onResetSession` and `onClearAllPluginData` do.
 *
 * Focus: Up from the switch goes to the section's line, Down from the pair to the next line, both handed in by the
 * tab. Up into the section comes back to Clear session..., the pair's entry button (useSettingsTabFocus.ts). The pair is
 * one `Focusable` with `flow-children="horizontal"`. Each of the two sits in a `Focusable` of its own too, with its
 * own Steam node, so Search's jump to either lands on that very button. The pair sits inside a panel row, so it takes
 * Steam's own 16 point inset on each side like every other button on the tab.
 */
import React from "react";
import { Button, Focusable, PanelSection, PanelSectionRow, showModal } from "@decky/ui";

import { TwoButtonConfirmModal } from "../../shared/TwoButtonConfirmModal";
import { DenseSwitchRow } from "../folded-tabs/DenseRow";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { SETTINGS_ROW_HELP } from "./settingsTabFolds";
import { registerModalReturnFocusOwner, rememberModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { FOCUS_RING_BTN_CLASS } from "../../styles/settingsGlassButton";
import { textPx } from "../../styles/textPx";

export type SettingsTabDataSectionProps = {
  showDeveloperTab: boolean;
  setShowDeveloperTab: (v: boolean) => void;
  onBeforeDeckyModal: () => void;
  onCompleteDeckyModalClose: (close: () => void) => void;
  onResetSession: () => void;
  onClearAllPluginData: () => void | Promise<void>;
  /** Up from the switch: the section's line. */
  onMoveUpFromFirst: () => boolean;
  /** Down from the pair: the next line. */
  onMoveDownFromLast: () => boolean;
};

const CLEAR_BUTTON_STYLE: React.CSSProperties = {
  flex: 1,
  minWidth: 0,
  minHeight: 34,
  fontSize: textPx(12),
  fontWeight: 600,
  padding: "4px 10px",
  borderRadius: 4,
  border: "1px solid rgba(255,255,255,0.18)",
  background: "linear-gradient(180deg, rgba(255,255,255,0.12) 0%, rgba(255,255,255,0.04) 100%)",
  color: "#e8eef5",
  boxSizing: "border-box",
};

/**
 * The whole section's rows: the Show Developer tab switch and the Clear session... / Clear all data... pair.
 *
 * In: the Developer tab setting and its setter, the callbacks the two confirm boxes call, and the two
 * hand-offs the tab gives (Up to the section's line, Down to the next line).
 * Out: a panel section with the switch row and the button pair row.
 *
 * What can go wrong: nothing here clears anything by itself; a clear happens only from the action button
 * of a confirm box.
 */
export const SettingsTabDataSection: React.FC<SettingsTabDataSectionProps> = ({
  showDeveloperTab,
  setShowDeveloperTab,
  onBeforeDeckyModal,
  onCompleteDeckyModalClose,
  onResetSession,
  onClearAllPluginData,
  onMoveUpFromFirst,
  onMoveDownFromLast,
}) => (
  <PanelSection>
    <PanelSectionRow>
      <div className="bonsai-settings-bleed" style={{ width: "100%" }}>
        <DenseSwitchRow
          label="Show Developer tab"
          help={SETTINGS_ROW_HELP.developerTab}
          checked={showDeveloperTab}
          onChange={(checked) => setShowDeveloperTab(checked)}
          nav={{ onMoveUp: onMoveUpFromFirst }}
          navRef={bonsaiSettingRowNav("developer-tab")}
        />
      </div>
    </PanelSectionRow>
    <PanelSectionRow>
      <Focusable
        className="bonsai-settings-cache-row"
        flow-children="horizontal"
        {...({ onMoveDown: onMoveDownFromLast } as Record<string, unknown>)}
        style={{
          width: "100%",
          minWidth: 0,
          maxWidth: "100%",
          boxSizing: "border-box",
          alignSelf: "stretch",
          display: "flex",
          flexDirection: "row",
          gap: 8,
        }}
      >
        {/* The wrapper takes the button's share of the row. */}
        <Focusable
          style={{ flex: 1, minWidth: 0, display: "flex" }}
          {...({ navRef: bonsaiSettingRowNav("clear-cache") } as Record<string, unknown>)}
        >
          <Button
            className={FOCUS_RING_BTN_CLASS}
            ref={(el: HTMLElement | null) => registerModalReturnFocusOwner("settings-clear-cache", el)}
            data-bonsai-choice-entry="true"
            onClick={() => {
              rememberModalReturnFocus("settings-clear-cache");
              onBeforeDeckyModal();
              const handle = showModal(
                <TwoButtonConfirmModal
                  title="Clear this session?"
                  body={
                    <>
                      <div style={{ marginBottom: 8 }}>
                        Empties the screen. bonsAI forgets what you were talking about and which steps you ticked.
                      </div>
                      <div>Your saved chats stay.</div>
                    </>
                  }
                  /*
                    Two buttons, the action on the left and Cancel on the right where the ring starts (the Delete chat box's shape): an A
                    pressed by habit clears nothing, and B is Cancel too.
                  */
                  actionLabel="Clear"
                  onCancel={() => onCompleteDeckyModalClose(() => handle.Close())}
                  onAction={() => {
                    onResetSession();
                    onCompleteDeckyModalClose(() => handle.Close());
                  }}
                />,
              );
            }}
            style={CLEAR_BUTTON_STYLE}
          >
            Clear session...
          </Button>
        </Focusable>
        {/* Its own stop for the Search tab's jump: the pair's node above enters on Clear cache. The wrapper takes the
            button's share of the row, so the two stay the same width. */}
        <Focusable
          style={{ flex: 1, minWidth: 0, display: "flex" }}
          {...({ navRef: bonsaiSettingRowNav("clear-all-data") } as Record<string, unknown>)}
        >
          <Button
            className={FOCUS_RING_BTN_CLASS}
            ref={(el: HTMLElement | null) => registerModalReturnFocusOwner("settings-clear-all-data", el)}
            onClick={() => {
              rememberModalReturnFocus("settings-clear-all-data");
              /*
                Tells the plugin shell which tab to come back to. Without it the shell comes back to its
                default, Main, so B on this box (or Cancel) would take the panel from Settings
                to Main with the ring on "Main tab". Clear session... above does the same.
              */
              onBeforeDeckyModal();
              const handle = showModal(
                <TwoButtonConfirmModal
                  title="Clear all plugin data?"
                  body={
                    "This resets bonsAI like a fresh install: settings, permissions, chats, notes, cache and logs are deleted. " +
                    "If AI ran on this Deck, its downloaded models and the Ollama install bonsAI set up go too. Desktop logs stay."
                  }
                  /* The wipe on the left and Cancel on the right; see the cache box above. */
                  actionLabel="Clear all data"
                  /* The wipe has no deadline and can take minutes (it deletes models); the box stays up until it
                     answers and ignores Cancel meanwhile, so the button's words say it is working. */
                  actionBusyLabel="Clearing…"
                  onCancel={() => onCompleteDeckyModalClose(() => handle.Close())}
                  onAction={() => {
                    void Promise.resolve(onClearAllPluginData()).finally(() => {
                      onCompleteDeckyModalClose(() => handle.Close());
                    });
                  }}
                />,
              );
            }}
            style={CLEAR_BUTTON_STYLE}
          >
            Clear all data...
          </Button>
        </Focusable>
      </Focusable>
    </PanelSectionRow>
  </PanelSection>
);

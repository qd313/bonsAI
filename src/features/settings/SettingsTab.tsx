/**
 * Title: Settings tab
 *
 * Purpose: The Settings tab: the chat's own settings (how big the words are, how many suggestions show, whether the
 * question box remembers), spoilers, characters, screenshots, voice input, the four permissions, the
 * Developer tab's switch with the two buttons that clear things, and About.
 * Nothing about the AI itself lives here: that is the AI tab.
 *
 * Folded: each section is one line (FoldedSection) showing a summary
 * of its values; A opens or closes it, several can be open at once. Inside, one line per setting; a row's
 * longer text shows in the help strip at the bottom of the panel while the ring is on it; the floating
 * Open all button opens or closes every section.
 *
 * Used for: The Settings tab in index.tsx.
 *
 * Solves: One tab for every general plugin setting that is not about
 * the AI itself, each section wired into the next so the D-pad has a
 * predictable path all the way down.
 *
 * Does not: Host anything about the connection to the AI, its models, or the
 * knowledge base — see OllamaTab for that.
 *
 * How it works:
 *
 *     ┌─ Settings tab ─────────────────────────────────────────┐
 *     │ Chat                 <- Text size, Suggestion chips,   │
 *     │                         Remember what I typed          │
 *     │ Spoilers             <- hide until I tap, how much     │
 *     │ Characters           <- characters/SettingsTab-        │
 *     │                         CharacterSection               │
 *     │ Screenshots          <- quality, the notice's switch   │
 *     │ Voice input          <- VoiceInputSettingsSection      │
 *     │ Permissions          <- sections/PermissionsSection    │
 *     │ Reset and developer  <- SettingsTabDataSection         │
 *     │ About                <- sections/AboutSection          │
 *     └────────────────────────────────────────────────────────┘
 *
 * 1. The sections and their words live in settingsTabFolds.ts; the chain the D-pad
 *    follows between them in useSettingsTabFocus.ts. This file wraps each section's rows in a
 *    FoldedSection inside one FoldedColumn and hands each section's first control Up (to its line) and its
 *    last control Down (to the next line). Between two rows of one section Steam steps along the column.
 * 2. Most rows here are a plain switch or a row of buttons built from a fixed option list, each one
 *    reading and writing a setting directly with no local state of its own.
 * 3. Clear cache and Clear all data both open a Steam ConfirmModal before doing anything (see
 *    SettingsTabDataSection); the accent menu's open state survives a remount of the tab (see
 *    SettingsTabCharacterSection).
 */
import React from "react";
import { PanelSection, PanelSectionRow } from "@decky/ui";
import {
  SCREENSHOT_ATTACHMENT_PRESET_OPTIONS,
  type ScreenshotAttachmentPreset,
  type UnifiedInputPersistenceMode,
} from "./bonsaiSettingsSchema";
import type { AiCharacterAccentIntensityId } from "../characters/aiCharacterAccentIntensity";
import { VoiceInputSettingsSection } from "../voice/VoiceInputSettingsSection";
import type { BonsaiCapabilityKey } from "../permissions/permissionDeepLink";
import { SettingsTabChatTextSizeRow, type ChatTextSizeSetting } from "./SettingsTabChatTextSizeRow";
import { SettingsTabChoiceRow } from "./SettingsTabChoiceRow";
import { SettingsTabSuggestionChipsRow, type SuggestionChipsSetting } from "./SettingsTabSuggestionChipsRow";
import { SettingsTabScreenshotNoticeRow } from "./SettingsTabScreenshotNoticeRow";
import { SettingsTabSpoilerTierRow, type SpoilerTierSetting } from "./SettingsTabSpoilerTierRow";
import { SettingsTabCharacterSection } from "../characters/SettingsTabCharacterSection";
import { SettingsTabDataSection } from "./SettingsTabDataSection";
import { useSettingsTabFocus } from "./useSettingsTabFocus";
import { PermissionsSection, type PermissionsSectionProps } from "./sections/PermissionsSection";
import { AboutSection, type AboutSectionProps } from "./sections/AboutSection";
import type { VoiceSttModelId } from "./bonsaiSettingsSchema";
import { FoldedColumn, FoldedSection, foldLineBelow, takeFoldLine } from "../folded-tabs/FoldedSection";
import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { FoldAllButton } from "../folded-tabs/FoldAllButton";
import { TabHelpStrip } from "../folded-tabs/TabHelpStrip";
import { DenseSwitchRow } from "../folded-tabs/DenseRow";
import {
  SCREENSHOT_PRESET_LABEL,
  SETTINGS_FOLD_TAB,
  SETTINGS_ROW_HELP,
  SETTINGS_SECTIONS,
  settingsSectionSummaries,
  type SettingsSectionId,
} from "./settingsTabFolds";

export type SettingsTabProps = {
  screenshotAttachmentPreset: ScreenshotAttachmentPreset;
  setScreenshotAttachmentPreset: (v: ScreenshotAttachmentPreset) => void;

  unifiedInputPersistenceMode: UnifiedInputPersistenceMode;
  setUnifiedInputPersistenceMode: (v: UnifiedInputPersistenceMode) => void;

  /** How big the words are, everywhere in the plugin: tiny, small, normal or large. */
  chatTextSizeSetting: ChatTextSizeSetting;

  /** How much a Strategy answer hides: Hide more, Default or Hide less. */
  spoilerTierSetting: SpoilerTierSetting;

  aiCharacterEnabled: boolean;
  setAiCharacterEnabled: (v: boolean) => void;
  aiCharacterRandom: boolean;
  aiCharacterPresetId: string;
  aiCharacterCustomText: string;
  aiCharacterAccentIntensity: AiCharacterAccentIntensityId;
  setAiCharacterAccentIntensity: (v: AiCharacterAccentIntensityId) => void;

  showDeveloperTab: boolean;
  setShowDeveloperTab: (v: boolean) => void;

  strategySpoilerMaskingEnabled: boolean;
  setStrategySpoilerMaskingEnabled: (v: boolean) => void;

  /** How many suggestion buttons sit above the question box: Two, One or Off. */
  suggestionChipsSetting: SuggestionChipsSetting;

  voiceSttModel: VoiceSttModelId;
  setVoiceSttModel: (v: VoiceSttModelId) => void;
  microphoneAccessEnabled: boolean;
  onJumpToPermission?: (capability: BonsaiCapabilityKey) => void;


  onOpenCharacterPicker: () => void;
  onBeforeDeckyModal: () => void;
  onCompleteDeckyModalClose: (close: () => void) => void;
  onResetSession: () => void;
  onClearAllPluginData: () => void | Promise<void>;

  /** What Permissions and About need, as one bundle. */
  movedSections: { permissions: PermissionsSectionProps; about: AboutSectionProps };
};

/**
 * The whole tab. See "How it works" above for the layout and flow.
 *
 * In: every setting this tab shows plus a setter for each one, the AI
 * character's current selection (to preview it on the picker button), and
 * callbacks to open the character picker, clear the session, wipe all
 * plugin data, and manage a nested Decky modal's focus handoff.
 * Out: the folded sections in the order drawn above.
 *
 * What can go wrong: nothing here talks to the backend directly except the
 * two Clear buttons — everything else is a settings read/write handed
 * straight to the caller.
 */
export const SettingsTab: React.FC<SettingsTabProps> = ({
  screenshotAttachmentPreset,
  setScreenshotAttachmentPreset,
  unifiedInputPersistenceMode,
  setUnifiedInputPersistenceMode,
  chatTextSizeSetting,
  spoilerTierSetting,
  aiCharacterEnabled,
  setAiCharacterEnabled,
  aiCharacterRandom,
  aiCharacterPresetId,
  aiCharacterCustomText,
  aiCharacterAccentIntensity,
  setAiCharacterAccentIntensity,
  showDeveloperTab,
  setShowDeveloperTab,
  strategySpoilerMaskingEnabled,
  setStrategySpoilerMaskingEnabled,
  suggestionChipsSetting,
  voiceSttModel,
  setVoiceSttModel,
  microphoneAccessEnabled,
  onJumpToPermission,
  onOpenCharacterPicker,
  onBeforeDeckyModal,
  onCompleteDeckyModalClose,
  onResetSession,
  onClearAllPluginData,
  movedSections: { permissions, about },
}) => {
  const { chain, bodyRef } = useSettingsTabFocus();
  const summaries = settingsSectionSummaries({
    chatTextSize: chatTextSizeSetting.value,
    spoilerMasking: strategySpoilerMaskingEnabled,
    aiCharacterEnabled,
    screenshotAttachmentPreset,
    voiceSttModel,
    permissions,
  });
  /** Up from a section's first control goes to its line; Down from its last goes to the next line. */
  const up = (id: SettingsSectionId) => () => takeFoldLine(SETTINGS_FOLD_TAB, id);
  const down = (id: SettingsSectionId) => () => foldLineBelow(SETTINGS_FOLD_TAB, chain, id);
  const fold = (id: SettingsSectionId, children: React.ReactNode) => (
    <FoldedSection
      key={id}
      tab={SETTINGS_FOLD_TAB}
      chain={chain}
      id={id}
      title={SETTINGS_SECTIONS.find((x) => x.id === id)!.title}
      summary={summaries[id]}
    >
      <div ref={bodyRef(id)}>{children}</div>
    </FoldedSection>
  );

  return (
    <div
      className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight bonsai-settings-section-stack bonsai-folded-tab"
      data-bonsai-tab-panel="settings"
    >
      <FoldedColumn>
        {fold(
          "chat",
          <PanelSection>
            <SettingsTabChatTextSizeRow setting={chatTextSizeSetting} nav={{ onMoveUp: up("chat") }} />
            <SettingsTabSuggestionChipsRow setting={suggestionChipsSetting} />
            <PanelSectionRow>
              <DenseSwitchRow
                label="Remember what I typed"
                help={SETTINGS_ROW_HELP.remember}
                checked={unifiedInputPersistenceMode === "persist_all"}
                onChange={(checked) => setUnifiedInputPersistenceMode(checked ? "persist_all" : "no_persist")}
                nav={{ onMoveDown: down("chat") }}
                navRef={bonsaiSettingRowNav("remember-typed")}
                navOnWrapper
              />
            </PanelSectionRow>
          </PanelSection>,
        )}

        {fold(
          "spoilers",
          <PanelSection>
            <PanelSectionRow>
              <DenseSwitchRow
                label="Hide spoilers until I tap"
                help={SETTINGS_ROW_HELP.spoilers}
                checked={strategySpoilerMaskingEnabled}
                onChange={(checked) => setStrategySpoilerMaskingEnabled(checked)}
                nav={{ onMoveUp: up("spoilers"), onMoveDown: () => takeNavFocus("spoiler-tier-default") }}
                navOnWrapper
              />
            </PanelSectionRow>
            <SettingsTabSpoilerTierRow setting={spoilerTierSetting} nav={{ onMoveDown: down("spoilers") }} />
          </PanelSection>,
        )}

        {fold(
          "character",
          <SettingsTabCharacterSection
            aiCharacterEnabled={aiCharacterEnabled}
            setAiCharacterEnabled={setAiCharacterEnabled}
            aiCharacterRandom={aiCharacterRandom}
            aiCharacterPresetId={aiCharacterPresetId}
            aiCharacterCustomText={aiCharacterCustomText}
            aiCharacterAccentIntensity={aiCharacterAccentIntensity}
            setAiCharacterAccentIntensity={setAiCharacterAccentIntensity}
            onOpenCharacterPicker={onOpenCharacterPicker}
            onMoveUpFromFirst={up("character")}
            onMoveDownFromLast={down("character")}
          />,
        )}

        {fold(
          "screenshot",
          <PanelSection>
            <SettingsTabChoiceRow
              label="Picture quality"
              help={SETTINGS_ROW_HELP.screenshot}
              options={SCREENSHOT_ATTACHMENT_PRESET_OPTIONS.map((option) => ({
                id: option,
                label: SCREENSHOT_PRESET_LABEL[option],
                ariaLabel: `Set picture quality to ${SCREENSHOT_PRESET_LABEL[option]}`,
              }))}
              value={screenshotAttachmentPreset}
              onPick={setScreenshotAttachmentPreset}
              nav={{ onMoveUp: up("screenshot"), navRef: bonsaiSettingRowNav("screenshot-quality") }}
            />
            {/* The screenshot notice's switch sits right under the buttons. Down from the buttons to it is Steam's own step. */}
            <SettingsTabScreenshotNoticeRow nav={{ onMoveDown: down("screenshot") }} onJumpToPermission={onJumpToPermission} />
          </PanelSection>,
        )}

        {fold(
          "voiceinput",
          <VoiceInputSettingsSection
            voiceSttModel={voiceSttModel}
            setVoiceSttModel={setVoiceSttModel}
            microphoneAccessEnabled={microphoneAccessEnabled}
            onJumpToPermission={onJumpToPermission}
            onMoveUpFromFirst={up("voiceinput")}
            onMoveDownFromLast={down("voiceinput")}
          />,
        )}

        {fold(
          "permissions",
          <PermissionsSection {...permissions} onMoveUpFromFirst={up("permissions")} onMoveDownFromLast={down("permissions")} />,
        )}

        {fold(
          "data",
          <SettingsTabDataSection
            showDeveloperTab={showDeveloperTab}
            setShowDeveloperTab={setShowDeveloperTab}
            onBeforeDeckyModal={onBeforeDeckyModal}
            onCompleteDeckyModalClose={onCompleteDeckyModalClose}
            onResetSession={onResetSession}
            onClearAllPluginData={onClearAllPluginData}
            onMoveUpFromFirst={up("data")}
            onMoveDownFromLast={down("data")}
          />,
        )}

        {fold(
          "about",
          <AboutSection {...about} onMoveUpFromFirst={up("about")} onMoveDownFromLast={down("about")} />,
        )}
      </FoldedColumn>

      {/* Room under the last line, so the last rows can scroll up clear of the strip and the button. */}
      <div className="bonsai-fold-tail" aria-hidden="true" />
      <TabHelpStrip tab={SETTINGS_FOLD_TAB}>
        <FoldAllButton tab={SETTINGS_FOLD_TAB} chain={chain} />
      </TabHelpStrip>
    </div>
  );
};

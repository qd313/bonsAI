/**
 * Title: Settings tab -- the suggestion chips row
 *
 * Purpose: The "Suggestion chips" choice in Settings: Two, One or Off, drawn as three buttons side by side. It
 * says how many suggestion buttons sit above the question box.
 *
 * Used for: SettingsTab, the second row of its folded "Chat" section. The words that explain the three ride on the
 * row for the help strip at the bottom of the panel, not above the buttons.
 *
 * Solves: A person could go down to one suggestion but never to none. One row with three choices does both, in the
 * place the old switch had.
 *
 * Does not: Draw the row above the question box (MainTabPresetRow.tsx gets the count), or hide the first-time help
 * button or the screenshot offer, which are not suggestions.
 *
 * Focus: the Text size row's shape (SettingsTabChoiceRow): one `Focusable` with `flow-children="horizontal"` holding
 * three buttons. It carries no move of its own: Up to Text size, Down to "Remember what I typed", Left and Right are
 * all Steam's (see docs/focus-graph.md, "The Settings tab").
 */
import React from "react";

import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { SUGGESTION_CHIPS_OPTIONS, type SuggestionChips } from "./bonsaiSettingsSchema";
import { SETTINGS_ROW_HELP, SUGGESTION_CHIPS_LABEL } from "./settingsTabFolds";
import { SettingsTabChoiceRow } from "./SettingsTabChoiceRow";

/**
 * The saved choice and the way to change it, handed down as ONE prop: the main screen's hand-down to its tabs is
 * counted and may only shrink (scripts/ratchet.json, "shell_props_to_tabs"), the same reason as Text size.
 */
export type SuggestionChipsSetting = {
  value: SuggestionChips;
  set: (v: SuggestionChips) => void;
};

export type SettingsTabSuggestionChipsRowProps = {
  setting: SuggestionChipsSetting;
};

export const SettingsTabSuggestionChipsRow: React.FC<SettingsTabSuggestionChipsRowProps> = ({
  setting: { value, set },
}) => (
  <SettingsTabChoiceRow
    label="Suggestion chips"
    help={SETTINGS_ROW_HELP.chips}
    options={SUGGESTION_CHIPS_OPTIONS.map((choice) => ({
      id: choice,
      label: SUGGESTION_CHIPS_LABEL[choice],
      ariaLabel: `Set suggestion chips to ${SUGGESTION_CHIPS_LABEL[choice]}`,
    }))}
    value={value}
    onPick={set}
    nav={{ navRef: bonsaiSettingRowNav("suggestion-chips") }}
    rowProps={{ "data-bonsai-suggestion-chips-row": "true" }}
  />
);

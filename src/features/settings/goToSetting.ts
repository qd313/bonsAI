/**
 * Title: "Take me there": from the chat to one of bonsAI's settings, and B back
 *
 * Purpose: Shows the setting's tab with its section open and the highlight on its row. B there comes back to the question
 * box.
 *
 * Used for: useSettingWayCard.tsx and useSettingOfferRow.tsx.
 *
 * Solves: The second A of a quick hand must not press the switch that the first one led to.
 *
 * Does not: Change a setting. The jump itself is bonsaiSettingJump.ts.
 */
import { ignoreFastA } from "../../shared/dpad/ignoreFastA";
import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { ringOnto, showPlace, startSettingJump } from "../search-tab/bonsaiSettingJump";
import { settingRow } from "./settingWayWords";

function backToTheQuestionBox(): boolean {
  showPlace({ tab: "main", section: null }, "settings");
  ringOnto({ tab: "main", section: null, takeRow: () => takeNavFocus("unified-input") });
  return true;
}

/** In: the setting's id in the list. Out: false when there is no way there; nothing has moved then. */
export function goToSetting(setting: string): boolean {
  const row = settingRow(setting);
  const button = uiGamepadFocusElement();
  if (!row || !startSettingJump(row, { from: "main", goBack: backToTheQuestionBox })) return false;
  ignoreFastA(() => {
    const now = uiGamepadFocusElement();
    return now === button ? null : now;
  });
  return true;
}

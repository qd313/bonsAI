/**
 * Title: The saved settings added for 0.7.0, on the screen's side
 * Purpose: A file from 0.6.0 gives the new choices, keeps the old values, and reads the same twice.
 * Used for: Guarding `bonsaiSettingsNormalizers.ts` and `bonsaiSettingsOldChoices.ts`.
 * Solves: The single rules are cases in `tests/contracts/settings-hostile-inputs.json`, which both
 *         languages run; one clean-up cannot show what a second start, or a damaged file, does.
 * Does not: Touch a file. The back end owns the file (`tests/test_settings_new_choices.py`).
 */
import { describe, expect, it } from "vitest";

import { normalizeSettings } from "./bonsaiSettingsNormalizers";
import { toBonsaiSettingsPayload } from "./settingsPayload";

const OLD_FILE = {
  ask_mode: "expert",
  reply_verbosity: "caveman",
  ask_think_effort: "low",
  preset_single_chip: true,
};

const NEW_DEFAULTS = {
  answer_control: "auto",
  tune_mode: "auto",
  tune_length: "auto",
  tune_thinking: "auto",
  suggestion_chips: "two",
  log_question_off: false,
};

describe("the saved settings added for 0.7.0", () => {
  it("an old file gives the new choices and keeps the old values", () => {
    expect(normalizeSettings(OLD_FILE)).toMatchObject({ ...OLD_FILE, answer_control: "auto", suggestion_chips: "one" });
  });

  it("a second clean-up changes nothing", () => {
    for (const file of [{}, OLD_FILE, { reply_verbosity: "terse" }, { terse_mode: true }, { log_question_off: true }]) {
      const once = normalizeSettings(file);
      expect(normalizeSettings(once)).toEqual(once);
    }
  });

  it("a damaged file gives the defaults", () => {
    for (const file of [null, undefined, 42, "a sentence", [1, 2, 3]]) {
      expect(normalizeSettings(file)).toMatchObject(NEW_DEFAULTS);
    }
  });

  it("the save message carries the new names beside the old ones", () => {
    const screen = {
      answerControl: "quick",
      tuneMode: "strategy",
      tuneLength: "detailed",
      tuneThinking: "high",
      suggestionChips: "off",
      logQuestionOff: true,
      askMode: "expert",
      presetSingleChip: true,
    } as unknown as Parameters<typeof toBonsaiSettingsPayload>[0];
    expect(toBonsaiSettingsPayload(screen)).toMatchObject({
      answer_control: "quick",
      tune_mode: "strategy",
      tune_length: "detailed",
      tune_thinking: "high",
      suggestion_chips: "off",
      log_question_off: true,
      ask_mode: "expert",
      preset_single_chip: true,
    });
  });
});

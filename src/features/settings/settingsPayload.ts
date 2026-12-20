/**
 * Title: The two names of every setting, and the message that saves them
 *
 * Purpose: Every setting has two names. The back end and `settings.json` spell it in snake_case
 * (`latency_warning_seconds`): the saved name. The screen spells it in camelCase
 * (`latencyWarningSeconds`): the screen's name. This file holds the one rule that turns a saved name
 * into the screen's name, builds the table of every pair from it (`SETTINGS_FIELD_BACKEND_KEY`), and
 * walks that table to turn everything the screen currently has into the one object the back end
 * expects (`toBonsaiSettingsPayload`). It is the only place the pairs are worked out, and no pair is
 * written down by hand.
 *
 * How a name becomes the other name: the saved names are the keys that `normalizeSettings({})` gives,
 * which is every setting once. Each underscore that is followed by a letter or a digit is dropped and
 * that character is made a capital: `ai_character_random` becomes `aiCharacterRandom`. The screen-side
 * type `BonsaiSettingsSnapshotInput` (bonsaiSettingsSchema.ts) is worked out by TypeScript from
 * `BonsaiSettings` with the same rule, so the type and this table cannot disagree, and a screen name
 * that is not what the rule gives does not type-check where it is used. `usePluginSettings.readBack.test.ts`
 * applies the same rule once more, on its own, and fails naming the setting if the hook does not
 * carry it.
 *
 * Used for: every save. That is the Save the user presses in Settings, and also the saves that happen
 * on their own the moment something is picked -- choosing an AI character, or granting a permission.
 * Those pass a second argument holding just the setting that changed, which is laid over the top of
 * the rest, so the save carries the new value without waiting for the screen to catch up. The
 * settings hook reads the table from here too, to move between the two shapes.
 *
 * Solves: without this, every place that saves would spell all the names out for itself, and a
 * setting forgotten in one of them would quietly stop being saved from one screen while working
 * fine from another. Here a new setting needs no line at all: it is in the table as soon as
 * `normalizeSettings({})` has it, and it is in the save message as soon as the table has it.
 *
 * Does not: check anything but the names. Whatever the screen hands over is what gets sent. Reading
 * settings back the other way, and filling in anything an older saved file is missing, is a
 * different file (bonsaiSettingsNormalizers). It must never import `usePluginSettings.ts`: the hook
 * imports this file.
 *
 * Gotchas:
 *   - If a saved name does not follow the rule, this file stops the plugin loading: it throws when it
 *     is first imported, and the message names the setting. A saved name must be lowercase letters
 *     and digits in parts joined by single underscores, starting with a letter, and two saved names
 *     must not give the same screen name (`a1_b` and `a_1_b` both give `a1B`). Nothing is
 *     guessed or skipped, because a setting that was quietly left out of the table would be left out
 *     of every save. The fix is to give the new setting a name that follows the rule. There is no
 *     list of exceptions. A saved name that players already have cannot be renamed without losing
 *     what they saved, so if one ever really could not follow the rule, the exception would have to
 *     be added here by hand, with a test that names it.
 *   - A setting added to `BonsaiSettings` cannot be forgotten *here*: `normalizeSettings` has to
 *     return it (its return type needs every field), and the table is built from what it returns.
 *   - The second argument wins outright. A value passed in it overrides the screen's own value for
 *     that setting, which is the point -- the screen has not been told about the change yet -- but
 *     it means passing a stale one here saves the stale one.
 *   - The keys of the message come out in the order of the table, which is the order
 *     `normalizeSettings` builds its result in. Nothing reads that order: the back end sorts the
 *     file when it writes it.
 */
import { normalizeSettings } from "./bonsaiSettingsNormalizers";
import type { BonsaiSettings, BonsaiSettingsSnapshotInput } from "./bonsaiSettingsSchema";

/** A saved name the rule can handle: lowercase letters and digits in parts joined by single underscores, starting with a letter. */
const SAVED_NAME_SHAPE = /^[a-z][a-z0-9]*(_[a-z0-9]+)*$/;

/**
 * The rule: drop each underscore that is followed by a letter or a digit and make that character a
 * capital. The same rule as `CamelCase` (the type) in bonsaiSettingsSchema.ts and `camel` in
 * usePluginSettings.readBack.test.ts. Throws, naming the setting, for a name the rule cannot handle.
 */
function screenNameOf(savedName: string): string {
  if (!SAVED_NAME_SHAPE.test(savedName)) {
    throw new Error(
      `Saved setting name "${savedName}" does not follow the naming rule (see the header of settingsPayload.ts)`,
    );
  }
  return savedName.replace(/_([a-z0-9])/g, (_match, next: string) => next.toUpperCase());
}

function buildNameTable(): Record<keyof BonsaiSettingsSnapshotInput, keyof BonsaiSettings> {
  const table: Record<string, string> = {};
  for (const savedName of Object.keys(normalizeSettings({}))) {
    const screenName = screenNameOf(savedName);
    if (Object.prototype.hasOwnProperty.call(table, screenName)) {
      throw new Error(
        `Saved setting names "${table[screenName]}" and "${savedName}" both become "${screenName}" on the screen`,
      );
    }
    table[screenName] = savedName;
  }
  // The cast is needed because the keys are worked out while the program runs, so the compiler
  // sees plain strings. The type of the result is the type worked out from `BonsaiSettings`.
  return table as Record<keyof BonsaiSettingsSnapshotInput, keyof BonsaiSettings>;
}

/**
 * Every setting: the screen's name on the left, the saved name on the right. Built once, when the
 * file is first imported.
 */
export const SETTINGS_FIELD_BACKEND_KEY = buildNameTable();

/** The screen's names, in table order, for code that walks every setting. */
export const SETTINGS_FIELD_KEYS = Object.keys(SETTINGS_FIELD_BACKEND_KEY) as (keyof BonsaiSettingsSnapshotInput)[];

/** Build the object the back end expects. The second argument, when given, is laid over the top -- that is how picking a character or granting a permission saves straight away. */
export function toBonsaiSettingsPayload(
  input: BonsaiSettingsSnapshotInput,
  patch?: Partial<BonsaiSettings>,
): BonsaiSettings {
  const saved: Record<string, unknown> = {};
  for (const screenName of SETTINGS_FIELD_KEYS) {
    saved[SETTINGS_FIELD_BACKEND_KEY[screenName]] = input[screenName];
  }
  // The cast is needed because `saved` is filled by name while the program runs. The loop above
  // gives it exactly the saved names that `BonsaiSettings` lists.
  return { ...saved, ...patch } as BonsaiSettings;
}

/**
 * The fields in `next` that differ from `baseline`, keyed the way the backend expects.
 *
 * Used by the automatic background save in `usePluginSettings.ts`. Sending only what actually
 * changed -- instead of a full copy of every setting on every save -- means a field this tab
 * never touched (a QA batch written straight to settings.json, a knowledge-base download
 * finishing in the background, a sanitizer command another Ask handled) survives the next
 * autosave instead of being silently reverted by a stale belief about it. The backend's own
 * `save_settings` already merges an incoming payload over a fresh read of disk, so leaving a
 * field out of the payload is what tells it "leave this one alone."
 *
 * Iterates `Object.keys(next)` rather than a hand-written field list, so it cannot drift from
 * `BonsaiSettings`.
 */
export function diffBonsaiSettingsPayload(
  baseline: BonsaiSettings,
  next: BonsaiSettings,
): Partial<BonsaiSettings> {
  const patch: Record<string, unknown> = {};
  (Object.keys(next) as (keyof BonsaiSettings)[]).forEach((key) => {
    if (JSON.stringify(next[key]) !== JSON.stringify(baseline[key])) {
      patch[key] = next[key];
    }
  });
  return patch as Partial<BonsaiSettings>;
}

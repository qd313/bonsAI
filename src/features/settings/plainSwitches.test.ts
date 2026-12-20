/**
 * Title: Every plain on/off setting reads the plain rule (screen side)
 *
 * Purpose: Take every name in plainSwitches.ts (written from scripts/settings_list.json), send it
 * through `normalizeSettings` with a dozen saved values, and check it reads the plain rule: off
 * unless saved as exactly `true`, or on unless saved as exactly `false`.
 * Used for: Catching a listed setting that also got a rule of its own, written in a shape that
 * `scripts/settings_list.py --check` does not search for. The special rules are laid over the table
 * afterwards, so such a rule would make the list's row do nothing.
 * Solves: A listed setting that quietly reads differently on the screen than on the back end.
 * Does not: Cover the settings that are not on the list. The back end's twin is in
 * tests/test_settings_list.py.
 */
import { describe, expect, it } from "vitest";

import { normalizeSettings } from "./bonsaiSettingsNormalizers";
import { PLAIN_SWITCHES } from "./plainSwitches";

const NO_VALUE = Symbol("no value");
const SAVED_VALUES: unknown[] = [true, false, "true", "false", "off", "", 0, 1, [], {}, null, NO_VALUE];

describe("every listed plain on/off setting reads the plain rule", () => {
  it("has settings to check", () => {
    expect(Object.keys(PLAIN_SWITCHES).length).toBeGreaterThan(0);
  });

  for (const [name, onForFreshInstall] of Object.entries(PLAIN_SWITCHES)) {
    it(`${name}: ${onForFreshInstall ? "on unless saved as exactly false" : "off unless saved as exactly true"}`, () => {
      for (const saved of SAVED_VALUES) {
        const input = saved === NO_VALUE ? {} : { [name]: saved };
        const got = (normalizeSettings(input) as unknown as Record<string, unknown>)[name];
        const plain = onForFreshInstall ? saved !== false : saved === true;
        expect(got, `"${name}" must read the plain rule, but did not for ${JSON.stringify(saved) ?? "(no value)"}`).toBe(plain);
      }
    });
  }
});

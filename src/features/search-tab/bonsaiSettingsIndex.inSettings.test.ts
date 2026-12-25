/**
 * Title: Search's list of bonsAI's settings, with Permissions and About inside Settings
 * Purpose: With the switch for the two sections on: every section of Settings has an entry, the permissions are found
 *          by their new names and still by the old ones, "permissions", "about" and "reply language" each find their
 *          place, and nothing points at the old Permissions tab any more.
 * Used for: bonsaiSettingsIndex.ts, permissionDeepLink.ts (PERMISSIONS_PLACE).
 * Does not: Cover the switch off (bonsaiSettingsIndex.test.ts) or jump anywhere (permissionLinks.test.tsx).
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("../settings/sections/permissionsAndAboutSwitch", () => ({ PERMISSIONS_AND_ABOUT_IN_SETTINGS: true }));

import { PERMISSION_TOGGLE_LABELS } from "../permissions/permissionDeepLink";
import { SETTINGS_SECTIONS } from "../settings/settingsTabFolds";
import { BONSAI_SETTINGS_INDEX, bonsaiSettingCrumb, matchBonsaiSettings } from "./bonsaiSettingsIndex";

const labels = (word: string) => matchBonsaiSettings(word).map((e) => e.label);

describe("with Permissions and About inside Settings", () => {
  it("every section of Settings has an entry, and none points at the old Permissions tab", () => {
    for (const s of SETTINGS_SECTIONS) {
      expect(BONSAI_SETTINGS_INDEX.some((e) => e.tab === "settings" && e.section === s.id), s.id).toBe(true);
    }
    expect(BONSAI_SETTINGS_INDEX.filter((e) => e.tab === "permissions")).toEqual([]);
  });

  it("each switch is in the Permissions section, under the name it is drawn with", () => {
    for (const [row, label] of Object.entries(PERMISSION_TOGGLE_LABELS)) {
      const entry = BONSAI_SETTINGS_INDEX.find((e) => e.label === label)!;
      expect(entry).toMatchObject({ tab: "settings", section: "permissions", row });
      expect(bonsaiSettingCrumb(entry)).toBe("bonsAI Settings > Permissions");
    }
  });

  it.each([
    ["permissions", "Permissions"],
    ["read game & screenshot context", "Screenshots and game logs"],
    ["voice input (microphone)", "Microphone"],
    ["about", "About"],
    ["bugs and requests", "About"],
    ["reply language", "Answer language"],
  ])("%s finds %s", (word, label) => {
    expect(labels(word)).toContain(label);
  });

  it("no name stands twice", () => {
    const all = BONSAI_SETTINGS_INDEX.map((e) => e.label);
    expect(new Set(all).size).toBe(all.length);
  });
});

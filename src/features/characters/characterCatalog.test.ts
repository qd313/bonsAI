import { describe, expect, it } from "vitest";
import {
  ALL_PRESET_IDS,
  CHARACTER_CATALOG_SECTIONS,
  findCatalogEntry,
  formatAiCharacterSelectionLine,
  isValidPresetId,
  resolveAvatarBadgeLetterFromDisplayLabel,
  resolveMainTabAvatarBadgeLetter,
  resolveMainTabAvatarPresetId,
} from "./characterCatalog";
import { CHARACTER_PROPS } from "./characterPropGlyphAppearance";
import { CHARACTER_UI_ACCENT_MAIN_BY_PRESET } from "./characterUiAccent";

describe("characterCatalog", () => {
  it("exposes a non-empty allowlist of preset ids", () => {
    expect(ALL_PRESET_IDS.length).toBeGreaterThan(10);
    expect(isValidPresetId("cp2077_jackie")).toBe(true);
    expect(isValidPresetId("not_a_real_id")).toBe(false);
  });

  it("findCatalogEntry resolves known ids", () => {
    const j = findCatalogEntry("cp2077_jackie");
    expect(j?.workTitle).toContain("Cyberpunk");
    expect(j?.entry.label).toContain("Jackie");
  });

  it("resolveAvatarBadgeLetterFromDisplayLabel uses first Unicode letter", () => {
    expect(resolveAvatarBadgeLetterFromDisplayLabel("GLaDOS")).toBe("G");
    expect(resolveAvatarBadgeLetterFromDisplayLabel("… 123")).toBe("?");
  });

  it("formatAiCharacterSelectionLine covers random, preset, custom, empty", () => {
    expect(formatAiCharacterSelectionLine({ random: true, presetId: "", customText: "" })).toBe("Random");
    expect(
      formatAiCharacterSelectionLine({ random: false, presetId: "cp2077_jackie", customText: "" })
    ).toContain("Jackie");
    expect(
      formatAiCharacterSelectionLine({ random: false, presetId: "", customText: "Custom hero" })
    ).toContain("Custom hero");
    expect(formatAiCharacterSelectionLine({ random: false, presetId: "", customText: "" })).toBe("Choose character…");
  });

  it("resolveMainTabAvatarPresetId returns null when disabled", () => {
    expect(
      resolveMainTabAvatarPresetId({
        enabled: false,
        random: true,
        presetId: "cp2077_jackie",
        customText: "",
      })
    ).toBeNull();
  });

  it("resolveMainTabAvatarBadgeLetter returns null when disabled", () => {
    expect(
      resolveMainTabAvatarBadgeLetter({
        enabled: false,
        random: true,
        presetId: "portal_glados",
        customText: "",
      })
    ).toBeNull();
  });

  it("resolveMainTabAvatarBadgeLetter covers random, preset, custom, empty", () => {
    expect(
      resolveMainTabAvatarBadgeLetter({
        enabled: true,
        random: true,
        presetId: "portal_glados",
        customText: "",
      })
    ).toBe("?");
    expect(
      resolveMainTabAvatarBadgeLetter({
        enabled: true,
        random: false,
        presetId: "portal_glados",
        customText: "",
      })
    ).toBe("G");
    expect(
      resolveMainTabAvatarBadgeLetter({
        enabled: true,
        random: false,
        presetId: "",
        customText: "villain",
      })
    ).toBe("V");
    expect(
      resolveMainTabAvatarBadgeLetter({
        enabled: true,
        random: false,
        presetId: "",
        customText: "… 123",
      })
    ).toBe("?");
  });

  it("lists Caveman under Other, after the two that were there", () => {
    const found = findCatalogEntry("caveman");
    expect(found?.workTitle).toBe("Other");
    expect(found?.entry.label).toBe("Caveman");
    const other = CHARACTER_CATALOG_SECTIONS.find((s) => s.workTitle === "Other");
    expect(other?.entries.map((e) => e.label)).toEqual(["Ali G", "Fuu", "Caveman"]);
  });

  it("gives Caveman a colour and a picture of its own", () => {
    expect(CHARACTER_UI_ACCENT_MAIN_BY_PRESET.caveman).toBe("#c9a27a");
    expect(CHARACTER_PROPS.caveman).toMatchObject({ prop: "club", tint: "#c9a27a" });
  });
});

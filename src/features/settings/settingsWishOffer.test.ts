import { describe, expect, it } from "vitest";

import type { AskSettingsNow } from "./askSettingsMatch";
import { offerFromWish } from "./settingsWishOffer";

const NOW: AskSettingsNow = {
  chatTextSize: "normal",
  suggestionChips: "two",
  strategySpoilerMaskingEnabled: true,
  spoilerTier: "default",
  answerControl: "auto",
  aiCharacterEnabled: false,
  screenshotAttachmentPreset: "low",
  replyLanguage: "follow_system",
};
const change = (setting: string, value: string) => ({ kind: "change" as const, setting, value });
const offered = (setting: string, value: string, now: Partial<AskSettingsNow> = {}) =>
  offerFromWish(change(setting, value), { ...NOW, ...now });

describe("what the AI names is checked against the list of settings", () => {
  it("offers a change of a setting that may be changed by asking, from what it is now", () => {
    expect(offered("textSize", "Large")).toEqual({ kind: "change", setting: "textSize", from: "normal", to: "large" });
    expect(offered("suggestionChips", "Off")).toEqual({ kind: "change", setting: "suggestionChips", from: "two", to: "off" });
    expect(offered("answerControl", "Quick")).toEqual({ kind: "change", setting: "answerControl", from: "auto", to: "quick" });
    expect(offered("character", "On")).toEqual({ kind: "change", setting: "character", from: false, to: true });
    expect(offered("pictureQuality", "Best detail")).toEqual({ kind: "change", setting: "pictureQuality", from: "low", to: "max" });
    expect(offered("answerLanguage", "spanish")).toEqual({ kind: "change", setting: "answerLanguage", from: "follow_system", to: "spanish" });
    expect(offered("answerLanguage", "english")).toMatchObject({ to: "en" });
    expect(offered("answerLanguage", "same as steam", { replyLanguage: "german" })).toMatchObject({ to: "follow_system" });
  });

  it("offers nothing for a value that is already set", () => {
    expect(offered("textSize", "Normal")).toBeNull();
    expect(offered("character", "Off")).toBeNull();
    expect(offered("answerLanguage", "always english", { replyLanguage: "en" })).toBeNull();
  });

  it("never offers to show more spoilers", () => {
    expect(offered("hideSpoilers", "Off")).toBeNull();
    expect(offered("spoilerTier", "Hide less")).toBeNull();
    expect(offered("spoilerTier", "Default", { spoilerTier: "strict" })).toBeNull();
    expect(offered("spoilerTier", "Hide less", { strategySpoilerMaskingEnabled: false })).toBeNull();
    expect(offered("spoilerTier", "Default", { strategySpoilerMaskingEnabled: false, spoilerTier: "open" })).toBeNull();
  });

  it("offers to hide more, and switches the covers on first when they are off", () => {
    expect(offered("spoilerTier", "Hide more")).toEqual({ kind: "change", setting: "spoilerTier", from: "default", to: "strict" });
    expect(offered("spoilerTier", "Default", { spoilerTier: "open" })).toMatchObject({ to: "default" });
    expect(offered("spoilerTier", "Hide more", { strategySpoilerMaskingEnabled: false })).toEqual({
      kind: "change",
      setting: "hideSpoilers",
      from: false,
      to: true,
    });
    expect(offered("hideSpoilers", "On", { strategySpoilerMaskingEnabled: false })).toMatchObject({ to: true });
  });

  it("offers nothing for a setting that may only be shown", () => {
    for (const [setting, value] of [
      ["rememberTyped", "Off"],
      ["accentIntensity", "Wild"],
      ["screenshotNotice", "Off"],
      ["knowledgeBase", "Off"],
    ])
      expect(offered(setting, value)).toBeNull();
  });

  it("offers nothing for anything it does not know", () => {
    expect(offered("clearAllData", "On")).toBeNull();
    expect(offered("permDownloads", "On")).toBeNull();
    expect(offered("nothing", "Large")).toBeNull();
    expect(offered("textSize", "Enormous")).toBeNull();
    expect(offered("answerLanguage", "klingon")).toBeNull();
    expect(offerFromWish({ kind: "change", setting: "textSize" }, NOW)).toBeNull();
    expect(offerFromWish({ kind: "delete", setting: "textSize" } as never, NOW)).toBeNull();
    expect(offerFromWish(null, NOW)).toBeNull();
    expect(offerFromWish(undefined, NOW)).toBeNull();
  });

  it("gives the way there for 'where is', where there is a row to go to", () => {
    expect(offerFromWish({ kind: "where", setting: "textSize" }, NOW)).toEqual({ kind: "go", setting: "textSize", why: "where" });
    expect(offerFromWish({ kind: "where", setting: "rememberTyped" }, NOW)).toEqual({ kind: "go", setting: "rememberTyped", why: "where" });
    expect(offerFromWish({ kind: "where", setting: "answerControl" }, NOW)).toBeNull();
  });
});

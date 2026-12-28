/**
 * Title: Changing a setting because a sentence asked for it
 * Purpose: Pin the laws of `changeSettingByAsking()`: only what the list marks "change", only a value the list knows,
 *          never a move that shows more spoilers, nothing the Kids lock forbids at that moment, and an undo that puts
 *          back exactly what was there.
 * Used for: askSettingsChange.ts (plan 118, package 37b).
 * Does not: Read sentences (askSettingsMatch.test.ts), or cover the real settings file (index.settingsAtOnce.test.tsx).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { setPermissionBridge } from "../permissions/savePermission";
import { changeSettingByAsking, publishSettingsForAsking, settingsForAsking } from "./askSettingsChange";
import { ASK_SETTINGS, askSetting } from "./askSettingsList";
import type { AskSettingsNow } from "./askSettingsMatch";
import { DEFAULT_CAPABILITIES } from "./bonsaiSettingsSchema";

const NOW: AskSettingsNow = {
  chatTextSize: "small",
  suggestionChips: "one",
  strategySpoilerMaskingEnabled: true,
  spoilerTier: "default",
  answerControl: "auto",
  aiCharacterEnabled: false,
  screenshotAttachmentPreset: "mid",
  replyLanguage: "german",
};
const saves = vi.fn();
const publish = (now: Partial<AskSettingsNow> = {}) =>
  publishSettingsForAsking(
    { ...NOW, ...now },
    Object.fromEntries(ASK_SETTINGS.flatMap((s) => (s.may === "change" ? [[s.setter, (v: unknown) => saves(s.saved, v)]] : []))),
  );
const lock = (kidsLockActive: boolean) =>
  setPermissionBridge({
    enabled: false, kidsLockActive, capabilities: { ...DEFAULT_CAPABILITIES }, setCapabilities: () => {},
    onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (close) => close(),
  });

beforeEach(() => {
  saves.mockClear();
  publish();
  lock(false);
});
afterEach(() => {
  publishSettingsForAsking(null, {});
  setPermissionBridge(null);
});

it("saves through the setting's own setter, and undo puts back what was there", () => {
  const change = changeSettingByAsking("textSize", "large")!;
  expect(change).toMatchObject({ setting: "textSize", from: "small", to: "large" });
  expect(settingsForAsking()!.chatTextSize, "known at once, before the screen is drawn again").toBe("large");
  expect(change.undo()).toBe(true);
  expect(saves.mock.calls).toEqual([["chat_text_size", "large"], ["chat_text_size", "small"]]);
  expect(settingsForAsking()!.chatTextSize).toBe("small");
});

describe("changes nothing", () => {
  it.each([
    ["for a setting that is only shown the way to", "permDownloads", true],
    ["for a value the list does not know", "textSize", "gigantic"],
    ["where it stands so already", "textSize", "small"],
    ["to show the spoilers", "hideSpoilers", false],
    ["to hide less of them", "spoilerTier", "open"],
  ])("%s", (_why, setting, to) => {
    expect(changeSettingByAsking(setting, to)).toBeNull();
    expect(saves).not.toHaveBeenCalled();
  });

  it("from Hide more back to Default either", () => {
    publish({ spoilerTier: "strict" });
    expect(changeSettingByAsking("spoilerTier", "default")).toBeNull();
    expect(saves).not.toHaveBeenCalled();
  });

  it("before the settings are loaded", () => {
    publishSettingsForAsking(null, {});
    expect(changeSettingByAsking("textSize", "large")).toBeNull();
  });
});

it("a spoiler setting can be hidden more, and undo puts that back too", () => {
  expect(changeSettingByAsking("spoilerTier", "strict")!.undo()).toBe(true);
  expect(saves.mock.calls).toEqual([["spoiler_tier", "strict"], ["spoiler_tier", "default"]]);
});

describe("the Kids lock, asked at the press", () => {
  /* None of the eight is closed under the lock today, so one is closed here by hand. */
  const entry = askSetting("textSize") as { underKidsLock: boolean };
  afterEach(() => void (entry.underKidsLock = true));

  it("leaves alone what may be changed under it", () => {
    lock(true);
    expect(changeSettingByAsking("textSize", "large")).not.toBeNull();
  });

  it("stops a change, and an undo, that it forbids", () => {
    entry.underKidsLock = false;
    const change = changeSettingByAsking("textSize", "large")!;
    lock(true);
    expect(change.undo()).toBe(false);
    expect(changeSettingByAsking("textSize", "tiny")).toBeNull();
    expect(saves.mock.calls).toEqual([["chat_text_size", "large"]]);
  });
});

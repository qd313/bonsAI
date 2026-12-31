/**
 * Title: What the screen lets the look before an answer offer
 *
 * Purpose: Pin that the list sent with a typed question holds exactly what would be offered now: nothing already so,
 * nothing that shows more of a story, nothing turned down in that chat. And that the screen and the back end name
 * the same settings.
 *
 * Used for: settingsWish.ts, with the real settings list (askSettingsList.ts).
 *
 * Does not: Say what each offer looks like (useSettingWayCard.offer.test.tsx).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";

import type { AskSettingsNow } from "./askSettingsMatch";
import {
  forgetNewChatTurnedDown,
  moveTurnedDown,
  NAMED_SETTINGS,
  offerComes,
  resetSettingsWishForTests,
  settingOffersFor,
  turnDownOffer,
} from "./settingsWish";

const NOW: AskSettingsNow = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
};
const LARGE = { kind: "change", setting: "textSize", from: "normal", to: "large" } as const;

beforeEach(resetSettingsWishForTests);

describe("what may be offered", () => {
  it("is every value but the one that is set, and the way to the row", () => {
    const offers = settingOffersFor("one", NOW)!;
    expect(offers.textSize).toEqual(["where", "tiny", "small", "large"]);
    expect(offers.rememberTyped).toEqual(["where", "*"]);
    /* Auto or Quick has no row to show. */
    expect(offers.answerControl).toEqual(["quick"]);
    expect(offers.answerLanguage).toContain("german");
    expect(offers.answerLanguage).toContain("english");
    expect(offers.answerLanguage).not.toContain("same as steam");
  });

  it("never holds anything that shows more of a story", () => {
    const offers = settingOffersFor("one", NOW)!;
    expect(offers.spoilerTier).toEqual(["where", "hide more"]);
    expect(offers.hideSpoilers).toEqual(["where"]);
    expect(settingOffersFor("one", { ...NOW, strategySpoilerMaskingEnabled: false })!.spoilerTier).toEqual(["where", "hide more"]);
  });

  it("is nothing before the settings have loaded", () => {
    expect(settingOffersFor("one", null)).toBeNull();
  });

  it("leaves out what was turned down, in that chat only", () => {
    turnDownOffer("one", LARGE);
    expect(settingOffersFor("one", NOW)!.textSize).toEqual(["where", "tiny", "small"]);
    expect(settingOffersFor("two", NOW)!.textSize).toEqual(["where", "tiny", "small", "large"]);
    expect(settingOffersFor(null, NOW)!.textSize).toEqual(["where", "tiny", "small", "large"]);
  });

  it("leaves out the way to a row that was turned down", () => {
    turnDownOffer("one", { kind: "go", setting: "rememberTyped", why: "where" });
    expect(settingOffersFor("one", NOW)!.rememberTyped).toBeUndefined();
  });

  it("goes with a new chat when it is saved, and back when it is taken back again", () => {
    turnDownOffer(null, LARGE);
    moveTurnedDown(null, "made");
    expect(settingOffersFor("made", NOW)!.textSize).not.toContain("large");
    moveTurnedDown("made", null);
    expect(settingOffersFor(null, NOW)!.textSize).not.toContain("large");
    forgetNewChatTurnedDown();
    expect(settingOffersFor(null, NOW)!.textSize).toContain("large");
  });
});

it("an offer comes to the screen once", () => {
  expect([offerComes(7), offerComes(7), offerComes(8)]).toEqual([true, false, true]);
});

it("names the settings the back end's question names, no more and no fewer", () => {
  const python = readFileSync(resolve(__dirname, "../../../py_modules/backend/settings/settings_wish.py"), "utf8");
  const theirs = [...python.matchAll(/^ {4}\("[^"]+", "([A-Za-z]+)",/gm)].map((m) => m[1]);
  expect([...NAMED_SETTINGS].sort()).toEqual(theirs.sort());
});

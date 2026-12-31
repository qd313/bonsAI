/**
 * Title: A found offer that arrives late, for a question that is not the newest
 *
 * Purpose: Pin that a status of an older request writes nothing on screen once a newer question has begun, also when
 * no Stop or X brought it (a late status check).
 *
 * Used for: settingOfferEnding.ts.
 *
 * Does not: Draw anything (useSettingWayCard.offer.test.tsx walks the screens).
 */
import { beforeEach, expect, it, vi } from "vitest";

import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { resetSettingsWishForTests } from "../../settings/settingsWish";
import { resetHeldLogQuestionForTests } from "./heldLogQuestion";
import { endWithSettingOffer, type SettingOfferParts } from "./settingOfferEnding";

beforeEach(() => {
  resetSettingsWishForTests();
  resetHeldLogQuestionForTests();
});

function standInParts(last: SettingOfferParts["lastAskContextRef"]["current"]) {
  const written = vi.fn();
  const parts = new Proxy(
    { args: { onSlotTurnsChanged: written, onGeneratingSlotChange: written }, lastAskContextRef: { current: last }, stopRequestedRef: { current: false }, strategyChecklistRef: { current: null }, pendingArchiveTurnRef: { current: null }, pendingThreadQuestionDisplayRef: { current: null } } as Record<string, unknown>,
    { get: (target, name: string) => target[name] ?? written },
  ) as unknown as SettingOfferParts;
  return { parts, written };
}

const offer = {
  status: "setting_offer", request_id: 1, question: "make the letters bigger",
  setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false },
} as unknown as BackgroundRequestStatus;

it.each([
  ["answered", { slotId: "one", rawQuestion: "how do i beat the boss", requestId: 2 }],
  ["not answered yet", { slotId: "one", rawQuestion: "how do i beat the boss" }],
])("nothing is written when a newer question has begun, %s", (_w, newer) => {
  const { parts, written } = standInParts(newer);
  endWithSettingOffer(offer, parts);
  expect(written).not.toHaveBeenCalled();
});

it("its own question's status is written", () => {
  const { parts, written } = standInParts({ slotId: "one", rawQuestion: "make the letters bigger", requestId: 1 } as never);
  endWithSettingOffer(offer, parts);
  expect(written).toHaveBeenCalled();
});

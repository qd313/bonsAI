/**
 * Title: The offer to change a setting, under a finished answer
 *
 * Purpose: Gives the screen the one offer to draw under the newest answer of the chat on screen, or null: "Change
 * <setting> to <value>?" or the way to a setting somebody asked for.
 *
 * Used for: the line under an answer (the Main tab draws it in the place kept by UnderAnswerSlot.tsx).
 *
 * Solves: One place for the whole rule of when an offer stands: its own chat, a value not yet set, and not one that
 * was turned down there.
 *
 * Does not: Draw, change a setting, or ask the AI itself (settingsWish.ts does, when an answer is finished).
 *
 * How it works: What the AI named is checked again on every draw against where the settings stand now
 * (settingsWishOffer.ts), so a setting changed elsewhere takes its offer away. The "No" press turns it down for that
 * chat; after the change was saved, or the person was taken there, the caller says so and it goes.
 */
import { useEffect } from "react";

import type { AskSettingsNow, AskSettingsResult } from "./askSettingsMatch";
import { forgetSettingsWish, settingsWishChatIs, turnDown, useFoundSettingsWish, wasTurnedDown } from "./settingsWish";
import { offerFromWish } from "./settingsWishOffer";

const keyOf = (chatId: string | null, offer: AskSettingsResult) =>
  JSON.stringify([chatId, offer.kind, offer.setting, offer.kind === "change" ? offer.to : null]);

export function useSettingsOffer({ now, chatId }: { now: AskSettingsNow | null; chatId: string | null }): {
  offer: AskSettingsResult | null;
  no: () => void;
  accepted: () => void;
} {
  const found = useFoundSettingsWish();
  useEffect(() => settingsWishChatIs(chatId), [chatId]);
  const fits = found && now && found.chatId === chatId ? offerFromWish(found.wish, now) : null;
  const offer = fits && !wasTurnedDown(keyOf(chatId, fits)) ? fits : null;
  return {
    offer,
    no: () => offer && turnDown(keyOf(chatId, offer)),
    accepted: forgetSettingsWish,
  };
}

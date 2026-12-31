/**
 * Title: What may be offered about bonsAI's settings, and what was turned down
 *
 * Purpose: Makes the list that goes along with a typed question: for each setting the small AI can name, the values
 * that would be offered now, and "where". Also remembers which offers were turned down in which chat, and which
 * offer has already come to the screen.
 *
 * Used for: useBonsaiAskOrchestration.ts sends the list, useSettingWayCard.tsx turns an offer down, and
 * settingOfferEnding.ts asks whether an offer is new.
 *
 * Solves: The back end looks before the answer, and writes no answer when it finds an offer. So it must know what
 * would be offered at all: a setting already so, a move that shows more of a story and an offer turned down in this
 * chat get an ordinary answer. It is kept outside the screen, so a closed panel loses nothing.
 *
 * Does not: Judge one offer (settingsWishOffer.ts, the only rule, which this asks for every value), or change a
 * setting. A restart of the plugin forgets the offers turned down.
 *
 * How it works: A chat with no file yet is null. `moveTurnedDown()` carries what was turned down there to the chat
 * made for the next question, and back when that chat is taken back again.
 */
import type { SettingsWish } from "../../types/backgroundAsk";
import { askSetting } from "./askSettingsList";
import type { AskSettingsNow, AskSettingsResult } from "./askSettingsMatch";
import { offerFromWish } from "./settingsWishOffer";

/** The settings the small AI can name, by the screen's ids (settings_wish.py). */
export const NAMED_SETTINGS = [
  "textSize", "suggestionChips", "rememberTyped", "hideSpoilers", "spoilerTier", "character", "accentIntensity",
  "pictureQuality", "screenshotNotice", "answerLanguage", "answerControl", "knowledgeBase",
] as const;

/** By setting: "where", values in small letters, and "*" for any value. */
export type SettingOffers = Record<string, string[]>;

const turnedDown = new Set<string>();
const come = new Set<number>();

const keyOf = (chat: string | null, offer: AskSettingsResult) =>
  JSON.stringify([chat, offer.kind, offer.setting, offer.kind === "change" ? offer.to : null]);

/* The words the AI may say for a value. For a setting that is only shown, any value leads the same way. */
function saidFor(setting: string): string[] {
  const entry = askSetting(setting);
  if (entry.may === "show") return ["*"];
  /* The drop-down calls English "Always English"; the AI may say either. */
  return [...entry.values.map((v) => v.words), ...(setting === "answerLanguage" ? ["english"] : [])];
}

/** In: the chat the question is asked in and the settings now. Out: the list to send, or null for none. */
export function settingOffersFor(chat: string | null, now: AskSettingsNow | null): SettingOffers | null {
  if (!now) return null;
  const offers: SettingOffers = {};
  for (const setting of NAMED_SETTINGS) {
    const may = (wish: SettingsWish) => {
      const offer = offerFromWish(wish, now);
      return offer !== null && !turnedDown.has(keyOf(chat, offer));
    };
    const said = saidFor(setting)
      .filter((value) => may({ kind: "change", setting, value }))
      .map((value) => value.toLowerCase());
    if (may({ kind: "where", setting })) said.unshift("where");
    if (said.length) offers[setting] = said;
  }
  return Object.keys(offers).length ? offers : null;
}

export function turnDownOffer(chat: string | null, offer: AskSettingsResult): void {
  turnedDown.add(keyOf(chat, offer));
}

export function moveTurnedDown(from: string | null, to: string | null): void {
  for (const key of [...turnedDown]) {
    const [chat, ...offer] = JSON.parse(key) as [string | null, ...unknown[]];
    if (chat !== from) continue;
    turnedDown.delete(key);
    turnedDown.add(JSON.stringify([to, ...offer]));
  }
}

/** A saved chat took the new chat's place: what was turned down in that new chat goes with it. */
export function forgetNewChatTurnedDown(): void {
  for (const key of [...turnedDown]) if ((JSON.parse(key) as unknown[])[0] === null) turnedDown.delete(key);
}

/** True the first time this request's offer comes to the screen: the status stays until the next question. */
export function offerComes(requestId: number): boolean {
  const first = !come.has(requestId);
  come.add(requestId);
  return first;
}

export function resetSettingsWishForTests(): void {
  turnedDown.clear();
  come.clear();
}

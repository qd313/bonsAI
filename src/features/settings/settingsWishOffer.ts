/**
 * Title: From what the AI named to the offer a person sees
 *
 * Purpose: The AI only names a setting and a value, or "where is" a setting. This checks that against bonsAI's own list
 * and against where the setting stands now, and gives the offer: one change, the way to one setting, or nothing.
 *
 * Used for: settingsWish.ts, which asks before a question is sent what would be offered for every value,
 * useSettingWayCard.tsx for the offer that came back, and bonsaiReplyReadyToast.ts for its words.
 *
 * Solves: The AI takes some sentences about a game for a wish, and may name anything. A change is offered only for a
 * setting that may be changed by asking, to a value it has and does not have yet, and never one that shows more
 * spoilers. A setting that may only be shown gets the way there instead.
 *
 * Does not: Change anything, or draw anything.
 *
 * How it works: `ASK_SETTINGS` says what may be changed and its values in the screen's words. "Where is ...", and any
 * wish about a setting that may only be shown, give the way there for a setting with a row; where such a setting
 * stands now is not looked at. Hiding more while the covers are off offers to switch them on first, as the typed short
 * order does (askSettingsMatch.ts). The Kids lock forbids downloads, permissions and which AI may be used; the AI has
 * no name for any of those (settings_wish.py), so nothing extra is held back under it.
 */
import type { SettingsWish } from "../../types/backgroundAsk";
import { ASK_SETTINGS, type AskSettingEntry, type AskSettingValue } from "./askSettingsList";
import type { AskSettingsNow, AskSettingsResult } from "./askSettingsMatch";
import { changeQuestion, settingWayWords } from "./settingWayWords";

/** How much each tier hides. */
const HIDES: Record<string, number> = { open: 0, default: 1, strict: 2 };

const change = (setting: string, from: AskSettingValue, to: AskSettingValue): AskSettingsResult => ({ kind: "change", setting, from, to });

/** A tier while the covers are on; "Hide more" while they are off switches them on; anything that hides less is nothing. */
function tierOffer(to: string, now: AskSettingsNow): AskSettingsResult | null {
  if (!now.strategySpoilerMaskingEnabled) return to === "strict" ? change("hideSpoilers", false, true) : null;
  return HIDES[to] > HIDES[now.spoilerTier] ? change("spoilerTier", now.spoilerTier, to) : null;
}

/* The value the AI named, or undefined when the setting has none such. */
function namedValue(entry: AskSettingEntry, value: string | undefined): AskSettingValue | undefined {
  const said = (value ?? "").trim().toLowerCase();
  /* The drop-down calls English "Always English"; the AI may say either. */
  const words = entry.id === "answerLanguage" && said === "english" ? "always english" : said;
  return entry.values?.find((v) => v.words.toLowerCase() === words)?.value;
}

export function offerFromWish(wish: SettingsWish | null | undefined, now: AskSettingsNow): AskSettingsResult | null {
  const entry = wish && ASK_SETTINGS.find((s) => s.id === wish.setting);
  if (!entry) return null;
  const wayThere: AskSettingsResult | null = entry.row === null ? null : { kind: "go", setting: entry.id, why: "where" };
  if (wish.kind === "where") return wayThere;
  if (wish.kind !== "change") return null;
  if (entry.may === "show") return wayThere;

  const to = namedValue(entry, wish.value);
  if (to === undefined) return null;
  if (entry.id === "spoilerTier") return tierOffer(to as string, now);
  if (entry.id === "hideSpoilers" && to === false) return null;
  const from = now[entry.field as keyof AskSettingsNow];
  return from === to ? null : change(entry.id, from, to);
}

/*
 * The offer in one sentence, for a pop-up. With the settings to read it is what the card will say, or null when
 * nothing would be offered any more. With none (the panel is closed) it is what was named.
 */
export function offerSentence(wish: SettingsWish, now: AskSettingsNow | null): string | null {
  const entry = ASK_SETTINGS.find((s) => s.id === wish.setting);
  const to = entry && wish.kind === "change" && entry.may === "change" ? namedValue(entry, wish.value) : undefined;
  const offer = now ? offerFromWish(wish, now) : null;
  if (now && !offer) return null;
  if (offer?.kind === "change") return changeQuestion(offer.setting, offer.to);
  if (!offer && entry && to !== undefined) return changeQuestion(entry.id, to);
  return entry ? settingWayWords(entry.id) : null;
}

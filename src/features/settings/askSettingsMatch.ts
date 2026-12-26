/**
 * Title: Does this typed sentence ask for one of bonsAI's settings?
 *
 * Purpose: The one question "settings by asking" asks before a sentence goes to the AI: is the whole sentence a
 * request about a setting? The answer is nothing, one change (which setting, from what, to what), or "take me
 * there" (which setting, and why nothing is changed). Nothing is the answer whenever there is doubt.
 *
 * Used for: The Ask bar, which calls `matchSettingsAsk()` before it sends a typed or spoken question.
 *
 * Solves: "Make the text bigger" got a written answer and nothing changed. A change is made at once, with no
 * question first, so a sentence about a game must never match.
 *
 * Does not: Draw, save or send anything. It reads only what it is given.
 *
 * How it works: `tidy()` lowers the sentence, drops punctuation and the small words around it ("please", "can
 * you", "thanks"). The rest has to be one whole wording from askSettingsWordings.ts: a command, or a question
 * ("where is ...", "how do I ...") that only ever takes you there (`canBeAsked()` says which commands may stand
 * behind "how do I"). A sentence that ends in "?" without being either a question of that shape or a polite "can
 * you ..." is doubt. Two different matches are doubt. Then
 * where the setting stands now decides: already there, or a move that would show more spoilers, only takes you
 * there; "no spoilers" switches the covers on, or sets "Hide more" when they are on already.
 */
import { askSetting, type AskSettingValue } from "./askSettingsList";
import { COMMANDS, NOUNS, writeOut, type AskAct } from "./askSettingsWordings";
import type { BonsaiSettingsSnapshotInput } from "./bonsaiSettingsSchema";

/** Where the settings a sentence can change stand now, under the screen's own names. */
export type AskSettingsNow = Pick<
  BonsaiSettingsSnapshotInput,
  | "chatTextSize"
  | "suggestionChips"
  | "strategySpoilerMaskingEnabled"
  | "spoilerTier"
  | "answerControl"
  | "aiCharacterEnabled"
  | "screenshotAttachmentPreset"
  | "replyLanguage"
>;

export type AskSettingsMoment = {
  /** True only for words typed or spoken into the box: never a suggestion, a choice button or a follow-up. */
  typedInBox: boolean;
  pictureAttached: boolean;
  answerBeingWritten: boolean;
  now: AskSettingsNow;
};

/** Why a card only takes you there: you asked where; it would show spoilers; it is never changed this way; it is set so. */
export type AskGoWhy = "where" | "shows-more" | "only-shown" | "already";

export type AskSettingsResult =
  | { kind: "change"; setting: string; from: AskSettingValue; to: AskSettingValue }
  | { kind: "go"; setting: string; why: AskGoWhy };

const SMALL_BEFORE =
  /^(?:please|pls|plz|hey|hi|hello|ok|okay|yo|so|um|uh|bonsai|just|can you|could you|would you|will you|can we|can i have|could i have|can i get|may i have|i want you to|i need you to|i want to|i would like to|id like to|i wanna|i need to|lets) /;
const SMALL_AFTER =
  / (?:please|pls|plz|thanks|thank you|thank you bonsai|thanks bonsai|please bonsai|for me|now|right now|from now on|again|in bonsai|in the plugin|in this plugin)$/;

/** The sentence, lowered, without punctuation or the small words at either end. */
function tidy(sentence: string): string {
  let words = sentence
    .toLowerCase()
    .replace(/[’‘`´']/g, "")
    .replace(/[.,!?;:"“”()…–—-]+/g, " ")
    .replace(/&/g, " and ")
    .replace(/\s+/g, " ")
    .trim();
  for (let before = ""; before !== words; ) {
    before = words;
    words = words.replace(SMALL_BEFORE, "").replace(SMALL_AFTER, "");
  }
  return words;
}

/** "Can you ...?" is a request with a question mark, not a doubt about whether it is wanted. */
const POLITE = /^\s*(?:(?:hey|hi|ok|okay|bonsai)[\s,]+)*(?:please[\s,]+)?(?:can|could|would|will) (?:you|i have|i get)\b/i;

const HOW = /^(?:how (?:do|can) i|how to|where (?:do|can) i|can i|is there a way to|is it possible to) /;

const THE = writeOut("{the}");
const PART = "(?: (?:setting|settings|option|options|switch|toggle|button))";
const IN_SETTINGS = "(?: in (?:the )?settings)?";

const WHERE = NOUNS.map(([setting, noun]) => ({
  setting,
  say: new RegExp(
    `^(?:(?:where (?:is|are)|wheres|(?:where|how) (?:do|can) i (?:find|change|set|see|get to|open|put|type|enter)|how to (?:find|change|set)) ${THE}(?:${noun})${PART}?` +
      `|(?=.*(?:setting|option)s?$)(?:take me to|open|go to|show me) ${THE}(?:${noun})${PART}?)${IN_SETTINGS}$`,
  ),
}));

const SAY = COMMANDS.map((c) => ({ ...c, say: new RegExp(`^(?:${writeOut(c.say)})$`) }));

type Found = { setting: string; act: AskAct; asked: boolean };

/**
 * Whether "how do I ..." in front of a command still means bonsAI. Not for a language ("how do I write in
 * Japanese" is a keyboard question), nor for how a character talks, nor where there is no row to go to.
 */
function canBeAsked(setting: string, command: string): boolean {
  if (setting === "answerLanguage" || askSetting(setting).row === null) return false;
  return setting !== "character" || /^(?:turn|switch) /.test(command);
}

/** Every wording the tidied sentence is the whole of. */
function found(words: string): Found[] {
  const out: Found[] = WHERE.filter((w) => w.say.test(words)).map((w) => ({ setting: w.setting, act: "open", asked: true }));
  const how = HOW.exec(words);
  const command = how ? words.slice(how[0].length) : words;
  for (const c of SAY) {
    if (c.say.test(command) && (!how || canBeAsked(c.setting, command))) out.push({ setting: c.setting, act: c.act, asked: how !== null });
  }
  return out;
}

/** The order a step walks. Fewer suggestions stops at One: Off is asked for by name. */
const SIZES = ["tiny", "small", "normal", "large"];
const CHIP_STEPS = ["off", "one", "two"];
/** How much each tier hides. */
const HIDES: Record<string, number> = { open: 0, default: 1, strict: 2 };

const change = (setting: string, from: AskSettingValue, to: AskSettingValue): AskSettingsResult => ({ kind: "change", setting, from, to });
const go = (setting: string, why: AskGoWhy): AskSettingsResult => ({ kind: "go", setting, why });

function hideMore(now: AskSettingsNow): AskSettingsResult {
  if (!now.strategySpoilerMaskingEnabled) return change("hideSpoilers", false, true);
  if (now.spoilerTier !== "strict") return change("spoilerTier", now.spoilerTier, "strict");
  return go("hideSpoilers", "already");
}

function step(setting: string, by: 1 | -1, now: AskSettingsNow): AskSettingsResult {
  const [order, from, floor] =
    setting === "textSize" ? [SIZES, now.chatTextSize, 0] : [CHIP_STEPS, now.suggestionChips, 1];
  const at = order.indexOf(from) + by;
  if (at >= order.length || (by < 0 && at < floor)) return go(setting, "already");
  return change(setting, from, order[at]);
}

function decide({ setting, act, asked }: Found, now: AskSettingsNow): AskSettingsResult {
  const entry = askSetting(setting);
  const verb = typeof act === "string" ? act : null;
  const to = typeof act === "object" && "set" in act ? act.set : null;
  const showsMore = verb === "show-more" || (setting === "hideSpoilers" && to === false);
  if (entry.may === "show") return go(setting, asked ? "where" : "only-shown");
  if (showsMore) return go(setting, "shows-more");
  if (asked || verb === "open") return go(setting, "where");
  if (verb === "hide-more") return hideMore(now);
  if (verb === "on") return now.suggestionChips === "off" ? change(setting, "off", "two") : go(setting, "already");
  if (typeof act === "object" && "step" in act) return step(setting, act.step, now);
  const from = now[entry.field as keyof AskSettingsNow];
  if (from === to) return go(setting, "already");
  if (setting === "spoilerTier" && HIDES[to as string] < HIDES[from as string]) return go(setting, "shows-more");
  return change(setting, from, to as AskSettingValue);
}

/** What the sentence asks of bonsAI's settings, or null: then it goes to the AI as any question does. */
export function matchSettingsAsk(sentence: string, moment: AskSettingsMoment): AskSettingsResult | null {
  if (!moment.typedInBox || moment.pictureAttached || moment.answerBeingWritten) return null;
  const words = tidy(sentence);
  const matches = words ? found(words) : [];
  if (matches.length === 0) return null;
  const isQuestion = /\?\s*$/.test(sentence);
  if (isQuestion && !matches.every((m) => m.asked) && !POLITE.test(sentence)) return null;
  /* Two different things fit: doubt. The same thing said by two patterns is one. */
  const different = new Set(matches.map((m) => JSON.stringify([m.setting, m.act, m.asked])));
  return different.size === 1 ? decide(matches[0], moment.now) : null;
}

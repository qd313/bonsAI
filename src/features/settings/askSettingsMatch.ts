/**
 * Title: Does this typed sentence ask for one of bonsAI's settings?
 *
 * Purpose: The one question "settings by asking" asks before a sentence goes to the AI: is the sentence a request
 * about a setting, and nothing else? The answer is nothing, one change (which setting, from what, to what), or
 * "take me there" (which setting, and why nothing is changed). Nothing is the answer whenever there is doubt.
 *
 * Used for: The Ask bar, which calls `matchSettingsAsk()` before it sends a typed or spoken question.
 *
 * Solves: "Make the text bigger" got a written answer and nothing changed. A change is made at once, with no
 * question first, so a sentence about a game must never match.
 *
 * Does not: Draw, save or send anything. It reads only what it is given.
 *
 * How it works: askSettingsSentence.ts cuts the sentence into the parts it was said in. Every part must be accounted
 * for, or the answer is nothing: it is only small words; or the whole of a wording (askSettingsWordings.ts,
 * askSettingsShownWordings.ts), a command or a question ("where is ...", "how do I ...") that only ever takes you
 * there (`canBeAsked()` says which commands may stand behind "how do I"); or something that may stand beside a
 * request (askSettingsBeside.ts): filler, and at most one reason or complaint, which must belong to the setting
 * asked for. Anything else, a plea or a feeling among them, sends the whole sentence to the AI. A part that ends in "?" without being either a question of
 * that shape or a polite "can you ..." is doubt. Two different requests are doubt. Then where the setting stands now
 * decides: already there, or a move that would show more spoilers, only takes you there; "no spoilers" switches the
 * covers on, or sets "Hide more" when they are on already. A name that games use too (chips, a character, the
 * cache) counts only where the words point to bonsAI, "in bonsai" among them.
 */
import { asideIn, followUps, mentionIn, whereTail, type AskAside, type AskMention } from "./askSettingsBeside";
import { askSetting, showsMoreSpoilers, type AskSettingValue } from "./askSettingsList";
import { halves, readParts, type AskPart } from "./askSettingsSentence";
import { NOUNS, SHOWN_COMMANDS } from "./askSettingsShownWordings";
import { CHANGE_COMMANDS, writeOut, type AskAct } from "./askSettingsWordings";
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

const HOW =
  /^(?:how (?:do|can|would) i|how does (?:a person|one|someone)|how to|where (?:do|can) i|can i|is there (?:a way|some way|somewhere|a setting)(?: i can| to| that lets me)?|there is (?:a way|some way)(?: to)?|is it possible to|which (?:screen|menu|tab) lets me) /;

const PART = "(?: (?:setting|settings|option|options|switch|toggle|button))";
const IN_SETTINGS = "(?: in (?:the )?settings)?";

const STEMS =
  "(?:where (?:is|are|did)|(?:where|how) (?:do|can|would) i (?:find|change|set|see|get to|open|put|type|enter)|how to (?:find|change|set)" +
  "|which (?:screen|menu|tab|page) (?:lets me|do i|can i) (?:pick|change|set|choose|find)|point me to|(?:show|tell) me where)";

/** Every wording as a pattern; `pointed` is for a part that says it means bonsAI (askSettingsWordings.ts). */
function compile(pointed: boolean) {
  const the = writeOut("{the}");
  return {
    where: NOUNS.map(([setting, noun]) => {
      const named = `${the}(?:${writeOut(noun, pointed)})${PART}?`;
      return {
        setting,
        say: new RegExp(
          `^(?:${STEMS} ${named}(?: (?:is|are))?(?: (?:go|gone|at))?` +
            `|(?=.*(?:setting|option)s?$)(?:take me to|open|go to|show me) ${named})${IN_SETTINGS}$`,
        ),
      };
    }),
    say: [...CHANGE_COMMANDS, ...SHOWN_COMMANDS].map((c) => ({ ...c, say: new RegExp(`^(?:${writeOut(c.say, pointed)})$`) })),
  };
}

const PLAIN = compile(false);
const POINTED = compile(true);
/** The small words take these off a part's end (askSettingsSentence.ts), so they are read off the part as said. */
const IN_BONSAI = / in (?:bonsai|the plugin|this plugin)\b/;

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
function found(words: string, { where, say }: ReturnType<typeof compile>): Found[] {
  const out: Found[] = where.filter((w) => w.say.test(words)).map((w) => ({ setting: w.setting, act: "open", asked: true }));
  const how = HOW.exec(words);
  const command = how ? words.slice(how[0].length).replace(/ myself$/, "") : words;
  for (const c of say) {
    if (c.say.test(command) && (!how || canBeAsked(c.setting, command))) out.push({ setting: c.setting, act: c.act, asked: how !== null });
  }
  return out;
}

/** The order a step walks. Fewer suggestions stops at One: Off is asked for by name. */
const SIZES = ["tiny", "small", "normal", "large"];
const CHIP_STEPS = ["off", "one", "two"];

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
  if (showsMoreSpoilers(setting, from, to as AskSettingValue)) return go(setting, "shows-more");
  return change(setting, from, to as AskSettingValue);
}

type Reading =
  | { as: "small" | "other"; part: AskPart }
  | { as: "tail"; part: AskPart; tail: "any" | "asked" }
  | { as: "aside"; part: AskPart; aside: AskAside }
  | { as: "mention"; part: AskPart; mention: AskMention }
  /* `mention` is set where the request is itself a complaint ("your writing is too small"). */
  | { as: "request"; part: AskPart; found: Found[]; mention: AskMention | null }
  | { as: "follow"; part: AskPart; found: Found[] };

function read(part: AskPart): Reading {
  if (!part.words) return { as: "small", part };
  const tail = whereTail(part.words);
  if (tail) return { as: "tail", part, tail };
  const patterns = IN_BONSAI.test(part.said) ? POINTED : PLAIN;
  const matches = [...found(part.words, patterns), ...(part.wish === part.words ? [] : found(part.wish, patterns))];
  const mention = mentionIn(part.words);
  if (matches.length > 0) return { as: "request", part, found: matches, mention };
  const follows = followUps(part.words);
  if (follows.length > 0) return { as: "follow", part, found: follows.map((f) => ({ ...f, asked: false })) };
  if (mention) return { as: "mention", part, mention };
  const aside = asideIn(part.words);
  return aside ? { as: "aside", part, aside } : { as: "other", part };
}

/** Every part read, a part that is nothing as a whole cut at an "and" or a "but"; null when a piece stays unknown. */
function readAll(sentence: string): Reading[] | null {
  const out: Reading[] = [];
  for (const part of readParts(sentence)) {
    const whole = read(part);
    if (whole.as !== "other") {
      out.push(whole);
      continue;
    }
    const pair = halves(part)
      .map((two) => two.map(read))
      .find((two) => two.every((r) => r.as !== "other"));
    if (!pair) return null;
    out.push(...pair);
  }
  return out;
}

/** Which way a change to the text goes; 0 when the act alone does not say. */
function direction(act: AskAct): number {
  if (typeof act !== "object") return 0;
  if ("step" in act) return act.step;
  return act.set === "large" ? 1 : act.set === "tiny" || act.set === "small" ? -1 : 0;
}

/** The one thing the parts ask for, or null when they ask for none, for two, or leave doubt. */
function oneAsked(readings: Reading[]): Found | null {
  const asides = readings.flatMap((r) => (r.as === "aside" && r.aside.beside ? [r.aside] : []));
  if (asides.length + readings.filter((r) => r.as === "mention").length > 1) return null;
  const politeTag = readings.some((r) => r.as === "small" && r.part.polite);

  const mentions: AskMention[] = [];
  const follows: Found[][] = [];
  let matches: (Found & { complaint: boolean })[] = [];
  for (const r of readings) {
    if (r.as === "mention") mentions.push(r.mention);
    if (r.as !== "request" && r.as !== "follow") continue;
    if (r.part.question && !r.part.polite && !politeTag && !r.found.every((m) => m.asked)) return null;
    if (r.as === "follow") follows.push(r.found);
    else {
      if (r.mention) mentions.push(r.mention);
      matches.push(...r.found.map((m) => ({ ...m, complaint: r.mention !== null })));
    }
  }

  /* "It" and "them" mean the one thing a complaint beside them named. It says more exactly what is wanted. */
  for (const meant of follows) {
    const fits = meant.filter((m) => mentions.some((said) => said.setting === m.setting));
    if (fits.length === 0) return null;
    matches = [...matches.filter((m) => !(m.complaint && m.setting === fits[0].setting)), ...fits.map((m) => ({ ...m, complaint: false }))];
  }
  if (matches.length === 0) return null;

  for (const said of mentions) {
    if (matches.some((m) => m.setting !== said.setting || (said.by !== null && direction(m.act) === -said.by))) return null;
  }
  for (const { beside, by } of asides) {
    if (matches.some((m) => !beside!.includes(m.setting) || (by !== null && direction(m.act) === -by))) return null;
  }
  const tails = readings.flatMap((r) => (r.as === "tail" ? [r.tail] : []));
  if (tails.length > 0) {
    if (matches.some((m) => askSetting(m.setting).row === null)) return null;
    if (!tails.includes("any") && matches.some((m) => !m.asked)) return null;
    matches = matches.map((m) => ({ ...m, asked: true }));
  }

  /* Two different things fit: doubt. The same thing said twice is one. */
  const different = new Set(matches.map((m) => JSON.stringify([m.setting, m.act, m.asked])));
  return different.size === 1 ? matches[0] : null;
}

/** What the sentence asks of bonsAI's settings, or null: then it goes to the AI as any question does. */
export function matchSettingsAsk(sentence: string, moment: AskSettingsMoment): AskSettingsResult | null {
  if (!moment.typedInBox || moment.pictureAttached || moment.answerBeingWritten) return null;
  const readings = readAll(sentence);
  const asked = readings && oneAsked(readings);
  return asked ? decide(asked, moment.now) : null;
}

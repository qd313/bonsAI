/**
 * Title: What may stand beside a request for a setting
 *
 * Purpose: The parts of a sentence that are not the request itself: filler that says nothing, a reason that is
 * only about the setting asked for, a complaint that says which thing "it" is, the "it" or "them" that follows such
 * a complaint, and the "just tell me where" that turns a change into the way there.
 *
 * Used for: askSettingsMatch.ts, on the parts askSettingsSentence.ts cuts.
 *
 * Solves: An order done at once empties the question box, so whatever else was said is lost. A plea for help beside
 * an order must reach the AI, so only phrases that say nothing more than the order may stand there.
 *
 * Does not: Change anything by itself. None of these is a request without the request beside it.
 *
 * How it works: `asideIn()` knows a closed list of whole phrases, never single words that could be put together
 * into a feeling. Filler may stand beside anything. A reason names the settings it may stand beside: not being able
 * to read is a reason for the text size and for nothing else. No phrase is about the game, how somebody feels, or
 * how little time they have. `mentionIn()` reads a complaint about one of bonsAI's things, with the way it wants
 * the thing to go. `followUps()` reads "make it huge" or "bin them" for every thing it could mean; the caller keeps
 * the one that was mentioned. `whereTail()` reads "just tell me where", which may turn an order into the way there,
 * and "where is it", which only goes with a question: after an order it may well be about the game.
 */
import { LANGUAGE_NAMES, writeOut, type AskWording } from "./askSettingsWordings";

/** Where the thing to be read is, said after a reason about reading. */
const ON_SCREEN =
  "(?: (?:from here|from the (?:couch|sofa|bed)|on (?:this|the|my) (?:screen|deck|tv|telly|monitor|handheld|thing)|like (?:this|that)))?";

const MUCH = "(?:(?:a bit|really|so|very|pretty|way|far|much) )?";
const CANT = "i (?:cant|cannot|can not|can hardly|can barely)";
const IT_IS = "(?:(?:it is|its|that is|thats) )?";

/** A part beside the request: `beside` names the settings it may stand beside (null: any), `by` the way it wants. */
export type AskAside = { beside: readonly string[] | null; by: 1 | -1 | null };

const TEXT = ["textSize"];
const SPOILERS = ["hideSpoilers", "spoilerTier"];

const ASIDES: ReadonlyArray<AskAside & { say: RegExp }> = (
  [
    [null, null, "hello|hello there|hiya|there|sorry|man|buddy|honestly|much appreciated|(?:thanks|thank you)(?: (?:so|very) much)?"],
    [TEXT, 1, `${CANT} (?:read|see) (?:it|that|this|them|a thing|anything)${ON_SCREEN}`],
    [TEXT, 1, `i (?:can )?(?:actually )?(?:read|see) (?:it|that|them|things)(?: (?:properly|better))?${ON_SCREEN}`],
    [TEXT, 1, `${IT_IS}${MUCH}hard to (?:read|see)${ON_SCREEN}`],
    [TEXT, 1, `${IT_IS}${MUCH}too (?:small|tiny)(?: (?:to (?:read|see)|for me|for my eyes))?${ON_SCREEN}`],
    [TEXT, -1, `${IT_IS}${MUCH}too (?:big|large)(?: for me)?${ON_SCREEN}`],
    [TEXT, 1, `(?:my )?(?:eyes|eyesight) (?:are|is|feel) ${MUCH}(?:tired|shot|sore|bad|poor|old|knackered|not great)(?: (?:tonight|today|now|lately))?`],
    [TEXT, 1, "i have (?:bad|poor|old|tired) eyes|i am squinting"],
    [TEXT, -1, "(?:(?:i )?want to |i (?:can )?)?fit more (?:on|in)(?: at once| (?:on )?(?:the )?screen)?"],
    [SPOILERS, null, "(?:only )?(?:show|reveal) (?:it|them) (?:if|when|after) i (?:tap|poke|press|click|touch)(?: (?:it|on it|them))?"],
    [SPOILERS, null, "i (?:can )?(?:choose|decide) (?:whether|if|when) to see (?:them|it)"],
    [["answerLanguage"], null, `my (?:deck|steam) is (?:in|set to) (?:${LANGUAGE_NAMES.map((l) => l.words).join("|")})`],
    [["pictureQuality"], null, "(?:it is|its) (?:a bit )?slower"],
  ] as const
).map(([beside, by, pattern]) => ({ beside, by, say: new RegExp(`^(?:${pattern})$`) }));

export function asideIn(words: string): AskAside | null {
  return ASIDES.find((a) => a.say.test(words)) ?? null;
}

/** A thing of bonsAI's that a complaint names; `by` is the way the complaint wants the text to go. */
export type AskMention = { setting: string; by: 1 | -1 | null };

const whole = (pattern: string) => new RegExp(`^(?:${writeOut(pattern)})$`);

const MENTIONS = (
  [
    ["textSize", 1, "{self} (?:is|are) {very}(?:too )?(?:small|tiny){forme}"],
    ["textSize", 1, "everything you (?:say|write) is {very}(?:too )?(?:small|tiny){forme}"],
    ["textSize", 1, "i (?:cant|cannot|can hardly|can barely) read {self}"],
    ["textSize", -1, "{self} (?:is|are) {very}(?:too )?(?:big|large|huge|massive){forme}"],
    ["textSize", -1, "everything you (?:say|write) is {very}(?:too )?(?:big|large|huge|massive){forme}"],
    ["suggestionChips", null, "{the}{sugg} (?:are|is) (?:(?:really|so|way|always) )?(?:in (?:my|the) way|annoying|distracting)"],
    ["rememberTyped", null, "(?:it|you) keeps? (?:eating|losing|deleting|wiping) {typed}(?: when (?:(?:the )?menu (?:shuts|closes)|i close (?:it|you|the menu|bonsai)))?"],
    ["screenshotNotice", null, "i (?:take|snap) (?:loads|lots|a lot|tons) of (?:screenshots|screen pics|screen grabs)(?: for fun)?"],
  ] as const
).map(([setting, by, pattern]) => ({ setting, by, say: whole(pattern) }));

export function mentionIn(words: string): AskMention | null {
  const hit = MENTIONS.find((m) => m.say.test(words));
  return hit ? { setting: hit.setting, by: hit.by } : null;
}

const FOLLOWS = (
  [
    ["textSize", { step: 1 }, "make (?:it|them) {qual}(?:bigger|larger)"],
    ["textSize", { step: -1 }, "make (?:it|them) {qual}smaller"],
    ["textSize", { set: "large" }, "make (?:it|them) {large}"],
    ["textSize", { set: "tiny" }, "make (?:it|them) {tiny}"],
    ["suggestionChips", { set: "off" }, "(?:bin|lose|ditch|kill|hide|remove|disable|get rid of) (?:them|those|these)"],
    ["suggestionChips", { set: "off" }, "(?:turn|switch) (?:(?:them|those) off|off (?:them|those))"],
    ["rememberTyped", "open", "(?:hang on to|hold on to|keep|save|remember|forget|stop saving) (?:them|it|those|that)"],
    ["screenshotNotice", "open", "(?:(?:there is )?no need to |dont |stop )(?:pop up|popping up|ask|asking)(?: me)? about (?:them|it|those)"],
  ] as const
).map(([setting, act, pattern]) => ({ setting, act, say: whole(pattern) }));

export function followUps(words: string): Omit<AskWording, "say">[] {
  return FOLLOWS.filter((f) => f.say.test(words)).map(({ setting, act }) => ({ setting, act }));
}

const SENT_THERE = whole("(?:tell|show) me where(?: it is)?|(?:dont|do not) change (?:it|anything)");
const WONDERING = whole(
  "where is it(?: at)?|where (?:is|are) (?:that|they)|i (?:cant|cannot) find (?:it|them)|(?:like )?which (?:menu|screen|tab)(?: is it)?",
);

/** "Just tell me where" ("any") or "where is it" ("asked": only after a question); null for neither. */
export function whereTail(words: string): "any" | "asked" | null {
  if (SENT_THERE.test(words)) return "any";
  return WONDERING.test(words) ? "asked" : null;
}

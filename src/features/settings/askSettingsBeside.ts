/**
 * Title: What may stand beside a request for a setting
 *
 * Purpose: The parts of a sentence that are not the request itself: a greeting, a reason or a complaint that does
 * no harm, a complaint that says which thing "it" is, the "it" or "them" that follows such a complaint, and the
 * "just tell me where" that turns a change into the way there.
 *
 * Used for: askSettingsMatch.ts, on the parts askSettingsSentence.ts cuts.
 *
 * Solves: A closed list is the only safe way. A boss, a town or a game's name is never on it, so a sentence that
 * names one gives nothing.
 *
 * Does not: Change anything by itself. None of these is a request without the request beside it.
 *
 * How it works: `isHarmless()` allows a short part made only of the listed everyday words, or one of a few listed
 * phrases. No word on the list changes, stops or takes back anything ("no", "not", "off", "bigger" are not on it).
 * `mentionIn()` reads a complaint about one of bonsAI's things, with the way it wants the thing to go.
 * `followUps()` reads "make it huge" or "bin them" for every thing it could mean; the caller keeps the one that was
 * mentioned.
 */
import { LANGUAGE_NAMES, writeOut, type AskWording } from "./askSettingsWordings";

const WORDS = new Set(
  (
    "i am my mine myself we us our me brother sister mum mom dad kid kids son daughter friend partner wife husband " +
    "flatmate mate borrows borrow uses shares this that these those the a an it its is are was be being been deck " +
    "screen tv monitor telly handheld eyes eye eyesight glasses tired shot sore bad old knackered sleepy squint " +
    "squinting read reading see tonight today now late early night morning evening lately am 2am 3am 4am so very " +
    "really quite just still all once again here there at to in on of for with and have has had can cant could " +
    "would thing things stuff honestly annoying distracting cluttered messy busy hard difficult struggling " +
    "struggle sick wow man ugh argh hey hello cheers bit little kind sorry thank thanks"
  ).split(" "),
);

const PHRASES = [
  `my (?:deck|steam) is (?:in|set to) (?:${LANGUAGE_NAMES.map((l) => l.words).join("|")})`,
  "(?:i am )?(?:short on time|in a (?:rush|hurry))",
  "(?:it is|its) (?:a bit )?slower",
  "(?:(?:i )?want to )?fit more (?:on|in)(?: at once| (?:on )?the screen)?",
  "(?:only )?(?:show|reveal) (?:it|them) (?:if|when|after) i (?:tap|poke|press|click|touch)(?: (?:it|on it|them))?",
  "i (?:can )?(?:choose|decide) (?:whether|if|when) to see (?:them|it)",
].map((phrase) => new RegExp(`^(?:${phrase})$`));

export function isHarmless(words: string): boolean {
  if (PHRASES.some((phrase) => phrase.test(words))) return true;
  const each = words.split(" ");
  return each.length <= 9 && each.every((word) => WORDS.has(word));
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

const TAIL = whole(
  "where is it(?: at)?|where (?:is|are) (?:that|they)|i (?:cant|cannot) find (?:it|them)|(?:like )?which (?:menu|screen|tab)(?: is it)?|" +
    "(?:tell|show) me where(?: it is)?|(?:dont|do not) change (?:it|anything)",
);

/** "Just tell me where": whatever was asked for, only take them there. */
export function isWhereTail(words: string): boolean {
  return TAIL.test(words);
}

/**
 * Title: The wordings that change a setting
 *
 * Purpose: The sentences, as patterns, that ask bonsAI to change one of its settings. A wording is a whole part of a
 * sentence once the small words are gone; one more noun in it and it does not match. English only.
 *
 * Used for: askSettingsMatch.ts, which tries each part of a typed sentence against these and the ones in
 * askSettingsShownWordings.ts.
 *
 * Solves: The bar is that no sentence about a game ever changes a setting. Every wording is one line here, so a
 * wording that a game sentence turns out to fit is taken off by deleting its line.
 *
 * Does not: Decide what a match does from where the setting stands now (askSettingsMatch.ts does).
 *
 * How it works: Each line of `CHANGE_COMMANDS` is the setting's id in the list, what is asked of it, and a pattern.
 * In a pattern a name in braces is one of `PIECES`: `{the}` is an optional "the", "your" or "my"; `{self}` is text
 * that is plainly bonsAI's ("your writing"); `{named}` is any name of the chat's text; `{sugg}` is the suggestion
 * chips by any of their names. A name that games use too (chips, question buttons, a character, a spoiler's
 * button or option, the cache) has `{own}` or `{app}` in front of it: it counts only with a word that points to bonsAI
 * ("your" or "bonsai's"; for picking a character only bonsAI's name), or when the part ends "in bonsai". Then
 * `writeOut()` is told the part is `pointed`, and any small word will do. Left out on purpose, because a game sentence could say it: "change the language",
 * "turn on the microphone", "turn off spoilers", "switch to auto", "best picture quality", "save memory",
 * "make it smaller", "use smaller words", "give me more suggestions". "Spoilers are okay" and the like are left out
 * too: the back end already reads them as permission for that one answer.
 *
 * "switch to auto mode" counts, as "switch to quick mode" does. A game has auto modes too (a gun, a car, a battle), so
 * only the whole order counts: with a game's word beside it, the sentence goes to the AI.
 */
import { ASK_SETTINGS, type AskSettingValue } from "./askSettingsList";

/** What a sentence asks of a setting. `open` is for the settings that are never changed this way. */
export type AskAct =
  | { set: AskSettingValue }
  | { step: 1 | -1 }
  | "on"
  | "hide-more"
  | "show-more"
  | "open";

export type AskWording = { setting: string; act: AskAct; say: string };

const SUGG_NOUNS =
  "suggestions|suggestion chips|suggestion buttons|suggested questions|" +
  "(?:premade|pre made|ready made|readymade|canned|example|sample|starter) (?:questions|question buttons|question chips|prompts|suggestions)|" +
  "(?:things|questions) (?:that )?i (?:could|can|might) ask";
/** The suggestion chips' names that a game could mean too. "Above the box" points to them as well as "your". */
const CHIPS_IN_GAMES_TOO = "(?:question (?:buttons|suggestions|chips)|chips)";
const ABOVE = "(?: (?:above|over|on top of|under|below|by) (?:the|my) (?:box|text box|question box|typing (?:box|bit)))";
const SUGG =
  `(?:(?:those|these|that) )?(?:(?:${SUGG_NOUNS})${ABOVE}?|{own}${CHIPS_IN_GAMES_TOO}${ABOVE}?|{the}${CHIPS_IN_GAMES_TOO}${ABOVE})`;

const PIECES: Record<string, string> = {
  the: "(?:(?:the|your|my|bonsais) )?",
  text: "(?:chat )?(?:text|font)",
  self:
    "(?:your (?:chat )?(?:text|font|letters|lettering|writing)|(?:the )?chats? (?:text|font|letters|writing)|" +
    "bonsais (?:text|font|letters|writing)|(?:the )?(?:words|letters|text) (?:that )?you (?:write|put|type)(?: on (?:the )?screen)?)",
  qual: "(?:(?:(?:a|one) (?:bit|little|tad|touch|notch|size|step)|slightly|much|way|even|somewhat) )?",
  very: "(?:(?:way|much|so|far|really|a bit) )?",
  forme: "(?: (?:on|for) (?:this screen|this deck|this thing|the screen|the tv|my eyes|my tv|me))?(?: to read)?",
  large: "(?:large|huge|massive|enormous|giant|as (?:big|large|huge) as (?:you can|possible|it goes|it gets|they go))",
  tiny: "(?:tiny|teeny|teeny tiny|as (?:small|tiny|little) as (?:you can|possible|it goes|it gets|they go))",
  sugg: SUGG,
  typed:
    "(?:what (?:i|i have) (?:type|typed)(?: in(?:to)? (?:the|that) box)?|what (?:i|i have) (?:write|wrote|written) in(?:to)? (?:the|that) box|" +
    "what i was typing|my typing|" +
    "(?:my )?half (?:written|typed|finished) (?:messages?|drafts?|sentences?|questions?))",
  change: "(?:set|change|switch|put)",
  on: "(?:turn|switch) on",
  off: "(?:turn|switch) off",
  covers: "(?:spoiler covers?|spoiler hiding|hide spoilers until i tap)",
  spoil: "(?:(?:(?:the|your|my) )?spoilers|(?:(?:the|any) )?(?:story|plot|ending) (?:stuff|bits|things|details|parts|spoilers|twists))",
  howmuch:
    "(?:how much (?:to hide|you (?:hide|cover)(?: up)?)|(?:the )?amount you (?:hide|cover)(?: up)?|spoiler (?:level|tier|setting))",
};
PIECES.named = `(?:(?:${PIECES.the}(?:chat )?(?:text|font|letters|lettering))|${PIECES.self})(?: size)?`;

/** A word that points to bonsAI; where the part already does ("... in bonsai"), any small word or none. */
const POINTS: Record<string, [string, string]> = {
  own: ["(?:(?:your|bonsais|the bonsai) )", "(?:(?:your|bonsais|the bonsai|the|my) )?"],
  app: ["(?:(?:bonsais|the bonsai) )", "(?:(?:bonsais|the bonsai|your|the|my) )?"],
};

/** A pattern with its `{pieces}` written out, a piece's own pieces too. */
export function writeOut(pattern: string, pointed = false): string {
  return pattern.replace(/\{(\w+)\}/g, (_all, name: string) =>
    POINTS[name] ? POINTS[name][pointed ? 1 : 0] : writeOut(PIECES[name], pointed),
  );
}

export const lines = (setting: string, act: AskAct, says: string[]): AskWording[] => says.map((say) => ({ setting, act, say }));

const wordsOf = (setting: string) =>
  ASK_SETTINGS.find((s) => s.id === setting)!.values!.map((v) => ({ value: v.value, words: v.words.toLowerCase() }));

/* --- Text size ------------------------------------------------------------------------------------------------- */

const UP = "(?:increase|raise|turn up|bump up)";
const DOWN = "(?:decrease|reduce|lower|turn down)";

/** What a person calls each size, beside the screen's own word. */
const SIZE_WORDS: Record<string, string> = {
  tiny: "{tiny}",
  small: "small",
  normal:
    "(?:normal|default|(?:the )?(?:normal|default) size|how (?:it|they) (?:was|were)(?: (?:when i (?:installed|got) (?:you|it)|before|at the start|to start with))?)",
  large: "{large}",
};

const textSize: AskWording[] = [
  ...lines("textSize", { step: 1 }, [
    "(?:make|turn|get) {named} {qual}(?:bigger|larger)",
    `${UP} {the}{text} size`,
    `${UP} {the}(?:chat )?font`,
    `${UP} {self}(?: size)?`,
    "(?:give me )?(?:a )?(?:bigger|larger) (?:{text}|(?:chat )?(?:letters|lettering))(?: size)?",
    "{self} (?:is|are) {very}too (?:small|tiny){forme}",
    "i (?:cant|cannot|can hardly|can barely) read {self}",
  ]),
  ...lines("textSize", { step: -1 }, [
    "(?:make|turn|get) {named} {qual}smaller",
    `${DOWN} {the}{text} size`,
    `${DOWN} {self}(?: size)?`,
    "(?:give me )?(?:a )?smaller (?:{text}|(?:chat )?(?:letters|lettering))(?: size)?",
    "{self} (?:is|are) {very}too (?:big|large){forme}",
  ]),
  ...wordsOf("textSize").flatMap(({ value }) =>
    lines("textSize", { set: value }, [
      `(?:{change}|turn) {named} (?:back )?(?:(?:to|on) )?${SIZE_WORDS[value as string]}`,
      `make {named} ${SIZE_WORDS[value as string]}`,
      `{the}{text} size (?:back )?(?:to )?${SIZE_WORDS[value as string]}`,
      `(?:use|i want|give me) (?:the )?${SIZE_WORDS[value as string]} (?:chat )?(?:text|font|letters)(?: size)?`,
    ]),
  ),
  ...lines("textSize", { set: "tiny" }, ["(?:use|give me) the (?:smallest|littlest|tiniest|teeniest) (?:{text}|letters)(?: size)?(?: possible| you can| you have)?"]),
  ...lines("textSize", { set: "large" }, ["(?:use|give me) the (?:biggest|largest) (?:{text}|letters)(?: size)?(?: possible| you can| you have)?"]),
];

/* --- Suggestion chips ------------------------------------------------------------------------------------------ */

const ONE = "(?:suggestion (?:chip|button)|example question|suggested question|(?:of )?{own}question buttons?)";
const TWO = "(?:suggestion (?:chips|buttons)|example questions|suggested questions|(?:of )?{own}question buttons)";

const chips: AskWording[] = [
  ...lines("suggestionChips", { set: "off" }, [
    "{off} {the}{sugg}",
    "(?:turn|switch) {the}{sugg} off",
    "{change} {the}{sugg} (?:to )?off",
    "(?:disable|hide|remove|get rid of|bin|lose|ditch|kill) {the}{sugg}",
    "(?:stop|quit) (?:showing|giving) (?:me )?(?:any |the |your )?{sugg}",
    "(?:stop|quit) (?:putting|sticking) {the}{sugg}",
    "stop {the}{sugg}",
    "no more {sugg}",
    "no (?:suggestion (?:chips|buttons)|example questions)",
    "(?:i )?(?:dont|do not) (?:want|need) (?:any |the |your )?{sugg}",
    "{sugg} off",
    "stop suggesting (?:things|stuff|questions)",
  ]),
  ...lines("suggestionChips", "on", [
    "{on} {the}{sugg}",
    "(?:turn|switch) {the}{sugg} (?:back )?on",
    "(?:turn|switch) back on {the}{sugg}",
    "(?:enable|show|bring back|put back|restore) {the}{sugg}(?: back)?",
    "(?:bring|put) {the}{sugg} back",
    "{sugg} (?:back )?on",
  ]),
  ...lines("suggestionChips", { set: "one" }, [
    "show (?:only|just) one (?:suggestion(?: chip| button)?|example question|suggested question)",
    `(?:only |just )?one ${ONE}`,
    "{change} {the}{sugg} to (?:one|1)",
    "{sugg} (?:one|1)",
  ]),
  ...lines("suggestionChips", { set: "two" }, [
    `show (?:two|both) ${TWO}`,
    `(?:two|both) ${TWO}`,
    "{change} {the}{sugg} to (?:two|2)",
    "{sugg} (?:two|2)",
  ]),
  ...lines("suggestionChips", { step: -1 }, ["(?:show )?(?:fewer|less) {sugg}"]),
  ...lines("suggestionChips", { step: 1 }, ["show more suggestion (?:chips|buttons)"]),
];

/* --- The two spoiler settings ---------------------------------------------------------------------------------- */

const spoilers: AskWording[] = [
  ...lines("hideSpoilers", "hide-more", [
    "(?:i want )?no (?:more )?spoilers(?: at all)?",
    "no spoiling",
    "(?:dont|do not) spoil (?:me|anything|it|(?:the )?(?:story|ending|plot|game))",
    "(?:dont|do not) (?:give|show|tell) me (?:any )?spoilers",
    "(?:i )?(?:dont|do not) want (?:any )?spoilers",
    "(?:i )?(?:dont|do not) want to (?:be spoiled|see (?:any )?spoilers)",
    "(?:hide|cover|cover up|black out|blur|blur out) (?:all )?{spoil}",
    "(?:hide|cover) more spoilers",
    "keep {spoil} (?:hidden|covered|blurred)",
    "(?:keep it |be |stay )?spoiler free(?: (?:answers|replies))?",
    "(?:avoid|skip) spoilers",
    "be (?:(?:much|a lot|way|a bit|even) )?(?:stricter|more careful) (?:about|with|on) (?:spoilers|keeping secrets)",
  ]),
  ...lines("hideSpoilers", { set: true }, ["{on} {the}{covers}", "(?:turn|switch) {the}{covers} (?:back )?on"]),
  ...lines("hideSpoilers", { set: false }, ["{off} {the}{covers}", "(?:turn|switch) {the}{covers} off"]),
  ...lines("hideSpoilers", "show-more", [
    "show (?:me )?(?:all )?{the}spoilers",
    "(?:see|reveal|uncover|unhide) (?:all )?{the}spoilers",
    "stop (?:hiding|covering) (?:all )?{the}spoilers",
    "(?:dont|do not) (?:hide|cover) (?:any )?{the}spoilers",
    "show (?:me )?more spoilers",
    "stop (?:blurring|blacking out|covering) (?:up )?(?:{spoil}|(?:your|the) (?:answers|replies))",
    "(?:enough|no more)(?: with)? (?:the )?(?:black bars|covers) (?:that )?i (?:have to )?(?:tap|press)(?: on)?",
  ]),
  ...lines("spoilerTier", "show-more", [
    "(?:hide|cover) (?:less|fewer) spoilers",
    "(?:make you )?(?:hide|cover)(?: up)? less of (?:each|every|your|the) (?:answer|reply)",
  ]),
  ...lines("spoilerTier", { set: "default" }, [
    "(?:(?:can|could) )?(?:{change} {the}{howmuch}|{the}{howmuch} (?:go )?back) (?:back )?(?:to )?(?:the )?(?:default|middle|normal)(?: (?:where it (?:started|was)|one|setting))?",
  ]),
  ...wordsOf("spoilerTier").flatMap(({ value, words }) =>
    lines("spoilerTier", { set: value }, [
      `{change} {the}{howmuch} (?:back )?(?:to )?${words}`,
      `how much to hide (?:to )?${words}`,
    ]),
  ),
];

/* --- Auto or Quick, Answer as a character ---------------------------------------------------------------------- */

const QUICK = "quick (?:mode|answers)";
const AUTO = "auto (?:mode|answers)";
const ANSWERS = "{the}(?:answers|replies)";
const TALK = "(?:talk|speak|answer|reply)(?: to me)?";

const answering: AskWording[] = [
  ...lines("answerControl", { set: "quick" }, [
    `(?:switch|change|go)(?: back)? to ${QUICK}`,
    `(?:use|set) ${QUICK}`,
    `{on} ${QUICK}`,
    `(?:turn|switch) ${QUICK} on`,
    "{change} {the}(?:answer mode|answers?) to quick(?: mode)?",
    "(?:give me |i want )?quick answers(?: only)?",
    "(?:(?:give me|get|use|send) )?(?:the )?(?:quick|fast|short|snappy) kind of (?:reply|replies|answers?)(?: only)?",
    "quick mode on",
    "(?:give me |i want |use )?(?:shorter|quicker|faster) (?:answers|replies)",
    `(?:make|keep) ${ANSWERS} (?:short|shorter|quick|quicker|faster|brief|snappy)`,
    "answer faster",
  ]),
  ...lines("answerControl", { set: "auto" }, [
    `{off} ${QUICK}`,
    `(?:turn|switch) ${QUICK} off`,
    `stop (?:using|giving(?: me)?) ${QUICK}`,
    `(?:switch|change|go)(?: back)? to ${AUTO}`,
    "(?:switch|change|go) back to auto",
    "use auto",
    `(?:use|set) ${AUTO}`,
    `{on} ${AUTO}`,
    `(?:turn|switch) ${AUTO} on`,
    "auto mode on",
    "{change} {the}(?:answer mode|answers?) to auto(?: mode)?",
    "(?:you )?(?:decide|work out|choose|pick) (?:(?:for )?yourself )?how long (?:to think|you (?:need to )?think|to take)(?: (?:for )?yourself)?",
  ]),
  ...lines("character", { set: true }, [
    "{on} (?:answer as a character|character mode)",
    "(?:turn|switch) (?:answer as a character|character mode) on",
    "answer (?:me )?(?:as|like) a(?: game)? character",
    "(?:talk|speak) (?:to me )?(?:as|like) a(?: game)? character",
    `${TALK} (?:like|as) (?:you are )?(?:(?:a|some) )?(?:somebody|someone|character|one of the characters)(?: from (?:the|this) (?:game|world)(?: i am playing)?)?`,
    "give (?:your )?(?:answers|replies) (?:a |some )?personality",
  ]),
  ...lines("character", { set: false }, [
    "{off} (?:answer as a character|character mode)",
    "(?:turn|switch) (?:answer as a character|character mode) off",
    "{off} {the}caveman(?: mode| voice)?",
    "(?:turn|switch) {the}caveman(?: mode| voice)? off",
    "(?:stop|dont|do not|no more) (?:answer|answering|talk|talking|speak|speaking) (?:to me )?(?:as|like|in) (?:a )?(?:character|caveman)",
    `(?:${TALK}|tell me) (?:like a normal (?:person|human)|normally|in your (?:normal|own) voice)`,
    "(?:drop|stop|lose|ditch) (?:the )?(?:character voice|character act)",
    "drop the (?:role ?play|roleplaying)",
  ]),
];

/* --- Picture quality, Answer language -------------------------------------------------------------------------- */

const PICTURE = "(?:picture|screenshot) quality";
const PICTURES = "(?:pictures|screenshots)";
/** The pictures bonsAI reads, said so that a game's own graphics options cannot be meant. */
const SEEN =
  "(?:screenshot quality|(?:screenshots|screen ?(?:shot )?(?:grabs|captures)|pics|pictures) (?:that )?you (?:read|look at|see|send|grab|take)(?: of my (?:game|screen))?)";
const SEEN_WORDS: Record<string, string> = {
  max: "(?:best(?: detail| quality)?|max(?:imum)?(?: detail| quality)?|sharpest|(?:as )?(?:sharp|crisp|clear|detailed) as (?:possible|you can)|full detail|highest (?:quality|detail))",
  mid: "(?:balanced|medium|in between|(?:somewhere )?in the middle)",
  low: "(?:save memory|low(?: quality| detail)?|rough)",
};

const picture: AskWording[] = [
  ...wordsOf("pictureQuality").flatMap(({ value, words }) =>
    lines("pictureQuality", { set: value }, [
      `{change} {the}${PICTURE} (?:to |on )?${words}`,
      `{the}${PICTURE} (?:to )?${words}`,
      `make {the}${PICTURE} ${words}`,
      `(?:use|send) ${words} (?:for|on) {the}${PICTURES}`,
      `(?:(?:{change}|make|keep) )?{the}${SEEN} (?:(?:should|can|to) be |be )?(?:(?:to|on) )?${SEEN_WORDS[value as string]}`,
    ]),
  ),
  ...lines("pictureQuality", { set: "max" }, [
    `{change} {the}${PICTURE} (?:to )?(?:best|max)`,
    `(?:send|use) {the}${PICTURES} (?:in|at|with) (?:best|full) detail`,
    `(?:send|use) best detail ${PICTURES}`,
  ]),
  ...lines("pictureQuality", { set: "low" }, [`save memory (?:on|with) {the}${PICTURES}`]),
];

/** Each language a sentence may name, and the value it is saved as. */
export const LANGUAGE_NAMES = [...wordsOf("answerLanguage"), { value: "en", words: "english" }];

const languageLines = (value: AskSettingValue, name: string) =>
  lines("answerLanguage", { set: value }, [
    `{change} {the}(?:answer|reply|response) language (?:to )?${name}`,
    `{the}(?:answer|reply) language (?:to )?${name}`,
    `(?:always )?(?:answer|reply|respond)(?: to me)? in ${name}`,
    `(?:always )?(?:write|talk|speak) to me in ${name}`,
    `(?:always )?write in ${name}`,
    `write (?:your )?(?:answers|replies) in ${name}`,
    `{change} your language to ${name}`,
    `use ${name} for (?:your )?(?:answers|replies)`,
    `(?:(?:i want|i would like) )?(?:your )?(?:answers|replies) in ${name}`,
    `(?:i want )?you (?:to be )?in ${name}`,
  ]);

const language: AskWording[] = [
  ...LANGUAGE_NAMES.flatMap(({ value, words }) => languageLines(value, words)),
  ...lines("answerLanguage", { set: "follow_system" }, [
    "(?:always )?(?:answer|reply|respond)(?: to me)? in (?:(?:the )?same language as steam|steams language)",
    "use steams language",
    "(?:answer|reply|respond|speak|talk|write|use)(?: to me)?(?: in)? (?:whatever|the)(?: language)? (?:that )?steam (?:is )?(?:set to|in|using|uses)",
  ]),
];

export const CHANGE_COMMANDS: readonly AskWording[] = [...textSize, ...chips, ...spoilers, ...answering, ...picture, ...language];

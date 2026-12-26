/**
 * Title: Every wording that "settings by asking" knows
 *
 * Purpose: The sentences, as patterns, that ask bonsAI for one of its settings: the commands, and the names a
 * "where is ..." question may use. A wording is the whole sentence once the small words are gone; anything more in
 * the sentence and it does not match. English only.
 *
 * Used for: askSettingsMatch.ts, which tidies a typed sentence and tries it against these.
 *
 * Solves: The bar is that no sentence about a game ever changes a setting. Every wording is one line here, so a
 * wording that a game sentence turns out to fit is taken off by deleting its line.
 *
 * Does not: Decide what a match does from where the setting stands now (askSettingsMatch.ts does).
 *
 * How it works: Each line of `COMMANDS` is the setting's id in the list, what is asked of it, and a pattern.
 * `NOUNS` holds the names a question may use. In a pattern, `{the}` is an optional "the", "your" or "my";
 * `{text}` is the chat's text or font; `{sugg}` is the suggestions by any of their names, `{chips}` also "chips";
 * `{change}`, `{on}` and `{off}` are the verbs; `{covers}` is the spoiler covers. Left out on purpose, because a
 * game sentence could say it: "change the language", "turn on the microphone", "turn off spoilers", "switch to auto
 * mode", "best picture quality", "save memory", "make it smaller", "change character", "give me more suggestions".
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

const THE = "(?:(?:the|your|my|bonsais) )?";
const SUGG = "(?:suggestions|suggestion chips|suggestion buttons|suggested questions)";

const PIECES: Record<string, string> = {
  the: THE,
  text: "(?:chat )?(?:text|font)",
  sugg: SUGG,
  chips: `(?:${SUGG.slice(3, -1)}|chips)`,
  change: "(?:set|change|switch|put)",
  on: "(?:turn|switch) on",
  off: "(?:turn|switch) off",
  covers: "(?:spoiler covers?|spoiler hiding|hide spoilers until i tap)",
};

/** A pattern with its `{pieces}` written out. */
export function writeOut(pattern: string): string {
  return pattern.replace(/\{(\w+)\}/g, (_all, name: string) => PIECES[name]);
}

const lines = (setting: string, act: AskAct, says: string[]): AskWording[] => says.map((say) => ({ setting, act, say }));

const wordsOf = (setting: string) =>
  ASK_SETTINGS.find((s) => s.id === setting)!.values!.map((v) => ({ value: v.value, words: v.words.toLowerCase() }));

/* --- Text size ------------------------------------------------------------------------------------------------- */

const WANT = "(?:(?:i want|i would like|id like|i need|i prefer|id prefer|i would prefer|give me) )?";
const YOUR_WRITING = "(?:your|the chat|bonsais) (?:text|font|letters|writing) (?:is|are) (?:way |much )?too";
const A_BIT = "(?:a (?:bit|little) )?";

const textSize: AskWording[] = [
  ...lines("textSize", { step: 1 }, [
    `(?:make|turn) {the}{text}(?: size)? ${A_BIT}(?:bigger|larger)`,
    `(?:make|turn) {the}(?:chat )?letters ${A_BIT}(?:bigger|larger)`,
    "(?:increase|raise|turn up|bump up) {the}{text} size",
    "(?:increase|raise|turn up|bump up) {the}(?:chat )?font",
    `${WANT}(?:a )?(?:bigger|larger) (?:{text}|(?:chat )?letters)(?: size)?`,
    `${YOUR_WRITING} (?:small|tiny)`,
    "i (?:cant|cannot|can hardly|can barely) read (?:your|bonsais) (?:text|font|letters|writing)",
  ]),
  ...lines("textSize", { step: -1 }, [
    `(?:make|turn) {the}{text}(?: size)? ${A_BIT}smaller`,
    `(?:make|turn) {the}(?:chat )?letters ${A_BIT}smaller`,
    "(?:decrease|reduce|lower|turn down) {the}{text} size",
    `${WANT}(?:a )?smaller (?:{text}|(?:chat )?letters)(?: size)?`,
    `${YOUR_WRITING} (?:big|large)`,
  ]),
  ...wordsOf("textSize").flatMap(({ value, words }) =>
    lines("textSize", { set: value }, [
      `{change} {the}{text}(?: size)? (?:to|on) ${words}`,
      `{change} {the}{text} size ${words}`,
      `make {the}{text}(?: size)? ${words}`,
      `{the}{text} size (?:to )?${words}`,
      `(?:use|i want|give me) ${words} (?:chat )?(?:text|font)(?: size)?`,
    ]),
  ),
];

/* --- Suggestion chips ------------------------------------------------------------------------------------------ */

const chips: AskWording[] = [
  ...lines("suggestionChips", { set: "off" }, [
    "{off} {the}{chips}",
    "(?:turn|switch) {the}{chips} off",
    "{change} {the}{sugg} (?:to )?off",
    "(?:disable|hide|remove|get rid of) {the}{sugg}",
    "(?:stop|quit) (?:showing|giving) (?:me )?(?:any |the |your )?{sugg}",
    "stop {the}{sugg}",
    "no more {sugg}",
    "no suggestion (?:chips|buttons)",
    "(?:i )?(?:dont|do not) (?:want|need) (?:any |the |your )?{sugg}",
    "{sugg} off",
    "stop suggesting (?:things|stuff|questions)",
  ]),
  ...lines("suggestionChips", "on", [
    "{on} {the}{chips}",
    "(?:turn|switch) {the}{chips} (?:back )?on",
    "(?:turn|switch) back on {the}{chips}",
    "(?:enable|show|bring back) {the}{sugg}",
    "{sugg} on",
  ]),
  ...lines("suggestionChips", { set: "one" }, [
    "show (?:only|just) one suggestion(?: chip| button)?",
    "(?:only |just )?one suggestion (?:chip|button)",
    "{change} {the}{sugg} to (?:one|1)",
    "{sugg} (?:one|1)",
  ]),
  ...lines("suggestionChips", { set: "two" }, [
    "show two suggestion (?:chips|buttons)",
    "two suggestion (?:chips|buttons)",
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
    "(?:hide|cover up|cover) (?:all )?{the}spoilers",
    "(?:hide|cover) more spoilers",
    "keep {the}spoilers (?:hidden|covered)",
    "(?:keep it |be |stay )?spoiler free",
    "(?:avoid|skip) spoilers",
  ]),
  ...lines("hideSpoilers", { set: true }, ["{on} {the}{covers}", "(?:turn|switch) {the}{covers} (?:back )?on"]),
  ...lines("hideSpoilers", { set: false }, ["{off} {the}{covers}", "(?:turn|switch) {the}{covers} off"]),
  ...lines("hideSpoilers", "show-more", [
    "show (?:me )?(?:all )?{the}spoilers",
    "(?:see|reveal|uncover|unhide) (?:all )?{the}spoilers",
    "stop (?:hiding|covering) (?:all )?{the}spoilers",
    "(?:dont|do not) (?:hide|cover) (?:any )?{the}spoilers",
    "(?:i want|i would like)(?: to see)? (?:all )?{the}spoilers",
    "(?:i )?(?:dont|do not) (?:mind|care about) spoilers",
    "spoilers (?:are )?(?:fine|ok|okay|allowed)(?: with me)?",
    "allow spoilers",
    "show (?:me )?more spoilers",
  ]),
  ...lines("spoilerTier", "show-more", ["(?:hide|cover) (?:less|fewer) spoilers"]),
  ...wordsOf("spoilerTier").flatMap(({ value, words }) =>
    lines("spoilerTier", { set: value }, [
      `{change} {the}(?:how much to hide|spoiler (?:level|tier|setting)) (?:to )?${words}`,
      `how much to hide (?:to )?${words}`,
    ]),
  ),
];

/* --- Auto or Quick, Answer as a character ---------------------------------------------------------------------- */

const QUICK = "quick (?:mode|answers)";

const answering: AskWording[] = [
  ...lines("answerControl", { set: "quick" }, [
    `(?:switch|change|go)(?: back)? to ${QUICK}`,
    `(?:use|set) ${QUICK}`,
    `{on} ${QUICK}`,
    `(?:turn|switch) ${QUICK} on`,
    "{change} {the}(?:answer mode|answers?) to quick(?: mode)?",
    "(?:give me |i want )?quick answers(?: only)?",
    "quick mode on",
    "(?:give me |i want |use )?(?:shorter|quicker|faster) answers",
    "make {the}answers (?:shorter|quicker|faster)",
    "keep {the}answers short",
    "answer faster",
  ]),
  ...lines("answerControl", { set: "auto" }, [
    `{off} ${QUICK}`,
    `(?:turn|switch) ${QUICK} off`,
    `stop (?:using|giving(?: me)?) ${QUICK}`,
    "(?:switch|change|go)(?: back)? to auto answers",
    "(?:use|set) auto answers",
    "{on} auto answers",
    "{change} {the}(?:answer mode|answers?) to auto(?: mode)?",
  ]),
  ...lines("character", { set: true }, [
    "{on} (?:answer as a character|character mode)",
    "(?:turn|switch) (?:answer as a character|character mode) on",
    "answer (?:me )?(?:as|like) a(?: game)? character",
    "(?:talk|speak) (?:to me )?(?:as|like) a(?: game)? character",
  ]),
  ...lines("character", { set: false }, [
    "{off} (?:answer as a character|character mode)",
    "(?:turn|switch) (?:answer as a character|character mode) off",
    "{off} {the}caveman(?: mode| voice)?",
    "(?:turn|switch) {the}caveman(?: mode| voice)? off",
    "(?:stop|dont|do not|no more) (?:answer|answering|talk|talking|speak|speaking) (?:to me )?(?:as|like|in) (?:a )?(?:character|caveman)",
    "(?:talk|speak|answer) (?:to me )?normally",
  ]),
];

/* --- Picture quality, Answer language -------------------------------------------------------------------------- */

const PICTURE = "(?:picture|screenshot) quality";
const PICTURES = "(?:pictures|screenshots)";

const picture: AskWording[] = [
  ...wordsOf("pictureQuality").flatMap(({ value, words }) =>
    lines("pictureQuality", { set: value }, [
      `{change} {the}${PICTURE} (?:to |on )?${words}`,
      `{the}${PICTURE} (?:to )?${words}`,
      `make {the}${PICTURE} ${words}`,
      `(?:use|send) ${words} (?:for|on) {the}${PICTURES}`,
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
const LANGUAGE_NAMES = [...wordsOf("answerLanguage"), { value: "en", words: "english" }];

const languageLines = (value: AskSettingValue, name: string) =>
  lines("answerLanguage", { set: value }, [
    `{change} {the}(?:answer|reply|response) language (?:to )?${name}`,
    `{the}(?:answer|reply) language (?:to )?${name}`,
    `(?:always )?(?:answer|reply|respond)(?: to me)? in ${name}`,
    `(?:always )?(?:write|talk|speak) to me in ${name}`,
    `(?:always )?write in ${name}`,
    `{change} your language to ${name}`,
    `use ${name} for (?:your )?(?:answers|replies)`,
    `(?:(?:i want|i would like|id like) )?(?:your )?(?:answers|replies) in ${name}`,
  ]);

const language: AskWording[] = [
  ...LANGUAGE_NAMES.flatMap(({ value, words }) => languageLines(value, words)),
  ...lines("answerLanguage", { set: "follow_system" }, [
    "(?:always )?(?:answer|reply|respond)(?: to me)? in (?:(?:the )?same language as steam|steams language)",
    "use steams language",
  ]),
];

/* --- Never changed this way: a card only takes you there ------------------------------------------------------- */

const onOff = (name: string): string[] => [`(?:turn|switch) (?:on|off) {the}${name}`, `(?:turn|switch) {the}${name} (?:on|off)`];
const allow = (name: string): string[] => [...onOff(name), `(?:allow|enable|disable) {the}${name}`];
const open = (setting: string, says: string[]) => lines(setting, "open", says);

const shownOnly: AskWording[] = [
  ...open("rememberTyped", [
    ...onOff("remember what i typed"),
    "(?:remember|keep|forget) what i typ(?:e|ed)",
    "(?:dont|do not|stop) (?:remember|remembering|keep|keeping) what i typ(?:e|ed)",
  ]),
  ...open("characterPick", [
    "(?:change|pick|choose|switch|select) (?:your|bonsais|the bonsai) character",
    "(?:pick|choose) a bonsai character",
    "{on} caveman(?: mode)?",
  ]),
  ...open("accentIntensity", ["{change} {the}accent intensity(?: to (?:light|default|strong|wild))?"]),
  ...open("screenshotNotice", [
    ...onOff("screenshot (?:notice|notices|offer)"),
    ...onOff("offer to ask about new screenshots"),
    "(?:dont|do not|stop) (?:offer|offering|ask|asking) (?:me )?about (?:new )?screenshots",
  ]),
  ...open("speechModel", [
    "{change} {the}speech model(?: to (?:faster|more accurate))?",
    "(?:use|switch to|change to) {the}(?:faster|more accurate) speech model",
    "(?:turn on|turn off|enable|disable|use) voice input",
  ]),
  ...open("permScreenshots", allow("screenshots and game logs(?: permission| access)?")),
  ...open("permSaveFiles", allow("save files to desktop(?: permission| access)?")),
  /* "Turn on the microphone" alone is a game's voice chat, so the word permission or access is needed. */
  ...open("permMicrophone", [
    ...allow("(?:microphone|mic) (?:permission|access)"),
    "give (?:bonsai |yourself )?(?:microphone|mic) (?:permission|access)",
    "give bonsai access to (?:the|my) (?:microphone|mic)",
  ]),
  ...open("permDownloads", allow("internet downloads(?: permission| access)?")),
  ...open("developerTab", [...onOff("developer tab"), "(?:show|hide|enable|disable) {the}developer tab"]),
  ...open("clearCache", ["clear (?:bonsais |the bonsai )?cache"]),
  ...open("clearAllData", [
    "clear all data",
    "(?:clear|delete|wipe|erase) (?:all )?(?:(?:of )?(?:bonsais|bonsai|plugin) )data",
    "reset (?:all )?bonsai settings",
  ]),
  ...open("runOnDeck", ["(?:stop running|run) (?:the |your )?ai on (?:this|the|my) deck", ...onOff("run the ai on this deck")]),
  ...open("autostart", [
    "start (?:the )?ai with (?:the|my) deck",
    "(?:dont|do not|stop) (?:start|starting) (?:the )?ai with (?:the|my) deck",
  ]),
  ...open("installAi", ["(?:install|update|reinstall) ollama", "update (?:the )?ai(?: and models)?"]),
  ...open("testConnection", ["test (?:the )?(?:ai|ollama) connection", "test (?:the )?connection to (?:ollama|the ai)"]),
  ...open("pcAddress", [
    "(?:change|set|edit|update) (?:the )?(?:pc|ai|ollama) (?:ip )?address",
    "find (?:ollama|the ai) on (?:my|the) network",
  ]),
  ...open("aiModels", ["(?:change|pick|choose|download) (?:the )?ai models?", "download (?:more|new) ai models"]),
  ...open("knowledgeBase", [...onOff("knowledge base"), "(?:use|enable|disable|download|update) {the}knowledge base"]),
  ...open("waitLimits", ["(?:change|set) {the}(?:wait limits|ai timeouts?)", "set my own wait limits"]),
  ...open("keepReady", ["keep (?:the )?ai (?:ready|loaded)(?: for)?(?: longer)?"]),
  ...open("aiMemory", ["(?:free|unload) (?:the )?ais? memory", "unload the ai"]),
];

export const COMMANDS: readonly AskWording[] = [
  ...textSize,
  ...chips,
  ...spoilers,
  ...answering,
  ...picture,
  ...language,
  ...shownOnly,
];

/** The names a "where is ..." or "how do I change ..." question may use for a setting. */
export const NOUNS: ReadonlyArray<readonly [setting: string, noun: string]> = [
  ["textSize", "(?:chat )?(?:text|font) size"],
  ["suggestionChips", "suggestions?(?: chips?| buttons?)?"],
  ["hideSpoilers", "spoiler (?:settings?|options?|switch|toggle|button|covers?)"],
  ["hideSpoilers", "hide spoilers(?: until i tap)?"],
  ["spoilerTier", "how much to hide"],
  ["character", "answer as a character"],
  ["character", "character (?:settings?|options?)"],
  ["accentIntensity", "accent intensity"],
  ["pictureQuality", "screenshot quality"],
  ["answerLanguage", "(?:(?:answer|reply|response) )?language(?: settings?)?"],
  ["rememberTyped", "remember what i typed"],
  ["characterPick", "character picker"],
  ["screenshotNotice", "screenshot (?:notice|offer)"],
  ["screenshotNotice", "offer to ask about new screenshots"],
  ["speechModel", "(?:microphone|mic)(?: settings?)?"],
  ["speechModel", "voice input"],
  ["speechModel", "speech model"],
  ["permissions", "(?:bonsai )?permissions?"],
  ["permScreenshots", "screenshots and game logs(?: permission)?"],
  ["permSaveFiles", "save files to desktop(?: permission)?"],
  ["permMicrophone", "(?:microphone|mic) (?:permission|access)"],
  ["permDownloads", "internet downloads(?: permission)?"],
  ["developerTab", "developer tab"],
  ["clearCache", "clear cache(?: button)?"],
  ["clearAllData", "clear all data(?: button)?"],
  ["runOnDeck", "run the ai on this deck"],
  ["autostart", "start the ai with the deck"],
  ["testConnection", "test connection(?: button)?"],
  ["pcAddress", "(?:pc|ai|ollama) (?:ip )?address"],
  ["aiModels", "ai models?"],
  ["knowledgeBase", "knowledge base"],
  ["waitLimits", "(?:wait limits|ai timeouts?)(?: settings?)?"],
  ["keepReady", "keep the ai ready"],
  ["aiMemory", "ai in memory"],
];

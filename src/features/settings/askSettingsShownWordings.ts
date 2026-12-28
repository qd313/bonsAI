/**
 * Title: The settings a sentence can only be taken to, and the names a question may use
 *
 * Purpose: The wordings for the settings that are never changed by asking (permissions, clearing data, models and
 * the like), so that a card shows the way there, and the names a "where is ..." question may use for any setting.
 *
 * Used for: askSettingsMatch.ts.
 *
 * Solves: A request for one of these must not be answered by the AI with made-up directions.
 *
 * Does not: Change anything.
 *
 * How it works: `SHOWN_COMMANDS` is a list like the one in askSettingsWordings.ts, with "open" as what is asked.
 * `NOUNS` holds the names a question may use. Left out on purpose: "where is the language" and "turn on the
 * microphone" alone, which are a game's. A name that games use too (picking a character, clearing the cache or all
 * data) needs a word that points to bonsAI: `{own}` or `{app}` (askSettingsWordings.ts).
 */
import { lines, type AskWording } from "./askSettingsWordings";

const onOff = (name: string): string[] => [`(?:turn|switch) (?:on|off) {the}${name}`, `(?:turn|switch) {the}${name} (?:on|off)`];
const allow = (name: string): string[] => [...onOff(name), `(?:allow|enable|disable) {the}${name}`];
const open = (setting: string, says: string[]) => lines(setting, "open", says);

const SHOTS = "(?:(?:every|each|my|new|the) )*screen ?shots?(?: (?:that )?i take)?";
const ACCENT = "(?:the|your) (?:accent|drawl|twang)";
const KB =
  "(?:{the}knowledge base|your (?:game )?(?:notes|library|files)|(?:(?:that|the|your) )?library of game (?:facts|notes|info)|" +
  "(?:the )?(?:game )?(?:info|information|notes|facts) (?:that )?you (?:read from|have(?: got)?(?: (?:stored|saved))?(?: (?:on|about) this game)?))";

export const SHOWN_COMMANDS: readonly AskWording[] = [
  ...open("rememberTyped", [
    "(?:dont|do not|stop|quit) (?:remember|remembering|keep|keeping|save|saving|store|storing) {typed}",
    "(?:remember|keep|save|hang on to|hold on to) {typed}",
    "(?:stop|quit) (?:losing|eating|deleting|wiping) {typed}",
    ...onOff("remember what i typed"),
    "(?:remember|keep|forget) what i typ(?:e|ed)",
    "(?:dont|do not|stop) (?:remember|remembering|keep|keeping) what i typ(?:e|ed)",
  ]),
  ...open("characterPick", [
    "(?:change|pick|choose|switch|select) {app}character",
    "(?:pick|choose) a bonsai character",
    "{on} caveman(?: mode)?",
  ]),
  ...open("accentIntensity", [
    `(?:turn|tone) (?:up|down) ${ACCENT}`,
    `(?:turn|tone) ${ACCENT} (?:up|down)`,
    `(?:{change} )?${ACCENT}(?: intensity)? (?:back )?(?:to )?(?:light|default|strong|wild|normal)`,
    `{change} ${ACCENT} (?:back )?to (?:how(?:ever much)? it (?:came with|was))`,
    `lay ${ACCENT} on (?:thick|thicker|heavy|heavier)`,
    `(?:make )?${ACCENT} (?:(?:a bit|a lot) )?(?:lighter|stronger|heavier|thicker|softer|wilder|weaker)`,"{change} {the}accent intensity(?: to (?:light|default|strong|wild))?"]),
  ...open("screenshotNotice", [
    `(?:dont|do not|stop|quit) (?:ask|asking|offer|offering)(?: me)?(?: to help)? (?:about|with) ${SHOTS}`,
    `(?:dont|do not|stop|quit) popping up (?:about|over|for) ${SHOTS}`,
    `no (?:need to )?(?:pop up|popping up|asking) (?:about|for) ${SHOTS}`,
    "(?:stop|disable|hide|get rid of|bin|turn off|turn on|enable) {the}screen ?shot (?:pop ?up|notice|offer|prompt)",
    `ask me about ${SHOTS}`,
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
  ...open("clearCache", ["clear {own}(?:cache|session)"]),
  ...open("clearAllData", [
    "clear all {own}data",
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
  ...open("knowledgeBase", [
    `(?:turn (?:on|off)|switch (?:on|off)|use|enable|disable|check|read|look at|download|update) ${KB}(?: before (?:you )?(?:answer|answering))?`,
    `(?:dont|do not|stop|quit|not) (?:use|using|check|checking|read|reading) ${KB}`,
    `(?:(?:dont|do not|not|stop) )?look(?:ing)? (?:(?:stuff|things|anything) )?up in ${KB}`,...onOff("knowledge base"), "(?:use|enable|disable|download|update) {the}knowledge base"]),
  ...open("waitLimits", ["(?:change|set) {the}(?:wait limits|ai timeouts?)", "set my own wait limits"]),
  ...open("keepReady", ["keep (?:the )?ai (?:ready|loaded)(?: for)?(?: longer)?"]),
  ...open("aiMemory", ["(?:free|unload) (?:the )?ais? memory", "unload the ai"]),
];

/** The names a "where is ..." or "how do I change ..." question may use for a setting. */
export const NOUNS: ReadonlyArray<readonly [setting: string, noun: string]> = [
  ["textSize", "(?:chat )?(?:text|font) size"],
  ["textSize", "how (?:big|small|large) (?:your|the) (?:writing|text|font|letters) (?:is|are)"],
  ["textSize", "(?:your|chat) (?:writing|letter) size"],
  ["suggestionChips", "suggestions?(?: chips?| buttons?)?"],
  ["suggestionChips", "{sugg}"],
  /* A button, an option or a switch can be a car's; its "settings" are bonsAI's. */
  ["hideSpoilers", "spoiler (?:settings?|covers?)|{own}spoiler (?:options?|switch|toggle|button)"],
  ["hideSpoilers", "hide spoilers(?: until i tap)?"],
  ["hideSpoilers", "(?:thing|option|setting|switch) that (?:blurs|covers|hides)(?: up)? (?:the )?(?:story|plot) (?:bits|stuff|things)"],
  ["spoilerTier", "how much (?:you|to) (?:hide|cover)(?: up)?"],
  ["character", "answer as a character"],
  ["character", "(?:option|setting|switch) for (?:talking|answering) like (?:a )?(?:game )?(?:person|character)"],
  ["character", "{own}character (?:settings?|options?)"],
  ["accentIntensity", "accent intensity|{own}accent (?:setting|slider|strength)"],
  ["pictureQuality", "screenshot quality"],
  ["answerLanguage", "(?:answer|reply|response) language(?: settings?)?"],
  ["answerLanguage", "(?:your|bonsais) language(?: settings?)?"],
  ["answerLanguage", "language you (?:answer|reply)(?: to me)?(?: in)?"],
  ["rememberTyped", "remember what i typed"],
  ["characterPick", "{own}character picker"],
  ["screenshotNotice", "screenshot (?:pop ?up|notice|offer|prompt)"],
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
  ["clearCache", "clear {own}(?:cache|session)(?: button)?|{own}clear (?:cache|session)(?: button)?"],
  ["clearAllData", "clear all {own}data(?: button)?|{own}clear all data(?: button)?"],
  ["runOnDeck", "run the ai on this deck"],
  ["autostart", "start the ai with the deck"],
  ["testConnection", "{own}test connection(?: button)?"],
  ["pcAddress", "(?:pc|ai|ollama) (?:ip )?address"],
  ["aiModels", "ai models?"],
  ["knowledgeBase", "knowledge base"],
  ["knowledgeBase", "(?:on off|switch|setting|toggle) for (?:the )?(?:game )?(?:info|notes|facts|library) (?:that )?you (?:read from|use)"],
  ["waitLimits", "(?:wait limits|ai timeouts?)(?: settings?)?"],
  ["keepReady", "keep the ai ready"],
  ["aiMemory", "ai in memory"],
];

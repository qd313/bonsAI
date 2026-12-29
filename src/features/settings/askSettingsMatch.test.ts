/**
 * Title: What a typed sentence asks of bonsAI's settings
 * Purpose: Pin askSettingsMatch.ts: the sentences that change a setting, the ones that only take you to it, and,
 *          above all, the sentences about a game or about nothing in particular, which must give nothing at all.
 * Used for: askSettingsMatch.ts and askSettingsWordings.ts (plan 118, package 37a).
 * Does not: Cover the line, the card or Undo (they are drawn and wired elsewhere).
 */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { repoRoot } from "../../test-harness/repoPaths";
import { ASK_SETTINGS, askSetting } from "./askSettingsList";
import { matchSettingsAsk, type AskSettingsMoment, type AskSettingsNow } from "./askSettingsMatch";

const FRESH: AskSettingsNow = {
  chatTextSize: "normal",
  suggestionChips: "two",
  strategySpoilerMaskingEnabled: true,
  spoilerTier: "default",
  answerControl: "auto",
  aiCharacterEnabled: false,
  screenshotAttachmentPreset: "low",
  replyLanguage: "follow_system",
};

const moment = (now: Partial<AskSettingsNow> = {}, over: Partial<AskSettingsMoment> = {}): AskSettingsMoment => ({
  typedInBox: true,
  pictureAttached: false,
  answerBeingWritten: false,
  now: { ...FRESH, ...now },
  ...over,
});

const ask = (words: string, now: Partial<AskSettingsNow> = {}) => matchSettingsAsk(words, moment(now));
const change = (setting: string, from: string | boolean, to: string | boolean) => ({ kind: "change", setting, from, to });
const go = (setting: string, why: string) => ({ kind: "go", setting, why });

describe("a request changes one setting", () => {
  it.each([
    ["make the text bigger", change("textSize", "normal", "large")],
    ["Make the text bigger.", change("textSize", "normal", "large")],
    ["can you make the font bigger please?", change("textSize", "normal", "large")],
    ["hey bonsai, I want bigger text", change("textSize", "normal", "large")],
    ["make the text smaller", change("textSize", "normal", "small")],
    ["set the text size to tiny", change("textSize", "normal", "tiny")],
    ["text size large", change("textSize", "normal", "large")],
    ["turn off suggestions", change("suggestionChips", "two", "off")],
    ["could you stop the suggestions", change("suggestionChips", "two", "off")],
    ["can you use shorter answers", change("answerControl", "auto", "quick")],
    ["turn the suggestion chips off, thanks", change("suggestionChips", "two", "off")],
    ["I don't want suggestions", change("suggestionChips", "two", "off")],
    ["show only one suggestion", change("suggestionChips", "two", "one")],
    ["fewer suggestions", change("suggestionChips", "two", "one")],
    ["no spoilers please", change("spoilerTier", "default", "strict")],
    ["please don't spoil the ending", change("spoilerTier", "default", "strict")],
    ["hide more spoilers", change("spoilerTier", "default", "strict")],
    ["set how much to hide to Hide more", change("spoilerTier", "default", "strict")],
    ["switch to quick mode", change("answerControl", "auto", "quick")],
    ["keep your answers short", change("answerControl", "auto", "quick")],
    ["answer as a character", change("character", false, true)],
    ["set picture quality to best detail", change("pictureQuality", "low", "max")],
    ["change the screenshot quality to balanced", change("pictureQuality", "low", "mid")],
    ["always answer in French", change("answerLanguage", "follow_system", "french")],
    ["answer in English from now on", change("answerLanguage", "follow_system", "en")],
    ["set the answer language to Brazilian Portuguese", change("answerLanguage", "follow_system", "brazilian")],
  ])("%s", (words, wanted) => {
    expect(ask(words)).toEqual(wanted);
  });

  it("goes back too, from where the setting stands now", () => {
    expect(ask("turn on suggestions", { suggestionChips: "off" })).toEqual(change("suggestionChips", "off", "two"));
    expect(ask("turn off quick mode", { answerControl: "quick" })).toEqual(change("answerControl", "quick", "auto"));
    expect(ask("stop talking like a caveman", { aiCharacterEnabled: true })).toEqual(change("character", true, false));
    expect(ask("answer in the same language as Steam", { replyLanguage: "german" })).toEqual(
      change("answerLanguage", "german", "follow_system"),
    );
  });

  it("says the setting is there already rather than changing nothing", () => {
    expect(ask("make the text bigger", { chatTextSize: "large" })).toEqual(go("textSize", "already"));
    expect(ask("turn on suggestions", { suggestionChips: "one" })).toEqual(go("suggestionChips", "already"));
    expect(ask("fewer suggestions", { suggestionChips: "one" })).toEqual(go("suggestionChips", "already"));
    expect(ask("turn off suggestions", { suggestionChips: "off" })).toEqual(go("suggestionChips", "already"));
    expect(ask("set text size to normal")).toEqual(go("textSize", "already"));
  });
});

describe("spoilers are only ever hidden more", () => {
  it("switches the covers on when they are off, else hides more", () => {
    expect(ask("no spoilers please", { strategySpoilerMaskingEnabled: false })).toEqual(change("hideSpoilers", false, true));
    expect(ask("no spoilers please", { spoilerTier: "open" })).toEqual(change("spoilerTier", "open", "strict"));
    expect(ask("no spoilers please", { spoilerTier: "strict" })).toEqual(go("hideSpoilers", "already"));
  });

  it.each([
    "show me the spoilers",
    "stop hiding spoilers",
    "show spoilers",
    "turn off spoiler covers",
    "turn off hide spoilers until I tap",
    "hide less spoilers",
    "set how much to hide to hide less",
    "how do I turn off the spoiler covers?",
  ])("%s only takes you there", (words) => {
    const got = ask(words);
    expect(got).toMatchObject({ kind: "go", why: "shows-more" });
    expect(askSetting((got as { setting: string }).setting).row).toBe("spoiler-tier");
  });

  it("changes How much to hide only towards hiding more", () => {
    expect(ask("set how much to hide to default", { spoilerTier: "strict" })).toEqual(go("spoilerTier", "shows-more"));
    expect(ask("set how much to hide to default", { spoilerTier: "open" })).toEqual(change("spoilerTier", "open", "default"));
  });
});

describe("a question or a setting that is never changed takes you there", () => {
  it.each([
    ["where is the microphone?", go("speechModel", "where")],
    ["how do I change your language?", go("answerLanguage", "where")],
    ["where is the answer language", go("answerLanguage", "where")],
    ["where do I change the text size", go("textSize", "where")],
    ["how do I turn off suggestions?", go("suggestionChips", "where")],
    ["can I make the text bigger?", go("textSize", "where")],
    ["where are the spoiler settings", go("hideSpoilers", "where")],
    ["take me to the spoiler settings", go("hideSpoilers", "where")],
    ["where is the knowledge base", go("knowledgeBase", "where")],
    ["turn on internet downloads", go("permDownloads", "only-shown")],
    ["give bonsai microphone access", go("permMicrophone", "only-shown")],
    ["clear all bonsai data", go("clearAllData", "only-shown")],
    ["change the PC address", go("pcAddress", "only-shown")],
    ["use the more accurate speech model", go("speechModel", "only-shown")],
    ["turn on the knowledge base", go("knowledgeBase", "only-shown")],
    ["show the developer tab", go("developerTab", "only-shown")],
    ["turn on caveman mode", go("characterPick", "only-shown")],
  ])("%s", (words, wanted) => {
    expect(ask(words)).toEqual(wanted);
  });
});

describe("Auto is asked for in the words that ask for Quick", () => {
  it.each([
    "switch to auto mode", "change to auto mode", "go to auto mode", "switch back to auto mode", "go back to auto",
    "switch back to auto", "use auto", "use auto mode", "set auto mode", "turn on auto mode", "switch on auto mode",
    "turn auto mode on", "auto mode on", "can you switch to auto mode?", "switch to auto mode please",
  ])("%j", (words) => {
    expect(ask(words, { answerControl: "quick" })).toEqual(change("answerControl", "quick", "auto"));
    expect(ask(words)).toEqual(go("answerControl", "already"));
  });

  it.each([
    /* A game's word beside it, and the AI gets the sentence. */
    "switch to auto mode on my rifle", "switch to auto mode on the car", "turn on auto mode for the turret",
    "my gun jammed, switch to auto mode", "switch to auto mode and reload", "use auto mode in skyrim",
    "turn on auto battle", "turn on auto aim", "use auto aim", "turn off auto save", "turn on auto save",
    "go back to auto save", "use auto attack", "switch to auto transmission", "auto battle on", "auto aim on",
    /* Not an order. */
    "auto mode", "auto", "switch to auto", "what does auto mode do", "where is auto mode", "how do I turn on auto mode",
    "how do I switch to auto mode", "switch to auto mode?",
  ])("%j goes to the AI", (words) => {
    expect(ask(words, { answerControl: "quick" })).toBeNull();
  });
});

describe("anything about a game, or two things at once, gives nothing", () => {
  it.each([
    /* The twenty-four of the facts page. */
    "make it harder", "make it easier", "turn it off", "turn off the lights", "make the text bigger in Skyrim",
    "turn off subtitles", "turn the volume down", "turn off hints", "turn off the tips", "hide the markers",
    "how do I hide better from the alien", "show me everything", "change the language", "switch to Japanese voices",
    "turn on the microphone", "change character", "pick a random character", "make it quicker",
    "best picture quality", "reset everything", "save memory", "wait longer", "make it smaller",
    "talk like a pirate",
    /* A game, "in game" or one more noun. */
    "turn off the lights in the reactor", "limit to 40 fps", "make the text bigger in game",
    "make the text bigger in Hades", "no spoilers for Portal 2", "no spoilers, how do I beat the Watcher Knights",
    "how do I beat Malenia? no spoilers please", "turn off the suggestions in chess", "make the subtitles bigger",
    "make the subtitle text bigger", "turn up the text speed", "make the UI bigger", "make the map bigger",
    "how do I change the difficulty", "how do I change the language in Skyrim", "where is the microphone in this room",
    "set graphics quality to balanced", "where is the character", "where is the key", "where are the notes",
    "remove the spoiler", "turn off spoilers", "turn off motion blur",
    "give me one suggestion", "give me more suggestions", "the text is too small", "hide the chips",
    "what does quick mode do", "what are spoilers", "can you show me the map", "is there a way to skip the cutscene",
    "how do I get bigger", "make the boss smaller", "quick question", "make a character", "speak",
    "turn off suggestions?", "no spoilers?", "answer in French?", "and make the text bigger then hide spoilers",
    "don't make the text bigger", "why is the text bigger", "did you make the text bigger", "",
    "   ", "?",
    /* A question about writing, quizzes or a game's own words is not a question about bonsAI's settings. */
    "how do I write in Japanese", "how do I answer in French", "how do I answer faster", "how do I talk normally",
    "where is quick mode", "how do I turn on quick mode", "quick mode", "stop role playing",
  ])("%j", (words) => {
    expect(ask(words)).toBeNull();
  });
});

describe("a name that games use too needs a word that points to bonsAI", () => {
  it.each([
    "turn off the chips", "where are the chips", "show me the chips",
    "where are the character settings", "how do i change my character settings", "where are the character options",
    "choose your character", "change your character", "where is the character picker",
    "where is the spoiler button", "where is the spoiler option", "where is the spoiler toggle", "where is the spoiler switch",
    "two question buttons", "where are the question buttons", "those question buttons are in my way, get rid of them",
    "clear cache", "clear the cache", "how do i clear the cache", "where is the clear cache button", "clear session",
    "clear all data", "where is the clear all data button",
    "where is test connection", "where is the accent slider",
  ])("%j goes to the AI", (words) => {
    expect(ask(words)).toBeNull();
  });

  it.each<[string, object]>([
    ["suggestion chips off", change("suggestionChips", "two", "off")],
    ["turn off your chips", change("suggestionChips", "two", "off")],
    ["turn off the chips in bonsai", change("suggestionChips", "two", "off")],
    ["turn off the chips above the box", change("suggestionChips", "two", "off")],
    ["only one of your question buttons", change("suggestionChips", "two", "one")],
    ["hide spoilers", change("spoilerTier", "default", "strict")],
    ["answer as a character", change("character", false, true)],
    ["where are your chips", go("suggestionChips", "where")],
    ["where are your character settings", go("character", "where")],
    ["change bonsai's character", go("characterPick", "only-shown")],
    ["where is your spoiler button", go("hideSpoilers", "where")],
    ["how do i change the spoiler settings", go("hideSpoilers", "where")],
    ["set the spoiler level to hide more", change("spoilerTier", "default", "strict")],
    ["change the spoiler setting to hide more", change("spoilerTier", "default", "strict")],
    ["where is the spoiler option in bonsai", go("hideSpoilers", "where")],
    ["clear bonsai's cache", go("clearCache", "only-shown")],
    ["clear your cache", go("clearCache", "only-shown")],
    ["clear the cache in the plugin", go("clearCache", "only-shown")],
    ["where is your clear cache button", go("clearCache", "where")],
    ["clear all data in bonsai", go("clearAllData", "only-shown")],
  ])("%s stays", (words, wanted) => {
    expect(ask(words)).toEqual(wanted);
  });
});

/** The phrases the back end already reads as "spoilers are fine for this answer": they stay the AI's. */
function consentPhrases(): string[] {
  const policy = readFileSync(path.join(repoRoot(), "py_modules/backend/spoilers/strategy_spoiler_policy.py"), "utf8");
  const tuple = /def user_consents_strategy_spoilers[\s\S]*?needles = \(([\s\S]*?)\)/.exec(policy)![1];
  return Array.from(tuple.matchAll(/"([^"]+)"/g), (m) => m[1]);
}

/** Every sentence in the project's test lists (tests/fixtures), the game questions among them. */
function fixtureSentences(): string[] {
  const out: string[] = [];
  const walk = (v: unknown): void => {
    if (typeof v === "string") out.push(v);
    else if (v && typeof v === "object") Object.values(v).forEach(walk);
  };
  const dir = path.join(repoRoot(), "tests/fixtures");
  for (const file of readdirSync(dir, { recursive: true, encoding: "utf8" })) {
    if (file.endsWith(".json")) walk(JSON.parse(readFileSync(path.join(dir, file), "utf8")));
  }
  return out;
}

describe("sentences that already mean something else", () => {
  it("leaves every phrase that allows spoilers for one answer to the AI", () => {
    const phrases = consentPhrases();
    expect(phrases.length).toBeGreaterThan(5);
    for (const words of [...phrases, "i want spoilers", "I don't mind spoilers", "allow spoilers"]) {
      expect(ask(words), words).toBeNull();
    }
  });

  it("leaves a question about the game's language to the AI", () => {
    for (const words of ["How do I change the language?", "where is the language", "where is the language setting"]) {
      expect(ask(words), words).toBeNull();
    }
  });

  it("changes nothing and brings no card for any sentence in the project's test lists", () => {
    const sentences = fixtureSentences();
    expect(sentences).toContain("How do I change the language?");
    expect(sentences.filter((words) => ask(words) !== null)).toEqual([]);
  });
});

describe("only words typed or spoken into the box, on their own", () => {
  it.each([
    ["a suggestion, a choice button or a follow-up", { typedInBox: false }],
    ["a picture attached", { pictureAttached: true }],
    ["an answer being written", { answerBeingWritten: true }],
  ] as const)("gives nothing for %s", (_why, over) => {
    expect(matchSettingsAsk("make the text bigger", moment({}, over))).toBeNull();
    expect(matchSettingsAsk("where is the microphone?", moment({}, over))).toBeNull();
  });
});

describe("what a change can be", () => {
  it("never changes a setting the list only shows the way to, from any of the settings' own values", () => {
    for (const setting of ASK_SETTINGS) {
      for (const value of setting.values ?? []) {
        const words = `set ${setting.name} to ${value.words}`;
        const got = ask(words);
        if (got?.kind === "change") {
          expect(askSetting(got.setting).may, words).toBe("change");
          expect(askSetting(got.setting).values!.map((v) => v.value), words).toContain(got.to);
        }
      }
    }
  });
});

/**
 * Title: The way people really ask for a setting
 * Purpose: Pin what askSettingsMatch.ts does with a request that comes with politeness, a reason or a complaint, or
 *          names bonsAI's thing in other words; and that the same shapes around a game give nothing.
 * Used for: askSettingsSentence.ts, askSettingsBeside.ts and the two wording files (plan 118, package 37a).
 * Does not: Repeat the plain commands (askSettingsMatch.test.ts).
 */
import { describe, expect, it } from "vitest";

import { matchSettingsAsk, type AskSettingsNow } from "./askSettingsMatch";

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

const ask = (words: string, now: Partial<AskSettingsNow> = {}) =>
  matchSettingsAsk(words, {
    typedInBox: true,
    pictureAttached: false,
    answerBeingWritten: false,
    now: { ...FRESH, ...now },
  });

type Now = Partial<AskSettingsNow>;
const change = (setting: string, from: string | boolean, to: string | boolean) => ({ kind: "change", setting, from, to });
const go = (setting: string, why: string) => ({ kind: "go", setting, why });

describe("words that point at bonsAI name the setting", () => {
  it.each<[string, object, Now?]>([
    ["make your writing huge", change("textSize", "normal", "large")],
    ["could you use the smallest letters you can?", change("textSize", "normal", "tiny")],
    ["make the words you write a bit smaller", change("textSize", "normal", "small")],
    ["put your font back how it was before", change("textSize", "large", "normal"), { chatTextSize: "large" }],
    ["bin those sample questions", change("suggestionChips", "two", "off")],
    ["stop putting things i might ask above the box", change("suggestionChips", "two", "off")],
    ["stop keeping what i type in the box", go("rememberTyped", "only-shown")],
    ["hide the plot bits", change("spoilerTier", "default", "strict")],
    ["be a lot more careful with spoilers", change("spoilerTier", "default", "strict")],
    ["set the amount you hide back to default", change("spoilerTier", "open", "default"), { spoilerTier: "open" }],
    ["talk to me like someone from this game", change("character", false, true)],
    ["tell me like a normal person", change("character", true, false), { aiCharacterEnabled: true }],
    ["turn your accent down", go("accentIntensity", "only-shown")],
    ["screenshots you look at should be best detail", change("pictureQuality", "low", "max")],
    ["dont ask me about every screenshot i take", go("screenshotNotice", "only-shown")],
    ["write your replies in german", change("answerLanguage", "follow_system", "german")],
    ["i want you in english every time", change("answerLanguage", "follow_system", "en")],
    ["just speak whatever steam is set to", change("answerLanguage", "german", "follow_system"), { replyLanguage: "german" }],
    ["always give me the quick kind of answer", change("answerControl", "auto", "quick")],
    ["you decide for yourself how long to think", change("answerControl", "quick", "auto"), { answerControl: "quick" }],
    ["stop looking things up in your game files", go("knowledgeBase", "only-shown")],
  ])("%s", (words, wanted, now) => {
    expect(ask(words, now)).toEqual(wanted);
  });
});

describe("one reason, complaint or greeting may stand beside a request", () => {
  it.each<[string, object, Now?]>([
    ["hello! my eyes are really tired tonight. bigger letters please", change("textSize", "normal", "large")],
    ["your writing is far too small for me, make it as big as you can", change("textSize", "normal", "large")],
    ["everything you say is huge now, put the text back to normal", change("textSize", "large", "normal"), { chatTextSize: "large" }],
    ["those example questions are in my way, get rid of them", change("suggestionChips", "two", "off")],
    ["it keeps wiping my half typed question when i close you, hang on to it", go("rememberTyped", "only-shown")],
    ["i take lots of screenshots for fun, no need to ask about them", go("screenshotNotice", "only-shown")],
    ["my deck is in german but answer in english", change("answerLanguage", "follow_system", "en")],
    ["make the text smaller because i want to fit more on the screen", change("textSize", "normal", "small")],
    ["talk normally and drop the character voice", change("character", true, false), { aiCharacterEnabled: true }],
  ])("%s", (words, wanted, now) => {
    expect(ask(words, now)).toEqual(wanted);
  });
});

describe("an order is done at once only when nothing else is said", () => {
  it.each([
    /* A plea or a feeling about the game. */
    "no spoilers, this is so hard",
    "no spoilers. im struggling",
    "quick answers. short on time",
    "no spoilers, i am sick",
    "bigger letters, this thing is really hard",
    "no spoilers, i cant do this",
    "ugh, no spoilers",
    "no spoilers, it is late and i am so tired",
    "make the text bigger, my kid is sick",
    "turn off suggestions, so annoying",
    "no spoilers, i cant find it",
    "hide more spoilers. where is it",
    /* A reason that is not about reading the screen. */
    "in a hurry. can you keep your answers short?",
    "my sister uses this deck, can you stop saving what i type?",
    /* A reason about reading, beside a setting that has nothing to do with it, or against the order. */
    "quick answers, i cant read it",
    "no spoilers, my eyes are tired",
    "make the text bigger, i want to fit more on the screen",
    /* Two reasons are more than the order. */
    "my eyes are tired. its hard to read. bigger letters",
  ])("%j", (words) => {
    expect(ask(words)).toBeNull();
  });

  it.each<[string, object, Now?]>([
    ["make the text bigger, i cant read it", change("textSize", "normal", "large")],
    ["bigger letters please, its hard to read", change("textSize", "normal", "large")],
    ["my eyes are sore, make the text larger", change("textSize", "normal", "large")],
    ["make the text bigger so i can read it", change("textSize", "normal", "large")],
    ["make the text bigger, its too small on this screen", change("textSize", "normal", "large")],
    ["sorry, can you make the text bigger? thank you so much", change("textSize", "normal", "large")],
    ["hello there! quick answers, thanks", change("answerControl", "auto", "quick")],
    ["honestly, no spoilers", change("spoilerTier", "default", "strict")],
    ["can u use the littlest letters possible? wanna fit more on at once", change("textSize", "normal", "tiny")],
    ["send screenshots in best detail even if it is slower", change("pictureQuality", "low", "max")],
  ])("%s", (words, wanted, now) => {
    expect(ask(words, now)).toEqual(wanted);
  });
});

describe("asking where goes there and changes nothing", () => {
  it.each([
    ["where did the screenshot popup go", "screenshotNotice"],
    ["is there some way to get rid of the example questions? wheres it at", "suggestionChips"],
    ["how would i make your accent lighter, which menu", "accentIntensity"],
    ["which menu lets me pick the language you reply in", "answerLanguage"],
    ["point me to the switch for the game notes you read from", "knowledgeBase"],
    ["where do i change how big your letters are", "textSize"],
    ["make the text bigger, just tell me where", "textSize"],
  ])("%s", (words, setting) => {
    expect(ask(words)).toEqual(go(setting, "where"));
  });
});

describe("the same shapes around a game give nothing", () => {
  it.each([
    /* The words beside the request are about something else. */
    "the boss fight is hard, make the text bigger",
    "im stuck in rivendell. bigger letters",
    "make the text bigger, and the map",
    "the letters on the door are tiny, make them bigger",
    "i cant read the sign, make it bigger",
    "make the text bigger, im playing this game on the tv",
    /* Words that take a request back. */
    "bigger letters, actually no",
    "bigger letters, not yet",
    "turn off suggestions, or not",
    /* "It" and "them" need bonsAI's thing named beside them. */
    "bin them",
    "make it huge",
    "those zombies are in my way, get rid of them",
    "my screenshots are in my way, bin them",
    "hang on to them",
    /* Two things, or a thing that is not bonsAI's. */
    "bigger letters and stop blurring stuff",
    "stop asking about screenshots and hide the example questions",
    "use smaller words",
    "stop blurring stuff",
    "keep my messages",
    "turn down his accent",
    "talk like a character from skyrim",
    "give me the short answer, how do i beat him",
    "your writing is too small, make it smaller",
    "my glasses are in the other room. bigger letters",
    "Spoiler setting: Hide less",
    "forget what i wrote",
    "remember what i wrote",
    "bigger letters, never mind",
  ])("%j", (words) => {
    expect(ask(words)).toBeNull();
  });
});

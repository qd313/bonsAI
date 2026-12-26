/**
 * Title: What the Session tab says about a chat's summary -- tests
 * Purpose: Pin every word the Sum up section can show (plan 68 § 6, as drawn) and the one rule the
 *          screen shares with the back end: which turns come after a summary's coverage, including
 *          the case where the 200-turn cap has dropped the covered turn. Also the card's spoiler-chance line
 *          (plan 108c): its words at each level, its one reason sentence, and that untrusted input shows nothing.
 * Used for: chatSumUpModel.ts.
 * Does not: Render anything -- SessionContextStrip.test.tsx covers the drawn section.
 */
import { describe, expect, it, vi } from "vitest";

import {
  REASON_ALREADY_SUMMED,
  REASON_ANSWER_IN_FLIGHT,
  REASON_NOTHING_TO_SUM,
  entriesAsQuestions,
  questionsIn,
  summaryCardFooter,
  summaryCardLines,
  summaryCardMeta,
  summaryCardSpoilerChance,
  sumUpButtonView,
  turnsAfterSummary,
  writtenAgo,
  type ChatSumUpState,
} from "./chatSumUpModel";
import type { ChatMemorySummary, ChatSlotTurn } from "../slots/chatSlotsApi";

const NOW = Date.parse("2026-09-25T20:00:00Z");

function summary(over: Partial<ChatMemorySummary> = {}): ChatMemorySummary {
  return {
    text: "Playing Half-Life 2.",
    covers_through_turn_id: "a2",
    turns_covered: 32,
    oldest_turns_unread: 0,
    hidden_notes_left_out: 0,
    written_at: "2026-09-25T19:59:40Z",
    seconds: 31.6,
    model: "gemma4:e2b-it-qat",
    ...over,
  };
}

function state(over: Partial<ChatSumUpState> = {}): ChatSumUpState {
  return {
    summary: null,
    canSumUp: true,
    questionsAfterSummary: 0,
    summingUp: false,
    summingUpSeconds: null,
    otherJobRunning: false,
    startSumUp: vi.fn(),
    stopSumUp: vi.fn(),
    ...over,
  };
}

const TURNS: ChatSlotTurn[] = [
  { id: "q1", role: "user", text: "one" },
  { id: "a1", role: "assistant", text: "one." },
  { id: "q2", role: "user", text: "two" },
  { id: "a2", role: "assistant", text: "two." },
  { id: "q3", role: "user", text: "three" },
  { id: "a3", role: "assistant", text: "three." },
];

describe("which turns come after the summary", () => {
  it("everything after the covered turn", () => {
    expect(turnsAfterSummary(TURNS, summary()).map((t) => t.id)).toEqual(["q3", "a3"]);
    expect(questionsIn(turnsAfterSummary(TURNS, summary()))).toBe(1);
  });

  it("all of them with no summary", () => {
    expect(turnsAfterSummary(TURNS, null)).toHaveLength(6);
  });

  it("all of them when the covered turn was dropped by the 200-turn cap -- none is covered", () => {
    expect(turnsAfterSummary(TURNS, summary({ covers_through_turn_id: "gone" }))).toHaveLength(6);
  });

  it("counts saved entries as questions, rounding up", () => {
    expect(entriesAsQuestions(32)).toBe(16);
    expect(entriesAsQuestions(33)).toBe(17);
    expect(entriesAsQuestions(-4)).toBe(0);
  });
});

describe("the card", () => {
  it("header: turns and how long ago", () => {
    expect(summaryCardMeta(summary(), NOW)).toBe("16 turns · just now");
    expect(summaryCardMeta(summary({ written_at: "2026-09-25T19:55:00Z" }), NOW)).toBe("16 turns · 5 min ago");
    expect(summaryCardMeta(summary({ written_at: "2026-09-25T17:00:00Z" }), NOW)).toBe("16 turns · 3 h ago");
    expect(writtenAgo("not a date", NOW)).toBe("");
  });

  it("lines: plain short lines, list marks and stray bold taken off", () => {
    expect(
      summaryCardLines("Game: **Half-Life 2**\n- Player asked about the pulse rifle.\n\n2. Stuck on __Route Kanal__")
    ).toEqual(["Game: Half-Life 2", "Player asked about the pulse rifle.", "Stuck on Route Kanal"]);
  });

  it("footer: the newest turns kept word for word, and the hidden notes left out", () => {
    expect(summaryCardFooter(summary(), 2)).toBe("Plus the newest 2 turns, word for word");
    expect(summaryCardFooter(summary({ hidden_notes_left_out: 1 }), 1)).toBe(
      "Plus the newest 1 turn, word for word · 1 hidden note left out"
    );
    expect(summaryCardFooter(summary({ hidden_notes_left_out: 2 }), 2)).toBe(
      "Plus the newest 2 turns, word for word · 2 hidden notes left out"
    );
  });

  it("footer: an old chat too long for one pass says what was left out", () => {
    expect(summaryCardFooter(summary({ turns_covered: 120, oldest_turns_unread: 280 }), 2)).toBe(
      "Too long to read in one go: this covers the newest 60 turns. The oldest 140 are not in it."
    );
  });
});

/*
 * Plan 108c, board 7 tab 8, look A (the maintainer's pick of 2026-12-01): the rating as the foot's first line. The
 * level's words, then at medium and high " · " and one reason sentence, word for word from the drawing. What arrives
 * is treated as untrusted: only the three levels and the four fixed sentences can ever reach the screen.
 */
describe("the card's spoiler-chance line", () => {
  const rated = (spoiler_chance: unknown) =>
    summaryCardSpoilerChance(summary({ spoiler_chance } as Partial<ChatMemorySummary>));

  it("each level: low has no reason, the saved 'med' reads medium", () => {
    expect(rated({ level: "low", reasons: [] })).toEqual({
      level: "low",
      words: "Summary's spoiler chance: low",
      reason: null,
    });
    expect(rated({ level: "med", reasons: ["answers_with_spoilers_on"] })).toEqual({
      level: "med",
      words: "Summary's spoiler chance: medium",
      reason: "Some answers were given with spoilers on.",
    });
    expect(rated({ level: "high", reasons: ["ending_in_the_open"] })).toEqual({
      level: "high",
      words: "Summary's spoiler chance: high",
      reason: "An ending was answered in the open.",
    });
  });

  it("low shows the level's words alone, even if a reason came with it", () => {
    expect(rated({ level: "low", reasons: ["ending_in_the_open"] })?.reason).toBeNull();
  });

  it.each([
    ["ending_in_the_open", "An ending was answered in the open."],
    ["names_a_hidden_boss", "It names a boss you did not ask about."],
    ["answers_with_spoilers_on", "Some answers were given with spoilers on."],
    ["risky_answers_uncovered", "Some risky answers had nothing covered."],
  ])("the reason %s reads %j", (code, sentence) => {
    expect(rated({ level: "high", reasons: [code] })?.reason).toBe(sentence);
  });

  it("several reasons: only the first in the fixed order shows (ending, boss, spoilers on, nothing covered)", () => {
    const all = ["risky_answers_uncovered", "answers_with_spoilers_on", "names_a_hidden_boss", "ending_in_the_open"];
    expect(rated({ level: "high", reasons: all })?.reason).toBe("An ending was answered in the open.");
    expect(rated({ level: "med", reasons: ["risky_answers_uncovered", "answers_with_spoilers_on"] })?.reason).toBe(
      "Some answers were given with spoilers on."
    );
    expect(rated({ level: "high", reasons: ["hidden_notes", "names_a_hidden_boss"] })?.reason).toBe(
      "It names a boss you did not ask about."
    );
  });

  it("hidden_notes alone, or a code nobody knows, shows the level's words alone", () => {
    expect(rated({ level: "med", reasons: ["hidden_notes"] })).toEqual({
      level: "med",
      words: "Summary's spoiler chance: medium",
      reason: null,
    });
    expect(rated({ level: "high", reasons: ["a_code_from_a_later_build"] })).toEqual({
      level: "high",
      words: "Summary's spoiler chance: high",
      reason: null,
    });
  });

  it("no rating at all (a summary written before this build): null, so the card is exactly today's", () => {
    expect(summaryCardSpoilerChance(summary())).toBeNull();
    expect(summaryCardSpoilerChance(null)).toBeNull();
    expect(summaryCardSpoilerChance(undefined)).toBeNull();
  });

  it.each<[string, unknown]>([
    ["a level outside the three", { level: "banana", reasons: [] }],
    ["the screen's word in place of the saved one", { level: "medium", reasons: [] }],
    ["a level that is a property of every object", { level: "constructor", reasons: [] }],
    ["no level", { reasons: ["ending_in_the_open"] }],
    ["reasons not a list", { level: "high", reasons: "ending_in_the_open" }],
    ["no reasons", { level: "high" }],
    ["a list in place of the rating", ["high", ["ending_in_the_open"]]],
    ["a string in place of the rating", "high"],
    ["null", null],
  ])("hostile input, %s: no line", (_what, chance) => {
    expect(rated(chance)).toBeNull();
  });

  it("a reason that is a boss's name, or a property of every object, never reaches the screen", () => {
    const view = rated({ level: "high", reasons: ["Ornstein and Smough", "constructor", "__proto__", "toString", 7, null] });
    expect(view).toEqual({ level: "high", words: "Summary's spoiler chance: high", reason: null });
    expect(JSON.stringify(view)).not.toMatch(/Ornstein|Smough|constructor|proto|toString/);
  });
});

describe("the button", () => {
  it("ready: Sum up this chat, then Sum up again once a summary exists", () => {
    expect(sumUpButtonView({ state: state(), answerInFlight: false })).toEqual({
      label: "Sum up this chat",
      busy: false,
      disabled: false,
      reason: null,
    });
    expect(sumUpButtonView({ state: state({ summary: summary() }), answerInFlight: false }).label).toBe(
      "Sum up again"
    );
  });

  it("greyed out while an answer is being written, or another chat is being summed up", () => {
    expect(sumUpButtonView({ state: state(), answerInFlight: true })).toMatchObject({
      disabled: true,
      reason: REASON_ANSWER_IN_FLIGHT,
    });
    expect(sumUpButtonView({ state: state({ otherJobRunning: true }), answerInFlight: false })).toMatchObject({
      disabled: true,
      reason: REASON_ANSWER_IN_FLIGHT,
    });
  });

  it("greyed out while the whole chat still fits, and with no state at all", () => {
    expect(sumUpButtonView({ state: state({ canSumUp: false }), answerInFlight: false })).toMatchObject({
      disabled: true,
      reason: REASON_NOTHING_TO_SUM,
    });
    expect(sumUpButtonView({ state: null, answerInFlight: false })).toMatchObject({
      label: "Sum up this chat",
      disabled: true,
      reason: REASON_NOTHING_TO_SUM,
    });
  });

  /* Roadmap: the Session tab said "nothing to sum up yet" while the card showed the chat summed up. */
  it("once a summary exists, says the chat is already summed up rather than that it still fits", () => {
    const view = sumUpButtonView({ state: state({ summary: summary(), canSumUp: false }), answerInFlight: false });
    expect(view).toMatchObject({ label: "Sum up again", disabled: true, reason: REASON_ALREADY_SUMMED });
    expect(view.reason).not.toMatch(/still fits|nothing to sum up yet/);
  });

  it("working beats everything, with the back end's seconds", () => {
    expect(
      sumUpButtonView({ state: state({ summingUp: true, summingUpSeconds: 12 }), answerInFlight: true })
    ).toEqual({ label: "Summing up · 12 s", busy: true, disabled: true, reason: null });
    expect(sumUpButtonView({ state: state({ summingUp: true }), answerInFlight: false }).label).toBe("Summing up");
  });
});

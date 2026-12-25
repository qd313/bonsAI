/**
 * Title: When "Did it work?" is asked, and what "Still stuck" sends
 *
 * Purpose: Pin the rules a person would notice when one breaks: only after boss advice, never in the first five minutes,
 * only once the panel was opened again, once for one boss in a chat, never about a place or a stopped answer, and never
 * without the game notes. Also that a covered step is not spoiled by the card, and the words that go out.
 *
 * Used for: didItWork.ts.
 *
 * Does not: Draw anything (useDidItWork.test.tsx does).
 */
import { describe, expect, it } from "vitest";

import type { AskThreadCollapsedTurn, StrategyChecklistState } from "../../types/bonsaiUi";
import { bossTurn } from "../../test-harness/bossChat";
import { bossAdviceToAskAbout, checklistIsOf, leftOutWhatWasTried, stillStuckQuestion, stuckSteps } from "./didItWork";

const ANSWERED = 1_800_000_000;
const at = (minutes: number) => (ANSWERED + minutes * 60) * 1000;
const boss = (over: Partial<AskThreadCollapsedTurn> = {}) => bossTurn({ answeredAt: ANSWERED, ...over });
const note = (name: string, kind: string) => ({ kb_attached_notes: [{ name, kind }] }) as unknown as AskThreadCollapsedTurn["transparency"];
const other = (over: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({ id: "x", answerId: "x-a", question: "q", answer: "a", answeredAt: ANSWERED, ...over });

describe("bossAdviceToAskAbout", () => {
  it("asks about the boss of the newest answer, by the note's own name", () => {
    expect(bossAdviceToAskAbout([other(), boss({ askedEntity: "soul master" })], at(6), null)).toEqual({ answerId: "boss-a", boss: "Soul Master" });
  });

  it.each([
    ["four minutes after", 4, false], ["five minutes after", 5, true], ["two days after", 48 * 60, true],
    ["a minute more than two days after", 48 * 60 + 1, false], ["a month after", 30 * 24 * 60, false],
    ["before (the clock was wrong)", -60, false],
  ])("the panel opened %s the answer", (_l, minutes, asks) => {
    expect(bossAdviceToAskAbout([boss()], at(minutes), null) !== null).toBe(asks);
  });

  it.each<[string, AskThreadCollapsedTurn[]]>([
    ["the panel was open all along", [boss({ answeredAt: ANSWERED + 3600 })]],
    ["another question came after", [boss(), other()]],
    ["it was a place", [boss({ transparency: note("Soul Master", "location") })]],
    ["the boss's note is about another boss", [boss({ transparency: note("Hornet", "boss") })]],
    ["the question named nothing", [boss({ askedEntity: undefined })]],
    ["there are no game notes", [boss({ transparency: null })]],
    ["the answer was stopped", [boss({ outcome: "stopped" })]],
    ["the answer has no time", [boss({ answeredAt: undefined })]],
    ["the answer is not saved yet", [boss({ answerId: undefined })]],
    ["it was asked about before", [boss({ askedHowItWent: true })]],
    ["this boss was asked about at an earlier answer", [boss({ id: "e", answerId: "e-a", askedHowItWent: true }), boss()]],
    ["this boss was beaten at an earlier answer", [boss({ id: "e", answerId: "e-a", worked: true }), boss()]],
    ["the chat is empty", []],
  ])("does not ask when %s", (_l, turns) => {
    expect(bossAdviceToAskAbout(turns, at(10), null)).toBeNull();
  });

  it("goes on asking about the answer it is asking about, though that is marked as asked by now", () => {
    expect(bossAdviceToAskAbout([boss({ askedHowItWent: true })], at(6), "boss-a")).not.toBeNull();
    expect(bossAdviceToAskAbout([boss({ worked: true })], at(6), "boss-a")).toBeNull();
  });

  it("another boss in the same chat is asked about", () => {
    const hornet = boss({ id: "h", answerId: "h-a", askedEntity: "Hornet", transparency: note("Hornet", "boss") });
    expect(bossAdviceToAskAbout([boss({ askedHowItWent: true }), hornet], at(6), null)?.boss).toBe("Hornet");
  });
});

const LIST: StrategyChecklistState = {
  title: "Beat Soul Master",
  items: [
    { id: "1", label: "Learn his moves. Needs: time to heal" },
    { id: "2", label: "One orb coming at you? Stand right beside him." },
    { id: "3", label: "Hit him from below while he makes orbs." },
  ],
  checkedIds: ["1"], chatSlotId: "chat", turnId: "boss-a",
};

describe("the steps", () => {
  it("a list belongs to an answer only when it names both the chat and the answer", () => {
    expect(checklistIsOf(LIST, "chat", "boss-a")).toBe(true);
    expect(checklistIsOf(LIST, "chat", "other")).toBe(false);
    expect(checklistIsOf(LIST, "other", "boss-a")).toBe(false);
    expect(checklistIsOf({ ...LIST, chatSlotId: undefined, turnId: undefined }, undefined, undefined)).toBe(false);
  });

  it("a covered step keeps its cover on the card, and the AI is told its words", () => {
    expect(stuckSteps(LIST).map((s) => s.words)).toEqual(["Learn his moves.", "One orb coming at you? Stand right beside him.", "Step 3", "Something else"]);
    expect(stuckSteps(LIST)[2]!.forTheAi).toBe("Hit him from below while he makes orbs.");
    expect(stuckSteps({ ...LIST, revealedIds: ["3"] })[2]!.words).toBe("Hit him from below while he makes orbs.");
  });
});

describe("stillStuckQuestion", () => {
  const [, orb, covered, else_] = stuckSteps(LIST);

  it("shows the boss and the start of the step, and sends the whole step as a Strategy follow-up", () => {
    const { sent, shown } = stillStuckQuestion("Soul Master", orb!, true);
    expect(shown).toBe("Still stuck on Soul Master. One orb coming at you.");
    expect(sent).toMatch(/^\[Strategy follow-up\] Still stuck on Soul Master\. This goes wrong: One orb coming at you\? Stand right beside him\. Leave out what I already tried\.\n/);
  });

  it("a covered step stays covered in the chat; something else and no list have their own words", () => {
    expect(stillStuckQuestion("Soul Master", covered!, true).shown).toBe("Still stuck on Soul Master. Step 3.");
    expect(stillStuckQuestion("Soul Master", else_!, true).shown).toBe("Still stuck on Soul Master. Something else.");
    expect(stillStuckQuestion("Soul Master", null, false).shown).toBe("Still stuck on Soul Master.");
  });

  it("says that it left something out only when a step was ticked", () => {
    const asked = (ticked: boolean) => other({ question: stillStuckQuestion("Soul Master", orb!, ticked).sent });
    expect(leftOutWhatWasTried(asked(true))).toBe(true);
    expect(leftOutWhatWasTried(asked(false))).toBe(false);
    expect(leftOutWhatWasTried({ ...asked(true), outcome: "stopped" })).toBe(false);
    expect(leftOutWhatWasTried(other())).toBe(false);
  });
});

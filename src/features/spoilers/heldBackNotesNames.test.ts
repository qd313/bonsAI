/**
 * Title: A cover naming a held-back boss stays shut
 * Purpose: On a turn whose notes were held back from the AI, the back end hands the screen those notes' names and
 *   nothing else (tests/contracts/held-back-notes-names.json, made by the back end's own test). A cover that names
 *   the thing asked about and one of those bosses must stay shut, and nothing may be drawn for the entries.
 * Used for: unwrapAskedEntitySpoilerFences.ts and buildKbNotesBlockElement.tsx.
 * Solves: the screen listed no note on such a turn, so it had no names and opened that cover.
 * Does not: draw the answer; answerKeepsAShutCover follows the bubble's builder step for step.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { repoRoot } from "../../test-harness/repoPaths";
import type { KbAttachedNote } from "../../types/inputTransparency";
import { kbNotesAreCovered, kbNotesToShow } from "../knowledge-library/buildKbNotesBlockElement";
import {
  answerKeepsAShutCover,
  protectedNamesFromNotes,
  spoilerOptsFromFacts,
  type TurnSpoilerFacts,
} from "./unwrapAskedEntitySpoilerFences";

const notes = (
  JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "held-back-notes-names.json"), "utf-8")) as {
    notes: KbAttachedNote[];
  }
).notes;

const question = "How do I defeat the boss named Grimthak in this game";
const covered = "Keep your distance.\n\n```bonsai-spoiler\nGrimthak fights like the Soul Master: jump his dive.\n```";
const facts: TurnSpoilerFacts = {
  askQuestion: question,
  appId: "367520",
  appName: "Hollow Knight",
  askedEntity: "Grimthak",
  spoilerConsentEffective: false,
  protectedNames: protectedNamesFromNotes(notes),
};

describe("names of held-back notes", () => {
  it("keep a cover shut that also names what was asked about", () => {
    expect(answerKeepsAShutCover(covered, true, spoilerOptsFromFacts({ ...facts, protectedNames: [] }))).toBe(false);
    expect(answerKeepsAShutCover(covered, true, spoilerOptsFromFacts(facts))).toBe(true);
  });

  it("draw nothing, with covers on or off", () => {
    const plain = { question, answer: "The Soul Master is close to it. Jump his dive, then heal." };
    expect(kbNotesToShow(plain, false, notes, facts)).toEqual([]);
    expect(kbNotesAreCovered({ question, answer: covered }, true, notes, facts)).toBe(false);
  });
});

/**
 * Title: A protected name keeps its cover shut however it is written
 * Purpose: The screen reads a protected name the way a person does, by the same table of cases the back end's test
 *   runs (tests/contracts/protected-name-spellings.json), and no cover naming one is opened by itself or left out of
 *   the covers the answer still draws.
 * Used for: readNamesAsSeen.ts and unwrapAskedEntitySpoilerFences.ts.
 * Solves: a cover holding "Soul **Master**" opened for a person who had allowed spoilers or asked about another name.
 * Does not: draw the answer; answerKeepsAShutCover follows the bubble's builder step for step.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { repoRoot } from "../../test-harness/repoPaths";
import { readsAsAName } from "./readNamesAsSeen";
import { answerKeepsAShutCover, unwrapAskedEntitySpoilerFences } from "./unwrapAskedEntitySpoilerFences";

type Case = { why: string; name: string; text: string };
const table = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "protected-name-spellings.json"), "utf-8")
) as { named: Case[]; not_named: Case[] };

const cover = (text: string) => `\`\`\`bonsai-spoiler\n${text}\n\`\`\``;

describe("the table of spellings", () => {
  it.each(table.named)("reads the name: $why", ({ name, text }) => {
    expect(readsAsAName(text, [name])).toBe(true);
  });

  it.each(table.not_named)("reads no name: $why", ({ name, text }) => {
    expect(readsAsAName(text, [name])).toBe(false);
  });
});

describe("a name once read while a text is written", () => {
  const texts = [...table.named, ...table.not_named].filter(({ why }) => /address|domain|file name|path/.test(why));

  it.each(texts)("is still read at the end: $why", ({ name, text }) => {
    const read = Array.from(text, (_, end) => readsAsAName(text.slice(0, end + 1), [name]));
    expect(read.indexOf(true) === -1 || read.slice(read.indexOf(true)).every(Boolean)).toBe(true);
  });
});

describe("a cover that names a protected thing", () => {
  /* Both ways a cover opens by itself: the person allowed spoilers, or asked about something the cover also names. */
  const allowed = (name: string) => ({ spoilerConsentEffective: true, protectedNames: [name] });
  const askedOther = (name: string) => ({
    question: "how do I beat Grimthak",
    askedEntity: "Grimthak",
    protectedNames: [name],
  });

  it.each(table.named)("stays shut: $why", ({ name, text }) => {
    const answer = `Go left.\n\n${cover(`Grimthak fights like this.\n\n${text}`)}`;
    for (const opts of [allowed(name), askedOther(name)]) {
      expect(unwrapAskedEntitySpoilerFences(answer, opts)).toBe(answer);
      expect(answerKeepsAShutCover(answer, true, opts)).toBe(true);
    }
  });

  it("stays shut for the last of several names", () => {
    const names = ["Hornet", "Nosk", "Soul Master"];
    expect(readsAsAName("Then the Soul **Master**.", names)).toBe(true);
    expect(readsAsAName("Then the Soul Warden.", names)).toBe(false);
  });

  it("opens as before when it names no protected thing", () => {
    const answer = cover("Grimthak fights like the Soul\n\nMastery of it.");
    for (const opts of [allowed("Hornet"), askedOther("Hornet")]) {
      expect(unwrapAskedEntitySpoilerFences(answer, opts)).not.toContain("bonsai-spoiler");
    }
  });
});

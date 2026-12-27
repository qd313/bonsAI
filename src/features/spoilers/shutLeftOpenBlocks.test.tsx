/**
 * A cover's broken marks can put words in view that it should hold: an extra mark after it opens a plain code box
 * (seen on the Deck with a Quick answer), or its mark stands behind a list number where Markdown reads it as words.
 * With no name to protect nothing covered them. Where covers are kept shut, the screen covers from there on: while
 * the answer writes, after Stop, finished and in Copy. Where the person allowed spoilers, set Hide less, or the
 * game has no story, the words stream as before.
 *
 * Draws the answers under loose_mark_after_a_cover in tests/contracts/covers-beside-broken-marks.json. The back
 * end reads the same ones in tests/test_covers_beside_broken_marks.py.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { kbNotesToShow } from "../knowledge-library/buildKbNotesBlockElement";
import { strategyBranchesCoverState } from "../strategy/strategyBranchesBehindCover";
import type { KbAttachedNote } from "../../types/inputTransparency";
import { FENCE_STREAM_WAIT_LABEL } from "../answer/stream/streamMarkdownPrepare";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { repoRoot } from "../../test-harness/repoPaths";

type Case = { name: string; written: string; hidden: string };
const { cases } = (
  JSON.parse(
    readFileSync(resolve(repoRoot(), "tests", "contracts", "covers-beside-broken-marks.json"), "utf-8")
  ) as { loose_mark_after_a_cover: { cases: Case[] } }
).loose_mark_after_a_cover;
const F = "`".repeat(3);

type Turn = Partial<Parameters<typeof buildAnswerBubbleElement>[0]>;

function draw(body: string, streaming: boolean, turn: Turn = {}): HTMLElement {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "left-open",
    ...turn,
  });
  return el ? render(el).container : document.createElement("div");
}

/** The words a person can read with every cover shut. */
const read = (body: string, streaming: boolean, turn?: Turn) => draw(body, streaming, turn).textContent ?? "";

describe("a cover whose marks went wrong, on a turn with no name to protect", () => {
  afterEach(cleanup);

  for (const c of cases) {
    const start = c.hidden.slice(0, 8);

    it(`never shows the words while the answer arrives, or where a Stop cuts it (${c.name})`, () => {
      for (let end = 1; end <= c.written.length; end++) {
        const soFar = c.written.slice(0, end);
        expect(read(soFar, true), soFar).not.toContain(start);
        expect(read(soFar, false), soFar).not.toContain(start);
      }
    });

    it(`keeps them behind a cover in the finished answer, which opens, and in Copy (${c.name})`, () => {
      const box = draw(c.written, false);
      expect(box.textContent).toContain("Go left.");
      expect(box.textContent).not.toContain(start);
      box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
      expect(box.textContent).toContain(c.hidden);
      expect(buildAnswerCopyText({ body: c.written })).not.toContain(start);
    });
  }

  const [seen] = cases;
  const open: [string, Turn][] = [
    ["spoilers were allowed", { spoilerConsentEffective: true }],
    ["Hide less is set", { spoilerTier: "open" }],
    ["the game has no story", { appName: "Deep Rock Galactic", appId: "548430" }],
    ["covers are switched off", { spoilerMaskingEnabled: false }],
  ];
  for (const [why, turn] of open) {
    it(`leaves the words readable when ${why}`, () => {
      expect(read(seen!.written, false, turn)).toContain(seen!.hidden);
      expect(buildAnswerCopyText({ body: seen!.written, ...turn })).toContain(seen!.hidden);
    });
  }

  it("covers them in a game with no story when Hide more is set", () => {
    const turn: Turn = { appName: "Deep Rock Galactic", appId: "548430", spoilerTier: "strict" };
    expect(read(seen!.written, false, turn)).not.toContain(seen!.hidden.slice(0, 8));
  });

  it("does not open that cover for naming the thing the question asked about, while written or after", () => {
    const written = `Go left.\n\n> ${F}bonsai-spoiler\n> Press A.\n> ${F}\n> ${F}\n> Then Alduin wakes the dragons.`;
    const turn: Turn = { askQuestion: "how do I beat Alduin" };
    for (let end = 1; end <= written.length; end++) {
      expect(read(written.slice(0, end), true, turn), written.slice(0, end)).not.toContain("Then Al");
    }
    expect(read(written, false, turn)).not.toContain("Then Al");
  });

  it("never opens the cover behind a list number for naming the thing asked about, nor what follows it", () => {
    // The AI's cover behind "10." names the boss asked about; the next cover does not, and must stay shut.
    const turn: Turn = { askQuestion: "how do I beat Alduin" };
    for (const indent of ["    ", ""]) {
      const first = `10. ${F}bonsai-spoiler\n${indent}Alduin is weak to fire.\n${indent}${F}`;
      const written = `Go left.\n${first}\n\n${F}bonsai-spoiler\nYour father dies.\n${F}\n\nThen rest at the bench.`;
      for (let end = 1; end <= written.length; end++) {
        const soFar = written.slice(0, end);
        expect(read(soFar, true, turn), soFar).not.toContain("Your fa");
        expect(read(soFar, false, turn), soFar).not.toContain("Your fa");
      }
      const box = draw(written, false, turn);
      expect(box.textContent).toContain("Go left.");
      expect(box.textContent).not.toContain("Your fa");
      box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
      expect(box.textContent).toContain("Your father dies.");
      expect(buildAnswerCopyText({ body: written, ...turn })).not.toContain("Your fa");
    }
  });

  it("opens no cover by name on an answer whose marks went wrong, not one above the fault either", () => {
    // Opening the asked cover takes its marks away, and the rest of a broken answer is then read otherwise.
    const turn: Turn = { askQuestion: "how do I beat Alduin" };
    const cover = `${F}bonsai-spoiler\nAlduin is weak to fire.`;
    const whole = `${cover} ${F}\n${F}\n${F}\nGo north.\n${F} Your father dies.\n\n`;
    expect(read(whole, false, turn)).not.toContain("Your father");
    for (let end = 1; end <= whole.length; end++) {
      expect(read(whole.slice(0, end), true, turn), whole.slice(0, end)).not.toContain("Your father");
    }
    const box = draw(whole, false, turn);
    box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
    expect(box.textContent).toContain("Alduin is weak to fire.");
    expect(box.textContent).toContain("Your father dies.");
  });

  it("keeps the notes line and the choices waiting under a finished cover with no closing mark", () => {
    // Stopped half-way through a cover that names the thing asked about: the bubble draws it shut.
    const question = "how do I beat Alduin";
    const answer = `${F}bonsai-spoiler\nAlduin wakes the dragons. The Dragonborn stops him.`;
    expect(read(answer, false, { askQuestion: question })).not.toContain("Alduin wakes");
    const facts = { askQuestion: question, appId: null, appName: "Skyrim", askedEntity: null, spoilerConsentEffective: false, protectedNames: [] };
    expect(strategyBranchesCoverState(answer, true, facts)).toBe("shut");
    const notes = [{ name: "Dragonborn" }] as unknown as KbAttachedNote[];
    expect(kbNotesToShow({ question, answer }, true, notes, facts)).toEqual([]);
    // While it is still arriving too: nobody knows yet where it ends. With its end the words are drawn, and the notes line.
    expect(read(answer, true, { askQuestion: question })).not.toContain("Alduin wakes");
    expect(kbNotesToShow({ question, answer, arriving: true }, true, notes, facts)).toEqual([]);
    const ended = `${answer}\n${F}\n\nHeal`;
    expect(read(ended, true, { askQuestion: question })).toContain("Alduin wakes");
    expect(kbNotesToShow({ question, answer: ended, arriving: true }, true, notes, facts)).toHaveLength(1);
  });

  it("leaves a code box readable that was closed, or that no cover stands before", () => {
    const cover = `${F}bonsai-spoiler\nPress A.\n${F}`;
    for (const body of [
      `${cover}\n\nType this:\n${F}\nnoclip\n${F}`,
      `${cover}\n${F}bash\nnoclip\n${F}`,
      `${cover}\n\n${F}bash\nnoclip`,
      `- ${cover.split("\n").join("\n  ")}\n\n${F}\nnoclip\n${F}`,
      `Type this:\n${F}\nnoclip`,
    ]) {
      expect(read(body, false), body).toContain("noclip");
    }
  });

  it("does not call a code box a spoiler while it is still being written after a cover", () => {
    const soFar = `${F}bonsai-spoiler\nPress A.\n${F}\n\nType this:\n${F}\nnoclip`;
    const text = read(soFar, true);
    expect(text).toContain(FENCE_STREAM_WAIT_LABEL);
    expect(text).not.toContain("noclip");
  });
});

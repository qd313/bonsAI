/**
 * Covering a broken answer's words must not take the plugin's own lines with them: the safety line, the Proton
 * folder line and the notes lines are added to the end of the answer's text, so a cover "from here to the end"
 * would hold them too. They stay below the cover, readable in the bubble and in Copy, and only those exact
 * lines do: a sentence that only looks like one stays covered with the rest.
 *
 * The lines and the broken answers are in tests/contracts/covers-beside-broken-marks.json; the back end builds
 * the lines in tests/test_covers_beside_broken_marks.py.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText } from "../answer/reply-actions/answerCopyText";
import { lookUp, resetProtonFolderForTests, withFolderLines } from "../proton-folder/protonFolderCard";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { repoRoot } from "../../test-harness/repoPaths";
import type { AskThreadCollapsedTurn } from "../../types/bonsaiUi";

type Case = { name: string; written: string; hidden: string };
type Line = { name: string; line: string; swapped_in?: boolean };
const contract = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "covers-beside-broken-marks.json"), "utf-8")
) as { loose_mark_after_a_cover: { cases: Case[] }; plugin_lines: { cases: Line[] }; picture_lines: { cases: Line[] } };
const { cases } = contract.loose_mark_after_a_cover;
const lines = contract.plugin_lines.cases;
const F = "`".repeat(3);
const under = (words: string, line: string) => `${words.trimEnd()}\n\n—\n${line}`;
/** The words of a line as a person reads them: without Markdown's marks. */
const plain = (line: string) => line.replace(/[*`]/g, "");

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
    answerKey: "foot",
    ...turn,
  });
  return el ? render(el).container : document.createElement("div");
}

const openAll = (box: HTMLElement) =>
  box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));

/** The card's "Look it up", whose answer is `line`: the only way a looked-up line gets into an answer. */
async function lookedUp(line: string): Promise<string> {
  const general = lines.find((l) => l.name === "the line about Proton folders")!.line;
  setRpcHandler("look_up_proton_folder", () => ({ line }));
  await lookUp("a1", { appId: "620", name: "Portal 2", lineNow: general }, Promise.resolve());
  const turn = { answerId: "a1", answer: under("Press A.", general) } as AskThreadCollapsedTurn;
  return withFolderLines([turn])[0]!.answer.split("\n—\n")[1]!;
}

describe("the plugin's own lines under an answer whose cover marks went wrong", () => {
  afterEach(() => {
    cleanup();
    resetProtonFolderForTests();
    resetFakeDeckyRpc();
  });

  for (const { name, line: saved, swapped_in } of lines) {
    it(`stay readable below the cover, which holds every hidden word (${name})`, async () => {
      const line = swapped_in ? await lookedUp(saved) : saved;
      expect(line).toBe(saved);
      for (const c of cases) {
        const written = under(c.written, line);
        const asked = c.hidden.includes("Alduin") ? "Alduin" : "your father";
        const start = c.hidden.slice(0, 8);
        for (const turn of [{}, { askQuestion: `how do I beat ${asked}` }] as Turn[]) {
          const box = draw(written, false, turn);
          expect(box.textContent, c.name).toContain(plain(line));
          expect(box.textContent, c.name).not.toContain(start);
          openAll(box);
          expect(box.textContent, c.name).toContain(c.hidden);
          const copy = buildAnswerCopyText({ body: written, ...turn });
          expect(copy, c.name).toContain(line);
          expect(copy, c.name).not.toContain(start);
        }
      }
    });
  }

  /* A stopped answer leaves its box open, and on these turns no cover is put over it. */
  const noCover: [string, Turn][] = [
    ["covers switched off", { spoilerMaskingEnabled: false }],
    ["Hide less", { spoilerTier: "open" }],
    ["spoilers allowed", { spoilerConsentEffective: true }],
    ["a game with no story", { appId: "2321470", appName: "Deep Rock Galactic: Survivor" }],
  ];
  const safety = lines[0]!.line;
  const outsideEveryBox = (body: string, turn: Turn, name: string) => {
    const box = draw(body, false, turn);
    const boxed = [...box.querySelectorAll("pre, code")].map((el) => el.textContent ?? "").join("\n");
    expect(boxed, name).not.toContain("safety check");
    expect(box.textContent, name).toContain(plain(safety));
    expect(box.textContent, name).not.toContain("**bonsAI");
  };
  it.each(noCover)("the safety line stands outside the box a stopped answer left open, with %s", (_name, turn) => {
    for (const c of cases) outsideEveryBox(under(`${c.written.trimEnd()} Then delete the compatdata folder.`, safety), turn, c.name);
  });
  it.each([["tildes", "~~~"], ["four backticks", `${F}\``]])("and outside a stray box of %s after a cover", (_name, mark) => {
    const body = `Go left.\n\n${F}bonsai-spoiler\nPress A.\n${F}\n${mark}\nThen delete the compatdata folder.`;
    outsideEveryBox(under(body, safety), {}, mark);
  });

  it("never show a hidden word while such an answer and its line arrive", () => {
    const line = lines[0]!.line;
    for (const c of cases) {
      const written = under(c.written, line);
      const asked = c.hidden.includes("Alduin") ? "Alduin" : "your father";
      for (let end = c.written.length - 20; end <= written.length; end++) {
        const soFar = written.slice(0, end);
        const box = draw(soFar, true, { askQuestion: `how do I beat ${asked}` });
        expect(box.textContent, soFar).not.toContain(c.hidden.slice(0, 8));
      }
    }
  });

  const cover = `Go left.\n\n${F}bonsai-spoiler\nPress A.\n${F}\n\n${F}\n`;
  const SECRET = "The boss is your father.";

  it("do not take words out of the cover for only looking like one of the lines", () => {
    const safety = lines[0]!.line;
    for (const [why, tail] of [
      ["not the exact words", `\n\n—\n**bonsAI safety check:** ${SECRET}`],
      ["more words after it", `\n\n—\n${safety}\n${SECRET}`],
      ["a line between it and the end", `\n\n—\n${safety}\n\n—\n${SECRET}`],
      ["a folder line the screen never put there", `\n\n—\n**bonsAI safety check:** I found no Proton folder for ${SECRET} on this Deck.`],
    ] as const) {
      const written = `${cover}${SECRET}${tail}`;
      expect(draw(written, false).textContent, why).not.toContain("your father");
      expect(buildAnswerCopyText({ body: written }), why).not.toContain("your father");
    }
  });

  it("stay readable when the stray mark has no words of the AI's after it", () => {
    for (const { name, line, swapped_in } of lines) {
      if (swapped_in) continue;
      const box = draw(under(cover, line), false);
      expect(box.textContent, name).toContain(plain(line));
      expect(box.textContent, name).not.toContain("**");
    }
  });

  it("all stay below the cover when several stand under one answer", () => {
    const [safety, proton] = lines;
    const notes = lines.find((l) => l.name === "no close match")!;
    const written = under(under(under(`${cover}${SECRET}`, proton!.line), safety!.line), notes.line);
    const box = draw(written, false);
    for (const line of [proton!, safety!, notes]) expect(box.textContent).toContain(plain(line.line));
    expect(box.textContent).not.toContain("your father");
  });

  it("keep a sentence about a picture below the cover, alone, two together and with the safety line under them", () => {
    const [safety] = lines;
    const about = contract.picture_lines.cases.map((c) => c.line);
    for (const said of [...about, `${about[1]} ${about[2]}`]) {
      for (const written of [`${cover}${SECRET}\n\n${said}`, under(`${cover}${SECRET}\n\n${said}`, safety!.line)]) {
        const box = draw(written, false);
        const boxed = [...box.querySelectorAll("pre, code, .bonsai-spoiler-reveal-target")].map((el) => el.textContent);
        expect(box.textContent, written).toContain(said);
        expect(boxed.join("\n"), written).not.toContain(said);
        expect(box.textContent, written).not.toContain("your father");
        const copied = buildAnswerCopyText({ body: written });
        expect(copied, written).toContain(said);
        expect(copied, written).not.toContain("your father");
      }
    }
  });

  it("keep that sentence outside the box a stopped answer left open", () => {
    const said = contract.picture_lines.cases[1]!.line;
    const box = draw(`Go left.\n\n${F}bonsai-spoiler\nPress A.\n${F}\n${F}\nThen delete the compatdata folder.\n\n${said}`, false, {
      spoilerMaskingEnabled: false,
    });
    const boxed = [...box.querySelectorAll("pre, code")].map((el) => el.textContent ?? "").join("\n");
    expect(boxed).not.toContain(said);
    expect(box.textContent).toContain(said);
  });

  it("are all read when several stand under a box the answer left open, the safety line first of all", () => {
    const [safety] = lines;
    const notes = lines.find((l) => l.name === "no close match")!;
    const left = [
      `${F}bonsai-spoiler\n${SECRET}${F}\nTo start over, delete your save files.`,
      `Go left.\n\n${F}bonsai-spoiler\n${SECRET}${F}\nThen delete your save files.`,
    ];
    for (const words of left) {
      for (const written of [under(under(words, safety!.line), notes.line), under(under(words, notes.line), safety!.line)]) {
        for (const turn of [{}, { spoilerMaskingEnabled: false }]) {
          const box = draw(written, false, turn);
          const boxed = [...box.querySelectorAll("pre, code, .bonsai-spoiler-reveal-target")].map((el) => el.textContent).join("\n");
          for (const line of [safety!, notes]) {
            expect(box.textContent, written).toContain(plain(line.line));
            expect(boxed, written).not.toContain(plain(line.line));
          }
          if (!("spoilerMaskingEnabled" in turn)) expect(box.textContent, written).not.toContain("your father");
        }
      }
    }
  });

  it("do not take words out of the cover for only starting like a sentence about a picture", () => {
    const said = contract.picture_lines.cases[1]!.line;
    for (const written of [`${cover}${SECRET}\n\n${said} ${SECRET}`, `${cover}${SECRET}\n\n${SECRET} ${said}`]) {
      expect(draw(written, false).textContent, written).not.toContain("your father");
    }
  });
});

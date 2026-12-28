/**
 * A hidden part without words is not there: no empty stop for the D-pad, nothing about it in Copy, and nothing for the
 * notes to wait for. The back end takes it out of new answers; these are the chats saved with one. While an answer is
 * written, a part that is empty so far stays shut: its words may be on the way.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { buildAnswerCopyText, SPOILER_HIDDEN_COPY_PLACEHOLDER } from "../answer/reply-actions/answerCopyText";
import { whereAnswerFolds } from "../answer/fold/whereAnswerFolds";
import { strategyBranchesCoverState } from "../strategy/strategyBranchesBehindCover";
import { answerKeepsAShutCover } from "./unwrapAskedEntitySpoilerFences";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const ASKED = "where do i go";
const FACTS = { askQuestion: ASKED, appId: null, appName: null, askedEntity: null, spoilerConsentEffective: false, protectedNames: [] };
const BOX = `${F}bonsai-spoiler\n${F}`;
const A = "Watch the floor.";
const B = "Then rest at the bench.";
/* Long enough that what follows is a part of the answer, and a D-pad stop, of its own. */
const LONG = "Walk left past the lamp and keep to the wall until the floor drops. ".repeat(10).trim();

const SAVED: [string, string][] = [
  ["at the end", `${A}\n\n${BOX}`],
  ["blank lines between", `${A}\n\n${F}bonsai-spoiler\n\n  \n${F}`],
  ["in the middle", `${A}\n\n${BOX}\n\n${B}`],
  ["at the start", `${BOX}\n\n${A}`],
  ["two in a row", `${A}\n\n${BOX}\n\n${BOX}`],
  ["after a long part", `${LONG}\n\n${BOX}`],
  ["tildes", `${A}\n\n~~~bonsai-spoiler\n~~~`],
  ["four marks", `${A}\n\n${F}\`bonsai-spoiler\n${F}\``],
  ["a longer closing mark", `${A}\n\n${F}bonsai-spoiler\n${F}${F}`],
  ["a bullet after a long part", `${LONG}\n\n- ${BOX.replace("\n", "\n  ")}`],
  ["step 10 after a long part", `${LONG}\n\n10. ${BOX.replace("\n", "\n    ")}`],
  ["a quote after a long part", `${LONG}\n\n> ${BOX.replace("\n", "\n> ")}`],
  ["a closing tag beside the end mark", `${A}\n\n${F}bonsai-spoiler\n${F}</bonsai-spoiler>\n${F}`],
  ["a closing tag beside, no empty line above", `${A}\n${F}bonsai-spoiler\n${F} </bonsai-spoiler>\n${F}`],
];

function draw(body: string, streaming: boolean) {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
  const el = buildAnswerBubbleElement({
    body,
    streaming,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "empty-covers",
    askQuestion: ASKED,
  });
  return el ? render(el).container : document.createElement("div");
}

const stops = (box: HTMLElement) => [...box.querySelectorAll(".bonsai-answer-stop")].map((s) => s.textContent?.trim() ?? "");
const copy = (body: string) => buildAnswerCopyText({ body, askQuestion: ASKED });
const notesWait = (body: string, arriving = false) => answerKeepsAShutCover(body, true, { question: ASKED }, arriving);

describe("a hidden part without words in a saved chat", () => {
  afterEach(cleanup);

  for (const [name, saved] of SAVED) {
    it(`is no stop, no box, no line in Copy and nothing for the notes to wait for (${name})`, () => {
      const box = draw(saved, false);
      expect(stops(box)).not.toContain("");
      expect(box.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(0);
      expect(box.textContent).not.toContain("tap to show");
      expect(copy(saved)).not.toContain(SPOILER_HIDDEN_COPY_PLACEHOLDER);
      expect(copy(saved)).not.toContain("bonsai-spoiler");
      expect(notesWait(saved)).toBe(false);
    });
  }

  it("leaves no gap or bare mark in Copy", () => {
    expect(copy(`${A}\n\n${BOX}\n\n${B}`)).toBe(`${A}\n\n${B}`);
    expect(copy(`${A}\n\n- ${BOX.replace("\n", "\n  ")}`)).toBe(A);
    expect(copy(`${A}\n\n> ${BOX.replace("\n", "\n> ")}\n\n${B}`)).toBe(`${A}\n\n${B}`);
  });

  it("is no box either where covers are switched off", () => {
    expect(buildAnswerCopyText({ body: `${A}\n\n${BOX}\n\n${B}`, askQuestion: ASKED, spoilerMaskingEnabled: false }))
      .toBe(`${A}\n\n${B}`);
  });

  it("leaves a part with words as it was, beside an empty one", () => {
    const saved = `${A}\n\n${F}bonsai-spoiler\nShe zqc dies.\n${F}\n\n${LONG}\n\n${BOX}`;
    const box = draw(saved, false);
    expect(box.textContent).not.toContain("zqc");
    expect(stops(box)).not.toContain("");
    expect(box.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(1);
    expect(copy(saved).split(SPOILER_HIDDEN_COPY_PLACEHOLDER)).toHaveLength(2);
    expect(copy(saved)).not.toContain("zqc");
    expect(notesWait(saved)).toBe(true);
    box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
    expect(box.textContent).toContain("She zqc dies.");
  });

  it("draws nothing at all where the answer is only that", () => {
    expect(draw(BOX, false).querySelector(".bonsai-chat-ai-bubble")).toBeNull();
  });

  it("offers no 'Show the rest' when the rest is only that", () => {
    const words = "Keep to the wall until the floor drops away. ".repeat(9).trim();
    expect(whereAnswerFolds(`${words}\n\n${BOX}`)).toBeNull();
    expect(whereAnswerFolds(`${words}\n\n${words}\n\n${BOX}`)).not.toBeNull();
  });

  it("does not hold the follow-up choice for a cover nobody can open, and still holds it for one below", () => {
    expect(strategyBranchesCoverState(`${BOX}\n\n${A}`, true, FACTS)).toBe("none");
    expect(strategyBranchesCoverState(`${BOX}\n\n${F}bonsai-spoiler\nShe dies.\n${F}`, true, FACTS)).toBe("shut");
  });
});

describe("while the answer is written, a part that is empty so far stays shut", () => {
  afterEach(cleanup);

  it("keeps the waiting box, and the notes waiting, from the opening mark on", () => {
    for (const written of [`${A}\n\n${F}bonsai-spoiler\nShe zqc dies.\n${F}`, `${A}\n\n- ${F}bonsai-spoiler\n  She zqc dies.\n  ${F}`]) {
      for (let end = 1; end <= written.length; end++) {
        const soFar = written.slice(0, end);
        expect(draw(soFar, true).textContent, soFar).not.toContain("zqc");
        if (soFar.includes("bonsai-spoiler\n")) expect(notesWait(soFar, true), soFar).toBe(true);
      }
    }
    expect(draw(`${A}\n\n${F}bonsai-spoiler\n`, true).textContent).toContain("Spoiler hidden until complete");
  });
});

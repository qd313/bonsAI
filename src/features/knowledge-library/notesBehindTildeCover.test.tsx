/**
 * The notes wait for a part marked with ~~~ as they do for one marked with backticks. It is shut on screen, and a
 * note's title can name what it hides.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import type { KbAttachedNote } from "../../types/inputTransparency";
import { kbNotesAreCovered, kbNotesToShow } from "./buildKbNotesBlockElement";

const QUESTION = "where do i go";
const FACTS = {
  askQuestion: QUESTION,
  appId: null,
  appName: "Skyrim",
  askedEntity: null,
  spoilerConsentEffective: false,
  protectedNames: [],
};
const NOTES = [{ name: "Dragonborn" }] as unknown as KbAttachedNote[];

const notes = (answer: string, arriving = false) => kbNotesToShow({ question: QUESTION, answer, arriving }, true, NOTES, FACTS);

const SAVED: [string, string][] = [
  ["tildes", "Go north.\n\n~~~bonsai-spoiler\nThe Dragonborn stops him.\n~~~"],
  ["four tildes, in a bullet", "Go north.\n\n- ~~~~bonsai-spoiler\n  The Dragonborn stops him.\n  ~~~~"],
  ["tildes under a backtick part that is empty", "```bonsai-spoiler\n```\n\n~~~bonsai-spoiler\nThe Dragonborn wakes.\n~~~"],
  ["no closing mark", "Go north.\n\n~~~bonsai-spoiler\nThe Dragonborn stops him."],
];

describe("notes behind a part marked with ~~~", () => {
  afterEach(() => {
    cleanup();
    resetSpoilerFenceOpenCountForTests();
    resetAnswerStopRegistry();
  });

  for (const [name, answer] of SAVED) {
    it(`waits while the part is shut (${name})`, () => {
      expect(notes(answer)).toEqual([]);
      expect(kbNotesAreCovered({ question: QUESTION, answer }, true, NOTES, FACTS)).toBe(true);
    });

    it(`waits at every letter, as the AI writes it (${name})`, () => {
      for (let end = 1; end <= answer.length; end++) {
        expect(notes(answer.slice(0, end), true), answer.slice(0, end)).toEqual([]);
      }
    });
  }

  it("lists them once the part is opened", () => {
    const answer = "The Dragonborn is north.\n\n~~~bonsai-spoiler\nThe Dragonborn stops him.\n~~~";
    const el = buildAnswerBubbleElement({
      body: answer,
      streaming: false,
      spoilerMaskingEnabled: true,
      maxWidthCss: "100%",
      answerKey: "tilde-notes",
      askQuestion: QUESTION,
    });
    const box = render(el!).container;
    expect(notes(answer)).toEqual([]);
    box.querySelectorAll(".bonsai-spoiler-reveal-target button").forEach((b) => fireEvent.click(b));
    expect(notes(answer)).toHaveLength(1);
  });
});

/**
 * Title: A saved chat whose file cannot be written keeps the question and answer on screen
 * Purpose: With the storage full (or filling mid-answer) the screen reread the chat's file when the answer ended and
 *          lost what the file did not hold. The status now says why it could not be written; the screen says it once
 *          and keeps its own words. The real Ask hook, chat list hook and transcript run together
 *          (test-harness/unsavedChatPanel.tsx).
 * Used for: chatNotSaved.tsx, useChatSlots.ts (the reload, and the panel coming back to its chat).
 * Does not: Prove the file is written later (tests/test_chat_not_saved.py does).
 */
import { act, cleanup } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import {
  backEnd, finished, openAskPanel, pass, popUpWords, resetUnsavedBackEnd, savedChat, writing,
} from "../../../test-harness/unsavedChatPanel";
import { resetUnsavedChatForTests } from "./chatNotSaved";

const QUESTION = "How do I turn the screen brightness down?";
const ANSWER = "Hold the Steam button and push the left stick down.";
const FULL = { save_error: "OSError: No space left on device" };
const TOLD = { title: "This chat could not be saved", body: "The answer stays here until you leave it. OSError: No space left on device" };

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  resetFakeDeckyRpc();
  resetUnsavedBackEnd([
    savedChat("older", [
      { id: "q0", role: "user", text: "Older question" },
      { id: "a0", role: "assistant", text: "Older answer." },
    ]),
    savedChat("other", [
      { id: "q9", role: "user", text: "Other question" },
      { id: "a9", role: "assistant", text: "Other answer." },
    ]),
  ]);
  resetUnsavedChatForTests();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const bothAreHere = (words: string) => {
  expect(words).toContain(QUESTION);
  expect(words).toContain(ANSWER);
};

describe("a saved chat whose file cannot be written", () => {
  it.each([
    ["from the question on", FULL],
    ["from the middle of the answer", {}],
  ])("keeps the question and answer on screen, %s", async (_when, atFirst) => {
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    writing(ANSWER.slice(0, 30), atFirst);
    await pass(3000);
    expect(panel.words()).toContain(ANSWER.slice(0, 30));

    finished(ANSWER, FULL);
    await pass(3000);
    bothAreHere(panel.words());
    expect(panel.words()).toContain("Older question");
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("says it once, and keeps the earlier exchange on screen under the next question", async () => {
    backEnd.saveError = FULL.save_error;
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    finished(ANSWER, FULL);
    await pass(3000);

    await panel.send("And then?");
    finished("Go north.", FULL);
    await pass(3000);

    expect(panel.words()).toContain("Go north.");
    expect(panel.ask().askThreadCollapsed.map((t) => [t.question, t.answer])).toEqual([
      ["Older question", "Older answer."],
      [QUESTION, ANSWER],
    ]);
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("keeps them through closing and opening the panel", async () => {
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    finished(ANSWER, FULL);
    await pass(3000);
    panel.view.unmount();

    const again = await openAskPanel("older");
    await pass(3000);

    bothAreHere(again.words());
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("keeps an earlier unsaved exchange when the rebuilt screen reads the chat's file again", async () => {
    backEnd.saveError = FULL.save_error;
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    finished(ANSWER, FULL);
    await pass(3000);
    await panel.send("And then?");
    finished("Go north.", FULL);
    await pass(3000);

    /* What a Decky box closing does, after putting the rows back from its note. */
    await act(async () => {
      void panel.chats().restoreRememberedSlot("older");
    });
    await pass();

    expect(panel.ask().askThreadCollapsed.map((t) => t.answer)).toEqual(["Older answer.", ANSWER]);
  });

  it("reads its file again once a question has been saved", async () => {
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    finished(ANSWER, FULL);
    await pass(3000);

    await panel.send("And then?");
    backEnd.chats[0]!.turns = [
      ...backEnd.chats[0]!.turns,
      { id: "q1", role: "user", text: QUESTION },
      { id: "a1", role: "assistant", text: ANSWER },
      { id: "q2", role: "user", text: "And then?" },
      { id: "a2", role: "assistant", text: "Go north." },
    ];
    finished("Go north.", { save_error: undefined });
    await pass(3000);

    expect(panel.ask().askThreadCollapsed.map((t) => t.id)).toEqual(["q0", "q1", "q2"]);
  });

  it("says so when the answer of a chat left behind cannot be written", async () => {
    const panel = await openAskPanel("older");
    await panel.send(QUESTION);
    await act(async () => {
      void panel.chats().selectSlot("other");
    });
    await pass();

    finished(ANSWER, FULL);
    await pass(3000);

    expect(panel.words()).toContain("Other answer.");
    expect(panel.words()).not.toContain(ANSWER);
    expect(popUpWords()).toEqual([
      { title: "A chat could not be saved", body: "Its newest answer is not in it. OSError: No space left on device" },
    ]);
  });
});

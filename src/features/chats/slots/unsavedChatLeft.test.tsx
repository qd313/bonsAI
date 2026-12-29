/**
 * Title: An answer that is in no chat file stays with its own new chat
 * Purpose: A new chat that could not be saved has no id, so its answer was painted into whatever chat was on screen:
 *          a saved chat picked while it was written, a second new chat, under a second question. The real Ask hook,
 *          chat list hook and transcript run together (test-harness/unsavedChatPanel.tsx).
 * Used for: chatNotSaved.ts (`followUnsavedChat`) and applyBackgroundStatus.ts.
 * Does not: Cover a chat that has a file (useBonsaiAskOrchestration.test.ts does).
 */
import { act, cleanup } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import {
  backEnd, finished, openAskPanel, pass, resetUnsavedBackEnd, savedChat, writing, type AskPanel,
} from "../../../test-harness/unsavedChatPanel";
import { resetUnsavedChatForTests } from "./chatNotSaved";

const QUESTION = "How do I turn the screen brightness down?";
const ANSWER = "Hold the Steam button and push the left stick down.";
const CHOICES = { question: "Which screen?", options: [{ id: "a", label: "The Deck's own" }, { id: "b", label: "A television" }] };

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  resetFakeDeckyRpc();
  resetUnsavedBackEnd([savedChat("older", [
    { id: "q0", role: "user", text: "Older question" },
    { id: "a0", role: "assistant", text: "Older answer." },
  ])]);
  resetUnsavedChatForTests();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  backEnd.createError = "Failed to save the chat list: OSError: No space left on device";
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

/** A question in a new chat that cannot be saved, its answer half written. */
async function halfWritten(): Promise<AskPanel> {
  const panel = await openAskPanel();
  await panel.send(QUESTION);
  writing(ANSWER.slice(0, 30));
  await pass(3000);
  expect(panel.words()).toContain(ANSWER.slice(0, 30));
  return panel;
}

/** Nothing of the question that was left is on the screen or behind it. */
function nothingOfItIsHere(panel: AskPanel): void {
  expect(panel.words()).not.toContain(QUESTION);
  expect(panel.words()).not.toContain(ANSWER.slice(0, 30));
  expect(panel.ask().ollamaResponse).not.toContain(ANSWER.slice(0, 30));
  expect(panel.ask().lastExchange?.question).not.toBe(QUESTION);
}

async function go(panel: AskPanel, to: "older" | null): Promise<void> {
  await act(async () => {
    void panel.chats().selectSlot(to);
  });
  await pass();
}

describe("a new chat that cannot be saved, left while its answer is written", () => {
  it("does not put the question or the answer into a saved chat", async () => {
    const panel = await halfWritten();
    await go(panel, "older");

    writing(ANSWER);
    await pass(3000);
    nothingOfItIsHere(panel);

    finished(ANSWER, { strategy_guide_branches: CHOICES });
    await pass(3000);
    expect(panel.words()).toContain("Older answer.");
    expect(panel.ask().lastExchange?.question).toBe("Older question");
    nothingOfItIsHere(panel);
    expect(panel.words()).not.toContain("The Deck's own");
    expect(panel.ask().isAsking).toBe(false);
  });

  it("does not put them into the next new chat", async () => {
    const panel = await halfWritten();
    await go(panel, null);

    finished(ANSWER);
    await pass(3000);
    nothingOfItIsHere(panel);
    expect(panel.ask().isAsking).toBe(false);
  });

  it("does not put its answer under a second question asked while it is written", async () => {
    const panel = await halfWritten();
    await go(panel, null);
    await panel.send("A second question");

    writing(ANSWER);
    await pass(3000);
    nothingOfItIsHere(panel);
    finished(ANSWER);
    await pass(3000);
    nothingOfItIsHere(panel);
    expect(panel.ask().isAsking).toBe(false);
  });
});

describe("a new chat that cannot be saved, left after its answer", () => {
  it.each([["the next new chat (+)", null], ["a saved chat", "older"]] as const)(
    "does not come back above the next question in %s",
    async (_where, to) => {
      const panel = await halfWritten();
      finished(ANSWER);
      await pass(3000);
      await go(panel, to);
      nothingOfItIsHere(panel);
      await panel.send("A second question");
      nothingOfItIsHere(panel);
      finished("A second answer.");
      await pass(3000);
      nothingOfItIsHere(panel);
      /* Nor is the back end asked to put it into the next chat's file. */
      expect(backEnd.lastCreate?.keep_unsaved).not.toBe(true);
    },
  );

  it("does not come back in a new chat reached by way of a saved one", async () => {
    const panel = await halfWritten();
    finished(ANSWER);
    await pass(3000);
    await go(panel, "older");
    await go(panel, null);
    await panel.send("A second question");
    finished("A second answer.");
    await pass(3000);
    nothingOfItIsHere(panel);
  });
});

/**
 * Title: A new chat that cannot be saved keeps its question and answer on screen, and says so once
 * Purpose: Pin what the Deck showed (plan 118, 2026-12-27): with the chat list unwritable, a question typed into a
 *          new chat was answered on screen and then both vanished, leaving an empty "New chat", with no word why.
 *          The real Ask hook, chat list hook and transcript run together (test-harness/unsavedChatPanel.tsx).
 * Used for: chatNotSaved.ts, useChatSlots.ts (`ensureActiveSlotForAsk`, the reload with no chat open).
 * Does not: Prove how the pop-up is drawn on the Deck, or what the back end writes (tests/test_chat_not_saved.py).
 */
import { act, cleanup } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { backEnd, finished, openAskPanel, pass, popUpWords, resetUnsavedBackEnd, writing } from "../../../test-harness/unsavedChatPanel";
import { resetSpoilerFenceOpenCountForTests } from "../../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { resetUnsavedChatForTests } from "./chatNotSaved";

const QUESTION = "How do I turn the screen brightness down?";
const ANSWER = "Hold the Steam button and push the left stick down.";
const LIST_ERROR = "Failed to save the chat list: IsADirectoryError: Is a directory";
/* Steam's pop-up shows the title and one line below it: the second line is the real error's. */
const TOLD = { title: "Not saved. The answer stays for now", body: "IsADirectoryError: Is a directory" };

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  resetFakeDeckyRpc();
  resetUnsavedBackEnd();
  resetUnsavedChatForTests();
  resetSpoilerFenceOpenCountForTests();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
  backEnd.createError = LIST_ERROR;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("a new chat that cannot be saved", () => {
  it("shows the question and the answer while it is written and when it is done", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);

    writing(ANSWER.slice(0, 30));
    await pass(3000);
    expect(panel.words()).toContain(QUESTION);
    expect(panel.words()).toContain(ANSWER.slice(0, 30));

    finished(ANSWER);
    await pass(2000);
    expect(panel.words()).toContain(QUESTION);
    expect(panel.words()).toContain(ANSWER);
    expect(panel.openChat()).toBeNull();
  });

  it("says once, in plain words with the real error below, and no folder path", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);
    writing("Hold the");
    await pass();
    expect(popUpWords()).toEqual([TOLD]);

    finished(ANSWER);
    await pass(2000);
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("is still there after the panel is closed and opened", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);
    finished(ANSWER);
    await pass(2000);
    panel.view.unmount();

    const again = await openAskPanel();
    await pass(2000);

    expect(again.words()).toContain(QUESTION);
    expect(again.words()).toContain(ANSWER);
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("is gone once the person leaves it, and a later new chat is told about again", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);
    finished(ANSWER);
    await pass(2000);

    void panel.chats().openNewChat();
    await pass();
    expect(panel.words()).not.toContain(ANSWER);

    await panel.send("Second question");
    finished("Second answer.");
    await pass(2000);
    expect(panel.words()).toContain("Second answer.");
    expect(popUpWords()).toEqual([TOLD, TOLD]);
  });

  it("asks for what is on screen to go into the chat, once one can be made again", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);
    finished(ANSWER);
    await pass(2000);
    expect(backEnd.lastCreate).not.toHaveProperty("keep_unsaved");

    backEnd.createError = "";
    await panel.send("And then?");
    expect(backEnd.lastCreate).toMatchObject({ keep_unsaved: true });
    expect(panel.openChat()).not.toBeNull();
    expect(panel.ask().askThreadCollapsed.map((t) => [t.question, t.answer])).toEqual([[QUESTION, ANSWER]]);
    expect(popUpWords()).toEqual([TOLD]);
  });

  it("asks for nothing of a new chat that was left to go into the next one", async () => {
    const panel = await openAskPanel();
    await panel.send(QUESTION);
    finished(ANSWER);
    await pass(2000);
    void panel.chats().openNewChat();
    await pass();

    backEnd.createError = "";
    await panel.send("Another question");
    expect(backEnd.lastCreate).not.toHaveProperty("keep_unsaved");
  });

  it("keeps the unfound boss covered, the same as in a chat that is saved", async () => {
    const HIDDEN = "Old Hob wakes up when Grimthak plays dead.";
    const cover = `Keep your distance.\n\n\`\`\`bonsai-spoiler\n${HIDDEN}\n\`\`\``;
    const note = (name: string, extra = {}) => ({
      name, kind: "boss", card: `${name} hits hard.`, trust_tier: "bonsai_memory", source_host: "", source_license: "",
      domain: "strategy", game_title: "Bell Tower", ...extra,
    });
    const story = {
      app_id: "999001", app_name: "Bell Tower", app_context: "active" as const, ask_mode: "speed" as const,
      strategy_spoiler_asked_entity: "Old Hob",
      kb_attached_notes: [note("Old Hob"), note("Grimthak", { spoiler_protected: true })],
    };
    const panel = await openAskPanel();
    await panel.send("How do I beat Old Hob?");

    const coveredNow = () => {
      expect(panel.words()).toContain("Keep your distance.");
      expect(panel.words()).not.toContain(HIDDEN);
      expect(panel.view.container.querySelector(".bonsai-spoiler-reveal-target button")).not.toBeNull();
    };

    writing(cover, story);
    await pass(3000);
    coveredNow();

    finished(cover, story);
    await pass(2000);
    coveredNow();

    /* The next question makes it an earlier row, which no chat file will ever redraw. */
    await panel.send("And the second phase?");
    finished("Stay close.");
    await pass(2000);
    const earlier = panel.ask().askThreadCollapsed[0]!;
    expect(earlier.answer).toContain(HIDDEN);
    act(() => panel.ask().setExpandedTurnKey(earlier.id));
    await pass();
    coveredNow();
  });
});

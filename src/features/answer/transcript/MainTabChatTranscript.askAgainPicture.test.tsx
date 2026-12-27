/**
 * Title: A question asked again takes its own picture along
 *
 * Purpose: Pin it where the Deck saw it fail: a question with a screenshot met the low-memory warning, "Ask anyway" was
 * pressed, and the question went out without the picture, so the AI answered from the game's name
 * (workshop:test-evidence/plan114-BG-HEAVY-PICTURE-CLAIM.json). The real Ask hook and the real transcript are drawn
 * together, the button or the round arrow is pressed, and what reaches the back end is read: the question's own
 * picture, never the one attached in the box since, which stays there. A chat read back from disk (a panel opened
 * again, another chat and back, a restart) goes through the real reading of saved turns.
 *
 * Used for: useBonsaiAskOrchestration.ts and picturesAskedWith.ts (what is sent), lowMemoryNotice.ts and
 * MainTabChatTranscript.tsx (what the buttons hand over), chatSlotTurns.ts (the picture of a saved question).
 *
 * Does not: Open the picture file. The back end does, and says in the answer when it is gone.
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../../ask/flow/useBonsaiAskOrchestration";
import { lastExchangeFromSavedTurn, turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { MainTabChatTranscript } from "./MainTabChatTranscript";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { AskAttachment, AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

const QUESTION = "Which words stand on this title screen?";
const WARNING = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
const picture = (name: string): AskAttachment => ({ path: `/shots/${name}`, name, source: "recent", app_id: "" });
const FIRST = picture("title.jpg");
const LATER = picture("later.jpg");

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
const screen = {
  hook: null as unknown as Hook,
  box: "",
  picture: null as AskAttachment | null,
  type: (_words: string) => {},
  attach: (_picture: AskAttachment | null) => {},
};

/** The chat that is open. */
const openChat = { current: null as string | null };

/** The Ask hook and the transcript it feeds; `saved` is a chat read back from disk. */
function Screen({ saved }: { saved?: AskThreadCollapsedTurn[] }) {
  const [box, setBox] = useState("");
  const [attached, setAttached] = useState<AskAttachment | null>(null);
  const [args] = useState(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed" as const,
    setUnifiedInput: setBox,
    unifiedInputPersistenceMode: "no_persist" as const,
    effectiveOllamaPcIp: "127.0.0.1:11434",
    setSelectedAttachment: setAttached,
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
    activeSlotIdRef: openChat,
  }));
  const hookArgs: UseBonsaiAskOrchestrationArgs = { ...args, unifiedInput: box, selectedAttachment: attached };
  const hook = useBonsaiAskOrchestration(hookArgs);
  Object.assign(screen, { hook, box, picture: attached, type: setBox, attach: setAttached });
  const turns = saved ?? hook.askThreadCollapsed;
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: hook.isAsking,
          askStopped: hook.askStopped,
          ollamaResponse: hook.ollamaResponse,
          ollamaContext: (hook.ollamaContext ?? {}) as never,
          askThreadDisplayQuestion: saved ? "" : hook.askThreadDisplayQuestion,
          lastExchange: hook.lastExchange,
          onAskOllama: hook.onAskOllama,
          onRetryLastResponse: hook.onRetryLastResponse,
        },
        turns,
        saved ? saved[saved.length - 1]!.id : hook.expandedTurnKey,
      )}
    />
  );
}

/** Every question sent ends the way `end` says; null leaves it unanswered. */
function backEnd(end: Record<string, unknown> | null) {
  let id = 0;
  let question = "";
  setRpcHandler("arm_ollama_ask_anyway", () => ({ ok: true }));
  setRpcHandler("start_background_game_ai", (payload) => {
    question = (payload as { question: string }).question;
    return { accepted: true, status: "pending", request_id: ++id };
  });
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(id === 0 ? {} : end ?? { status: "pending" }),
    question,
    request_id: id || null,
  }));
}
const ANSWERED = { status: "completed", success: true, response: "God of War." };
const WARNED = { status: "failed", success: false, response: WARNING };

const sent = () =>
  getRpcCallLog()
    .filter((c) => c.method === "start_background_game_ai")
    .map((c) => c.args[0] as { question: string; attachments: AskAttachment[] });
const paths = (index: number) => sent()[index]!.attachments.map((a) => a.path);

async function askFromTheBox(attached: AskAttachment | null) {
  act(() => {
    screen.type(QUESTION);
    screen.attach(attached);
  });
  await act(async () => {
    void screen.hook.onAskOllama();
  });
  await waitFor(() => expect(sent()).toHaveLength(1));
  await waitFor(() => expect(screen.picture, "an Ask from the box takes the picture with it").toBeNull());
  expect(paths(0)).toEqual(attached ? [attached.path] : []);
}

const ended = () => waitFor(() => expect(screen.hook.isAsking).toBe(false), { timeout: 8000 });
const arrow = () => document.querySelector<HTMLElement>('[aria-label="Retry same prompt"]');
const anyway = () => [...document.querySelectorAll<HTMLElement>("button")].find((b) => b.textContent === "Ask anyway");

/** Something new is in the box by now; the press must send the question's own picture and leave the box alone. */
async function pressWithANewPictureInTheBox(button: () => HTMLElement | null | undefined, sends: number, own: string[]) {
  act(() => {
    screen.type("and this one?");
    screen.attach(LATER);
  });
  await press(button, sends);
  expect(paths(sends - 1), "the question's own picture goes along").toEqual(own);
  await act(async () => {
    await new Promise((r) => setTimeout(r, 50));
  });
  expect(screen.picture, "the new picture is for the next question").toEqual(LATER);
  expect(screen.box).toBe("and this one?");
}

async function press(button: () => HTMLElement | null | undefined, sends: number) {
  await waitFor(() => expect(button()).toBeTruthy());
  await act(async () => {
    fireEvent.click(button()!);
  });
  await waitFor(() => expect(sent()).toHaveLength(sends));
  expect(sent()[sends - 1]!.question).toBe(QUESTION);
}

function savedChat(answer: { text: string; outcome?: "failed" | "stopped" }, withPicture = true) {
  return turnsToCollapsedTurns([
    {
      id: "q1",
      role: "user",
      text: QUESTION,
      attachment_refs: withPicture ? [{ path: FIRST.path, name: FIRST.name, source: FIRST.source }] : [],
    },
    { id: "a1", role: "assistant", ...answer },
  ]).collapsed;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  openChat.current = null;
});
afterEach(() => cleanup());

describe("Ask anyway under the low-memory warning", () => {
  it("sends the picture again with nothing new in the box, as on the Deck", async () => {
    backEnd(WARNED);
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    await press(anyway, 2);
    expect(paths(1)).toEqual([FIRST.path]);
  });

  it("sends the picture the question was asked with, not the one in the box now", async () => {
    backEnd(WARNED);
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    await pressWithANewPictureInTheBox(anyway, 2, [FIRST.path]);
  });

  it("does the same in a chat read back from disk", async () => {
    backEnd(null);
    render(<Screen saved={savedChat({ text: WARNING, outcome: "failed" })} />);
    await pressWithANewPictureInTheBox(anyway, 1, [FIRST.path]);
  });

  it("sends no picture for a question that had none", async () => {
    backEnd(null);
    render(<Screen saved={savedChat({ text: WARNING, outcome: "failed" }, false)} />);
    await pressWithANewPictureInTheBox(anyway, 1, []);
  });
});

describe("the round arrow beside a question", () => {
  it("sends its picture again after an answer", async () => {
    backEnd(ANSWERED);
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    await pressWithANewPictureInTheBox(arrow, 2, [FIRST.path]);
  });

  it("sends its picture again after a Stop", async () => {
    backEnd(null);
    render(<Screen />);
    await askFromTheBox(FIRST);
    await act(async () => {
      screen.hook.onCancelAsk();
    });
    await pressWithANewPictureInTheBox(arrow, 2, [FIRST.path]);
  });

  it("sends its picture again after an error or a time-out", async () => {
    backEnd({ status: "failed", success: false, response: "The AI took too long." });
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    await pressWithANewPictureInTheBox(arrow, 2, [FIRST.path]);
  });

  it("sends the picture of a question read back from disk", async () => {
    backEnd(null);
    render(<Screen saved={savedChat({ text: "God of War." })} />);
    await pressWithANewPictureInTheBox(arrow, 1, [FIRST.path]);
  });

  it("sends no picture for a question that had none", async () => {
    backEnd(ANSWERED);
    render(<Screen />);
    await askFromTheBox(null);
    await ended();
    await pressWithANewPictureInTheBox(arrow, 2, []);
  });
});

describe("the same words asked in two chats, with a picture in the first one only", () => {
  /** Leaves for another chat, whose newest question is the one given. */
  const openAnotherChat = (chat: string, turns: AskThreadCollapsedTurn[]) =>
    act(() => {
      openChat.current = chat;
      screen.hook.resetLiveAskPresentation();
      screen.hook.setAskThreadCollapsed(turns);
      screen.hook.setExpandedTurnKey(turns[0]!.id);
      screen.hook.restoreLastExchangeFromSavedChat(lastExchangeFromSavedTurn(turns[0])!);
    });
  /** A chat file from before pictures were noted says nothing about them. */
  const oldChat = () =>
    turnsToCollapsedTurns([
      { id: "q1", role: "user", text: QUESTION },
      { id: "a1", role: "assistant", text: "God of War." },
    ]).collapsed;

  it("a question saved without one says so, and does not leave it open", () => {
    expect(oldChat()[0]!.attachments).toEqual([]);
  });

  it.each([
    ["the round arrow", () => screen.hook.onRetryLastResponse()],
    ["a button that names no pictures", () => void screen.hook.onAskOllama(QUESTION, { keepQuestionBox: true })],
  ])("%s in the second chat sends none", async (_what, again) => {
    backEnd(ANSWERED);
    openChat.current = "first";
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    openAnotherChat("second", oldChat().map(({ attachments: _none, ...turn }) => turn));
    act(again);
    await waitFor(() => expect(sent()).toHaveLength(2));
    expect(sent()[1]!.question).toBe(QUESTION);
    expect(paths(1)).toEqual([]);
  });

  it("back in the first chat its picture still goes along", async () => {
    backEnd(ANSWERED);
    openChat.current = "first";
    render(<Screen />);
    await askFromTheBox(FIRST);
    await ended();
    openAnotherChat("second", oldChat());
    openAnotherChat("first", oldChat().map(({ attachments: _none, ...turn }) => turn));
    act(() => screen.hook.onRetryLastResponse());
    await waitFor(() => expect(sent()).toHaveLength(2));
    expect(paths(1)).toEqual([FIRST.path]);
  });
});

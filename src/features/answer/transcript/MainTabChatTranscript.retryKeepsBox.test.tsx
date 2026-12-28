// Title: The round arrow beside a question leaves what is typed in the question box alone, and keeps a highlight
// Purpose: Pin it at the level the Deck check looks at. Words typed in the box vanished when the arrow beside a
//          question was pressed, and Stop did not bring them back (workshop:test-evidence/plan114-B7-STOP-ARROW.json).
//          The real Ask hook and the real transcript are drawn together, the box is real state, and the arrow is
//          pressed: the arrow's question is what goes to the back end, and the box reads the same during the answer,
//          after it and after a Stop. An Ask from the box itself still empties it.
//          A on the arrow also left nothing highlighted (the arrow greys and the send drops the page's focus); the
//          highlight goes to the question box, as it does after an Ask from the box.
// Used for: useBonsaiAskOrchestration.ts (onAskOllama, onCancelAsk, onRetryLastResponse) and
//           MainTabChatTranscript.tsx (what each arrow sends), buildTurnHeaderElement.tsx (where the highlight goes).
// Does not: Draw the question box itself; the box here is the state the real one shows, and Steam's way onto it is a
//           stand-in registered under its name.
import { useState } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  useBonsaiAskOrchestration,
  type UseBonsaiAskOrchestrationArgs,
} from "../../ask/flow/useBonsaiAskOrchestration";
import { MainTabChatTranscript } from "./MainTabChatTranscript";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { registerNavFocus, unregisterNavFocus } from "../../../shared/dpad/navFocusRegistry";
import type { AskAttachment, AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { composeDrgGlossaryExplainFurtherQuestion, drgGlossaryExplainFurtherThreadDisplay } from "../../glossary/glossaryAsk";
import type { DrgGlossaryTerm } from "../../glossary/glossaryStore";

const FIRST = "how do I pass the turret hall";
const TYPED = "is there a shorter way around the pit";
const SAVED = turn("saved-1", "where do I find the cube");
const WARNING = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";
/* A suggested reply as a saved chat keeps it: the whole question, and the short words shown for it. */
const SAVED_REPLY = { ...turn("saved-2", "[Strategy follow-up] I'm at: The vault."), questionDisplay: "I'm at: The vault" };

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
const screen = {
  hook: null as unknown as Hook,
  box: "",
  picture: null as AskAttachment | null,
  type: (_words: string) => {},
  attach: (_picture: AskAttachment | null) => {},
};

/** Makes the chat a question goes into; nothing to wait for unless a test says so. */
const makeChat = { current: null as (() => Promise<string>) | null };

/** The Ask hook and the transcript it feeds. With `saved`, the chat shows that saved question instead of the live one. */
function Screen({ saved }: { saved?: AskThreadCollapsedTurn }) {
  const [box, setBox] = useState("");
  const [picture, setPicture] = useState<AskAttachment | null>(null);
  const [args] = useState<UseBonsaiAskOrchestrationArgs>(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
    unifiedInput: "",
    setUnifiedInput: setBox,
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: setPicture,
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
    ensureActiveSlotForAsk: async () => (await makeChat.current?.()) ?? null,
  }));
  const hook = useBonsaiAskOrchestration({ ...args, unifiedInput: box, selectedAttachment: picture });
  Object.assign(screen, { hook, box, picture, type: setBox, attach: setPicture });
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
          strategyGuideBranches: hook.strategyGuideBranches,
          onStrategyBranchPick: hook.onStrategyBranchPick,
        },
        saved ? [saved] : hook.askThreadCollapsed,
        saved ? saved.id : hook.expandedTurnKey,
      )}
    />
  );
}

/** The next question sent stays unanswered until `finish` is called, and is then answered with `reply`. */
function backEnd(reply = "Stay behind the cube.", more: Partial<BackgroundRequestStatus> = {}) {
  let done = false;
  let id = 0;
  let question = "";
  setRpcHandler("start_background_game_ai", (payload) => {
    done = false;
    question = (payload as { question: string }).question;
    return { accepted: true, status: "pending", request_id: ++id };
  });
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(id === 0
      ? {}
      : done
        ? { status: "completed", success: reply !== WARNING, response: reply, ...more }
        : { status: "pending" }),
    question,
    request_id: id || null,
  }));
  return {
    finish: () => {
      done = true;
    },
  };
}

const asked = () =>
  getRpcCallLog()
    .filter((c) => c.method === "start_background_game_ai")
    .map((c) => (c.args[0] as { question: string }).question);

async function started(count: number) {
  await act(async () => {
    await vi.waitFor(() => expect(asked()).toHaveLength(count));
  });
}

/** Each wait is its own act: the screen only redraws when one ends. */
async function answered() {
  for (let i = 0; i < 160 && screen.hook.isAsking; i += 1) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
  }
  expect(screen.hook.isAsking).toBe(false);
}

/** A panel opened again learns that an answer is being written from its one read of the status. */
async function answering() {
  for (let i = 0; i < 160 && !screen.hook.isAsking; i += 1) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
  }
  expect(screen.hook.isAsking).toBe(true);
}

async function stop() {
  await act(async () => {
    screen.hook.onCancelAsk();
  });
}

async function askFromTheBox(words: string) {
  act(() => screen.type(words));
  await act(async () => {
    void screen.hook.onAskOllama();
  });
}

function arrow(): HTMLElement {
  const el = document.querySelector<HTMLElement>('[aria-label="Retry same prompt"]');
  expect(el, "no arrow beside the question").not.toBeNull();
  return el!;
}

async function pressArrow() {
  await act(async () => {
    fireEvent.click(arrow());
  });
}

beforeEach(() => {
  resetFakeDeckyRpc();
  makeChat.current = null;
});
afterEach(() => cleanup());

describe("the arrow beside a question and the words in the box", () => {
  it("keeps them while the answer is written and after it, and asks the arrow's question", async () => {
    const server = backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    expect(screen.box, "an Ask from the box empties it").toBe("");
    server.finish();
    await answered();

    act(() => screen.type(TYPED));
    await pressArrow();
    await started(2);
    expect(asked()[1]).toBe(FIRST);
    expect(screen.box).toBe(TYPED);
    server.finish();
    await answered();
    expect(screen.box).toBe(TYPED);
  });

  it("keeps them when the arrow's answer is stopped before any words", async () => {
    backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    await stop();
    expect(screen.box, "a stopped Ask from the box hands the question back").toBe(FIRST);

    act(() => screen.type(TYPED));
    await pressArrow();
    await started(2);
    expect(asked()[1]).toBe(FIRST);
    expect(screen.box).toBe(TYPED);
    await stop();
    expect(screen.box).toBe(TYPED);
  });

  it("keeps them for the arrow of a saved question, through a Stop", async () => {
    backEnd();
    render(<Screen saved={SAVED} />);
    act(() => screen.type(TYPED));
    await pressArrow();
    await started(1);
    expect(asked()[0]).toBe(SAVED.question);
    expect(screen.box).toBe(TYPED);
    await stop();
    expect(screen.box).toBe(TYPED);
  });

  it("still hands the question back after a Stop when the box was empty", async () => {
    backEnd();
    render(<Screen saved={SAVED} />);
    await pressArrow();
    await started(1);
    await stop();
    expect(screen.box).toBe(SAVED.question);
  });

  it("asks the question beside it, not the words in the box, after that question failed", async () => {
    setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
    setRpcHandler("start_background_game_ai", () => {
      throw new Error("no answer");
    });
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    await answered();

    backEnd();
    act(() => screen.type(TYPED));
    await pressArrow();
    await started(2);
    expect(asked()[1]).toBe(FIRST);
  });
});

describe("Stop before any words, after new words were typed", () => {
  it("leaves the new words in the box, and the arrow still asks the stopped question", async () => {
    backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    act(() => screen.type(TYPED));
    await stop();
    expect(screen.box, "what was typed stays").toBe(TYPED);

    await pressArrow();
    await started(2);
    expect(asked()[1]).toBe(FIRST);
    expect(screen.box).toBe(TYPED);
  });

  it("does the same after the panel was closed and opened again while the answer was being written", async () => {
    backEnd();
    const first = render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    first.unmount();

    render(<Screen />);
    await answering();
    act(() => screen.type(TYPED));
    await stop();
    expect(screen.box).toBe(TYPED);
  });
});

/* A suggested reply is one of the choice buttons under an answer: the screen shows its short words, and a longer
   question goes to the AI. */
const PICKED = { id: "vault", label: "The vault" };
const SHOWN = "I'm at: The vault";

const sent = () =>
  getRpcCallLog()
    .filter((c) => c.method === "start_background_game_ai")
    .map((c) => c.args[0] as { question: string; display_question?: string; attachments: AskAttachment[] });

async function pickTheSuggestedReply(count: number) {
  await act(async () => {
    screen.hook.onStrategyBranchPick(PICKED);
  });
  await started(count);
  expect(sent()[count - 1]!.question).toContain("[Strategy follow-up]");
  expect(sent()[count - 1]!.display_question).toBe(SHOWN);
}

/** The arrow must send what the suggested reply sent, under the same short words. */
function expectTheSameQuestionAgain(first: number) {
  expect(sent()[first + 1]!.question).toBe(sent()[first]!.question);
  expect(sent()[first + 1]!.display_question).toBe(SHOWN);
}

describe("the arrow of a suggested reply", () => {
  it("sends the whole question again after its answer", async () => {
    const server = backEnd();
    render(<Screen />);
    await pickTheSuggestedReply(1);
    server.finish();
    await answered();

    await pressArrow();
    await started(2);
    expectTheSameQuestionAgain(0);
  });

  it("sends the whole question again after a Stop before any words", async () => {
    backEnd();
    render(<Screen />);
    await pickTheSuggestedReply(1);
    await stop();

    await pressArrow();
    await started(2);
    expectTheSameQuestionAgain(0);
  });

  it("sends the saved chat's whole question once the panel no longer remembers asking it", async () => {
    /* A panel opened again shows the short words from the saved chat and has asked nothing itself. */
    backEnd();
    render(<Screen />);
    act(() => screen.hook.setAskThreadCollapsed([SAVED_REPLY]));
    await act(async () => {
      void screen.hook.onAskOllama(SHOWN, { threadQuestionDisplay: SHOWN, keepQuestionBox: true });
    });
    await started(1);
    expect(sent()[0]!.question).toBe(SAVED_REPLY.question);
    expect(sent()[0]!.display_question).toBe(SHOWN);
  });

  it("shows the saved chat's short words when only the whole question was handed over", async () => {
    backEnd();
    render(<Screen />);
    act(() => screen.hook.setAskThreadCollapsed([SAVED_REPLY]));
    await act(async () => {
      void screen.hook.onAskOllama(SAVED_REPLY.question, {
        threadQuestionDisplay: SAVED_REPLY.question,
        keepQuestionBox: true,
      });
    });
    await started(1);
    expect(sent()[0]!.question).toBe(SAVED_REPLY.question);
    expect(sent()[0]!.display_question).toBe(SHOWN);
  });

  it("sends the whole question under the low-memory warning's Ask anyway too", async () => {
    setRpcHandler("arm_ollama_ask_anyway", () => ({ ok: true }));
    const server = backEnd(WARNING);
    render(<Screen />);
    await pickTheSuggestedReply(1);
    server.finish();
    await answered();

    const anyway = [...document.querySelectorAll<HTMLElement>("button")].find((b) => b.textContent === "Ask anyway");
    expect(anyway, "no Ask anyway button").toBeTruthy();
    await act(async () => {
      fireEvent.click(anyway!);
    });
    await started(2);
    expectTheSameQuestionAgain(0);
  });
});

/* A Stop puts the question back into an empty box so it can be changed and sent again. That is for the person's own
   words (workshop:test-evidence/plan117-B3-RA-REPLY.json). */
describe("a Stop before any words, on a question a button asked", () => {
  const STUCK = { sent: "[Strategy follow-up] Still stuck on Soul Master. I did what you told me.", shown: "Still stuck on Soul Master." };
  const askAs = async (question: string, opts: Parameters<Hook["onAskOllama"]>[1]) => {
    await act(async () => {
      void screen.hook.onAskOllama(question, opts);
    });
  };

  it("leaves the box empty after a choice button, and after its arrow, stopped or answered", async () => {
    const server = backEnd();
    render(<Screen />);
    await pickTheSuggestedReply(1);
    await stop();
    expect(screen.box).toBe("");
    await pressArrow();
    await started(2);
    await stop();
    expect(screen.box).toBe("");
    await pressArrow();
    await started(3);
    server.finish();
    await answered();
    expect(screen.box).toBe("");
  });

  it("leaves the box empty for a panel opened again while the button's question is answered", async () => {
    backEnd();
    const first = render(<Screen />);
    await pickTheSuggestedReply(1);
    first.unmount();
    render(<Screen />);
    await answering();
    await stop();
    expect(screen.box).toBe("");
  });

  it("leaves the box empty after Still stuck", async () => {
    backEnd();
    render(<Screen />);
    await askAs(STUCK.sent, { threadQuestionDisplay: STUCK.shown, keepQuestionBox: true });
    await started(1);
    await stop();
    expect(screen.box).toBe("");
  });

  it("leaves the box empty after a missing achievement, and after its arrow", async () => {
    backEnd();
    render(<Screen />);
    await askAs('How do I get the achievement "Pacifist"?', { keepQuestionBox: true, attachments: [], buttonsWords: true });
    await started(1);
    await stop();
    expect(screen.box).toBe("");
    await pressArrow();
    await started(2);
    await stop();
    expect(screen.box).toBe("");
  });

  it("leaves the box empty after a follow-up button's line sent as it was, and keeps one the person changed", async () => {
    const server = backEnd();
    render(<Screen />);
    for (const [change, back] of [["", ""], [" and about the pit", "back"]] as const) {
      const before = asked().length;
      await askFromTheBox(FIRST);
      await started(before + 1);
      server.finish();
      await answered();
      await act(async () => {
        await screen.hook.onReplyMicroAction("too_long");
      });
      expect(screen.box).toContain(FIRST);
      const line = screen.box + change;
      await askFromTheBox(line);
      await started(before + 2);
      await stop();
      expect(screen.box).toBe(back ? line : "");
      act(() => screen.type(""));
    }
  });

  it("puts typed words back after a button's question, the same words included", async () => {
    backEnd();
    render(<Screen />);
    await pickTheSuggestedReply(1);
    await stop();
    await askFromTheBox(SHOWN);
    await started(2);
    await stop();
    expect(screen.box).toBe(SHOWN);
  });

  it("puts a crash question back that waited on the log card first", async () => {
    backEnd();
    render(<Screen />);
    await askAs("my game crashed", { keepQuestionBox: true, attachments: [] });
    await started(1);
    await stop();
    expect(screen.box).toBe("my game crashed");
  });
});

describe("words typed in the box, when something else is asked or stopped", () => {
  const SHOT: AskAttachment = { path: "/shots/a.jpg", name: "a.jpg", source: "recent", app_id: "" };
  const NEWER: AskAttachment = { ...SHOT, path: "/shots/b.jpg", name: "b.jpg" };
  const settled = () => act(async () => void (await new Promise((r) => setTimeout(r, 60))));
  const waitForBox = (words: string) => act(async () => void (await vi.waitFor(() => expect(screen.box).toBe(words))));
  const TERM = { term: "Overclock", gameTitle: "Deep Rock Galactic" } as DrgGlossaryTerm;

  it("stay after a choice button, with their picture, during its answer and after it", async () => {
    const server = backEnd();
    render(<Screen />);
    act(() => (screen.type(TYPED), screen.attach(SHOT)));
    await pickTheSuggestedReply(1);
    expect(screen.box).toBe(TYPED);
    expect(screen.picture).toEqual(SHOT);
    server.finish();
    await answered();
    expect(screen.box).toBe(TYPED);
  });

  it("stay after a tapped word's Explain", async () => {
    backEnd();
    render(<Screen />);
    act(() => screen.type(TYPED));
    await act(async () => {
      void screen.hook.onAskOllama(composeDrgGlossaryExplainFurtherQuestion(TERM), {
        threadQuestionDisplay: drgGlossaryExplainFurtherThreadDisplay(TERM),
      });
    });
    await started(1);
    expect(screen.box).toBe(TYPED);
    await stop();
    expect(screen.box).toBe(TYPED);
  });

  it("a picture in the box stays there after a choice button, and does not go along", async () => {
    backEnd();
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await pickTheSuggestedReply(1);
    await settled();
    expect(sent()[0]!.attachments).toEqual([]);
    expect(screen.picture).toEqual(SHOT);
    expect(screen.box).toBe("");
  });

  const explain = () =>
    act(async () => {
      void screen.hook.onAskOllama(composeDrgGlossaryExplainFurtherQuestion(TERM), {
        threadQuestionDisplay: drgGlossaryExplainFurtherThreadDisplay(TERM),
      });
    });

  it.each([
    ["a choice button", () => pickTheSuggestedReply(2)],
    ["a tapped word's Explain", explain],
  ])("%s sends its own question's picture, not the newer one in the box", async (_what, press) => {
    const server = backEnd();
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    server.finish();
    await answered();
    act(() => (screen.type(TYPED), screen.attach(NEWER)));
    await press();
    await started(2);
    await settled();
    expect(sent()[1]!.attachments.map((a) => a.path)).toEqual([SHOT.path]);
    expect(screen.box).toBe(TYPED);
    expect(screen.picture).toEqual(NEWER);
  });

  it("Explain in an earlier answer sends that answer's picture", async () => {
    const server = backEnd();
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    server.finish();
    await answered();
    await askFromTheBox(TYPED);
    await started(2);
    server.finish();
    await answered();
    await explain();
    await started(3);
    expect(sent()[2]!.attachments, "the newest answer had none").toEqual([]);
    server.finish();
    await answered();
    act(() => screen.hook.setExpandedTurnKey(screen.hook.askThreadCollapsed[0]!.id));
    await explain();
    await started(4);
    expect(sent()[3]!.attachments.map((a) => a.path)).toEqual([SHOT.path]);
  });

  /** Asks FIRST from the box, and holds the back end's first reply until the returned function is called. */
  async function askWithASlowBackEnd() {
    backEnd();
    let accept = () => {};
    setRpcHandler("start_background_game_ai", () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 1 }))));
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    return () => act(async () => accept());
  }

  it("are back after a Stop before the back end took the question", async () => {
    const accept = await askWithASlowBackEnd();
    await stop();
    await accept();
    expect(screen.box).toBe(FIRST);
    expect(screen.picture).toEqual(SHOT);
  });

  it("stay with their picture when an answer is still being written, and can be sent once it is there", async () => {
    const server = backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    const start = "start_background_game_ai";
    setRpcHandler(start, () => ({ accepted: false, status: "busy", request_id: 1, response: "A request is already in progress." }));
    act(() => screen.attach(SHOT));
    await askFromTheBox(TYPED);
    await started(2);
    await act(async () => void (await new Promise((r) => setTimeout(r, 50))));
    expect(screen.box).toBe(TYPED);
    expect(screen.picture).toEqual(SHOT);
    server.finish();
    await answered();
    expect(screen.box).toBe(TYPED);
    setRpcHandler(start, () => ({ accepted: true, status: "pending", request_id: 2 }));
    await act(async () => void screen.hook.onAskOllama());
    await started(3);
    expect(sent()[2]).toMatchObject({ question: TYPED, attachments: [{ path: SHOT.path }] });
    await act(async () => void (await new Promise((r) => setTimeout(r, 50))));
    expect(screen.box).toBe("");
  });

  it("after a Stop before any words the question is back with its picture, and goes out with it again", async () => {
    backEnd();
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    await waitForBox("");
    expect(screen.picture).toBeNull();
    await stop();
    expect(screen.box).toBe(FIRST);
    expect(screen.picture).toEqual(SHOT);
    await act(async () => void screen.hook.onAskOllama());
    await started(2);
    expect(sent()[1]).toMatchObject({ question: FIRST, attachments: [{ path: SHOT.path }] });
  });

  it("the same with the panel closed and opened again while the answer was being written", async () => {
    backEnd();
    const first = render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    first.unmount();
    render(<Screen />);
    await answering();
    await stop();
    expect(screen.box).toBe(FIRST);
    expect(screen.picture).toEqual(SHOT);
  });

  it("a Stop never brings the picture back without its question, nor over a newer one", async () => {
    backEnd();
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(1);
    await waitForBox("");
    act(() => screen.type(TYPED));
    await stop();
    expect(screen.box).toBe(TYPED);
    expect(screen.picture).toBeNull();

    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await started(2);
    await waitForBox("");
    act(() => screen.attach(NEWER));
    await stop();
    expect(screen.box).toBe(FIRST);
    expect(screen.picture).toEqual(NEWER);
  });

  it("a Stop on a button's question brings no picture into the box", async () => {
    backEnd();
    render(<Screen />);
    await act(async () => {
      void screen.hook.onAskOllama("[Strategy follow-up] I'm at: The vault.", {
        threadQuestionDisplay: SHOWN,
        keepQuestionBox: true,
        attachments: [{ path: SHOT.path, name: SHOT.name, source: "recent", app_id: "" }],
      });
    });
    await started(1);
    await stop();
    expect(screen.box).toBe("");
    expect(screen.picture).toBeNull();
  });

  it.each([
    ["Stop", 0],
    ["Stop, more than four seconds before,", 4300],
    ["X", 0],
  ])("%s while the question's new chat is still being made: the answer does not run on unseen", async (press, lateBy) => {
    const calls: string[] = [];
    let running = false;
    setRpcHandler("abort_background_game_ai", () => (calls.push("stop"), (running = false), { ok: true }));
    setRpcHandler("start_background_game_ai", () => (calls.push("start"), (running = true), { accepted: true, status: "pending", request_id: 1 }));
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(),
      status: calls.includes("start") ? (running ? "pending" : "cancelled") : "idle",
      question: FIRST,
      request_id: 1,
    }));
    let made: (() => void) | null = null;
    makeChat.current = () => new Promise((r) => (made = () => r("new chat")));
    render(<Screen />);
    act(() => screen.attach(SHOT));
    await askFromTheBox(FIRST);
    await act(async () => void (await vi.waitFor(() => expect(made).not.toBeNull())));
    expect(screen.hook.isAsking).toBe(true);
    if (press === "X") act(() => screen.hook.clearUnifiedInput());
    else await stop();
    await act(async () => void (await new Promise((r) => setTimeout(r, lateBy))));
    await act(async () => made!());
    await started(1);
    await settled();
    expect(calls, "the first stop came before there was anything to stop").toEqual(["stop", "start", "stop"]);
    expect(running).toBe(false);
    expect(screen.hook.isAsking).toBe(false);
    expect(screen.box).toBe(press === "X" ? "" : FIRST);
    expect(screen.picture).toEqual(press === "X" ? null : SHOT);
  }, 10000);

  it("typed over the question before the back end took it, they stay", async () => {
    const accept = await askWithASlowBackEnd();
    act(() => screen.type(TYPED));
    await accept();
    expect(screen.box).toBe(TYPED);
  });
});

/* On the Deck nothing was lit from the press until the answer was finished, about 20 seconds, 3 of 3
   (workshop:test-evidence/plan117-C4-CHOICE-HIGHLIGHT.json). */
describe("the highlight after A on a button that sends at once and goes away", () => {
  const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "The vault" }, { id: "b", label: "The gate" }] };
  let page: PanelPage;
  beforeEach(() => void (page = mountPanelPage()));
  afterEach(() => page.remove());

  it.each([
    ["a choice button", "A. The vault", true],
    ["a choice button", "A. The vault", false],
    ["Ask anyway", "Ask anyway", true],
    ["Ask anyway", "Ask anyway", false],
  ])("%s (%s, the page's focus %s) is on the question box, with the typed words, during the answer and after it", async (_what, name, focused) => {
    const server = name === "Ask anyway" ? backEnd(WARNING) : backEnd("He rests twice.", { strategy_guide_branches: CHOICES });
    const field = page.doc.body.appendChild(page.doc.createElement("textarea"));
    const holder = { current: { TakeFocus: () => (page.transferTo(field), true) } };
    registerNavFocus("unified-input", holder);
    const { container } = render(<Screen />, { container: page.host });
    await askFromTheBox(FIRST);
    await started(1);
    server.finish();
    await answered();
    act(() => screen.type(TYPED));

    const button = [...container.querySelectorAll("button")].find((b) => b.textContent === name)!;
    act(() => page.steamMove(button));
    page.setFocused(focused);
    await act(async () => void fireEvent.click(button));
    await started(2);
    const lit = () => [page.ring() === field, page.active() === field, screen.box];
    expect(button.isConnected).toBe(false);
    expect(lit()).toEqual([true, true, TYPED]);
    server.finish();
    await answered();
    expect(lit()).toEqual([true, true, TYPED]);
    unregisterNavFocus("unified-input", holder);
  });
});

describe("the highlight after A on the arrow", () => {
  /* The question box, as Steam knows it: the one thing its transfer under "unified-input" can reach. */
  let field: HTMLTextAreaElement;
  const holder = {
    current: {
      TakeFocus: () => {
        field.focus();
        return true;
      },
    },
  };

  beforeEach(() => {
    field = document.body.appendChild(document.createElement("textarea"));
    registerNavFocus("unified-input", holder);
  });
  afterEach(() => {
    unregisterNavFocus("unified-input", holder);
    field.remove();
  });

  async function pressArrowWithTheHighlightOnIt() {
    act(() => arrow().focus());
    expect(document.activeElement).toBe(arrow());
    await pressArrow();
  }

  it("is on the question box, during the answer and after it", async () => {
    const server = backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    server.finish();
    await answered();

    await pressArrowWithTheHighlightOnIt();
    await started(2);
    expect(document.activeElement).toBe(field);
    server.finish();
    await answered();
    expect(document.activeElement).toBe(field);
  });

  it("is on the question box from the arrow of a stopped question", async () => {
    backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    await stop();

    await pressArrowWithTheHighlightOnIt();
    await started(2);
    expect(document.activeElement).toBe(field);
  });

  it("is on the question box from the arrow of a saved question", async () => {
    backEnd();
    render(<Screen saved={SAVED} />);
    await pressArrowWithTheHighlightOnIt();
    await started(1);
    expect(document.activeElement).toBe(field);
  });
});

describe("the X pressed before any words of the answer came", () => {
  const stopLines = () => [...document.querySelectorAll(".bonsai-chat-stopped-line")].map((e) => e.textContent);
  const pressX = () => act(async () => screen.hook.clearUnifiedInput());
  const askAndType = async () => {
    await askFromTheBox(FIRST);
    await started(1);
    act(() => screen.type(TYPED));
  };

  it("leaves the quiet line under the question, as Stop does, and the box empty", async () => {
    backEnd();
    render(<Screen />);
    await askAndType();
    await pressX();
    expect(stopLines()).toEqual(["Stopped."]);
    expect(screen.box).toBe("");

    act(() => screen.type(TYPED));
    await pressX();
    expect(stopLines(), "emptying the box again leaves the line").toEqual(["Stopped."]);
  });

  it("puts no stop line on the finished answer before it", async () => {
    const server = backEnd();
    render(<Screen />);
    await askFromTheBox(FIRST);
    await started(1);
    server.finish();
    await answered();
    await askFromTheBox(TYPED);
    await started(2);
    await pressX();
    expect(stopLines()).toEqual(["Stopped."]);

    act(() => screen.hook.setExpandedTurnKey(screen.hook.askThreadCollapsed[0]!.id));
    expect(stopLines()).toEqual([]);
  });

  it("marks nothing stopped when words had come, or when another chat is on screen", async () => {
    backEnd();
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(),
      status: "pending",
      question: FIRST,
      request_id: 1,
      partial_response: "Hit the weak point twice.",
    }));
    render(<Screen />);
    await askAndType();
    await act(async () => {
      await vi.waitFor(() => expect(screen.hook.ollamaResponse).toContain("weak point"));
    });
    await pressX();
    expect(screen.hook.askStopped).toBe(false);
    expect(stopLines()).toEqual([]);

    cleanup();
    resetFakeDeckyRpc();
    backEnd();
    render(<Screen />);
    await askAndType();
    /* A chat changed to while the answer is written has no live question of its own. */
    act(() => screen.hook.setAskThreadDisplayQuestion(""));
    await pressX();
    expect(screen.hook.askStopped).toBe(false);
  });

  it("is drawn the same from the saved chat, after changing chats or reloading", () => {
    const { collapsed } = turnsToCollapsedTurns([
      { id: "q", role: "user", text: FIRST },
      { id: "a", role: "assistant", text: "Request cancelled.", outcome: "stopped" },
    ] as Parameters<typeof turnsToCollapsedTurns>[0]);
    render(<Screen saved={collapsed[0]!} />);
    expect(stopLines()).toEqual(["Stopped."]);
  });
});

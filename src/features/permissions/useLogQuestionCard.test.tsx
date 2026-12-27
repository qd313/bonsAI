/**
 * Title: A crash question waits until the person has said yes or not now
 *
 * Purpose: Pin the held question at the level a person sees it. The real Ask hook, the real transcript and the real
 * card are drawn together, a crash question is typed and Ask is pressed, and what reaches the back end is read. A
 * question goes out once, and only after Allow (once the switch is saved) or Not now. In every other case (B, the panel
 * closed, another chat, Clear session, a second question, a plugin reload, a failed save) it does not go out, and its
 * words are back in the box where the person has not typed others.
 *
 * Used for: useLogQuestionCard.tsx, AllowCard.tsx, heldLogQuestion.ts, useBonsaiAskOrchestration.ts and LogLine.tsx.
 *
 * Does not: Decide what a crash question is (tests/test_ask_game_logs.py), walk the D-pad (AllowCard.walk.test.tsx), or press
 * Clear session (useSessionResetActions.test.tsx).
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { holdLogQuestion, putHeldLogQuestionBack, resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { chatProps } from "../../test-harness/earlierListTestKit";
import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import type { AskAttachment } from "../../types/bonsaiUi";
import type { TransparencySnapshot } from "../../types/inputTransparency";
import { confirmGap } from "../../shared/useConfirmGap";
import { registerNavFocus, unregisterNavFocus } from "../../shared/dpad/navFocusRegistry";
import { setPermissionBridge } from "./savePermission";
import { useLogQuestionCard } from "./useLogQuestionCard";

const CRASH = "Why did my game crash?";
const TITLE = "May bonsAI read this game’s log and screenshots?";
const SHOT: AskAttachment = { path: "/shots/a.jpg", name: "a.jpg", source: "recent", app_id: "" };
const SECOND_SHOT: AskAttachment = { path: "/shots/b.jpg", name: "b.jpg", source: "recent", app_id: "" };

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;
const panel = {
  hook: null as unknown as Hook,
  box: "",
  picture: null as AskAttachment | null,
  type: (_words: string) => {},
  attach: (_picture: AskAttachment | null) => {},
  show: (_shows: boolean) => {},
};
const setLogQuestionOff = vi.fn();
const setCapabilities = vi.fn();

/** The panel as index.tsx and MainTab.tsx wire it, down to what a waiting question touches. */
function Panel({ made = null, mayAskForLogs }: { made?: Partial<TransparencySnapshot> | null; mayAskForLogs?: boolean }) {
  const [box, setBox] = useState("");
  const [picture, setPicture] = useState<AskAttachment | null>(null);
  const [shows, setShows] = useState(true);
  const [args] = useState(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed" as const,
    setUnifiedInput: setBox,
    unifiedInputPersistenceMode: "no_persist" as const,
    effectiveOllamaPcIp: "127.0.0.1:11434",
    setSelectedAttachment: setPicture,
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
  }));
  const hook = useBonsaiAskOrchestration({ ...args, mayAskForLogs, unifiedInput: box, selectedAttachment: picture });
  useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture, setPicture }, true, shows);
  const heldQuestion = useLogQuestionCard(hook.onAskOllama, setLogQuestionOff);
  Object.assign(panel, { hook, box, picture, type: setBox, attach: setPicture, show: setShows });
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: hook.isAsking,
          ollamaResponse: hook.ollamaResponse,
          askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
          lastExchange: hook.lastExchange,
          onAskOllama: hook.onAskOllama,
          transparencySnapshot: made as TransparencySnapshot | null,
          chatEndCards: { heldQuestion },
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}

const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);
const sent = () => calls("start_background_game_ai").map((c) => c.args[0] as { question: string; attachments: AskAttachment[] });
const words = () => document.body.textContent ?? "";
const button = (label: string) => [...document.querySelectorAll<HTMLElement>(".bonsai-note-card__btn")].find((b) => b.textContent === label)!;
const settle = (ms = 80) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
/* A pressed card stays half a second before it goes. */
const cardGone = () => settle(700);

async function ask(question: string, picture: AskAttachment | null = null) {
  act(() => {
    panel.type(question);
    panel.attach(picture);
  });
  await act(async () => void panel.hook.onAskOllama());
}
async function crashCardUp(picture: AskAttachment | null = null) {
  await ask(CRASH, picture);
  await waitFor(() => expect(words()).toContain(TITLE));
}
const backInTheBox = () => {
  expect(words()).not.toContain(TITLE);
  expect(panel.box).toBe(CRASH);
  expect(sent()).toEqual([]);
};

beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  setLogQuestionOff.mockClear();
  setCapabilities.mockClear();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  setPermissionBridge({
    enabled: false,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES },
    setCapabilities,
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
  setRpcHandler("check_ask_log_permission", (question) => ({ ask: /crash/.test(String(question)) }));
  setRpcHandler("save_settings", () => ({}));
  let id = 0;
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: ++id }));
  setRpcHandler("get_background_game_ai_status", () => ({ ...idleBackgroundStatusFixture(), status: "pending", request_id: id || null }));
});
afterEach(() => {
  cleanup();
  confirmGap.ms = 0;
  setPermissionBridge(null);
  (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
});

describe("the card", () => {
  it("stands under the question, word for word as drawn, and nothing is sent yet", async () => {
    render(<Panel />);
    await crashCardUp();
    expect(document.querySelector(".bonsai-held-question")!.textContent).toBe(CRASH);
    expect(document.querySelector(".bonsai-allow-card")!.textContent).toBe(
      `${TITLE}The log often says why a game closed.AllowNot nowYou can change this any time under Permissions.`,
    );
    expect(panel.box).toBe("");
    expect(sent()).toEqual([]);
    expect(calls("check_ask_log_permission").map((c) => c.args)).toEqual([[CRASH, "548430", "Deep Rock Galactic"]]);
  });

  it("comes up with an empty box right after a Stop too", async () => {
    render(<Panel />);
    await ask("Where is the key?");
    await waitFor(() => expect(sent()).toHaveLength(1));
    act(() => panel.hook.onCancelAsk());
    await crashCardUp(SHOT);
    expect(panel.box).toBe("");
    expect(panel.picture).toBeNull();
  });

  it("Allow saves the switch, then sends the question once, with its picture, and keeps what was typed since", async () => {
    let onSaved = () => {};
    setRpcHandler("save_settings", () => new Promise((r) => (onSaved = () => r({}))));
    render(<Panel />);
    await crashCardUp(SHOT);
    expect(panel.picture).toBeNull();
    act(() => panel.type("and now?"));
    const allow = button("Allow");
    act(() => {
      fireEvent.click(allow);
      fireEvent.click(allow);
    });
    await settle();
    expect(calls("save_settings").map((c) => c.args[0])).toEqual([
      { capabilities: { ...DEFAULT_CAPABILITIES, steam_logs_read: true, media_library_access: true } },
    ]);
    expect(sent(), "not before the save got through").toEqual([]);
    await act(async () => onSaved());
    await waitFor(() => expect(sent()).toHaveLength(1));
    await settle(300);
    expect(sent()).toHaveLength(1);
    expect(sent()[0]!.question).toBe(CRASH);
    expect(sent()[0]!.attachments.map((a) => a.path)).toEqual([SHOT.path]);
    expect(panel.box).toBe("and now?");
    expect(calls("check_ask_log_permission"), "it is not asked about a second time").toHaveLength(1);
    expect(setLogQuestionOff).not.toHaveBeenCalled();
  });

  it("Allow is deaf for a moment after the card comes: nothing is saved or sent, then one press saves once", async () => {
    confirmGap.ms = 500;
    render(<Panel />);
    await crashCardUp();
    act(() => void fireEvent.click(button("Allow")));
    await settle();
    expect(calls("save_settings")).toEqual([]);
    expect(setCapabilities).not.toHaveBeenCalled();
    expect(sent()).toEqual([]);
    expect(words()).toContain(TITLE);
    await settle(1400);
    act(() => void fireEvent.click(button("Allow")));
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(calls("save_settings")).toHaveLength(1);
  });

  /** A clock of the test's own, so that a slow test run cannot turn 0.2 seconds into 0.7. */
  function clock() {
    let now = 1000;
    const spy = vi.spyOn(performance, "now").mockImplementation(() => now);
    return { pass: (ms: number) => void (now += ms), stop: () => spy.mockRestore() };
  }

  it("Not now pressed at 0.2 seconds answers without the log, and the next crash question still asks", async () => {
    const time = clock();
    render(<Panel />);
    await crashCardUp();
    time.pass(200);
    act(() => void fireEvent.click(button("Not now")));
    await waitFor(() => expect(sent().map((s) => s.question)).toEqual([CRASH]));
    expect(setLogQuestionOff).not.toHaveBeenCalled();
    await cardGone();
    await ask("It crash again");
    await waitFor(() => expect(words()).toContain(TITLE));
    time.pass(700);
    act(() => void fireEvent.click(button("Not now")));
    await waitFor(() => expect(sent()).toHaveLength(2));
    expect(setLogQuestionOff.mock.calls).toEqual([[true]]);
    time.stop();
  });

  it("the half second counts from when the highlight came, not from when the card was drawn", async () => {
    const time = clock();
    render(<Panel />);
    await crashCardUp();
    time.pass(600);
    const TakeFocus = vi.fn(() => true);
    const place = { current: { TakeFocus } };
    registerNavFocus("chat-perm-hint-troubleshoot", place);
    await waitFor(() => expect(TakeFocus).toHaveBeenCalledTimes(1));
    time.pass(200);
    act(() => void fireEvent.click(button("Not now")));
    unregisterNavFocus("chat-perm-hint-troubleshoot", place);
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(setLogQuestionOff).not.toHaveBeenCalled();
    time.stop();
  });

  it("Not now sends it once as it is and is remembered, and the switch stays off", async () => {
    render(<Panel />);
    await crashCardUp();
    await settle(700);
    const no = button("Not now");
    act(() => {
      fireEvent.click(no);
      fireEvent.click(no);
    });
    await waitFor(() => expect(sent()).toHaveLength(1));
    await cardGone();
    expect(sent().map((s) => s.question)).toEqual([CRASH]);
    expect(setLogQuestionOff.mock.calls).toEqual([[true]]);
    expect(calls("save_settings")).toEqual([]);
    expect(words()).not.toContain(TITLE);
  });

  it("a save that fails after Allow sends nothing and gives the words back", async () => {
    setRpcHandler("save_settings", () => {
      throw new Error("disk full");
    });
    render(<Panel />);
    await crashCardUp(SHOT);
    act(() => void fireEvent.click(button("Allow")));
    await cardGone();
    backInTheBox();
    expect(panel.picture).toEqual(SHOT);
    expect(setCapabilities).toHaveBeenLastCalledWith(DEFAULT_CAPABILITIES);
  });

  it("Allow under a Kids lock that came on meanwhile saves and sends nothing", async () => {
    render(<Panel />);
    await crashCardUp();
    setPermissionBridge({ enabled: false, kidsLockActive: true, capabilities: DEFAULT_CAPABILITIES, setCapabilities, onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (c) => c() });
    act(() => void fireEvent.click(button("Allow")));
    await cardGone();
    backInTheBox();
    expect(calls("save_settings")).toEqual([]);
  });

  it("another chat opened while Allow is being saved: nothing is sent into it", async () => {
    let onSaved = () => {};
    setRpcHandler("save_settings", () => new Promise((r) => (onSaved = () => r({}))));
    render(<Panel />);
    await crashCardUp();
    act(() => void fireEvent.click(button("Allow")));
    act(() => panel.hook.resetLiveAskPresentation());
    await act(async () => onSaved());
    await cardGone();
    backInTheBox();
  });
});

describe("the words come back and nothing is sent", () => {
  it("when the panel is closed and opened again, with the screen taken apart", async () => {
    const first = render(<Panel />);
    await crashCardUp(SHOT);
    first.unmount();
    render(<Panel />);
    await settle();
    backInTheBox();
    expect(panel.picture).toEqual(SHOT);
  });

  it("when the panel says it is closed before its screen is taken apart", async () => {
    const first = render(<Panel />);
    await crashCardUp(SHOT);
    act(() => panel.show(false));
    await settle();
    first.unmount();
    render(<Panel />);
    await settle();
    backInTheBox();
    expect(panel.picture).toEqual(SHOT);
  });

  it("when the panel is closed and its screen stays: once it is open again", async () => {
    render(<Panel />);
    await crashCardUp();
    act(() => panel.show(false));
    await settle();
    expect(panel.box).toBe("");
    act(() => panel.show(true));
    await settle();
    backInTheBox();
  });

  it("when another chat is opened", async () => {
    render(<Panel />);
    await crashCardUp();
    act(() => panel.hook.resetLiveAskPresentation());
    backInTheBox();
  });

  it("after words typed since: those stay, and it is there once they are gone", async () => {
    render(<Panel />);
    await crashCardUp(SHOT);
    act(() => panel.type("something else"));
    act(() => panel.hook.resetLiveAskPresentation());
    expect(panel.box).toBe("something else");
    expect(panel.picture).toBeNull();
    expect(sent()).toEqual([]);
    act(() => panel.type(""));
    await settle();
    expect(panel.box).toBe(CRASH);
    expect(panel.picture).toEqual(SHOT);
  });

  it("when a second question is asked: that one goes, the first is back in the box", async () => {
    render(<Panel />);
    await crashCardUp();
    await ask("Where is the key?");
    await waitFor(() => expect(sent()).toHaveLength(1));
    await settle();
    expect(sent().map((s) => s.question)).toEqual(["Where is the key?"]);
    expect(words()).not.toContain(TITLE);
    expect(panel.box).toBe(CRASH);
  });

  it("when a second question is asked twice while the back end is silent: it goes once, the first is back in the box", async () => {
    render(<Panel />);
    await crashCardUp(SHOT);
    setRpcHandler("check_ask_log_permission", () => new Promise(() => {}));
    await ask("Where is the key?");
    await settle(300);
    expect(words(), "nothing is lost while it waits").toContain(TITLE);
    await act(async () => void panel.hook.onAskOllama());
    await waitFor(() => expect(sent()).toHaveLength(1), { timeout: 2000 });
    await settle(300);
    expect(sent().map((s) => s.question)).toEqual(["Where is the key?"]);
    expect(words()).not.toContain(TITLE);
    expect(panel.box).toBe(CRASH);
    expect(panel.picture).toEqual(SHOT);
  });

  it("when Allow is pressed on the first while a second is on its way: the first goes, the second stays in the box", async () => {
    render(<Panel />);
    await crashCardUp();
    setRpcHandler("check_ask_log_permission", () => new Promise(() => {}));
    await ask("Where is the key?");
    await settle(200);
    act(() => void fireEvent.click(button("Allow")));
    await settle(1300);
    expect(sent().map((s) => s.question)).toEqual([CRASH]);
    expect(panel.box).toBe("Where is the key?");
  });

  it("when a second crash question is asked and the panel closes under it", async () => {
    render(<Panel />);
    await crashCardUp();
    let answer = () => {};
    setRpcHandler("check_ask_log_permission", () => new Promise((r) => (answer = () => r({ ask: true }))));
    await ask("It crash again");
    await settle();
    act(() => panel.show(false));
    await act(async () => answer());
    await settle();
    expect(document.querySelector(".bonsai-held-question")!.textContent).toBe("It crash again");
    expect(panel.box).toBe(CRASH);
    expect(sent()).toEqual([]);
  });

  it("when a button under an answer is pressed instead", async () => {
    render(<Panel />);
    await crashCardUp();
    await act(async () => void panel.hook.onAskOllama("I'm at: the vault, and it crash", { threadQuestionDisplay: "I'm at: the vault" }));
    await waitFor(() => expect(sent()).toHaveLength(1));
    await settle();
    expect(sent()[0]!.question).toContain("the vault");
    expect(panel.box).toBe(CRASH);
  });

  it.each([
    ["is turned down", () => ({ status: "blocked", response: "That input was not sent." })],
    ["is not valid", () => ({ status: "invalid", response: "Request is invalid." })],
    ["comes while an answer is written", () => ({ accepted: false, status: "busy", request_id: 1 })],
    ["fails to send", () => Promise.reject(new Error("no answer"))],
  ])("no: a second question that %s leaves the first one on its card", async (_what, reply) => {
    render(<Panel />);
    await crashCardUp(SHOT);
    setRpcHandler("start_background_game_ai", reply);
    await ask("Where is the key?");
    await waitFor(() => expect(sent()).toHaveLength(1));
    await settle();
    expect(words()).toContain(TITLE);
    expect(document.querySelector(".bonsai-held-question")!.textContent).toBe(CRASH);
    expect(panel.box, "the second one is still there to be changed").toBe("Where is the key?");
    setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 2 }));
    act(() => void fireEvent.click(button("Not now")));
    await waitFor(() => expect(sent()).toHaveLength(2));
    expect(sent()[1]).toMatchObject({ question: CRASH, attachments: [{ path: SHOT.path }] });
  });

  it.each(["the question box", "a button under an answer"])("no: a Stop before a question from %s was accepted leaves the first one on its card", async (from) => {
    render(<Panel />);
    await crashCardUp();
    let accept = () => {};
    setRpcHandler("start_background_game_ai", () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 2 }))));
    if (from === "the question box") await ask("Where is the key?");
    else await act(async () => void panel.hook.onAskOllama("Where is the key?", { keepQuestionBox: true }));
    await waitFor(() => expect(sent()).toHaveLength(1));
    act(() => panel.hook.onCancelAsk());
    await act(async () => accept());
    await settle();
    expect(document.querySelector(".bonsai-held-question")?.textContent).toBe(CRASH);
    expect(panel.box).toBe("Where is the key?");
  });

  it("no: another chat opened before a second question was accepted has the first one in the box", async () => {
    render(<Panel />);
    await crashCardUp();
    let accept = () => {};
    setRpcHandler("start_background_game_ai", () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 2 }))));
    await act(async () => void panel.hook.onAskOllama("Where is the key?", { keepQuestionBox: true }));
    await waitFor(() => expect(sent()).toHaveLength(1));
    act(() => (panel.hook.resetLiveAskPresentation(), panel.hook.invalidateRequests()));
    await act(async () => accept());
    await settle();
    expect(words()).not.toContain(TITLE);
    expect(panel.box).toBe(CRASH);
  });

  it("and a second crash question takes the card", async () => {
    render(<Panel />);
    await crashCardUp();
    await ask("It crash again");
    await waitFor(() => expect(document.querySelector(".bonsai-held-question")!.textContent).toBe("It crash again"));
    expect(panel.box).toBe(CRASH);
    act(() => void fireEvent.click(button("Not now")));
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(sent()[0]!.question).toBe("It crash again");
  });

  it.each([
    /* What B calls: AllowCard.walk.test.tsx presses it for real. */
    ["B on its card", () => putHeldLogQuestionBack()],
    ["another chat", () => panel.hook.resetLiveAskPresentation()],
  ])("of two crash questions neither is lost: after %s the second is in the box, then the first", async (_how, leave) => {
    render(<Panel />);
    await crashCardUp(SHOT);
    await ask("It crash again", SECOND_SHOT);
    await waitFor(() => expect(document.querySelector(".bonsai-held-question")!.textContent).toBe("It crash again"));
    expect(panel.box).toBe(CRASH);
    act(leave);
    await settle();
    expect(words()).not.toContain(TITLE);
    expect(panel.box).toBe("It crash again");
    expect(panel.picture).toEqual(SECOND_SHOT);
    act(() => panel.hook.clearUnifiedInput());
    await settle();
    expect(panel.box).toBe(CRASH);
    expect(panel.picture).toEqual(SHOT);
    expect(sent()).toEqual([]);
  });
});

describe("no card, the question is just sent", () => {
  it("when the back end says nothing within a second", async () => {
    setRpcHandler("check_ask_log_permission", () => new Promise(() => {}));
    render(<Panel />);
    await ask(CRASH);
    await settle(500);
    expect(sent()).toEqual([]);
    await waitFor(() => expect(sent()).toHaveLength(1), { timeout: 2000 });
    expect(words()).not.toContain(TITLE);
  });

  it("with no game, and then the back end is not even asked", async () => {
    (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
    render(<Panel />);
    await ask(CRASH);
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(calls("check_ask_log_permission")).toEqual([]);
  });

  it("when the answer can only be no, and then the back end is not even asked", async () => {
    render(<Panel mayAskForLogs={false} />);
    await ask(CRASH);
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(calls("check_ask_log_permission")).toEqual([]);
  });

  it("for a question asked again, or a button under an answer", async () => {
    render(<Panel />);
    await act(async () => void panel.hook.onAskOllama(CRASH, { keepQuestionBox: true, attachments: [] }));
    await waitFor(() => expect(sent()).toHaveLength(1));
    await act(async () => void panel.hook.onAskOllama(CRASH, { threadQuestionDisplay: "It crashed" }));
    await waitFor(() => expect(sent()).toHaveLength(2));
    expect(calls("check_ask_log_permission")).toEqual([]);
  });
});

describe("while the back end is asked", () => {
  let answer: () => void;
  beforeEach(() => {
    setRpcHandler("check_ask_log_permission", () => new Promise((r) => (answer = () => r({ ask: false }))));
  });

  it("two fast presses on Ask send one question", async () => {
    render(<Panel />);
    await ask(CRASH);
    await settle();
    const first = answer;
    await act(async () => void panel.hook.onAskOllama());
    await settle();
    await act(async () => (first(), answer()));
    await settle(200);
    expect(sent()).toHaveLength(1);
  });

  it.each([
    ["another chat", () => panel.hook.resetLiveAskPresentation(), CRASH],
    ["the X in the box", () => panel.hook.clearUnifiedInput(), ""],
  ])("%s means it is not sent", async (_l, leave, box) => {
    render(<Panel />);
    await ask(CRASH);
    await settle();
    act(leave);
    await act(async () => answer());
    await settle(200);
    expect(sent()).toEqual([]);
    expect(panel.box).toBe(box);
  });

  it("closing the panel does not stop a question that needs no card", async () => {
    render(<Panel />);
    await ask(CRASH);
    await settle();
    act(() => panel.show(false));
    await act(async () => answer());
    await waitFor(() => expect(sent()).toHaveLength(1));
  });
});

it("a plugin reload forgets the card, and nothing goes out by itself", async () => {
  render(<Panel />);
  await crashCardUp();
  cleanup();
  resetHeldLogQuestionForTests();
  render(<Panel />);
  await settle(300);
  expect(words()).not.toContain(TITLE);
  expect(sent()).toEqual([]);
});

it("the real Ask tab draws the card and hands on both presses", async () => {
  const onAskOllama = vi.fn(async () => {});
  render(<MainTabHarness calls={newMainTabCalls()} overrides={{ onAskOllama, setLogQuestionOff }} />);
  act(() => holdLogQuestion({ question: CRASH, picture: SHOT }));
  expect(words()).toContain(TITLE);
  await settle(700);
  act(() => void fireEvent.click(button("Not now")));
  await waitFor(() => expect(onAskOllama).toHaveBeenCalledTimes(1));
  expect(onAskOllama).toHaveBeenCalledWith(CRASH, { attachments: [SHOT], keepQuestionBox: true });
  expect(setLogQuestionOff.mock.calls).toEqual([[true]]);
});

describe("the line under the answer", () => {
  const LOG_READ = { success: true, raw_question: CRASH, proton_log_excerpt_attached: true, proton_log_notes: "" };
  const LOG_OFF = { success: true, raw_question: CRASH, proton_log_excerpt_attached: false, proton_log_notes: "Skipped." };
  async function answered(label: "Allow" | "Not now", made: Partial<TransparencySnapshot>) {
    let done = false;
    setRpcHandler("get_background_game_ai_status", () => ({
      ...idleBackgroundStatusFixture(),
      ...(sent().length ? { status: done ? "completed" : "pending", success: true, response: "Check the files.", question: CRASH, request_id: 1 } : {}),
    }));
    const s = render(<Panel made={made} />);
    await crashCardUp();
    act(() => void fireEvent.click(button(label)));
    await waitFor(() => expect(sent()).toHaveLength(1));
    expect(document.querySelector(".bonsai-log-line"), "not while it is answered").toBeNull();
    done = true;
    await waitFor(() => expect(panel.hook.isAsking).toBe(false), { timeout: 8000 });
    await cardGone();
    return () => (s.rerender(<Panel made={made} />), document.querySelector(".bonsai-log-line")?.textContent);
  }

  it("after Allow, when the log was read", async () => {
    expect((await answered("Allow", LOG_READ))()).toBe("Read this game’s log. You allowed it just now.");
  });
  it("after Allow, when there was no log to read: no line", async () => {
    expect((await answered("Allow", LOG_OFF))()).toBeUndefined();
  });
  it("after Not now", async () => {
    expect((await answered("Not now", LOG_OFF))()).toBe("Answered without the log.");
  });
  it("another question gets none", async () => {
    expect((await answered("Not now", { ...LOG_OFF, raw_question: "Where is the key?" }))()).toBeUndefined();
  });
  it("under the Kids lock, with no card before it", () => {
    setPermissionBridge({ enabled: false, kidsLockActive: true, capabilities: DEFAULT_CAPABILITIES, setCapabilities, onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (c) => c() });
    render(<Panel made={{ ...LOG_OFF, raw_question: "It crashed, why?" }} />);
    expect(document.querySelector(".bonsai-log-line")!.textContent).toBe("Parental controls keep game logs off.");
  });
});

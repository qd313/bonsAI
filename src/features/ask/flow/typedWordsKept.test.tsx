/**
 * Title: Words a person typed come back after a button has filled the question box
 *
 * Purpose: The real Ask code, the real suggestion chips and the box as index.tsx wires it. Something is typed, a button
 * fills the box, and the box is read after the filled question was sent, after it was emptied, after a second button,
 * after a Stop, and after the panel was closed and opened again. The picture beside the typed words goes with them.
 *
 * Used for: questionBox.ts, and the buttons that fill the box: the suggestion chips, "Too long" and its like, and the
 * choice "Enter your own".
 *
 * Does not: Draw the question box itself. The box here is the state the real one shows.
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, expect, it } from "vitest";

import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../../test-harness/rpcFixtures";
import type { AskAttachment } from "../../../types/bonsaiUi";
import { useLogQuestionCard } from "../../permissions/useLogQuestionCard";
import { MainTabPresetAnimatedChips } from "../../preset-carousel/MainTabPresetAnimatedChips";
import { CUSTOM_RESOLUTION_INPUT_PREFIX } from "../../strategy/strategyGuideFollowup";
import { holdLogQuestion, putHeldLogQuestionBack, resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "./heldLogQuestion";
import { useBonsaiAskOrchestration } from "./useBonsaiAskOrchestration";

const TYPED = "is there a shorter way around the pit";
const CHIP = "How do I save battery?";
const SECOND_CHIP = "Which graphics settings matter most?";
const SHOT: AskAttachment = { path: "/shots/a.jpg", name: "a.jpg", source: "recent", app_id: "" };
const NEWER_SHOT: AskAttachment = { path: "/shots/b.jpg", name: "b.jpg", source: "recent", app_id: "" };

const panel = {
  hook: null as unknown as ReturnType<typeof useBonsaiAskOrchestration>,
  card: null as ReturnType<typeof useLogQuestionCard>,
  box: "",
  picture: null as AskAttachment | null,
  type: (_words: string) => {},
  attach: (_picture: AskAttachment | null) => {},
  show: (_shows: boolean) => {},
};

function Panel({ start = "" }: { start?: string }) {
  const [box, setBox] = useState(start);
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
  const hook = useBonsaiAskOrchestration({ ...args, unifiedInput: box, selectedAttachment: picture });
  useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture, setPicture }, true, shows);
  const card = useLogQuestionCard(hook.onAskOllama);
  Object.assign(panel, { hook, card, box, picture, type: setBox, attach: setPicture, show: setShows });
  return (
    <>
      <MainTabPresetAnimatedChips
        seeds={[{ text: CHIP, category: "battery" }, { text: SECOND_CHIP, category: "performance" }, { text: "charlie", category: "general" }]}
        setUnifiedInput={setBox}
        animationMode="static"
      />
      {card?.element}
    </>
  );
}

type Sent = { question: string; attachments: AskAttachment[]; reply_followup?: unknown };
const sent = () =>
  getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => c.args[0] as Sent);
const settle = (ms = 80) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const type = (words: string, picture: AskAttachment | null = null) =>
  act(() => (panel.type(words), panel.attach(picture)));
const chip = (words: string) =>
  act(() => void fireEvent.click([...document.querySelectorAll("button")].find((b) => b.textContent?.includes(words))!));
const pressAsk = async () => {
  const before = sent().length;
  await act(async () => void panel.hook.onAskOllama());
  await waitFor(() => expect(sent()).toHaveLength(before + 1));
  await settle();
};
const pressClear = () => act(() => panel.hook.clearUnifiedInput());

let done = false;
async function answered() {
  done = true;
  await waitFor(() => expect(panel.hook.isAsking).toBe(false), { timeout: 8000 });
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  done = false;
  let id = 0;
  setRpcHandler("start_background_game_ai", () => ((done = false), { accepted: true, status: "pending", request_id: ++id }));
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(id === 0 ? {} : done ? { status: "completed", success: true, response: "Stay behind the cube." } : { status: "pending" }),
    question: sent()[sent().length - 1]?.question ?? "",
    request_id: id || null,
  }));
  setRpcHandler("save_ask_feedback", () => ({ ok: true }));
});
afterEach(() => {
  cleanup();
  (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
});

it("a chip fills the box as today; once its question is sent, the typed words and their picture are back", async () => {
  render(<Panel />);
  type(TYPED, SHOT);
  chip(CHIP);
  expect(panel.box).toBe(CHIP);
  expect(panel.picture, "the picture belongs to the typed words").toBeNull();
  await pressAsk();
  expect(sent()[0]).toMatchObject({ question: CHIP, attachments: [] });
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toEqual(SHOT);
  await pressAsk();
  expect(sent()[1]!.question).toBe(TYPED);
  expect(sent()[1]!.attachments.map((a) => a.path)).toEqual([SHOT.path]);
  expect(panel.box, "they come back once").toBe("");
});

it("they are back when the box is emptied instead, and emptying it again leaves it empty", async () => {
  render(<Panel />);
  type(TYPED, SHOT);
  chip(CHIP);
  pressClear();
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toEqual(SHOT);
  pressClear();
  await settle();
  expect(panel.box).toBe("");
  expect(panel.picture).toBeNull();
});

it("a picture attached after the button's press stays; the kept one does not replace it", async () => {
  render(<Panel />);
  type(TYPED, SHOT);
  chip(CHIP);
  act(() => panel.attach(NEWER_SHOT));
  act(() => panel.type(""));
  await settle();
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toEqual(NEWER_SHOT);
});

it("they are back after the chip's words were changed and sent", async () => {
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  act(() => panel.type(`${CHIP} On an OLED Deck.`));
  await pressAsk();
  expect(sent()[0]!.question).toBe(`${CHIP} On an OLED Deck.`);
  expect(panel.box).toBe(TYPED);
});

it("a second button does not take the first one's words for typed ones", async () => {
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  chip(SECOND_CHIP);
  expect(panel.box).toBe(SECOND_CHIP);
  await pressAsk();
  expect(panel.box).toBe(TYPED);
});

it("with nothing typed, nothing comes back, and a picture alone goes along as today", async () => {
  render(<Panel />);
  type("", SHOT);
  chip(CHIP);
  chip(SECOND_CHIP);
  await pressAsk();
  expect(sent()[0]!.attachments.map((a) => a.path)).toEqual([SHOT.path]);
  expect(panel.box).toBe("");
  expect(panel.picture).toBeNull();
});

it("they are back after 'Enter your own'", async () => {
  render(<Panel />);
  type(TYPED);
  act(() => panel.hook.onStrategyBranchPick({ id: "custom", label: "Enter your own" }));
  expect(panel.box).toBe(CUSTOM_RESOLUTION_INPUT_PREFIX);
  act(() => panel.type(`${CUSTOM_RESOLUTION_INPUT_PREFIX}1280x800`));
  await pressAsk();
  expect(panel.box).toBe(TYPED);
});

it("they are back after 'Too long', and go out as a question of their own when its line was deleted by hand", async () => {
  render(<Panel />);
  type("how do I pass the turret hall");
  await pressAsk();
  await answered();
  type(TYPED);
  await act(async () => void (await panel.hook.onReplyMicroAction("too_long")));
  expect(panel.box).toContain("turret hall");
  act(() => panel.type(""));
  expect(panel.box).toBe(TYPED);
  await pressAsk();
  expect(sent()[1]!.question).toBe(TYPED);
  expect(sent()[1]!.reply_followup).toBeUndefined();
});

it("a Stop leaves the typed words in the box when the chip's question was taken, and the chip's before that", async () => {
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  await pressAsk();
  act(() => panel.hook.onCancelAsk());
  await settle();
  expect(panel.box).toBe(TYPED);

  let accept = () => {};
  setRpcHandler("start_background_game_ai", () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 9 }))));
  chip(SECOND_CHIP);
  await pressAsk();
  act(() => panel.hook.onCancelAsk());
  await act(async () => accept());
  await settle();
  expect(panel.box).toBe(SECOND_CHIP);
  pressClear();
  expect(panel.box).toBe(TYPED);
});

it("the panel closed and opened: they come back when the box is empty, and wait while it still holds the chip's words", async () => {
  const first = render(<Panel />);
  type(TYPED, SHOT);
  chip(CHIP);
  act(() => panel.show(false));
  first.unmount();
  const second = render(<Panel start={CHIP} />);
  await settle();
  expect(panel.box).toBe(CHIP);
  act(() => panel.show(false));
  second.unmount();
  render(<Panel />);
  await settle();
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toEqual(SHOT);
});

it.each(["before the panel opens again", "after it"])("Ask, then the panel closed at once: the question is accepted %s, and does not stand in the box again", async (when) => {
  let accept = () => {};
  setRpcHandler("start_background_game_ai", () => new Promise((r) => (accept = () => r({ accepted: true, status: "pending", request_id: 1 }))));
  const first = render(<Panel />);
  type(TYPED);
  chip(CHIP);
  await pressAsk();
  first.unmount();
  const yes = () => act(async () => accept());
  if (when !== "after it") await yes();
  /* The saved copy of the box still holds the question. */
  render(<Panel start={CHIP} />);
  await settle();
  if (when === "after it") await yes();
  await settle();
  expect(panel.box, "the typed words are back, not the question that was sent").toBe(TYPED);
  expect(sent()).toHaveLength(1);
});

it("Ask, then the panel closed at once: words typed since, and a question turned down, stay in the box", async () => {
  for (const [reply, inBox] of [[{ accepted: true, status: "pending", request_id: 1 }, "something newer"], [{ status: "blocked" }, CHIP]] as const) {
    let answer = () => {};
    setRpcHandler("start_background_game_ai", () => new Promise((r) => (answer = () => r(reply))));
    const first = render(<Panel />);
    type(CHIP);
    await pressAsk();
    first.unmount();
    await act(async () => answer());
    const second = render(<Panel start={inBox} />);
    await settle();
    expect(panel.box).toBe(inBox);
    second.unmount();
  }
});

it("a chip's crash question waits on its card; B gives it back, and the typed words after it", async () => {
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  const filled = panel.box;
  await act(async () => void panel.hook.onAskOllama());
  await waitFor(() => expect(panel.card).not.toBeNull());
  await settle();
  expect(panel.box, "not while the question waits").toBe("");
  act(() => panel.hook.resetLiveAskPresentation());
  await settle();
  expect(panel.box).toBe(filled);
  pressClear();
  expect(panel.box).toBe(TYPED);
});

it("a waiting question put back while saved words arrive in the box is there after them, with its picture", async () => {
  render(<Panel />);
  act(() => holdLogQuestion({ question: "Why did my game crash?", picture: SHOT }));
  /* The panel opens: its box takes the saved words in the same step, before it is drawn again. */
  act(() => {
    panel.type(TYPED);
    putHeldLogQuestionBack();
  });
  await settle();
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toBeNull();
  pressClear();
  expect(panel.box).toBe("Why did my game crash?");
  expect(panel.picture).toEqual(SHOT);
  pressClear();
  await settle();
  expect(panel.box, "once only").toBe("");
});

it("two presses in a row send one question: the newest", async () => {
  render(<Panel />);
  type(TYPED);
  await act(async () => (void panel.hook.onAskOllama(), void panel.hook.onAskOllama()));
  await settle(200);
  expect(sent().map((s) => s.question)).toEqual([TYPED]);
  await act(async () => {
    void panel.hook.onAskOllama("Still stuck", { keepQuestionBox: true });
    void panel.hook.onAskOllama("What now?", { keepQuestionBox: true });
  });
  await settle(200);
  expect(sent().map((s) => s.question)).toEqual([TYPED, "What now?"]);
});

it("X right after Ask takes the question back", async () => {
  render(<Panel />);
  type(TYPED);
  await act(async () => (void panel.hook.onAskOllama(), panel.hook.clearUnifiedInput()));
  await settle(200);
  expect(sent()).toEqual([]);
  expect(panel.box).toBe("");
});

it("typed words are kept every time: also those typed since a crash question waited behind others", async () => {
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  render(<Panel />);
  type("Why did my game crash?");
  await act(async () => void panel.hook.onAskOllama());
  await waitFor(() => expect(panel.card).not.toBeNull());
  await settle();
  type(TYPED, SHOT);
  act(() => putHeldLogQuestionBack()); // B on the card
  chip(CHIP);
  expect(panel.box).toContain(CHIP);
  expect(panel.picture).toBeNull();
  pressClear();
  expect(panel.box).toBe(TYPED);
  expect(panel.picture).toEqual(SHOT);
  pressClear();
  expect(panel.box).toBe("Why did my game crash?");
  pressClear();
  await settle();
  expect(panel.box).toBe("");
});

it("a chip's crash question whose Allow could not be saved is in the box, and the typed words come after it", async () => {
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  const filled = panel.box;
  await act(async () => void panel.hook.onAskOllama());
  await waitFor(() => expect(panel.card).not.toBeNull());
  /* No permission bridge here: the save says no at once. */
  act(() => void fireEvent.click([...document.querySelectorAll<HTMLElement>(".bonsai-note-card__btn")].find((b) => b.textContent === "Allow")!));
  await settle();
  expect(sent()).toEqual([]);
  expect(panel.box).toBe(filled);
  pressClear();
  expect(panel.box).toBe(TYPED);
});

it("a chip's crash question answered with Not now: it goes out, and the typed words are back", async () => {
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  render(<Panel />);
  type(TYPED);
  chip(CHIP);
  await act(async () => void panel.hook.onAskOllama());
  await waitFor(() => expect(panel.card).not.toBeNull());
  act(() => void fireEvent.click([...document.querySelectorAll<HTMLElement>(".bonsai-note-card__btn")].find((b) => b.textContent === "Not now")!));
  await waitFor(() => expect(sent()).toHaveLength(1));
  await settle();
  expect(sent()[0]!.question).toContain(CHIP);
  expect(panel.box).toBe(TYPED);
});

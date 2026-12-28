/**
 * Title: Words about a setting, between the question box and the AI
 *
 * Purpose: Pin what is never taken for an order: a suggestion's words, words with a picture, a button's words, and
 * anything while an answer is written. Pin that an order at the new-chat spot makes no chat and is answered there, that
 * a crash question waiting on its card is not lost over an order, and that hiding more spoilers opens no cover on
 * screen, not for a moment, whatever the answer's covers look like and whichever of them are open.
 *
 * Used for: askSettingsAnswer.ts, in useBonsaiAskOrchestration.ts and MainTab.tsx (plan 118, package 37b).
 *
 * Does not: Say which sentences count (askSettingsMatch.test.ts), or cover the saving (index.settingsAtOnce.test.tsx).
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import type { AskAttachment } from "../../types/bonsaiUi";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { holdLogQuestion, resetHeldLogQuestionForTests, takeHeldLogQuestion, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { fillQuestionBox } from "../ask/flow/questionBox";
import { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import { resetChatTitleStore, setChatTitleTab } from "../chats/title/chatTitleStore";
import { settingsAsk } from "./askSettingsAnswer";
import { publishSettingsForAsking } from "./askSettingsChange";
import { setSettingLine, useSettingLine } from "./askSettingLineStore";
import type { AskSettingsNow } from "./askSettingsMatch";

const BIGGER = "make the text bigger";
const NOW: AskSettingsNow = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
};
const setChatTextSize = vi.fn();
const SHOT: AskAttachment = { path: "/shots/a.jpg", name: "a.jpg", source: "recent", app_id: "" };

const sent = () => getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { question: string }).question);
const settle = (ms = 100) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  setSettingLine(null);
  setChatTextSize.mockClear();
  publishSettingsForAsking(NOW, { setChatTextSize });
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(sent().length ? { status: "pending", request_id: 1 } : {}),
  }));
});
afterEach(() => {
  cleanup();
  publishSettingsForAsking(null, {});
});

/** The Ask code with a question box, as index.tsx wires the two. */
function askScreen() {
  return renderHook(() => {
    const [words, setWords] = useState("");
    const [picture, setPicture] = useState<AskAttachment | null>(null);
    const [fixed] = useState(() => ({
      desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: "speed" as const,
      setUnifiedInput: setWords, unifiedInputPersistenceMode: "no_persist" as const, effectiveOllamaPcIp: "127.0.0.1:11434",
      setSelectedAttachment: setPicture, syncSettingsFromDisk: async () => undefined, unifiedInputFieldLayerRef: { current: null },
      unifiedInputHostRef: { current: null }, setNavigationMessage: () => {}, saveIp: () => {}, useLocalKnowledgeBase: false,
    }));
    const ask = useBonsaiAskOrchestration({ ...fixed, unifiedInput: words, selectedAttachment: picture });
    useQuestionBoxForHeldQuestion({ words, setWords, picture, setPicture }, true, true);
    return { ask, words, setWords, picture, setPicture, line: useSettingLine() };
  }).result;
}

describe("a plea beside an order", () => {
  it.each(["no spoilers, this is so hard", "no spoilers. im struggling", "quick answers. short on time", "bigger letters, i am sick"])(
    "%s reaches the AI with all its words",
    async (words) => {
      const screen = askScreen();
      act(() => screen.current.setWords(words));
      await act(async () => void (await screen.current.ask.onAskOllama()));
      expect(sent()).toEqual([words]);
      expect(setChatTextSize).not.toHaveBeenCalled();
      expect(screen.current.line).toBeNull();
    },
  );
});

describe("a name that games use too", () => {
  it.each(["turn off the chips", "where are the character settings", "choose your character", "clear cache"])(
    "%s reaches the AI",
    async (words) => {
      const screen = askScreen();
      act(() => screen.current.setWords(words));
      await act(async () => void (await screen.current.ask.onAskOllama()));
      expect(sent()).toEqual([words]);
      expect(screen.current.line).toBeNull();
      expect(takeHeldLogQuestion()).toBeNull();
    },
  );
});

describe("a question all the same", () => {
  it.each<[string, (s: ReturnType<typeof askScreen>["current"]) => unknown]>([
    ["with a picture", (s) => (s.setWords(BIGGER), s.setPicture(SHOT))],
    ["from a suggestion, unchanged", (s) => fillQuestionBox(s.setWords, BIGGER)],
  ])("%s", async (_why, fill) => {
    const screen = askScreen();
    act(() => void fill(screen.current));
    await act(async () => void (await screen.current.ask.onAskOllama()));
    expect(sent()).toEqual([BIGGER]);
    expect(setChatTextSize).not.toHaveBeenCalled();
    expect(screen.current.line).toBeNull();
  });

  it("from a button under an answer", async () => {
    const screen = askScreen();
    await act(async () => void (await screen.current.ask.onAskOllama(BIGGER, { keepQuestionBox: true })));
    expect(sent()).toEqual([BIGGER]);
    expect(setChatTextSize).not.toHaveBeenCalled();
  });

  it("while an answer is being written, or before the settings are loaded", () => {
    const now = { pictureAttached: false, answerBeingWritten: false };
    expect(settingsAsk(BIGGER, now)).not.toBeNull();
    expect(settingsAsk(BIGGER, { ...now, answerBeingWritten: true })).toBeNull();
    publishSettingsForAsking(null, {});
    expect(settingsAsk(BIGGER, now)).toBeNull();
  });
});

it("typed again by hand, the words of a suggestion are an order", async () => {
  const screen = askScreen();
  act(() => fillQuestionBox(screen.current.setWords, BIGGER));
  act(() => screen.current.setWords(""));
  act(() => screen.current.setWords(BIGGER));
  await act(async () => void (await screen.current.ask.onAskOllama()));
  expect(sent()).toEqual([]);
  expect(screen.current.line).toMatchObject({ kind: "done", question: BIGGER });
  expect(screen.current.ask.askThreadDisplayQuestion, "the words are no question of the chat").toBe("");
  expect(screen.current.ask.isAsking).toBe(false);
});

it("a crash question that waits on its card comes back into the box, with its picture", async () => {
  const screen = askScreen();
  act(() => holdLogQuestion({ question: "Why did it crash?", picture: SHOT }));
  act(() => screen.current.setWords(BIGGER));
  await act(async () => void (await screen.current.ask.onAskOllama()));
  expect(setChatTextSize).toHaveBeenCalledWith("large");
  expect(screen.current.words).toBe("Why did it crash?");
  expect(screen.current.picture).toBe(SHOT);
  expect(takeHeldLogQuestion()).toBeNull();
  expect(sent()).toEqual([]);
});

describe("at the new-chat spot", () => {
  /* LT and RT as the Deck sends them. */
  const trigger = (button: 7 | 8) =>
    act(async () => void document.body.dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button }, bubbles: true })));
  async function atTheSpot(words: string, overrides = {}) {
    resetChatTitleStore();
    setChatTitleTab("main");
    const calls = newMainTabCalls();
    const onAskOllama = vi.fn(async () => settingsAsk(words, { pictureAttached: false, answerBeingWritten: false })?.());
    const screen = (startOn: string | null) => <MainTabHarness calls={calls} startOn={startOn} overrides={{ unifiedInput: words, onAskOllama, ...overrides }} />;
    const view = render(screen("a"));
    await trigger(7);
    expect(view.container.querySelector(".bonsai-chat-empty-state"), "at the spot").not.toBeNull();
    await act(async () => void fireEvent.click(view.container.querySelector('[aria-label="Ask"]')!));
    await settle();
    expect(onAskOllama).toHaveBeenCalledTimes(1);
    return { calls, line: () => view.container.querySelector(".bonsai-setting-line__words")?.textContent ?? null };
  }

  it("an order makes no chat, and its line stands there", async () => {
    const { calls, line } = await atTheSpot(BIGGER);
    expect(calls.created).toBe(0);
    expect(line()).toBe("Text size is now Large.");
    await trigger(8);
    expect(line(), "not in the chat beside it").toBeNull();
  });

  it("a question still makes its chat", async () => {
    expect((await atTheSpot("Where is the key?")).calls.created).toBe(1);
  });

  it("words the microphone has not read to the end count as a question", async () => {
    expect((await atTheSpot(BIGGER, { voiceRecording: true })).calls.created).toBe(1);
  });
});

/* Covers, with a word in each that nothing else holds. */
const COVER = (word: string) => "```bonsai-spoiler\n" + `Then ${word} comes back.` + "\n```";
const PIECES: ((word: string) => string)[] = [
  COVER,
  (word) => `Hit him from below, ${word}.`,
  (word) => "~~~bonsai-spoiler\n" + `${word} is gone.` + "\n~~~",
  (word) => "```bonsai-spoiler " + `${word} waits there.` + "```",
  (word) => "```bonsai-spoiler\n" + `Hornet and ${word} talk.` + "\n```",
  (word) => `1. Go left.\n2. Meet ${word}.`,
  (word) => `bonsai-spoiler\n${word} was the king.\n` + "```",
  (word) => COVER("someone") + "\n```\n" + `${word} stands in a box that nothing closes.`,
];
/** Fixed "random" numbers, so a failure is the same one the next time. */
function numbers(seed: number): (below: number) => number {
  let at = seed;
  return (below) => {
    at = (at * 48271) % 2147483647;
    return Math.floor(at / 65536) % below;
  };
}

describe("hiding more opens no cover on screen", () => {
  type Hiding = { strategySpoilerMaskingEnabled: boolean; spoilerTier: "open" | "default" | "strict" };
  /* Every move an order can make, with the tier it starts from. */
  const MOVES: [string, Hiding, Hiding][] = [
    ["covers switched on", { strategySpoilerMaskingEnabled: false, spoilerTier: "default" }, { strategySpoilerMaskingEnabled: true, spoilerTier: "default" }],
    ["Default to Hide more", { strategySpoilerMaskingEnabled: true, spoilerTier: "default" }, { strategySpoilerMaskingEnabled: true, spoilerTier: "strict" }],
    ["Hide less to Hide more", { strategySpoilerMaskingEnabled: true, spoilerTier: "open" }, { strategySpoilerMaskingEnabled: true, spoilerTier: "strict" }],
    ["Hide less to Default", { strategySpoilerMaskingEnabled: true, spoilerTier: "open" }, { strategySpoilerMaskingEnabled: true, spoilerTier: "default" }],
  ];

  it.each(MOVES)("%s, and Undo shows only what was in view before", async (_name, from, to) => {
    let covered = 0;
    for (let seed = 1; seed <= 60; seed++) {
      const pick = numbers(seed * 7919);
      const hidden = Array.from({ length: 2 + pick(4) }, (_, i) => `Zorva${seed}x${i}`);
      const answer = ["Watch his hands.", ...hidden.map((word) => PIECES[pick(PIECES.length)](word))].join("\n\n");
      const chat = {
        ...turn("t", ["How do I beat Hornet?", "What happens at the gate?"][pick(2)]),
        answer,
        ...(pick(2) ? { appId: "367520", appName: "Hollow Knight" } : { appId: "548430", appName: "Deep Rock Galactic" }),
      };
      const draw = (hiding: Hiding) => <MainTabChatTranscript {...chatProps(hiding, [chat], "t")} />;
      const view = render(draw(from));
      const seen = () => hidden.filter((word) => view.container.textContent!.includes(word));
      /* The person opens some of the covers. */
      for (const cover of Array.from(view.container.querySelectorAll<HTMLElement>(".bonsai-spoiler-reveal-target button"))) {
        if (pick(2)) act(() => cover.click());
      }
      const before = seen();
      const everSeen = new Set<string>();
      const watch = new MutationObserver(() => seen().forEach((word) => everSeen.add(word)));
      watch.observe(view.container, { childList: true, subtree: true, characterData: true });
      const step = async (hiding: Hiding) => {
        await act(async () => view.rerender(draw(hiding)));
        seen().forEach((word) => everSeen.add(word));
      };
      await step(to);
      if (seen().length < before.length) covered += 1;
      await step(from);
      watch.disconnect();
      expect([...everSeen].filter((word) => !before.includes(word)), `answer ${seed}:\n${answer}`).toEqual([]);
      cleanup();
    }
    expect(covered, "the change really covers something in some of them").toBeGreaterThan(5);
  });
});

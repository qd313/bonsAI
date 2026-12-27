/**
 * Title: A button that asks something while the microphone still listens
 *
 * Purpose: The recording is stopped and read first, and only then does the question go out, for every button under an
 * answer. And the highlight stands on the question box after the press, and still when the question has really gone out:
 * sending takes the page's focus off whatever has it, and with a recording that happens a while after the press.
 *
 * Used for: useVoiceAskWithReadAloud.ts, useVoiceAskInput.ts, and useBonsaiAskOrchestration.ts for the arrow beside a question and a choice.
 *
 * And a suggestion, which only fills the box: it ends the recording too. The words heard used to be written over it, so
 * the suggestion never went out.
 *
 * Does not: Draw the question box. Steam's way onto it is a stand-in registered under its name.
 */
import { useRef, useState } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it } from "vitest";

import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import type { AskOllamaOpts } from "../ask/flow/askOrchestration";
import { resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { fillQuestionBox } from "../ask/flow/questionBox";
import { registerNavFocus, unregisterNavFocus } from "../../shared/dpad/navFocusRegistry";
import { chatProps } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import { useVoiceAskWithReadAloud } from "./useVoiceAskWithReadAloud";

const QUESTION = "how do I beat the Hydra";
const LIVE = "and what about the bos";
const FINAL = "and what about the boss";
const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "The vault" }, { id: "b", label: "The gate" }] };

const screen = {
  box: "",
  type: (_words: string) => {},
  mic: () => {},
  ask: (): unknown => undefined,
  asking: false,
  listening: false,
};

/** Wired as index.tsx wires it: the voice code wraps the Ask, and hands the wrapped one back to the Ask code. */
function Screen() {
  const [box, setBox] = useState("");
  const askAfterVoiceRef = useRef<((question?: string, opts?: AskOllamaOpts) => Promise<void>) | null>(null);
  const [args] = useState(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed" as const,
    setUnifiedInput: setBox,
    unifiedInputPersistenceMode: "no_persist" as const,
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: () => {},
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
    askAfterVoiceRef,
  }));
  const hook = useBonsaiAskOrchestration({ ...args, unifiedInput: box });
  const voice = useVoiceAskWithReadAloud({
    setUnifiedInput: setBox,
    unifiedInput: box,
    microphoneAccess: true,
    isAsking: hook.isAsking,
    uiT: ((key: string) => key) as never,
    onAskOllama: hook.onAskOllama,
  });
  useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture: null, setPicture: () => {} }, true, true);
  askAfterVoiceRef.current = voice.onAskOllamaWithReadAloud;
  Object.assign(screen, { box, type: setBox, mic: voice.onMicInput, ask: voice.onAskOllamaWithReadAloud, asking: hook.isAsking, listening: voice.voiceRecording });
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: hook.isAsking,
          ollamaResponse: hook.ollamaResponse,
          ollamaContext: (hook.ollamaContext ?? {}) as never,
          askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
          lastExchange: hook.lastExchange,
          onAskOllama: voice.onAskOllamaWithReadAloud,
          onRetryLastResponse: hook.onRetryLastResponse,
          strategyGuideBranches: hook.strategyGuideBranches,
          onStrategyBranchPick: hook.onStrategyBranchPick,
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}

const order = () => getRpcCallLog().map((c) => c.method).filter((m) => m === "stop_voice_transcription" || m === "start_background_game_ai");
const sent = () =>
  getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { question: string }).question);
const settle = (ms = 80) => act(() => new Promise<void>((r) => setTimeout(r, ms)));

let page: PanelPage;
beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
});

it.each([
  ["the arrow beside the question", '[aria-label="Retry same prompt"]', QUESTION, true],
  ["the arrow beside the question", '[aria-label="Retry same prompt"]', QUESTION, false],
  ["a choice", "A. The vault", "I'm at: The vault", true],
  ["a choice", "A. The vault", "I'm at: The vault", false],
])("%s (%s asks %s, the page's focus %s): the recording ends first, and the highlight stays on the question box", async (_what, name, asks, focused) => {
  let id = 0;
  let done = false;
  let question = "";
  setRpcHandler("start_background_game_ai", (payload) => {
    done = false;
    question = (payload as { question: string }).question;
    return { accepted: true, status: "pending", request_id: ++id };
  });
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(id === 0 ? {} : done ? { status: "completed", success: true, response: "He rests twice.", strategy_guide_branches: CHOICES } : { status: "pending" }),
    question,
    request_id: id || null,
  }));
  setRpcHandler("start_voice_transcription", () => ({ accepted: true }));
  setRpcHandler("get_voice_transcription_status", () => ({
    status: "recording", recording: true, streaming: true, partial_transcript: LIVE, finalized_transcript: "",
  }));
  let readIt = () => {};
  setRpcHandler("stop_voice_transcription", () => new Promise((r) => (readIt = () => r({
    stopped: true, status: "stopped", recording: false, streaming: false, partial_transcript: "", finalized_transcript: FINAL,
  }))));

  const field = page.doc.body.appendChild(page.doc.createElement("textarea"));
  const holder = { current: { TakeFocus: () => (page.transferTo(field), true) } };
  registerNavFocus("unified-input", holder);
  const { container } = render(<Screen />, { container: page.host });
  act(() => screen.type(QUESTION));
  await act(async () => void screen.ask());
  await waitFor(() => expect(sent()).toHaveLength(1));
  done = true;
  await waitFor(() => expect(screen.asking).toBe(false), { timeout: 8000 });
  act(() => screen.mic());
  await waitFor(() => expect(screen.box).toBe(LIVE));
  expect(screen.listening).toBe(true);

  const find = () =>
    name.startsWith("[")
      ? container.querySelector<HTMLElement>(name)
      : [...container.querySelectorAll("button")].find((b) => b.textContent === name);
  await waitFor(() => expect(find()).toBeTruthy());
  const button = find()!;
  act(() => page.steamMove(button));
  page.setFocused(focused);
  await act(async () => void fireEvent.click(button));
  await settle(150);
  expect(order(), "nothing goes out while the recording is read").toEqual(["start_background_game_ai", "stop_voice_transcription"]);

  await act(async () => readIt());
  await waitFor(() => expect(sent()).toHaveLength(2));
  await settle();
  expect(sent()[1]).toContain(asks);
  expect(screen.box, "what was said stays for the next question").toBe(FINAL);
  expect([page.ring() === field, page.active() === field]).toEqual([true, true]);
  unregisterNavFocus("unified-input", holder);
});

it.each(["recording", "still starting"])("a suggestion tapped with the microphone %s, then more is said, then Ask: the suggestion goes out, and what was said comes back whole", async (when) => {
  const SUGGESTION = "How do I save battery?";
  let heard = LIVE;
  let accepted = () => {};
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => ({
    ...idleBackgroundStatusFixture(),
    ...(sent().length ? { status: "pending", question: SUGGESTION, request_id: 1 } : {}),
  }));
  setRpcHandler("start_voice_transcription", () =>
    when === "recording" ? { accepted: true } : new Promise((r) => (accepted = () => r({ accepted: true }))),
  );
  setRpcHandler("get_voice_transcription_status", () => ({
    status: "recording", recording: true, streaming: true, partial_transcript: heard, finalized_transcript: "",
  }));
  setRpcHandler("stop_voice_transcription", () => ({
    stopped: true, status: "stopped", recording: false, streaming: false, partial_transcript: "", finalized_transcript: FINAL,
  }));
  render(<Screen />, { container: page.host });
  await settle();
  act(() => screen.mic());
  if (when === "recording") await waitFor(() => expect(screen.box).toBe(LIVE));
  await act(async () => fillQuestionBox(screen.type, SUGGESTION));
  heard = `${LIVE} and his dog`;
  await act(async () => accepted());
  await settle(600);
  expect(screen.box).toBe(SUGGESTION);
  expect(screen.listening).toBe(false);
  await act(async () => void screen.ask());
  await waitFor(() => expect(sent()).toHaveLength(1));
  await settle(200);
  expect(sent()).toEqual([SUGGESTION]);
  expect(screen.box).toBe(when === "recording" ? FINAL : "");
});

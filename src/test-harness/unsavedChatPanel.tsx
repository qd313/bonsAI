/**
 * Title: The Ask screen over a back end that cannot save a chat, for tests
 * Purpose: The real Ask hook, the real chat list hook and the real transcript, wired as index.tsx wires them, over
 *          a stand-in back end whose chat calls can be made to fail. A test asks a question, moves the back end's
 *          status along and reads what a person would see.
 * Used for: the tests of plan 118 package 63 (a chat that cannot be saved).
 * Solves: The fault sat between the two hooks, so a test of either alone passed while the Deck lost the answer.
 * Does not: Draw the chat's name, the question box or the tabs. Turn on fake timers: the test does that.
 */
import React, { useEffect, useRef } from "react";
import { act, render, type RenderResult } from "@testing-library/react";
import { toaster } from "@decky/api";
import { vi } from "vitest";

import { chatProps } from "./earlierListTestKit";
import { setRpcHandler } from "./fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "./rpcFixtures";
import type { BackgroundRequestStatus } from "../types/backgroundAsk";
import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../features/ask/flow/useBonsaiAskOrchestration";
import { useChatSlots } from "../features/chats/slots/useChatSlots";
import type { ChatSlot } from "../features/chats/slots/chatSlotsApi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "../features/answer/transcript/MainTabChatTranscript";

/** The back end as a test sets it: what saving does, the saved chats, and the status of the question in hand. */
export const backEnd = {
  /** The error saving a new chat raises, or "" when it works. */
  createError: "",
  /** The error a question's own write into its chat fails with, carried by its status from the start; or "". */
  saveError: "",
  chats: [] as ChatSlot[],
  status: idleBackgroundStatusFixture() as BackgroundRequestStatus,
  /** What the screen sent with its last create and its last question. */
  lastCreate: null as null | Record<string, unknown>,
  lastAsk: null as null | Record<string, unknown>,
  requests: 0,
};

export function savedChat(id: string, turns: ChatSlot["turns"] = []): ChatSlot {
  return { id, label: id, created_at: 1, updated_at: 1, turns };
}

/** A fresh stand-in back end. Call after `resetFakeDeckyRpc()`. */
export function resetUnsavedBackEnd(chats: ChatSlot[] = []): void {
  backEnd.createError = "";
  backEnd.saveError = "";
  backEnd.chats = chats;
  backEnd.status = idleBackgroundStatusFixture() as BackgroundRequestStatus;
  backEnd.lastCreate = null;
  backEnd.lastAsk = null;
  backEnd.requests = 0;

  setRpcHandler("list_chat_slots", () => ({ slots: backEnd.chats.map(({ turns, ...row }) => ({ ...row, turn_count: turns.length })) }));
  setRpcHandler("get_chat_slot", (id) => {
    const slot = backEnd.chats.find((c) => c.id === id);
    return slot ? { ok: true, slot } : { ok: false, error: "Chat not found" };
  });
  setRpcHandler("create_chat_slot", (payload) => {
    backEnd.lastCreate = payload as Record<string, unknown>;
    if (backEnd.createError) throw new Error(backEnd.createError);
    const slot = savedChat(`new-${backEnd.chats.length + 1}`);
    backEnd.chats = [slot, ...backEnd.chats];
    return { ok: true, slot };
  });
  setRpcHandler("get_background_game_ai_status", () => backEnd.status);
  setRpcHandler("start_background_game_ai", (payload) => {
    backEnd.lastAsk = payload as Record<string, unknown>;
    if (backEnd.status.status === "pending") return { accepted: false, status: "busy", request_id: backEnd.requests, response: "A request is already in progress." };
    backEnd.requests += 1;
    const asked = payload as { question: string; chat_slot_id?: string };
    backEnd.status = {
      ...idleBackgroundStatusFixture(),
      status: "pending",
      request_id: backEnd.requests,
      question: asked.question,
      chat_slot_id: asked.chat_slot_id ?? null,
      response: "Thinking...",
      ...(backEnd.saveError && { save_error: backEnd.saveError }),
    } as BackgroundRequestStatus;
    return { accepted: true, status: "pending", request_id: backEnd.requests, app_id: "", app_context: "none" };
  });
}

/** The answer so far, while it is written. */
export function writing(words: string, extra: Partial<BackgroundRequestStatus> = {}): void {
  backEnd.status = { ...backEnd.status, status: "pending", streaming: true, partial_response: words, ...extra };
}

/** The answer is done. */
export function finished(answer: string, extra: Partial<BackgroundRequestStatus> = {}): void {
  backEnd.status = { ...backEnd.status, status: "completed", success: true, streaming: false, partial_response: null, response: answer, ...extra };
}

export async function pass(ms = 600): Promise<void> {
  for (let done = 0; done < ms; done += 50) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
  }
}

export type AskPanel = {
  view: RenderResult;
  ask: () => ReturnType<typeof useBonsaiAskOrchestration>;
  chats: () => ReturnType<typeof useChatSlots>;
  openChat: () => string | null;
  /** Type and send one question. */
  send: (question: string) => Promise<void>;
  /** The words a person can see on the Ask screen. */
  words: () => string;
};

const fixed = {
  desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: "speed", unifiedInput: "",
  setUnifiedInput: vi.fn(), unifiedInputPersistenceMode: "no_persist", effectiveOllamaPcIp: "127.0.0.1:11434", selectedAttachment: null,
  setSelectedAttachment: vi.fn(), syncSettingsFromDisk: vi.fn(async () => undefined), unifiedInputFieldLayerRef: { current: null },
  unifiedInputHostRef: { current: null }, setNavigationMessage: vi.fn(), saveIp: vi.fn(), useLocalKnowledgeBase: false,
};

/** Draws the panel. Draw it again after `view.unmount()` for a panel closed and opened: module memory stays. */
export async function openAskPanel(open: string | null = null): Promise<AskPanel> {
  let ask!: ReturnType<typeof useBonsaiAskOrchestration>;
  let chats!: ReturnType<typeof useChatSlots>;
  const pointer = { current: open };

  function Panel() {
    const activeSlotIdRef = useRef(pointer.current);
    pointer.current = activeSlotIdRef.current;
    const reloadRef = useRef<() => Promise<void>>(async () => undefined);
    const ensureRef = useRef<((q: string) => Promise<string | null>) | null>(null);
    ask = useBonsaiAskOrchestration({
      ...fixed,
      activeSlotIdRef,
      ensureActiveSlotForAsk: (q: string) => ensureRef.current?.(q) ?? Promise.resolve(null),
      onSlotTurnsChanged: () => void reloadRef.current(),
    } as unknown as UseBonsaiAskOrchestrationArgs);
    chats = useChatSlots({
      activeSlotIdRef,
      initialActiveSlotId: activeSlotIdRef.current,
      setAskThreadCollapsed: ask.setAskThreadCollapsed,
      setAskThreadDisplayQuestion: ask.setAskThreadDisplayQuestion,
      setExpandedTurnKey: ask.setExpandedTurnKey,
      resetLiveAskPresentation: ask.resetLiveAskPresentation,
      restoreLastExchange: ask.restoreLastExchangeFromSavedChat,
      isAskInFlight: () => ask.isAsking,
    });
    reloadRef.current = chats.reloadActiveSlotTranscript;
    ensureRef.current = chats.ensureActiveSlotForAsk;
    useEffect(() => {
      pointer.current = activeSlotIdRef.current;
    });
    /* The panel coming back to the chat it remembers, as useSessionRestoreAfterRemount does. */
    useEffect(() => {
      if (activeSlotIdRef.current) void chats.restoreRememberedSlot(activeSlotIdRef.current);
    }, []);
    const props: MainTabChatTranscriptProps = {
      ...chatProps({}, ask.askThreadCollapsed, ask.expandedTurnKey),
      strategySpoilerMaskingEnabled: true,
      askMode: "speed",
      isAsking: ask.isAsking,
      ollamaContext: ask.ollamaContext,
      ollamaResponse: ask.ollamaResponse,
      askThreadDisplayQuestion: ask.askThreadDisplayQuestion,
      lastExchange: ask.lastExchange,
      lastRequestId: ask.lastRequestId,
      transparencySnapshot: ask.lastTransparency,
      askStopped: ask.askStopped,
      isStreamingPreview: ask.isStreamingPreview || ask.isStreamSettling,
      streamDisplayText: ask.streamDisplayText,
      liveThinking: { summary: ask.thinkingSummary, reasoning: ask.liveReasoning, kbAttachedNotes: ask.kbAttachedNotes },
      activeChatSlotId: chats.activeSlotId,
    } as unknown as MainTabChatTranscriptProps;
    return <MainTabChatTranscript {...props} />;
  }

  const view = render(<Panel />);
  await pass(200);
  return {
    view,
    ask: () => ask,
    chats: () => chats,
    openChat: () => chats.activeSlotId,
    send: async (question) => {
      await act(async () => {
        void ask.onAskOllama(question);
      });
      await pass();
    },
    words: () => view.container.textContent ?? "",
  };
}

/** Every pop-up about saving so far (not "Reply ready"), each as its title and the words of its body. */
export function popUpWords(): { title: string; body: string }[] {
  const aboutSaving = (call: unknown[]) => String((call[0] as { title?: unknown }).title).match(/could not be saved|not saved/i) !== null;
  return vi.mocked(toaster.toast).mock.calls.filter(aboutSaving).map((call) => {
    const data = call[0] as { title?: React.ReactNode; body?: React.ReactNode };
    const text = (node: React.ReactNode): string => {
      const drawn = render(<>{node}</>);
      const words = Array.from(drawn.container.childNodes).map((n) => n.textContent ?? "").join(" ");
      drawn.unmount();
      return words.trim();
    };
    return { title: text(data.title), body: text(data.body) };
  });
}

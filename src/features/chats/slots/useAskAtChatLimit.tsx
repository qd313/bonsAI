/**
 * Title: Ask with ten chats saved and none open: pick a chat to delete first
 *
 * Purpose: The gate at the front of every question. With no chat open and ten chats already saved, the
 * plugin cannot make a chat for the question, so instead of quietly filing it in the newest chat it opens
 * the same list the + button opens at ten chats ("You have 10 chats", useStartNewChat.tsx). Picking a chat
 * opens the usual Delete chat? box; Delete removes it and shows the empty new chat, and the held question then
 * makes the chat as it is sent, as every first question does. Nothing is saved before that. Cancel and B, in
 * the list or the box, send nothing and leave the question in the box.
 *
 * Used for: index.tsx, which hands the returned `holdAskAtChatLimit` to the Ask code (onAskOllama's first
 * step) through a ref. Every way to ask goes through it: the Ask button, the keyboard's Enter, voice, a
 * retry, a suggestion chip, and the low-memory warning's "Ask anyway".
 *
 * Solves: Filing the question in the newest chat with a notice ("Ten chats are saved") is only the safety
 * net, because the Ask path cannot stop to ask once it is under way. This gate runs before the question
 * box is cleared and before the spinner starts, so it can.
 *
 * Does not: Delete or save anything by itself, or reach the back end. The list and the boxes are
 * useStartNewChat's own, so the + button and this gate cannot drift apart. The question is carried by
 * heldAsk.ts, which survives the screen being rebuilt as the boxes close.
 *
 * Gotchas: The ring goes back to the chat's name in Decky's title bar (the same place the + button's boxes
 * return it), because the question box is rebuilt when the boxes close and cannot register itself in time.
 * If the screen's chat list is a moment stale, the gate lets the question through and
 * `ensureActiveSlotForAsk` (useChatSlots.ts) is still the safety net: the back end refuses the eleventh
 * chat and the question goes into the newest chat with a notice.
 */
import { useCallback, useEffect, useMemo, useRef } from "react";

import { chatNameElement, returnRingToChatName } from "../title/chatNameNav";
import type { ChatSlotSummary } from "./chatSlotsApi";
import { MAX_CHAT_SLOTS } from "./chatSlotLimit";
import { holdAsk, noteHeldAskBoxClosed, noteHeldAskRoomMade, registerLiveAsk, type HeldAskOptions } from "./heldAsk";
import { useStartNewChat } from "./useStartNewChat";

export type UseAskAtChatLimitArgs = {
  /** Every saved chat, newest first (useChatSlots' list). */
  summaries: ReadonlyArray<Pick<ChatSlotSummary, "id" | "label" | "updated_at">>;
  /** The open chat's pointer; null when no chat is open. */
  activeSlotIdRef: { readonly current: string | null };
  /** useChatSlots' `openNewChat`: shows the empty new chat and saves nothing. The first question saves it. */
  openNewChat: () => Promise<unknown>;
  deleteSlot: (slotId: string) => Promise<boolean>;
  /** The Ask code's `onAskOllama`: sends the held question once there is room for its chat. */
  ask: (question: string, opts?: HeldAskOptions) => unknown;
  onBeforeNestedDeckyModal?: () => void;
  onCompleteNestedDeckyModalClose?: (close: () => void) => void;
};

/**
 * In: the chat list, the open chat's pointer, the new-chat and delete calls, and the Ask call.
 * Out: `holdAskAtChatLimit(question, opts)`, true when it opened the list and the Ask must stop, false
 * when the Ask goes on as usual (a chat is open, or fewer than ten are saved).
 */
export function useAskAtChatLimit({
  summaries,
  activeSlotIdRef,
  openNewChat,
  deleteSlot,
  ask,
  onBeforeNestedDeckyModal,
  onCompleteNestedDeckyModalClose,
}: UseAskAtChatLimitArgs): (question: string, opts?: HeldAskOptions) => boolean {
  const askRef = useRef(ask);
  askRef.current = ask;
  const countRef = useRef(summaries.length);
  countRef.current = summaries.length;
  useEffect(
    () =>
      registerLiveAsk({
        ask: (question, opts) => askRef.current(question, opts),
        /* The new chat is showing and this screen's list has room: the question makes its chat. */
        ready: () => activeSlotIdRef.current === null && countRef.current < MAX_CHAT_SLOTS,
      }),
    [activeSlotIdRef],
  );

  const chats = useMemo(
    () => summaries.map((row) => ({ id: row.id, label: row.label, updatedAt: row.updated_at })),
    [summaries],
  );
  const showNewChat = useCallback(async () => {
    await openNewChat();
    noteHeldAskRoomMade();
  }, [openNewChat]);
  const closeBox = useCallback(
    (close: () => void) => {
      if (onCompleteNestedDeckyModalClose) onCompleteNestedDeckyModalClose(close);
      else close();
      noteHeldAskBoxClosed();
    },
    [onCompleteNestedDeckyModalClose],
  );
  const startNewChat = useStartNewChat({
    chats,
    createSlot: showNewChat,
    deleteSlot,
    onBeforeNestedDeckyModal,
    onCompleteNestedDeckyModalClose: closeBox,
  });

  return useCallback(
    (question: string, opts?: HeldAskOptions) => {
      if (activeSlotIdRef.current !== null || summaries.length < MAX_CHAT_SLOTS) return false;
      holdAsk(question, opts);
      startNewChat(chatNameElement(), returnRingToChatName);
      return true;
    },
    [activeSlotIdRef, startNewChat, summaries.length],
  );
}

/**
 * Title: The nav target of the place at the end of the chat
 *
 * Purpose: Registers one Steam nav target, "chat-perm-hint-troubleshoot" (the name of a note that stood there before),
 * for as long as the transcript is drawn. It answers with the node of the card that stands there (ChatEndSlot.tsx).
 *
 * Used for: MainTabChatTranscript.tsx, which hands the holder to ChatEndSlot.
 *
 * Solves: Registered all the time and not only while a card shows: `takeNavFocus` takes an empty holder for "not
 * available" (navFocusRegistry.ts), so every chain that passes the place goes on past it.
 *
 * Does not: Draw anything, or decide what stands there.
 *
 * Caution: Call it from the same spot in MainTabChatTranscript on every render: React matches hooks by the order they
 * run in, and tests/test_ask_hook_order.py's `hook_sequence` pins that position.
 */
import { useEffect, useRef, type MutableRefObject } from "react";
import { registerNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

/** Set by ChatEndSlot while a card stands there: where the highlight enters that card. */
export type ChatEndCardNode = MutableRefObject<(() => NavRefHolder["current"]) | null>;

export function useChatEndCardNode(): ChatEndCardNode {
  const chatEndCardNode: ChatEndCardNode = useRef(null);
  useEffect(() => {
    const place: NavRefHolder = {
      get current() {
        return chatEndCardNode.current?.() ?? null;
      },
    };
    registerNavFocus("chat-perm-hint-troubleshoot", place);
    return () => unregisterNavFocus("chat-perm-hint-troubleshoot", place);
  }, []);
  return chatEndCardNode;
}

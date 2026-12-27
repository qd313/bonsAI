/**
 * Title: The nav target of the place at the end of the chat
 *
 * Purpose: Registers two Steam nav targets for as long as the transcript is drawn: "chat-perm-hint-troubleshoot" (the
 * name of a note that stood there before), the way in from above, and "chat-end-card-from-below". Both answer with the
 * node of the card that stands there (ChatEndSlot.tsx), each with the button the highlight enters on from that side.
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

/** Set by ChatEndSlot while a card stands there: where the highlight enters that card, from above or from below. */
export type ChatEndCardNode = MutableRefObject<((fromBelow: boolean) => NavRefHolder["current"]) | null>;

export function useChatEndCardNode(): ChatEndCardNode {
  const chatEndCardNode: ChatEndCardNode = useRef(null);
  useEffect(() => {
    const enteredFrom = (below: boolean): NavRefHolder => ({
      get current() {
        return chatEndCardNode.current?.(below) ?? null;
      },
    });
    const [above, below] = [enteredFrom(false), enteredFrom(true)];
    registerNavFocus("chat-perm-hint-troubleshoot", above);
    registerNavFocus("chat-end-card-from-below", below);
    return () => {
      unregisterNavFocus("chat-perm-hint-troubleshoot", above);
      unregisterNavFocus("chat-end-card-from-below", below);
    };
  }, []);
  return chatEndCardNode;
}

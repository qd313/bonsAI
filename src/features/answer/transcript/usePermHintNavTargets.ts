/**
 * Title: Nav targets for the place at the end of the chat: the permission-hint row, or a card
 * Purpose: Register one Steam nav target for that place, for the lifetime of the transcript component. It answers with
 * the card's node while a card stands there (ChatEndSlot.tsx), else with the troubleshooting hint's own wrapping
 * Focusable.
 * Used for: MainTabChatTranscript.tsx — see `focusChatPermissionHintRow`'s own comment
 * (chatTranscriptNavHelpers.ts) for why the row registers its wrapping Focusable and not a button
 * handle.
 * Solves: Registered for the lifetime of the component rather than only while a row is actually
 * rendered: `takeNavFocus` already treats an unpopulated or stale holder as "not available"
 * (navFocusRegistry.ts), which is exactly the state a conditionally-unmounted row leaves behind,
 * so there is nothing to additionally guard here.
 * Does not: Draw the row, or decide when it is shown — the transcript still does both.
 * Caution: Call it from the same spot in MainTabChatTranscript on every render: React matches hooks by
 * the order they run in, and tests/test_ask_hook_order.py's `hook_sequence` pins that position.
 */
import { useEffect, useRef, type MutableRefObject } from "react";
import { registerNavFocus, unregisterNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

export interface PermHintNavTargets {
  troubleshootHintNavRef: MutableRefObject<NavRefHolder["current"]>;
  /** Set by ChatEndSlot while a card stands in the hint's place: where the ring enters that card. */
  chatEndCardNode: MutableRefObject<(() => NavRefHolder["current"]) | null>;
  /** The troubleshooting hint's two buttons, [Open Permissions, Dismiss], for its Left/Right. */
  troubleshootHintButtonEls: MutableRefObject<(HTMLElement | null)[]>;
  /** Stable ref callbacks filling `troubleshootHintButtonEls`, one per button. */
  troubleshootHintButtonRefs: ((el: HTMLElement | null) => void)[];
}

/**
 * Every hook below must keep its position. React matches hooks by the order they run in.
 */
export function usePermHintNavTargets(): PermHintNavTargets {
  const troubleshootHintNavRef = useRef<NavRefHolder["current"]>(null);
  const chatEndCardNode = useRef<(() => NavRefHolder["current"]) | null>(null);
  useEffect(() => {
    const place: NavRefHolder = {
      get current() {
        const cardNode = chatEndCardNode.current;
        return cardNode ? cardNode() : troubleshootHintNavRef.current;
      },
    };
    registerNavFocus("chat-perm-hint-troubleshoot", place);
    return () => unregisterNavFocus("chat-perm-hint-troubleshoot", place);
  }, []);

  const troubleshootHintButtonEls = useRef<(HTMLElement | null)[]>([null, null]);
  const troubleshootHintButtonRefs = useRef(
    [0, 1].map((i) => (el: HTMLElement | null) => {
      troubleshootHintButtonEls.current[i] = el;
    }),
  ).current;

  return { troubleshootHintNavRef, chatEndCardNode, troubleshootHintButtonEls, troubleshootHintButtonRefs };
}

/**
 * Title: The chat list, kept while a box closes
 *
 * Purpose: Closing one of Steam's boxes throws bonsAI's screen away and builds a new one, which knows no chats
 * until the back end has read them again. On the Deck that took nearly two seconds, and all that time the
 * chat's name was not drawn, so the highlight had nothing to go back to. This file holds the last list that was
 * read, and hands it to the new screen for its first drawing.
 *
 * Used for: useChatSlots.ts, which keeps every list it reads here and starts from it after a box.
 * applyBackgroundStatus.ts asks it, with a new chat open, whether an answer's chat is still a saved one.
 *
 * Solves: The chat's name is there at once after Rename chat and Delete chat, and the highlight with it. A rename
 * or a delete reads the list again before its box closes, so the kept copy already has the new name.
 *
 * Does not: Replace the read. The new screen still reads the list, and what it reads wins. Nor does it serve an
 * ordinary opening of the panel: only a screen that comes back behind a box (a session note is waiting) gets it,
 * because then the list is as old as the box and no older.
 */
import { peekBonsaiSessionPendingRestore } from "../../plugin-shell/bonsaiSessionSurvival";
import type { ChatSlotSummary } from "./chatSlotsApi";

let kept: ChatSlotSummary[] = [];

/** A list just read from the back end. */
export function keepChatList(rows: ChatSlotSummary[]): void {
  kept = rows;
}

/** Whether this chat was in the last list read: false for a deleted one, and before any list was read. */
export function isListedChat(slotId: string): boolean {
  return kept.some((row) => row.id === slotId);
}

/** The list a new screen starts with: the kept one behind a box, else none. */
export function chatListToStartWith(): ChatSlotSummary[] {
  return peekBonsaiSessionPendingRestore() ? kept : [];
}

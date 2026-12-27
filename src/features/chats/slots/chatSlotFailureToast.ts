/**
 * Title: The toast for a chat change that did not happen
 *
 * Purpose: One place for the words a person sees when the back end refused (or the call threw on) a
 * chat's delete, rename or opening, so every place that asks for them says it the same way.
 *
 * Used for: useChatSlotDeleteConfirm.tsx (Delete chat), useChatSlotRenameModal.tsx (Rename chat) and
 * useChatSlots.ts (opening a chat, and a rename from the title offer).
 *
 * Solves: Both boxes closed as if all went well, the chat still there or still under its old name, with
 * nothing said. The toast is the only sign that the press did not take. When there is a real error, it is
 * the pop-up's body under the plain title (shared/failureToast.ts).
 *
 * Does not: close a box, retry the change, or decide whether it failed; the caller does that.
 */
import { toaster } from "@decky/api";

import { toastFailure } from "../../../shared/failureToast";

const WORDS = {
  delete: { title: "Chat not deleted", body: "The chat could not be deleted. It is still in your list." },
  rename: { title: "Chat not renamed", body: "The chat could not be renamed. It keeps its old name." },
} as const;

/** Tell the person that this chat change did not happen; `failure` is what was thrown, when anything was. */
export function toastChatChangeFailed(what: keyof typeof WORDS, failure?: unknown): void {
  if (failure) toastFailure(WORDS[what].title, failure, 4000);
  else toaster.toast({ ...WORDS[what], duration: 4000 });
}

/**
 * A picked chat that could not be read. The real error is the body when there is one (the screen itself shows
 * where the person is); with none, the words say where they are.
 */
export function toastChatNotOpened(failure: unknown, wasNewChat: boolean, leavingId: string | null): void {
  const title = "Could not open that chat";
  if (failure) return toastFailure(title, failure, 4000);
  const body = wasNewChat
    ? "You are still on a new chat."
    : leavingId
      ? "You are back in the chat you were in."
      : "Try again in a moment.";
  toaster.toast({ title, body, duration: 4000 });
}

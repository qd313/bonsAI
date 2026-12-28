/**
 * Title: The "Delete chat?" box, opened
 *
 * Purpose: Opens the delete box (ChatSlotDeleteModal.tsx: Delete on the left and Cancel on the right, the ring on Cancel, so an A pressed by habit keeps
 * the chat, and B keeps it too) for one chat, deletes the chat only on Delete, and closes the box through
 * the plugin's own close path so the tab comes back and the ring returns to whatever control registered
 * itself to receive it.
 *
 * Used for: the chats menu's Delete chat (ChatsMenu.tsx), and the "Chats are full" picker's second step
 * (useStartNewChat.tsx), which asks for the new chat to be made right after the delete.
 *
 * Solves: The open-and-close wiring for the delete box lives here once, so the chats menu and the picker
 * open it the same way.
 *
 * Does not: Delete anything until Delete is pressed. Never makes a chat unless a caller asked for one
 * through `replaceWith`, and then only after the delete succeeded. Never closes the box before the delete
 * (and that new chat) is done. Says so in a toast when the delete did not happen. Does not move the ring itself; the box-return
 * registry (modalReturnFocusRegistry.ts) does, under the "chat-slot-rename" id that the rename box shares.
 */
import { useCallback } from "react";
import { showModal } from "@decky/ui";

import { ChatSlotDeleteModal } from "./ChatSlotDeleteModal";
import { onceThePanelIsBack } from "../../../shared/onceThePanelIsBack";
import { toastChatChangeFailed } from "./chatSlotFailureToast";
import {
  rememberModalReturnFocus,
  registerModalReturnFocusOwner,
  type ModalReturnTransfer,
} from "../../../shared/dpad/modalReturnFocusRegistry";

/** What the picker adds to the plain box. */
export type DeleteConfirmOptions = {
  /** Run once, only after the chat was deleted: starts the new chat. The box stays open until it is done. */
  replaceWith?: () => Promise<unknown>;
  /** Closed together with the box, whichever button closes it (the picker the box was opened over). */
  alsoClose?: () => void;
};

export type UseChatSlotDeleteConfirmArgs = {
  onBeforeNestedDeckyModal?: () => void;
  onCompleteNestedDeckyModalClose?: (close: () => void) => void;
  onDeleteSlot: (slotId: string) => Promise<boolean>;
};

/**
 * In: the two box callbacks and the delete call. Out: `openDeleteConfirm(slotId, label, returnFocusEl,
 * returnTransfer)`, which opens the box for that chat; `returnFocusEl` is where the ring goes when the box
 * closes, and `returnTransfer` is Steam's transfer onto it when it sits outside the plugin's own box.
 */
export function useChatSlotDeleteConfirm({
  onBeforeNestedDeckyModal,
  onCompleteNestedDeckyModalClose,
  onDeleteSlot,
}: UseChatSlotDeleteConfirmArgs) {
  return useCallback(
    (
      slotId: string,
      label: string,
      returnFocusEl: HTMLElement | null,
      returnTransfer?: ModalReturnTransfer,
      options?: DeleteConfirmOptions,
    ) => {
      onBeforeNestedDeckyModal?.();
      rememberModalReturnFocus("chat-slot-rename");
      if (returnFocusEl) registerModalReturnFocusOwner("chat-slot-rename", returnFocusEl, returnTransfer);
      /*
        Two buttons, Delete on the left and Cancel on the right: the box starts the ring on Cancel, so an A pressed
        by habit keeps the chat, and B keeps it too. See ChatSlotDeleteModal.
      */
      const finish = () => {
        onCompleteNestedDeckyModalClose?.(() => {
          handle.Close();
          options?.alsoClose?.();
        });
      };
      const handle = showModal(
        <ChatSlotDeleteModal
          label={label}
          onKeep={finish}
          onDelete={() => {
            /*
              The box stays up until the delete is done (and the new chat made, when the picker asked
              for one). Closing it first rebuilt the plugin while the delete was still on its way: the
              rebuilt screen asked for the chat being deleted, and came back on a chat that was gone
              (no name row, its words on screen, the ring on the tab bar). Done first, the open chat
              is already the next one when the box closes (useChatSlots' deleteSlot, which also
              corrects the session note the rebuild reads).
            */
            void (async () => {
              let deleted = false;
              let failure: unknown;
              try {
                deleted = await onDeleteSlot(slotId);
              } catch (e) {
                failure = e;
              }
              try {
                if (deleted) {
                  /*
                    New chat at ten chats: making the new chat the open one corrects the same note
                    (bonsaiSessionSurvival.ts, patchPendingSessionActiveSlot), so the rebuild comes
                    back on it, with no wait for the screen to draw it.
                  */
                  await options?.replaceWith?.();
                } else {
                  // The box still closes, and once the panel is back the person is told the chat is still there.
                  onceThePanelIsBack(() => toastChatChangeFailed("delete", failure));
                }
              } catch {
                // The delete worked and only the new chat failed, so this is not a failed delete: no delete toast. The box closes either way.
              } finally {
                finish();
              }
            })();
          }}
        />,
      );
    },
    [onBeforeNestedDeckyModal, onCompleteNestedDeckyModalClose, onDeleteSlot],
  );
}

/**
 * Title: "Save this answer to the Desktop" popup
 *
 * Purpose: Opens the confirm popup for saving the last question and answer
 * to a text file on the Steam Deck's own Desktop, and does the actual save
 * once a person confirms a file name.
 *
 * Used for: The Main tab's "save this exchange" action.
 *
 * Solves: If the plugin has not been allowed to write files, asks there and
 * then (AllowSaveBox.tsx) and opens the save box after Allow. Under the Kids
 * lock it shows a message and a shortcut to the switch instead.
 *
 * Does not: Save the whole chat. It saves one question and answer: this
 * session's newest, or, for an older chat with nothing asked yet this
 * session, the newest loaded turn that has an answer (desktopNoteExchangeFor).
 */
import { useCallback } from "react";
import { showModal } from "@decky/ui";
import { toaster } from "@decky/api";

import { AllowSaveBox } from "./AllowSaveBox";
import { DesktopNoteSaveModal } from "./DesktopNoteSaveModal";
import { PermissionDenyAction } from "../permissions/PermissionDenyAction";
import { BonsaiModalScope } from "../../shared/BonsaiModalScope";
import { kidsLocked } from "../permissions/pressedAllow";
import { permissionBridge } from "../permissions/savePermission";
import { callDeckyWithTimeout } from "../../shared/deckyCall";
import { desktopNoteAnswer } from "./desktopNoteAnswer";
import { checklistIsFromElsewhere } from "../strategy/strategyChecklist";
import type { StrategyChecklistState } from "../../types/bonsaiUi";
import type { BonsaiCapabilityKey } from "../permissions/permissionDeepLink";
import { toastFailure } from "../../shared/failureToast";
import { onceThePanelIsBack } from "../../shared/onceThePanelIsBack";

type AppendDesktopNoteResult = {
  success: boolean;
  path?: string;
  error?: string;
  /** Why the file could not be written, in the error's own words, with no path. */
  real_error?: string;
};

/** Only the fields the note needs, so the hook does not depend on the Ask slice's shape. */
type DesktopNoteExchange = {
  question: string;
  answer: string;
};

/**
 * In: this session's newest question and answer (or null), and the chat's turns as loaded from its
 * file, oldest first.
 * Out: the one question and answer the Desktop note saves, or null when the chat has no answer at
 * all (an empty chat) -- the chats menu's Save to Desktop note is greyed out when this is null.
 * It is not this session's answer alone: an older saved chat (the Deck's "Hades" chat, every answer
 * from earlier sessions) still has an answer to save.
 */
export function desktopNoteExchangeFor(
  lastExchange: DesktopNoteExchange | null,
  loadedTurns: readonly DesktopNoteExchange[],
): DesktopNoteExchange | null {
  if (lastExchange) return { question: lastExchange.question, answer: lastExchange.answer };
  for (let i = loadedTurns.length - 1; i >= 0; i--) {
    const turn = loadedTurns[i]!;
    if (turn.answer.trim()) return { question: turn.question, answer: turn.answer };
  }
  return null;
}

/** One shared empty list, so a caller that passes no turns does not remake the opener each render. */
const NO_TURNS: readonly DesktopNoteExchange[] = [];

export type UseDesktopNoteSaveModalArgs = {
  /** `filesystem_write` capability; without it the action asks first. */
  filesystemWrite: boolean;
  /** Most recent question/answer pair from this session, or null. */
  lastExchange: DesktopNoteExchange | null;
  /** The chat's turns as loaded from its file, oldest first; the fallback when `lastExchange` is null. */
  loadedTurns?: readonly DesktopNoteExchange[];
  /** The checklist on hand: what a checklist-only answer is saved as, unless another chat than the open one left it. */
  strategyChecklist?: StrategyChecklistState | null;
  activeSlotId?: string | null;
  jumpToPermission: (capability: BonsaiCapabilityKey) => void;
  currentTab: string;
  finalizeShowModalAndRestoreActiveTab: (close: () => void) => void;
  returnTabRef: React.MutableRefObject<string>;
};

/**
 * In: the filesystem-write permission flag, the last question/answer to
 * save, and the tab-restore plumbing every popup uses.
 * Out: one function that opens the popup. Nothing until it is called.
 * Can go wrong: called with no exchange to save (`lastExchange` is null),
 * it does nothing at all — not even open a popup — so a caller has to
 * make sure the save button is not shown in that state to begin with.
 */
export function useDesktopNoteSaveModal({
  filesystemWrite,
  lastExchange,
  loadedTurns = NO_TURNS,
  strategyChecklist = null,
  activeSlotId = null,
  jumpToPermission,
  currentTab,
  finalizeShowModalAndRestoreActiveTab,
  returnTabRef,
}: UseDesktopNoteSaveModalArgs): () => void {
  const ownChecklist = strategyChecklist && !checklistIsFromElsewhere(strategyChecklist, activeSlotId) ? strategyChecklist : null;
  /* The box that saves one question and answer. It asks nothing about permissions: by the time it opens saving is
     allowed, though the render that made this function may still read it as off. */
  const openNoteBox = useCallback(
    (ex: DesktopNoteExchange) => {
      // Deliberately does not call captureSessionBeforeModal(), matching the behavior this was
      // extracted from. The other showModal openers do capture first; whether this one should
      // is tracked separately rather than changed inside a behavior-preserving move.
      returnTabRef.current = currentTab;
      const handle = showModal(
        <DesktopNoteSaveModal
          strDescriptionPrefix={
            "This appends to a file on your Steam Deck Desktop (not the PC running Ollama).\n\n" +
            "Folder: Desktop/bonsAI_logs/\n" +
            "Existing notes are never replaced. New entries are appended with a timestamp.\n\n" +
            "Proceed only if you want this question and answer saved there."
          }
          defaultStem="bonsai-debug"
          onCancel={() => finalizeShowModalAndRestoreActiveTab(() => handle.Close())}
          onConfirm={async (stem) => {
            if (!stem) {
              toaster.toast({ title: "Note name required", body: "Enter a name for the note file.", duration: 3200 });
              return;
            }
            try {
              const result = await callDeckyWithTimeout<
                [{ stem: string; question: string; response: string }],
                AppendDesktopNoteResult
              >("append_desktop_debug_note", [{ stem, question: ex.question, response: desktopNoteAnswer(ex.answer, ownChecklist) }]);
              if (result.success) {
                onceThePanelIsBack(() => toaster.toast({ title: "Note saved", body: result.path ?? "Saved.", duration: 3800 }));
                finalizeShowModalAndRestoreActiveTab(() => handle.Close());
              } else {
                if (result.real_error) toastFailure("The note was not saved", result.real_error);
                else toaster.toast({ title: "The note was not saved", body: result.error ?? "Unknown error.", duration: 5000 });
              }
            } catch (e: unknown) {
              toastFailure("The note was not saved", e);
            }
          }}
        />,
      );
    },
    [ownChecklist, currentTab, finalizeShowModalAndRestoreActiveTab, returnTabRef],
  );

  return useCallback(() => {
    if (!filesystemWrite && kidsLocked()) {
      returnTabRef.current = currentTab;
      const handle = showModal(
        /* The wrapper carries the white frame's rule out to the popup: the gray button hides Steam's own. */
        <BonsaiModalScope>
          <div style={{ padding: 16, maxWidth: 420 }}>
            <PermissionDenyAction
              capability="filesystem_write"
              message="Enable Save files to Desktop in Settings, under Permissions, to save notes to Desktop."
              onJump={(capability) => {
                jumpToPermission(capability);
                finalizeShowModalAndRestoreActiveTab(() => handle.Close());
              }}
            />
          </div>
        </BonsaiModalScope>,
      );
      return;
    }
    const ex = desktopNoteExchangeFor(lastExchange, loadedTurns);
    if (!ex) {
      return;
    }
    if (filesystemWrite) {
      openNoteBox(ex);
      return;
    }
    returnTabRef.current = currentTab;
    /* The panel goes away under a Steam box: note what it holds, so the yes is still there when it comes back. */
    permissionBridge()?.onBeforeDeckyModal();
    const handle = showModal(
      <AllowSaveBox
        onAllowed={() => {
          handle.Close();
          openNoteBox(ex);
        }}
        onClose={() => finalizeShowModalAndRestoreActiveTab(() => handle.Close())}
      />,
    );
  }, [
    lastExchange,
    loadedTurns,
    filesystemWrite,
    openNoteBox,
    jumpToPermission,
    currentTab,
    finalizeShowModalAndRestoreActiveTab,
    returnTabRef,
  ]);
}

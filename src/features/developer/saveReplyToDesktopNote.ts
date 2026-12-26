/**
 * Title: Save one finished answer to the desktop debug note
 *
 * Purpose: Appends one finished answer to the desktop debug note and remembers it was saved.
 *
 * Used for: the Ask hook (useBonsaiAskOrchestration), in builds with "desktop debug note autosave"
 * and "filesystem write" both on.
 *
 * Solves: the answer counts as saved only when the back end reports success, so a failed write is
 * tried again the next time that answer is painted.
 *
 * Does not: decide whether to save. The caller checks the two switches and whether the answer was
 * already saved.
 */
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import { markResponseAutosaved } from "../user-notes/desktopChatAutosave";
import { desktopNoteAnswer } from "../user-notes/desktopNoteAnswer";
import type { StrategyChecklistPayload } from "../../types/bonsaiUi";
import type { AppendDesktopChatEventPayload, AppendDesktopNoteResult } from "../../types/backgroundAsk";

/** `checklist`: the answer's own steps, when it came with some; a checklist-only answer is saved as them. */
export function saveReplyToDesktopNote(rid: number, answer: string, question: string, checklist?: StrategyChecklistPayload | null): void {
  const steps = checklist ? { ...checklist, checkedIds: [] } : null;
  void callDeckyWithTimeout<[AppendDesktopChatEventPayload], AppendDesktopNoteResult>(
    "append_desktop_chat_event",
    [{ event: "response", response_text: desktopNoteAnswer(answer, steps), question }],
    DECKY_RPC_TIMEOUT_MS,
  )
    .then((result) => {
      if (result.success) markResponseAutosaved(rid);
    })
    .catch(() => {});
}

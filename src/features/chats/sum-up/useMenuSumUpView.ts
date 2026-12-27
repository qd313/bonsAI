/**
 * Title: The chats menu's Sum up button, from the press to "Summed up"
 *
 * Purpose: The menu stays open after "Sum up this chat" (board 25, tab 9, B), so the button itself says how it goes:
 *   "Summing up", then "Summing up · 3 s", then "Summed up". The chat behind the menu does not move.
 *
 * Used for: ChatsMenu.tsx.
 *
 * Solves: The chat's own line that says it is working stands at the chat's end, out of sight after a long answer.
 *
 * Does not: Start or time the summary (useChatSumUpJob.ts), or change the Session tab's button (sumUpButtonView).
 *   "Summed up" is only for someone who saw it working with this menu open; a menu opened later reads as before.
 */
import { useRef } from "react";

import { REASON_ALREADY_SUMMED, sumUpButtonView, type ChatSumUpState, type SumUpButtonView } from "./chatSumUpModel";

const MENU_SUMMED_UP = "Summed up";

/** `mark`: which of the two looks of a press the button wears; null is the button as it was. */
export type MenuSumUpView = SumUpButtonView & { mark: "working" | "done" | null };

/** In: the open chat's sum-up state. Out: the button's words, whether A does anything, and its look. */
export function useMenuSumUpView(state: ChatSumUpState | null, answerInFlight: boolean): MenuSumUpView {
  const view = sumUpButtonView({ state, answerInFlight });
  const sawWorking = useRef(false);
  if (view.busy) {
    sawWorking.current = true;
    return { ...view, mark: "working" };
  }
  if (sawWorking.current && state?.justSummedUp) {
    return { label: MENU_SUMMED_UP, busy: false, disabled: true, reason: REASON_ALREADY_SUMMED, mark: "done" };
  }
  return { ...view, mark: null };
}

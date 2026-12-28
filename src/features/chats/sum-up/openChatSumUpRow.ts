/**
 * Title: The open chat's summary on its own row of the chat list
 *
 * Purpose: Puts what the Session tab needs about the open chat (its summary, whether there is anything to sum up,
 * the button's running job and the two answers to a suggested title) on that chat's row of the list.
 *
 * Used for: useChatSlots.ts, which holds the summary and the job and hands the rows to the Main tab.
 *
 * Solves: The list is already handed all the way to the Main tab, and no new value may be.
 *
 * Does not: Load a chat, start a summary or keep anything between calls.
 */
import type { ChatMemorySummary, ChatSlotSummary } from "../slots/chatSlotsApi";
import type { ChatListRow } from "./chatSumUpModel";

export type OpenChatMemory = {
  slotId: string | null;
  summary: ChatMemorySummary | null;
  canSumUp: boolean;
  questionsAfterSummary: number;
};

export const NO_CHAT_MEMORY: OpenChatMemory = { slotId: null, summary: null, canSumUp: false, questionsAfterSummary: 0 };

/** The button's job, and what a press on the row's buttons asks for. */
type SumUpJob = {
  runningSlotId: string | null;
  seconds: number | null;
  justSummedUp: boolean;
  start: (slotId: string) => void;
  stop: () => void;
  rename: (slotId: string, title: string) => void;
  keepTitle: (slotId: string) => void;
};

/* In: the chat list, the open chat, what is known of it, and the job. Out: the list, the open chat's row with its
   summary on it. Another chat's memory is never lent to it. */
export function rowsWithOpenChatSumUp(
  summaries: ChatSlotSummary[],
  openChatId: string | null,
  chatMemory: OpenChatMemory,
  job: SumUpJob,
): ChatListRow[] {
  if (!openChatId) return summaries;
  const memory = chatMemory.slotId === openChatId ? chatMemory : { ...NO_CHAT_MEMORY, slotId: openChatId };
  return summaries.map((row) =>
    row.id !== openChatId
      ? row
      : {
          ...row,
          sumUp: {
            summary: memory.summary,
            canSumUp: memory.canSumUp,
            questionsAfterSummary: memory.questionsAfterSummary,
            summingUp: job.runningSlotId === openChatId,
            summingUpSeconds: job.runningSlotId === openChatId ? job.seconds : null,
            justSummedUp: job.justSummedUp,
            otherJobRunning: job.runningSlotId != null && job.runningSlotId !== openChatId,
            startSumUp: () => job.start(openChatId),
            stopSumUp: job.stop,
            renameToSuggestedTitle: (title: string) => job.rename(openChatId, title),
            keepTitle: () => job.keepTitle(openChatId),
          },
        },
  );
}

/**
 * Title: The Show reasoning row's own open/closed state, and the live step titles
 * Purpose: Own which turn's reasoning block is open, if any — closed by default, always, and
 * closed again the moment a different turn or chat is opened. The answer just written coming back
 * under its saved name is the same turn: what was opened while it was written stays open. Also
 * remember the step titles of the thinking that is being written right now, across polls.
 * Used for: MainTabChatTranscript.tsx's `renderReasoningFold` and its live thinking block.
 * Solves: A reopened saved chat and a panel closed and opened again both come back closed, and
 * switching which turn is open closes whichever one was open before. The live block shows step
 * titles read from all the thinking the screen has received, not only the newest 600-character
 * slice, so an early step does not vanish once the model has written past it.
 * Does not: Draw the row, its open block or the live block — the transcript and
 * buildReasoningFoldElement.tsx do, from the state this hands back.
 * Caution: called from the exact spot in MainTabChatTranscript that the block occupied — see tests/test_ask_hook_order.py's `hook_sequence` for why that position matters.
 */
import { useEffect, useMemo, useRef, useState, type Dispatch, type SetStateAction } from "react";

import { liveStepLines, mergeLiveSteps, type LiveStep, type LiveStepLine } from "./reasoningDisplay";

export interface ReasoningFoldState {
  reasoningOpenFor: string | null;
  setReasoningOpenFor: Dispatch<SetStateAction<string | null>>;
  /** What the live thinking block draws: step titles only, at most five. Empty draws nothing. */
  liveSteps: LiveStepLine[];
}

/**
 * Every hook below must keep its position. React matches hooks by the order they run in.
 *
 * `liveReasoningPartial` is the newest thinking slice the screen holds for the live turn. It is
 * emptied when a new question starts (useBonsaiAskOrchestration sets it to nothing), and that is
 * what clears the steps remembered from the turn before. `newestSavedId` and `chatId` are the
 * newest saved turn and the chat on screen: they tell the finished answer, saved, from another turn.
 */
export function useReasoningFoldState(
  expandedTurnKey: string | null | undefined,
  liveReasoningPartial = "",
  newestSavedId?: string,
  chatId: string | null = null,
): ReasoningFoldState {
  const [reasoningOpenFor, setReasoningOpenFor] = useState<string | null>(null);
  /* The chat, and the newest answer saved in it, at the moment the live turn's thinking was opened. */
  const openedAt = useRef<{ chatId: string | null; newestSavedId?: string } | null>(null);
  useEffect(() => {
    if (reasoningOpenFor === "live") openedAt.current = { chatId, newestSavedId };
  }, [reasoningOpenFor]);
  /* The chat reload after the finish opens the turn just written under its saved id: the same chat, and an answer
     that was not saved when the block was opened. Any other change of turn or chat shuts it. */
  const at = openedAt.current;
  const savedTwin =
    at !== null && chatId === at.chatId && newestSavedId !== at.newestSavedId && expandedTurnKey === newestSavedId;
  /* Said already in the drawing that brings the saved turn: a block shut for one drawing and opened after it is a new
     one, and the ring that stood on it is gone. */
  const openFor = reasoningOpenFor === "live" && savedTwin ? newestSavedId! : reasoningOpenFor;
  useEffect(() => {
    setReasoningOpenFor((open) => (open === "live" && savedTwin ? newestSavedId! : null));
  }, [expandedTurnKey, chatId]);

  /*
   * Merging is safe to repeat on the same slice (a step number keeps its title), so running it
   * during render, and twice under React's strict mode, gives the same steps.
   */
  const seenSteps = useRef<LiveStep[]>([]);
  const liveSteps = useMemo(() => {
    if (!liveReasoningPartial.trim()) {
      seenSteps.current = [];
      return [];
    }
    seenSteps.current = mergeLiveSteps(seenSteps.current, liveReasoningPartial);
    return liveStepLines(seenSteps.current);
  }, [liveReasoningPartial]);

  return { reasoningOpenFor: openFor, setReasoningOpenFor, liveSteps };
}

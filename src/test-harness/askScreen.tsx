/**
 * Title: The real Ask hook and the real transcript, drawn together
 *
 * Purpose: Draw what a person sees of a question: the hook's own state handed to MainTabChatTranscript the way
 * index.tsx hands it over, so a test can read the words on screen ("Stopped", "Was this helpful?", a choice button)
 * instead of the hook's variables.
 *
 * Used for: useBonsaiAskOrchestration.stopAtTheEnd.test.tsx and useBonsaiAskOrchestration.otherChatEnds.test.tsx.
 *
 * Solves: One copy of the hook's arguments and of the list of what the transcript is handed.
 *
 * Does not: Draw the question box, or play a back end. A test sets the back end's replies itself.
 */
import { useState } from "react";
import { act } from "@testing-library/react";
import { vi } from "vitest";

import { useBonsaiAskOrchestration, type UseBonsaiAskOrchestrationArgs } from "../features/ask/flow/useBonsaiAskOrchestration";
import { MainTabChatTranscript } from "../features/answer/transcript/MainTabChatTranscript";
import { chatProps } from "./earlierListTestKit";

type Hook = ReturnType<typeof useBonsaiAskOrchestration>;

/** The hook as it was at the last draw. */
export const askScreen = { hook: null as unknown as Hook };

export function AskScreen({ args: more }: { args?: Partial<UseBonsaiAskOrchestrationArgs> }) {
  const [args] = useState<UseBonsaiAskOrchestrationArgs>(() => ({
    desktopDebugNoteAutoSave: false,
    filesystemWrite: false,
    strategySpoilerMaskingEnabled: false,
    askMode: "speed",
    unifiedInput: "",
    setUnifiedInput: () => {},
    unifiedInputPersistenceMode: "no_persist",
    effectiveOllamaPcIp: "127.0.0.1:11434",
    selectedAttachment: null,
    setSelectedAttachment: () => {},
    syncSettingsFromDisk: async () => undefined,
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputHostRef: { current: null },
    setNavigationMessage: () => {},
    saveIp: () => {},
    useLocalKnowledgeBase: false,
    ...more,
  }));
  const hook = useBonsaiAskOrchestration(args);
  askScreen.hook = hook;
  return (
    <MainTabChatTranscript
      {...chatProps(
        {
          isAsking: hook.isAsking,
          askStopped: hook.askStopped,
          isForeignPendingAsk: hook.isForeignPendingAsk,
          isStreamingPreview: hook.isStreamingPreview,
          ollamaResponse: hook.isStreamingPreview || hook.isStreamSettling ? hook.streamDisplayText : hook.ollamaResponse,
          ollamaContext: (hook.ollamaContext ?? {}) as never,
          askThreadDisplayQuestion: hook.askThreadDisplayQuestion,
          lastExchange: hook.lastExchange,
          transparencySnapshot: hook.lastTransparency,
          liveReplyFeedbackRating: hook.liveReplyFeedbackRating,
          strategyGuideBranches: hook.strategyGuideBranches,
          onStrategyBranchPick: hook.onStrategyBranchPick,
          onRetryLastResponse: hook.onRetryLastResponse,
        },
        hook.askThreadCollapsed,
        hook.expandedTurnKey,
      )}
    />
  );
}

/** Lets `ms` of fake time go by, drawing as it goes: React draws at the end of an act. */
export async function pass(ms: number): Promise<void> {
  for (let t = 0; t < ms; t += 50) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(50);
    });
  }
}

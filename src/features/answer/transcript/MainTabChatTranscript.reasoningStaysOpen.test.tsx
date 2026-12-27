/**
 * Title: Thinking a person opened is still open when the answer is done
 *
 * Purpose: Open Show reasoning while the answer is written, let the answer finish and the chat reload, and look
 * that the block is still there. Also that nothing else comes up opened that was never pressed.
 *
 * Used for: useReasoningFoldState.ts and buildReasoningFoldElement.tsx, through the whole transcript.
 *
 * Solves: on the Deck the opened thinking shut by itself as the answer finished. The chat reload gives the answer
 * just written its saved name, and the block took that for another question being opened.
 *
 * Does not: Walk the D-pad. It checks that the line and the block stay the same elements, which is what keeps the
 * ring on them; the Deck check looks at the ring itself.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

const QUESTION = "how do i kill the big armoured bug boss";
const ANSWER = "Flank it and shoot the back.";
const THOUGHT = { text: "The armour is on the front.\nSo flank it.", seconds: 41, tokens: 380 };

const OLDER: AskThreadCollapsedTurn = {
  id: "t0",
  question: "where is the map",
  answer: "By the bench.",
  reasoning: { text: "An older thought.", seconds: 3, tokens: 9 },
};
const SAVED: AskThreadCollapsedTurn = { id: "t1", question: QUESTION, answer: ANSWER, reasoning: THOUGHT };

function writing(more: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
  return {
    fullBleedRowStyle: {},
    isAsking: true,
    selectedAttachment: null,
    ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
    unifiedInput: "",
    showSlowWarning: false,
    latencyWarningSeconds: 30,
    ollamaResponse: "",
    elapsedSeconds: null,
    lastApplied: null,
    canSaveDesktopNote: false,
    onOpenDesktopNoteSave: () => {},
    askMode: "speed",
    askThreadCollapsed: [OLDER],
    activeChatSlotId: "chat-a",
    askThreadDisplayQuestion: QUESTION,
    expandedTurnKey: "live",
    isStreamingPreview: true,
    streamDisplayText: "Flank it and",
    liveThinking: { summary: null, reasoning: { partial: THOUGHT.text, seconds: 41 } },
    ...more,
  };
}

/* The poll's finish: the final text lands, the turn still live. */
function finished(): MainTabChatTranscriptProps {
  return writing({
    isAsking: false,
    isStreamingPreview: false,
    streamDisplayText: "",
    ollamaResponse: ANSWER,
    liveThinking: null,
    lastExchange: { question: QUESTION, answer: ANSWER, reasoning: THOUGHT },
  });
}

/* The chat reload after it: the turn comes back as the newest saved one (applySlotTranscript). */
function reloaded(): MainTabChatTranscriptProps {
  return { ...finished(), askThreadDisplayQuestion: "", askThreadCollapsed: [OLDER, SAVED], expandedTurnKey: "t1" };
}

const line = (c: HTMLElement) => c.querySelector<HTMLElement>(".bonsai-chat-reasoning-fold");
const block = (c: HTMLElement) => c.querySelector<HTMLElement>(".bonsai-chat-reasoning-block");

function openWhileWriting() {
  const view = render(<MainTabChatTranscript {...writing()} />);
  fireEvent.click(line(view.container)!);
  expect(block(view.container)).not.toBeNull();
  return view;
}

describe("the opened thinking when the answer finishes", () => {
  beforeEach(() => {
    resetAnswerStopRegistry();
    resetUiDocument();
  });
  afterEach(() => cleanup());

  it("stays open, the same line and block, through the finish and the chat reload", () => {
    const { container, rerender } = openWhileWriting();
    const lineEl = line(container);
    const blockEl = block(container);
    for (const step of [finished(), reloaded()]) {
      rerender(<MainTabChatTranscript {...step} />);
      expect(line(container)?.textContent).toBe("Hide reasoning · 41 s");
      expect(line(container)).toBe(lineEl);
      expect(block(container)).toBe(blockEl);
      expect(block(container)?.textContent).toContain("So flank it.");
    }
  });

  it("stays open when the reload brings the saved turns first and points at the new one after", () => {
    const { container, rerender } = openWhileWriting();
    rerender(<MainTabChatTranscript {...finished()} />);
    rerender(<MainTabChatTranscript {...finished()} askThreadCollapsed={[OLDER, SAVED]} />);
    rerender(<MainTabChatTranscript {...reloaded()} />);
    expect(line(container)?.textContent).toBe("Hide reasoning · 41 s");
    expect(block(container)).not.toBeNull();
  });

  it("still closes with a press after the finish", () => {
    const { container, rerender } = openWhileWriting();
    rerender(<MainTabChatTranscript {...reloaded()} />);
    fireEvent.click(line(container)!);
    expect(block(container)).toBeNull();
  });

  it("stays closed through the finish when nobody opened it", () => {
    const { container, rerender } = render(<MainTabChatTranscript {...writing()} />);
    rerender(<MainTabChatTranscript {...finished()} />);
    rerender(<MainTabChatTranscript {...reloaded()} />);
    expect(line(container)?.textContent).toBe("Show reasoning · 41 s");
    expect(block(container)).toBeNull();
  });

  it("does not open another question's thinking: an older one opened while this one is written", () => {
    const { container, rerender } = openWhileWriting();
    rerender(<MainTabChatTranscript {...writing({ expandedTurnKey: "t0" })} />);
    expect(line(container)?.textContent).toBe("Show reasoning · 3 s");
    expect(block(container)).toBeNull();
  });

  it("does not open another chat's thinking: a second chat opened while this one is written", () => {
    const { container, rerender } = openWhileWriting();
    const theirs: AskThreadCollapsedTurn = { ...OLDER, id: "b1" };
    rerender(
      <MainTabChatTranscript
        {...reloaded()}
        activeChatSlotId="chat-b"
        askThreadCollapsed={[theirs]}
        expandedTurnKey="b1"
        lastExchange={null}
        ollamaResponse=""
      />,
    );
    expect(line(container)?.textContent).toBe("Show reasoning · 3 s");
    expect(block(container)).toBeNull();
  });

  it("shuts for a new chat, so the next question's thinking there starts closed", () => {
    const { container, rerender } = openWhileWriting();
    const empty = { activeChatSlotId: "chat-new", askThreadCollapsed: [], expandedTurnKey: "live" as const };
    rerender(<MainTabChatTranscript {...finished()} {...empty} askThreadDisplayQuestion="" lastExchange={null} ollamaResponse="" />);
    rerender(<MainTabChatTranscript {...writing(empty)} />);
    expect(line(container)?.textContent).toBe("Show reasoning · 41 s");
    expect(block(container)).toBeNull();
  });

  it("closes, as before, when another question is opened after the finish", () => {
    const { container, rerender } = openWhileWriting();
    rerender(<MainTabChatTranscript {...reloaded()} />);
    rerender(<MainTabChatTranscript {...reloaded()} expandedTurnKey="t0" />);
    expect(line(container)?.textContent).toBe("Show reasoning · 3 s");
    expect(block(container)).toBeNull();
  });
});

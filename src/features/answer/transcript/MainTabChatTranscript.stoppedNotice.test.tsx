/**
 * Title: Stopped-turn notice and reply actions tests
 * Purpose: Pin the fix for roadmap "Stopping a reply leaves no 'Stopped' notice" (two-star, reply,
 *          found 2026-09-04) — a stopped Ask is archived like any completed one (the backend
 *          records the assistant turn on both cancel paths), so `expandedTurnKey` moves off "live"
 *          onto the turn's own id and the old live-only notice/button gating had nowhere to draw.
 * Used for: MainTabChatTranscript archived-turn rendering when `askStopped` is true.
 * Solves: Confirms the "Stopped — partial answer kept." notice and the Helpful / Not really /
 *         Retry buttons reappear on the newest archived turn when it was the one just stopped,
 *         Retry re-asks THIS turn's own question (not the stale `lastExchange`, which a stop
 *         clears to null), and an empty stop (nothing readable kept) still shows nothing — the
 *         behaviour useBonsaiAskOrchestration.ts already deliberately preserves.
 * Does not: Cover useBonsaiAskOrchestration.ts itself (owned by a different lane) — only what
 *           MainTabChatTranscript does with the props it is handed.
 */
import { isGreyedDeckyButton } from "../../../test-harness/fakeDeckyUi";
import { describe, expect, it, vi } from "vitest";
import { render, fireEvent } from "@testing-library/react";

import { MainTabChatTranscript } from "./MainTabChatTranscript";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { buildSection6Section } from "../../../styles/sections/section-6";

/* Focusable/Button must be real DOM nodes or this suite passes for the wrong reason. */
vi.mock("@decky/ui", async () => import("../../../test-harness/fakeDeckyUi"));

function baseProps(overrides: Partial<MainTabChatTranscriptProps>): MainTabChatTranscriptProps {
  return {
    fullBleedRowStyle: {},
    isAsking: false,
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
    askThreadCollapsed: [],
    expandedTurnKey: "live",
    askThreadDisplayQuestion: "",
    // A stop clears `lastExchange` to null (useBonsaiAskOrchestration.ts) — reproduced here on
    // purpose rather than left at its default, since that is exactly the state under test.
    lastExchange: null,
    ...overrides,
  };
}

/** Greyed the way the Deck draws it: a Decky button that keeps the ring but swallows the press. */
function isDisabled(el: HTMLElement): boolean {
  return isGreyedDeckyButton(el) || (el as HTMLButtonElement).disabled === true || el.hasAttribute("disabled");
}

describe("stopped turn — notice and reply actions restored on the archived turn", () => {
  const stoppedTurn: AskThreadCollapsedTurn = {
    id: "stopped-1",
    question: "how do i beat the final boss",
    answer: "Keep your distance and bait the",
  };

  it("shows the Stopped notice and Retry", () => {
    const { container, getByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [stoppedTurn],
          expandedTurnKey: stoppedTurn.id,
          askStopped: true,
        })}
      />
    );
    expect(container.textContent).toContain("Stopped — partial answer kept.");
    expect(() => getByLabelText("Retry same prompt")).not.toThrow();
  });

  /*
   * The maintainer read the first version of this fix and pushed back: half an answer is not
   * something to rate, and the rating is saved, so it would quietly spoil the feedback they read
   * later. Greyed until plan 111; now the whole row is gone (board 11 tab 9, choice A), under a stopped answer
   * and under one whose rest did not arrive, whatever the last exchange or a rating left behind.
   */
  it.each([
    ["stopped", {}, {}],
    ["broken off", { restMissing: "lost" as const }, {}],
    ["broken off, marked in the saved chat only", { restMissing: "lost" as const },
      { askStopped: false, lastExchange: { question: "q", answer: "a" } }],
    ["stopped, with a thumbs-down left behind", {}, { liveReplyFeedbackRating: "down" as const, onReplyMicroAction: () => {} }],
  ])("has no rating row under an answer that was %s, and leaves Retry live", (_l, turnExtra, over) => {
    const { container, getByLabelText, queryByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [{ ...stoppedTurn, ...turnExtra }],
          expandedTurnKey: stoppedTurn.id,
          askStopped: true,
          ...over,
        })}
      />
    );
    expect(queryByLabelText("Mark reply helpful")).toBeNull();
    expect(queryByLabelText("Mark reply not helpful")).toBeNull();
    for (const words of ["Was this helpful?", "What went wrong?", "Suggest as a tip"]) expect(container.textContent).not.toContain(words);
    /* With no details to show, the row's box is empty, and the sheet hides an empty one. */
    const row = container.querySelector(".bonsai-chat-reply-actions");
    expect(row === null || row.childNodes.length === 0).toBe(true);
    expect(buildSection6Section()).toMatch(/\.bonsai-chat-reply-actions:empty\s*\{\s*display: none !important;/);
    expect(isDisabled(getByLabelText("Retry same prompt"))).toBe(false);
  });

  it("leaves rating alone on a turn that finished normally", () => {
    const { getByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [stoppedTurn],
          expandedTurnKey: stoppedTurn.id,
          askStopped: false,
          lastExchange: { question: stoppedTurn.question, answer: stoppedTurn.answer },
        })}
      />
    );
    expect(isDisabled(getByLabelText("Mark reply helpful"))).toBe(false);
    expect(isDisabled(getByLabelText("Mark reply not helpful"))).toBe(false);
  });

  it("Retry re-asks this turn's own question, not a stale lastExchange", () => {
    const onAskOllama = vi.fn();
    const { getByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [stoppedTurn],
          expandedTurnKey: stoppedTurn.id,
          askStopped: true,
          onAskOllama,
        })}
      />
    );
    fireEvent.click(getByLabelText("Retry same prompt"));
    expect(onAskOllama).toHaveBeenCalledWith(
      stoppedTurn.question,
      expect.objectContaining({ threadQuestionDisplay: stoppedTurn.question })
    );
  });

  /*
   * Roadmap "Retry on a restored reply does nothing" (one-star, reply, found on the Deck
   * 2026-09-06). A plugin restart is the case: the chat slots come back from Python, so the
   * transcript redraws the last exchange, but the in-memory session snapshot does not survive a
   * restart (bonsaiSessionSurvival.ts says so in its own header), so `lastExchange` is null while
   * the turn is on screen with a live Retry badge. The stopped path above was already given the
   * direct re-ask for exactly this reason; a finished turn was not, and fell through to
   * `onRetryLastResponse`, which reads `lastExchange`, finds nothing, and toasts "Nothing to
   * retry". Same landing as the stopped case: Retry re-asks the turn it is drawn on.
   */
  it("Retry re-asks a finished turn's own question when lastExchange is gone", () => {
    const onAskOllama = vi.fn();
    const onRetryLastResponse = vi.fn();
    const { getByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [stoppedTurn],
          expandedTurnKey: stoppedTurn.id,
          askStopped: false,
          lastExchange: null,
          onAskOllama,
          onRetryLastResponse,
        })}
      />
    );
    fireEvent.click(getByLabelText("Retry same prompt"));
    expect(onAskOllama).toHaveBeenCalledWith(
      stoppedTurn.question,
      expect.objectContaining({ threadQuestionDisplay: stoppedTurn.question })
    );
  });

  /* Plan 111, mock-up board 11, tab 8, card A: the words letter for letter, under the answer, in place of "Stopped". */
  const REST = {
    too_slow: "The rest did not arrive: the AI took too long. Press the round arrow to ask again.",
    lost: "The rest did not arrive: the connection to the AI was lost. Press the round arrow to ask again.",
    error: "The rest did not arrive: the AI reported an error. Press the round arrow to ask again.",
  } as const;
  const lineIn = (c: HTMLElement) => c.querySelector<HTMLElement>(".bonsai-chat-rest-missing-line");
  const underTheAnswer = (c: HTMLElement) => {
    const bubble = c.querySelector(".bonsai-chat-ai-bubble")!;
    expect(bubble.contains(lineIn(c))).toBe(false);
    expect(bubble.compareDocumentPosition(lineIn(c)!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  };

  it.each(Object.entries(REST))("says under a kept answer that its rest did not arrive (%s), live and once saved", (reason, words) => {
    const live = render(
      <MainTabChatTranscript
        {...baseProps({
          ollamaResponse: stoppedTurn.answer,
          askThreadDisplayQuestion: stoppedTurn.question,
          askStopped: true,
          ollamaContext: { app_id: "", app_context: "none", rest_missing: reason as keyof typeof REST },
        })}
      />
    );
    expect(lineIn(live.container)?.textContent).toBe(words);
    underTheAnswer(live.container);
    expect(live.container.textContent).not.toContain("Stopped");
    live.unmount();
    for (const askStopped of [true, false]) {
      const saved = render(
        <MainTabChatTranscript
          {...baseProps({
            askThreadCollapsed: [{ ...stoppedTurn, restMissing: reason as keyof typeof REST }],
            expandedTurnKey: stoppedTurn.id,
            askStopped,
          })}
        />
      );
      expect(lineIn(saved.container)?.textContent).toBe(words);
      underTheAnswer(saved.container);
      expect(saved.container.textContent).not.toContain("Stopped");
      expect(saved.queryByLabelText("Retry same prompt"), "the round arrow the line speaks of").not.toBeNull();
      saved.unmount();
    }
  });

  /* Plan 111, P111-STOPPED-LINE-REOPEN: the Deck's own evidence showed the line gone after leaving the chat and coming
     back, though the saved answer says "stopped". The chat is drawn from its saved turns, with no live "stopped" mark. */
  describe("a stopped answer in a reopened chat", () => {
    const STOPPED_WORDS = "Stopped — partial answer kept.";
    const reopened = (turns: AskThreadCollapsedTurn[], over: Partial<MainTabChatTranscriptProps> = {}) =>
      render(<MainTabChatTranscript {...baseProps({ askThreadCollapsed: turns, expandedTurnKey: turns[0]!.id, askStopped: false, ...over })} />);

    it("says it was stopped, in the same words and the same place (above the answer) as a live stop", () => {
      const saved = reopened([{ ...stoppedTurn, outcome: "stopped" }]);
      const line = saved.container.querySelector(".bonsai-chat-stopped-line");
      expect(line?.textContent).toBe(STOPPED_WORDS);
      const placeOf = (c: HTMLElement) => [...c.querySelectorAll(".bonsai-chat-turn-slot > *")].filter((n) => n.childNodes.length > 0).map((n) => n.className);
      const savedPlace = placeOf(saved.container);
      expect(saved.queryByLabelText("Retry same prompt")).not.toBeNull();
      expect(saved.queryByLabelText("Mark reply helpful")).toBeNull();
      saved.unmount();
      const live = render(<MainTabChatTranscript {...baseProps({ askThreadCollapsed: [stoppedTurn], expandedTurnKey: stoppedTurn.id, askStopped: true })} />);
      expect(live.container.querySelector(".bonsai-chat-stopped-line")?.outerHTML).toBe(line!.outerHTML);
      expect(placeOf(live.container)).toEqual(savedPlace);
    });

    it("says nothing for an answer that broke off (it has its own line), one that failed, an empty stop, or a finished one", () => {
      const cases: AskThreadCollapsedTurn[] = [
        { ...stoppedTurn, outcome: "stopped", restMissing: "lost" },
        { ...stoppedTurn, outcome: "failed" },
        { ...stoppedTurn, outcome: "stopped", answer: "Request cancelled." },
        stoppedTurn,
      ];
      for (const turn of cases) {
        const saved = reopened([turn]);
        expect(saved.container.textContent, JSON.stringify(turn)).not.toContain("Stopped");
        saved.unmount();
      }
    });

    it("says it only under the newest answer, and not while the next question is being answered", () => {
      const newer: AskThreadCollapsedTurn = { id: "newer", question: "q2", answer: "a2" };
      const older = reopened([{ ...stoppedTurn, outcome: "stopped" }, newer]);
      expect(older.container.textContent).not.toContain("Stopped");
      older.unmount();
      const asking = reopened([{ ...stoppedTurn, outcome: "stopped" }], { isAsking: true });
      expect(asking.container.textContent).not.toContain("Stopped");
    });
  });

  it("leaves the round arrow out of the line on an older answer, whose question has none", () => {
    const { container, queryByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [{ ...stoppedTurn, restMissing: "lost" }, { id: "new", question: "q2", answer: "a2" }],
          expandedTurnKey: stoppedTurn.id,
        })}
      />
    );
    expect(queryByLabelText("Retry same prompt")).toBeNull();
    expect(lineIn(container)?.textContent).toBe("The rest did not arrive: the connection to the AI was lost.");
  });

  it("draws no line while the next question is being answered, and none for an unknown reason", () => {
    const { container, rerender } = render(
      <MainTabChatTranscript
        {...baseProps({ ollamaResponse: "Half", isAsking: true, isStreamingPreview: true, askStopped: true,
          ollamaContext: { app_id: "", app_context: "none", rest_missing: "lost" } })}
      />
    );
    expect(lineIn(container)).toBeNull();
    rerender(<MainTabChatTranscript {...baseProps({ ollamaResponse: "Half", askStopped: true,
      ollamaContext: { app_id: "", app_context: "none", rest_missing: "constructor" as never } })} />);
    expect(lineIn(container)).toBeNull();
  });

  it("shows nothing extra for an empty stop (no readable draft kept)", () => {
    const emptyStopTurn: AskThreadCollapsedTurn = {
      id: "stopped-2",
      question: "how do i beat the final boss",
      // The backend's own fallback for a stop with nothing readable yet
      // (Plugin._cancelled_response_text) — a status, not a kept answer.
      answer: "Request cancelled.",
    };
    const { container, queryByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [emptyStopTurn],
          expandedTurnKey: emptyStopTurn.id,
          askStopped: true,
        })}
      />
    );
    expect(container.textContent).not.toContain("Stopped — partial answer kept.");
    expect(container.textContent).not.toContain("Stopped.");
    expect(queryByLabelText("Retry same prompt")).toBeNull();
    expect(queryByLabelText("Mark reply helpful")).toBeNull();
  });

  /* Plan 74 leftover (roadmap "Small leftovers from plan 74", part a): the Copy corner icon stayed on the
     "Request cancelled." bubble, and would copy those words. */
  it("offers no Copy on an empty stop, and still offers it on a kept partial answer", () => {
    const emptyStopTurn: AskThreadCollapsedTurn = {
      id: "stopped-4",
      question: "any known issues running this on deck?",
      answer: "Request cancelled.",
    };
    const empty = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [emptyStopTurn],
          expandedTurnKey: emptyStopTurn.id,
          askStopped: true,
        })}
      />
    );
    expect(empty.queryByLabelText("Copy reply text")).toBeNull();
    empty.unmount();
    const kept = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [stoppedTurn],
          expandedTurnKey: stoppedTurn.id,
          askStopped: true,
        })}
      />
    );
    expect(kept.queryByLabelText("Copy reply text")).not.toBeNull();
  });

  it("does not show the notice on an older archived turn even when askStopped is true", () => {
    const older: AskThreadCollapsedTurn = { id: "older-1", question: "q1", answer: "a1" };
    const { container, queryByLabelText } = render(
      <MainTabChatTranscript
        {...baseProps({
          askThreadCollapsed: [older, stoppedTurn],
          expandedTurnKey: older.id,
          askStopped: true,
        })}
      />
    );
    expect(container.textContent).not.toContain("Stopped — partial answer kept.");
    expect(queryByLabelText("Retry same prompt")).toBeNull();
  });
});

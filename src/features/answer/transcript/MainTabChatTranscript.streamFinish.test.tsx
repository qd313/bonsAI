/**
 * Title: While an answer streams and when it finishes: the ring, and "spoilers are okay"
 *
 * Purpose: Pin that Steam's ring survives an answer finishing while it is walked, that it stays on the question's
 * Retry or text, and that a live answer honours "spoilers are okay" from its first streamed word. Each block below
 * is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx (the live-to-saved restore and the live facts handed to the answer bubble),
 * useLiveTurnHeaderRingRestore and answerBubbleNavigation.ts.
 *
 * Does not: prove the ring on the device (the Deck does) or cover the cover's own steps
 * (MainTabChatTranscript.spoilerCover.test.tsx).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";

// Title: The ring survives an answer finishing while you're walking it
// Purpose: Pin the fix for roadmap "the ring is lost when an answer finishes while you walk it" —
//          walking Down into a still-streaming answer parks the ring on one of its stops (answerKey
//          "live"); the moment the Ask completes and the slot reload archives the turn, the whole
//          "live" Focusable subtree unmounts in favour of a new one keyed by the turn's own id, and
//          the stop holding the ring is destroyed with it.
// Used for: MainTabChatTranscript.tsx's live -> archived restore effect (the useLayoutEffect pair
//           keyed on `showLiveTurn`) and answerBubbleNavigation.ts's `focusAnswerChunkAtIndex`.
// Solves: On the Deck (workshop:test-evidence/plan64-STREAM-WALK-REC-01.json, try 2), the ring sat on a
//         live answer's second section; the answer finished; no element anywhere carried Steam's
//         ring class afterwards, and the pane jumped to its very end (scrollTop 1333 of 1333)
//         instead of holding the same section of the now-archived answer in view.
// Does not: Prove the fix on-device. The Deck check this owes: walk Down into a streaming answer,
//           stop on an inner section, let the answer finish, and confirm the highlight stays on
//           that same section of the finished (now archived) reply instead of vanishing.
{

  /*
   * Three paragraphs, each past splitResponseIntoChunks' 900-char merge threshold on its own, so each
   * becomes its own stop regardless of the other two — the real shape a long strategy answer takes,
   * not a synthetic one-chunk stand-in.
   */
  function longParagraph(marker: string): string {
    return `${marker} ${"word ".repeat(190)}`.trim();
  }
  const THREE_SECTION_ANSWER = [
    longParagraph("SECTION-ONE"),
    longParagraph("SECTION-TWO"),
    longParagraph("SECTION-THREE"),
  ].join("\n\n");

  function baseProps(): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: THREE_SECTION_ANSWER,
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      askThreadDisplayQuestion: "give me ten detailed tips for the boss",
      onRetryLastResponse: () => {},
      expandedTurnKey: "live",
      isStreamingPreview: false,
    };
  }

  function liveStops(container: HTMLElement): HTMLElement[] {
    const bubble = container.querySelector('[data-bonsai-answer-key="live"]');
    return bubble ? Array.from(bubble.querySelectorAll(".bonsai-answer-stop")) : [];
  }

  function archivedStops(container: HTMLElement, turnId: string): HTMLElement[] {
    const bubble = container.querySelector(`[data-bonsai-answer-key="${turnId}"]`);
    return bubble ? Array.from(bubble.querySelectorAll(".bonsai-answer-stop")) : [];
  }

  describe("the ring survives an answer finishing while it is being walked", () => {
    beforeEach(() => {
      resetAnswerStopRegistry();
      resetUiDocument();
    });

    it("moves the ring to the same section of the archived answer once the live turn is replaced", () => {
      const props = baseProps();
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);

      const before = liveStops(container);
      expect(before.length).toBeGreaterThanOrEqual(3);
      /* Walk Down into the second section, the way the recorded Deck walk did. Steam stamps the ring
         class imperatively — no React commit accompanies it on device either — so the capture effect
         needs one more render of the SAME live state to notice it, the way the token-by-token stream
         naturally supplies on device. */
      before[1]!.classList.add("gpfocus");
      before[1]!.setAttribute("tabindex", "-1");
      rerender(<MainTabChatTranscript {...props} />);

      /* The Ask completes and the slot reload archives the turn: showLiveTurn's inputs all flip in
         the same commit, exactly like applySlotTranscript's own batch of setState calls. */
      rerender(
        <MainTabChatTranscript
          {...props}
          isAsking={false}
          askThreadDisplayQuestion=""
          expandedTurnKey="turn-1"
          ollamaResponse={THREE_SECTION_ANSWER}
          askThreadCollapsed={[
            {
              id: "turn-1",
              question: props.askThreadDisplayQuestion!,
              answer: THREE_SECTION_ANSWER,
            },
          ]}
        />
      );

      const after = archivedStops(container, "turn-1");
      expect(after.length).toBeGreaterThanOrEqual(3);
      /* Plan 93: the reload keeps the live turn's own elements (useLiveTurnTwin.ts), so the section
         holding the ring is the very same node, still connected and still holding the ring. */
      expect(after[1]).toBe(before[1]);
      expect(before[1]!.isConnected).toBe(true);
      expect(before[1]!.classList.contains("gpfocus")).toBe(true);
    });

    it("does nothing when the ring was on Ask, not the answer, at the finish", () => {
      const props = baseProps();
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);

      /* No stop ever gets the ring this time — simulates the ring sitting on Ask/Stop/elsewhere. */
      const before = liveStops(container);
      expect(before.length).toBeGreaterThanOrEqual(1);

      rerender(
        <MainTabChatTranscript
          {...props}
          isAsking={false}
          askThreadDisplayQuestion=""
          expandedTurnKey="turn-1"
          ollamaResponse={THREE_SECTION_ANSWER}
          askThreadCollapsed={[
            {
              id: "turn-1",
              question: props.askThreadDisplayQuestion!,
              answer: THREE_SECTION_ANSWER,
            },
          ]}
        />
      );

      const after = archivedStops(container, "turn-1");
      expect(after.length).toBeGreaterThanOrEqual(1);
      /* Nothing in the archived answer should have claimed focus on our behalf. */
      expect(after.some((el) => el === document.activeElement)).toBe(false);
    });

    /*
     * The Deck's actual shape (workshop:test-evidence/plan64-STREAM-WALK-REC-01-try3.json): while the
     * answer is written it shows ONE section (the live tail), the ring sits on it, and at the finish
     * the same live bubble re-renders as finished chunks -- three of them -- before the slot reload
     * archives the turn. The first fix waited for the archive edge alone and the ring was already
     * gone by then.
     */
    function streamingProps(): MainTabChatTranscriptProps {
      return {
        ...baseProps(),
        isAsking: true,
        isStreamingPreview: true,
        streamDisplayText: longParagraph("SECTION-ONE"),
        ollamaResponse: "",
      };
    }

    it("keeps the very element holding the ring when the live answer finishes", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...streamingProps()} />);
      const writing = liveStops(container);
      expect(writing.length).toBe(1);
      writing[0]!.classList.add("gpfocus");
      writing[0]!.setAttribute("tabindex", "-1");
      writing[0]!.focus();
      rerender(<MainTabChatTranscript {...streamingProps()} />);

      // The answer finishes: same live turn, now drawn as finished chunks.
      rerender(<MainTabChatTranscript {...baseProps()} isAsking={false} isStreamingPreview={false} />);

      const finished = liveStops(container);
      expect(finished.length).toBeGreaterThanOrEqual(3);
      expect(finished[0]).toBe(writing[0]);
      expect(finished[0]!.isConnected).toBe(true);
    });

    it("still has the ring on the first section after the finish AND the archive that follows", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...streamingProps()} />);
      const writing = liveStops(container);
      writing[0]!.classList.add("gpfocus");
      writing[0]!.setAttribute("tabindex", "-1");
      writing[0]!.focus();
      rerender(<MainTabChatTranscript {...streamingProps()} />);

      rerender(<MainTabChatTranscript {...baseProps()} isAsking={false} isStreamingPreview={false} />);
      rerender(
        <MainTabChatTranscript
          {...baseProps()}
          isAsking={false}
          isStreamingPreview={false}
          askThreadDisplayQuestion=""
          expandedTurnKey="turn-1"
          askThreadCollapsed={[
            { id: "turn-1", question: "give me ten detailed tips for the boss", answer: THREE_SECTION_ANSWER },
          ]}
        />
      );

      const archived = archivedStops(container, "turn-1");
      expect(archived.length).toBeGreaterThanOrEqual(3);
      expect(document.activeElement).toBe(archived[0]);
    });
  });
}

// Title: The ring stays on the question's Retry or text when an answer finishes
// Purpose: Pin the fix for QA-FREE-PLAY-01's plan 70 failure: the ring parked on the live turn's
//          question row (its Retry icon or its text) while the answer is written is destroyed with
//          the whole "live" turn when the slot reload archives it, and nothing puts it back.
// Used for: useLiveTurnHeaderRingRestore (src/hooks) as MainTabChatTranscript calls it.
// Solves: On the Deck (workshop:test-evidence/plan70-QA-FREE-PLAY-01.json, 3 of 4 tries) no element
//         held the ring after the finish, and within about 3 s the view slid to the end of the
//         answer, leaving the Retry icon 196-356 px above the pane. The answer-section restore
//         beside it (streamFinishKeepsRing.test.tsx) only ever covered the answer's own sections.
// Since plan 93 the reload keeps the live turn's own elements (useLiveTurnTwin.ts), so the ring
//          is never destroyed in the first place; these tests now pin that the very element keeps it.
// Does not: Prove the fix on the Deck. The check this owes: put the ring on the live question's
//           Retry while an answer is written, let it finish, and see the ring still on Retry,
//           in view, a few seconds later.
{

  const QUESTION = "in terraria how do I prepare for the eye of cthulhu";
  const ANSWER = `Build an arena. ${"word ".repeat(60)}`.trim();

  function streamingProps(): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: true,
      isStreamingPreview: true,
      streamDisplayText: ANSWER,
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
      askMode: "strategy",
      askThreadCollapsed: [],
      askThreadDisplayQuestion: QUESTION,
      onRetryLastResponse: () => {},
      onAskOllama: () => {},
      expandedTurnKey: "live",
    };
  }

  /* The slot reload after the finish: the turn is archived and opened under its own id, in one commit. */
  function archivedProps(): MainTabChatTranscriptProps {
    return {
      ...streamingProps(),
      isAsking: false,
      isStreamingPreview: false,
      streamDisplayText: "",
      ollamaResponse: ANSWER,
      askThreadDisplayQuestion: "",
      expandedTurnKey: "turn-1",
      askThreadCollapsed: [{ id: "turn-1", question: QUESTION, answer: ANSWER }],
    };
  }

  function headerOf(container: HTMLElement, turnId: string): HTMLElement {
    const header = container.querySelector<HTMLElement>(
      `.bonsai-chat-turn-row-header[data-bonsai-turn-id="${turnId}"]`
    );
    expect(header).not.toBeNull();
    return header!;
  }

  function retryIn(header: HTMLElement): HTMLElement {
    const retry = header.querySelector<HTMLElement>('[aria-label="Retry same prompt"]');
    expect(retry).not.toBeNull();
    return retry!;
  }

  function questionBodyIn(header: HTMLElement): HTMLElement {
    const body = header.querySelector<HTMLElement>(".bonsai-chat-turn-row-body");
    expect(body).not.toBeNull();
    return body!;
  }

  /*
   * Steam stamps its ring class imperatively; no React commit comes with it. The next streamed
   * token supplies the commit on the Deck, a same-props rerender does it here. The live Retry is
   * greyed out while the answer is written, and a greyed Decky button still takes the ring on the
   * Deck (replyStopRegistry.ts), but a disabled jsdom button refuses focus(), so the ring class is
   * the only mark it can carry here -- which is also what the capture reads first.
   */
  function putRingOn(el: HTMLElement): void {
    el.classList.add("gpfocus");
  }

  describe("the ring on the live question row survives the answer finishing", () => {
    beforeEach(() => {
      resetAnswerStopRegistry();
      resetUiDocument();
    });
    afterEach(() => {
      vi.restoreAllMocks();
    });

    it("puts the ring on the archived question's Retry when it was on the live one", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...streamingProps()} />);
      const liveRetry = retryIn(headerOf(container, "live"));
      putRingOn(liveRetry);
      rerender(<MainTabChatTranscript {...streamingProps()} />);

      rerender(<MainTabChatTranscript {...archivedProps()} />);

      /* Plan 93: the reload no longer rebuilds the turn. The live Retry IS the saved turn's Retry,
         still holding the ring, so there is nothing to put back. */
      expect(liveRetry.isConnected).toBe(true);
      expect(retryIn(headerOf(container, "turn-1"))).toBe(liveRetry);
      expect(liveRetry.classList.contains("gpfocus")).toBe(true);
    });

    it("puts the ring on the archived question's text when it was on the live question's text", () => {
      const focusSpy = vi.spyOn(HTMLElement.prototype, "focus");
      const { container, rerender } = render(<MainTabChatTranscript {...streamingProps()} />);
      const liveBody = questionBodyIn(headerOf(container, "live"));
      putRingOn(liveBody);
      rerender(<MainTabChatTranscript {...streamingProps()} />);
      focusSpy.mockClear();

      rerender(<MainTabChatTranscript {...archivedProps()} />);

      /* Plan 93: the same element, ring and all; nothing was focused on the ring's behalf. */
      const archivedBody = questionBodyIn(headerOf(container, "turn-1"));
      expect(archivedBody).toBe(liveBody);
      expect(archivedBody.classList.contains("gpfocus")).toBe(true);
      const focused = focusSpy.mock.contexts as unknown[];
      expect(focused).not.toContain(retryIn(headerOf(container, "turn-1")));
    });

    it("leaves the ring alone when it was not on the live question row", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...streamingProps()} />);
      rerender(<MainTabChatTranscript {...streamingProps()} />);

      rerender(<MainTabChatTranscript {...archivedProps()} />);

      const archivedHeader = headerOf(container, "turn-1");
      expect(archivedHeader.contains(document.activeElement)).toBe(false);
    });
  });
}

// Title: A live answer honours "spoilers are okay" from its first streamed word
// Purpose: Pin roadmap "spoilers are okay still covers the live answer" (CONST-SPOIL-CONSENT-01,
//          live half, plan 81 helper S). On the Deck, a question that said "spoilers are okay"
//          showed a "Spoiler hidden until complete" chip for 2.25 s and then a tap-to-show cover
//          for 1.35 s while the answer was still arriving; only the finished answer was plain.
// Used for: MainTabChatTranscript.tsx (the live facts handed to the answer bubble) reading the
//           turn's consent from the pending poll (`ollamaContext.spoiler_consent`) instead of
//           only from `lastExchange`, which is empty until the answer completes.
// Solves: The live bubble knew the turn's consent only at completion, so every hidden block that
//         streamed in before then was covered.
// Does not: Prove the look or the timing on the Deck; that is the Deck check (scenario
//           spoiler-live, 250 ms reads: 0 chip, 0 cover).
{

  const QUESTION = "Give me a plan for the next area in Hollow Knight, spoilers are okay.";
  const FACT = "the Hollow Knight was sealed inside the Black Egg Temple";
  const INTRO = "Here is the plan.\n\n";

  /* The partials a stream passes through: fence just opened, fence part filled, fence closed. */
  const PARTIALS: [string, string][] = [
    ["the opening mark only", `${INTRO}\`\`\`bonsai-spoiler`],
    ["a half sentence inside the block", `${INTRO}\`\`\`bonsai-spoiler\nStory fact: ${FACT.slice(0, 20)}`],
    ["the block still open", `${INTRO}\`\`\`bonsai-spoiler\nStory fact: ${FACT}.`],
    ["the block just closed", `${INTRO}\`\`\`bonsai-spoiler\nStory fact: ${FACT}.\n\`\`\`\n\nThen pick one.`],
  ];

  function livePartial(partial: string, consent: boolean | undefined): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: true,
      selectedAttachment: null,
      ollamaContext: {
        app_id: "",
        app_context: "none",
        app_name: "Hollow Knight",
        asked_entity: "",
        ...(consent === undefined ? {} : { spoiler_consent: consent }),
      },
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadCollapsed: [],
      expandedTurnKey: "live",
      askThreadDisplayQuestion: QUESTION,
      lastExchange: null,
      isStreamingPreview: true,
      streamDisplayText: partial,
      strategySpoilerMaskingEnabled: true,
      onAskOllama: async () => {},
    };
  }

  function coverOrChip(container: HTMLElement): string[] {
    const found: string[] = [];
    if (container.querySelector(".bonsai-spoiler-reveal-target")) found.push("cover");
    if (container.textContent?.includes("tap to show")) found.push("tap to show");
    if (container.textContent?.includes("Spoiler hidden until complete")) found.push("chip");
    return found;
  }

  describe("a live answer asked with spoiler consent", () => {
    beforeEach(() => resetSpoilerFenceOpenCountForTests());

    it.each(PARTIALS)("shows no chip and no cover at any partial: %s", (_label, partial) => {
      const { container } = render(<MainTabChatTranscript {...livePartial(partial, true)} />);
      expect(coverOrChip(container)).toEqual([]);
      expect(container.textContent).toContain("Here is the plan.");
    });

    it("shows the hidden block's words as plain text from the first streamed word", () => {
      const { container } = render(<MainTabChatTranscript {...livePartial(PARTIALS[2][1], true)} />);
      expect(container.textContent).toContain(FACT);
    });

    it("covers the same stream when the turn has no consent (control)", () => {
      const covered = PARTIALS.map(([, partial]) => {
        const { container, unmount } = render(<MainTabChatTranscript {...livePartial(partial, undefined)} />);
        const found = coverOrChip(container);
        unmount();
        return found.length > 0;
      });
      /* At least the part-filled and closed shapes must be covered or chipped without consent. */
      expect(covered.slice(1).every(Boolean)).toBe(true);
    });

    it("does not let a stale earlier exchange's consent decide a live turn that has none", () => {
      const props = livePartial(PARTIALS[3][1], false);
      props.lastExchange = {
        question: "earlier question, spoilers are okay",
        answer: "earlier answer",
        spoilerConsentEffective: true,
      };
      const { container } = render(<MainTabChatTranscript {...props} />);
      expect(coverOrChip(container).length).toBeGreaterThan(0);
    });
  });
}

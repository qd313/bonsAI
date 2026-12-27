/**
 * Title: The model's thinking: the Show reasoning line, its block, and the live block
 *
 * Purpose: Pin the Show reasoning line above an answer and the block it opens, in a reopened saved chat, on B and on
 * A, and what fills the space under the question while a thinking model works. Each block below is one old test
 * file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx and buildReasoningFoldElement.tsx.
 *
 * Does not: cover the open block as a D-pad stop on the real path
 * (MainTabChatTranscript.reasoningBlockStop.test.tsx) or prove real pixels (the Deck pictures do).
 */
import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { buildReasoningFoldRow } from "../reasoning/buildReasoningFoldElement";

// Title: The Show reasoning line, and the block it opens
// Purpose: Pin the second and third of the three states — the line that appears above
//          the answer once a thinking model starts writing, its seconds, and the block a press
//          opens and a press closes.
// Used for: MainTabChatTranscript.tsx (the live turn and whichever older turn is open), and
//           buildReasoningFoldElement.tsx.
// Solves: Four rules that nothing else would catch breaking — no line on a turn with no thinking,
//         a line that never reads "0 s", a block that is closed every time a turn is drawn
//         (including a reopened saved chat), and B closing the block rather than backing the ring
//         out of the panel.
// Does not: Prove any of it on the device. The Deck rows this owes: Down from the question lands
//           on the line with the ring visible above the dock, A opens the block, A closes it, B
//           closes it, and Down from the line enters the answer.
{

  function baseProps(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "Flank it and shoot the back.",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      expandedTurnKey: "live",
      askThreadDisplayQuestion: "how do i kill the big armoured bug boss",
      lastExchange: {
        question: "how do i kill the big armoured bug boss",
        answer: "Flank it and shoot the back.",
        reasoning: { text: "The armour is on the front.\nSo flank it.", seconds: 41, tokens: 380 },
      },
      ...overrides,
    };
  }

  function foldRow(container: HTMLElement): HTMLElement | null {
    return container.querySelector(".bonsai-chat-reasoning-fold");
  }

  function foldLabel(container: HTMLElement): string {
    return foldRow(container)?.querySelector(".bonsai-chat-details-divider-label")?.textContent ?? "";
  }

  describe("the Show reasoning line above an answer", () => {
    it("appears once the answer has started, reading the seconds the model thought for", () => {
      const { container } = render(<MainTabChatTranscript {...baseProps()} />);
      expect(foldLabel(container)).toBe("Show reasoning · 41 s");
    });

    it("never shows the time of the answer before while the new one is written", () => {
      const writing = { isAsking: true, isStreamingPreview: true, streamDisplayText: "Go left at the bridge." };
      const own = { summary: null, reasoning: { partial: "The bridge is to the left.", seconds: 18 } };
      const thought = render(<MainTabChatTranscript {...baseProps({ ...writing, liveThinking: own })} />);
      expect(foldLabel(thought.container)).toBe("Show reasoning · 18 s");
      thought.unmount();
      const quick = render(<MainTabChatTranscript {...baseProps(writing)} />);
      expect(foldRow(quick.container), "it did not think, so no line").toBeNull();
    });

    it("never reads nought seconds", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            lastExchange: {
              question: "q",
              answer: "a",
              reasoning: { text: "a quick thought", seconds: 0, tokens: 2 },
            },
          })}
        />,
      );
      expect(foldLabel(container)).toBe("Show reasoning · 1 s");
    });

    it("reads one second when the computer side sent no number at all", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            lastExchange: {
              question: "q",
              answer: "a",
              reasoning: { text: "a thought", seconds: null, tokens: 2 },
            },
          })}
        />,
      );
      expect(foldLabel(container)).toBe("Show reasoning · 1 s");
    });

    it("stays away on a turn where the model did no thinking", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({ lastExchange: { question: "q", answer: "Head north." } })}
        />,
      );
      expect(foldRow(container)).toBeNull();
    });

    /* Decision: no line beside an error line, because the fold belongs to an answer. */
    it("stays away when the answer came back empty", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            ollamaResponse: "",
            lastExchange: {
              question: "q",
              answer: "",
              reasoning: { text: "I thought and wrote nothing.", seconds: 9, tokens: 20 },
            },
          })}
        />,
      );
      expect(foldRow(container)).toBeNull();
    });

    it("opens the whole thinking on a press, and closes it on another", () => {
      const { container } = render(<MainTabChatTranscript {...baseProps()} />);
      expect(container.querySelector(".bonsai-chat-reasoning-block")).toBeNull();

      fireEvent.click(foldRow(container) as HTMLElement);
      const block = container.querySelector(".bonsai-chat-reasoning-block");
      expect(block?.textContent).toBe("The armour is on the front.\nSo flank it.");
      expect(foldLabel(container)).toBe("Hide reasoning · 41 s");

      fireEvent.click(foldRow(container) as HTMLElement);
      expect(container.querySelector(".bonsai-chat-reasoning-block")).toBeNull();
      expect(foldLabel(container)).toBe("Show reasoning · 41 s");
    });

    it("draws no spinner inside the opened block", () => {
      const { container } = render(<MainTabChatTranscript {...baseProps()} />);
      fireEvent.click(foldRow(container) as HTMLElement);
      expect(
        container.querySelector(".bonsai-chat-reasoning-block .bonsai-thinking-spinner"),
      ).toBeNull();
    });
  });

  describe("a reopened saved chat", () => {
    const savedTurn: AskThreadCollapsedTurn = {
      id: "turn-1",
      question: "how do i kill the big armoured bug boss",
      answer: "Flank it and shoot the back.",
      reasoning: { text: "The armour is on the front.", seconds: 41, tokens: 380 },
    };

    it("brings the line back, closed", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            askThreadCollapsed: [savedTurn],
            expandedTurnKey: "turn-1",
            lastExchange: null,
            ollamaResponse: "",
            askThreadDisplayQuestion: "",
          })}
        />,
      );

      expect(foldLabel(container)).toBe("Show reasoning · 41 s");
      expect(container.querySelector(".bonsai-chat-reasoning-block")).toBeNull();
    });

    it("shows nothing at all on an older turn saved before thinking was kept", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            askThreadCollapsed: [{ id: "turn-1", question: "q", answer: "a" }],
            expandedTurnKey: "turn-1",
            lastExchange: null,
            ollamaResponse: "",
            askThreadDisplayQuestion: "",
          })}
        />,
      );

      expect(foldRow(container)).toBeNull();
      expect(container.querySelector(".bonsai-chat-reasoning-block")).toBeNull();
    });
  });

  /*
   * B is checked on the built row's own props rather than by firing an event: the test harness drops
   * every Steam navigation prop before it reaches the DOM, exactly as the real components consume
   * them themselves. What matters here is the wiring the device reads — the handler is attached only
   * while the block is open, and it consumes the press.
   */
  describe("B while the block is open", () => {
    function rowProps(open: boolean) {
      const el = buildReasoningFoldRow({
        turnId: "live",
        open,
        seconds: 41,
        onToggle: () => {},
        onMoveUp: () => true,
        onMoveDown: () => true,
      });
      return el.props as Record<string, unknown>;
    }

    it("closes the block and swallows the press, so the ring stays on the line", () => {
      const toggled: string[] = [];
      const el = buildReasoningFoldRow({
        turnId: "live",
        open: true,
        seconds: 41,
        onToggle: () => toggled.push("toggle"),
        onMoveUp: () => true,
        onMoveDown: () => true,
      });
      const onCancelButton = (el.props as Record<string, unknown>).onCancelButton as (
        e: unknown,
      ) => void;
      expect(onCancelButton).toBeTypeOf("function");

      let prevented = false;
      onCancelButton({ preventDefault: () => (prevented = true) });
      expect(toggled).toEqual(["toggle"]);
      expect(prevented).toBe(true);
    });

    it("is not wired at all while the block is closed, so B still backs out of the panel", () => {
      expect(rowProps(false).onCancelButton).toBeUndefined();
    });
  });

  describe("a press of A on the line", () => {
    /*
     * A tap is `onClick` and a press of A is `onOKButton`, and both are checked because only one of
     * them survives the test harness. `onActivate` is deliberately absent: Steam fires it for A as
     * well, so wiring all three would open and close the block on one press — the same trap the Show
     * details line documents.
     */
    it("is wired to the same toggle a tap uses, and to nothing else", () => {
      const pressed: string[] = [];
      const el = buildReasoningFoldRow({
        turnId: "live",
        open: false,
        seconds: 41,
        onToggle: () => pressed.push("toggle"),
        onMoveUp: () => true,
        onMoveDown: () => true,
      });
      const props = el.props as Record<string, unknown>;

      expect(props.onActivate).toBeUndefined();
      (props.onOKButton as () => void)();
      (props.onClick as () => void)();
      expect(pressed).toEqual(["toggle", "toggle"]);
    });
  });

  describe("the controller's path through the line", () => {
    it("hands Up and Down to the turn's own neighbours", () => {
      const went: string[] = [];
      const el = buildReasoningFoldRow({
        turnId: "live",
        open: false,
        seconds: 41,
        onToggle: () => {},
        onMoveUp: () => {
          went.push("up");
          return true;
        },
        onMoveDown: () => {
          went.push("down");
          return true;
        },
      });
      const props = el.props as Record<string, unknown>;
      (props.onMoveDown as () => boolean)();
      (props.onMoveUp as () => boolean)();
      expect(went).toEqual(["down", "up"]);
    });
  });
}

// Title: The model's own thinking, live under the question
// Purpose: Pin what fills the space under your question while a thinking model works — the stock
//          waiting phrase before its first thought, then the titles of the model's thinking steps
//          only (the maintainer's option B) — and prove the block gets out of the way
//          the moment the answer starts.
// Used for: MainTabChatTranscript.tsx's live turn (the first of the three states).
// Solves: The "the phrase steps aside" rule and the maintainer's call ("let it display
//         the thinking normally" -- it had been three cut-off one-line sentences) are drawing
//         decisions nothing else would notice breaking.
// Does not: Prove the block's real height, or that the newest lines stay in view — the stylesheet
//           does that (section-6.ts) and a stylesheet test pins it; the look needs a device.
{

  function baseProps(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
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
      askThreadCollapsed: [],
      expandedTurnKey: "live",
      askThreadDisplayQuestion: "how do i kill the big armoured bug boss",
      lastExchange: null,
      ...overrides,
    };
  }

  function drawn(container: HTMLElement): string | null {
    return container.querySelector<HTMLElement>(".bonsai-chat-reasoning-live")?.textContent ?? null;
  }

  describe("the space under the question while a thinking model works", () => {
    it("shows the stock waiting phrase and its spinner before the model's first thought", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({ liveThinking: { summary: "Reading the wiki. Glamorous.", reasoning: null } })}
        />,
      );

      expect(container.querySelector(".bonsai-chat-thinking-line")).not.toBeNull();
      expect(container.querySelector(".bonsai-thinking-spinner")).not.toBeNull();
      expect(container.querySelector(".bonsai-chat-reasoning-live")).toBeNull();
    });

    it("still shows the stock phrase when the thinking slice is there but empty", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            liveThinking: { summary: "Reading the wiki.", reasoning: { partial: "   ", seconds: null } },
          })}
        />,
      );

      expect(container.querySelector(".bonsai-chat-thinking-line")).not.toBeNull();
      expect(container.querySelector(".bonsai-chat-reasoning-live")).toBeNull();
    });

    /* Two real step headings from the Deck (workshop:test-evidence/plan72-F3-THINK.json), with a note under the second. */
    const TWO_STEPS =
      "1.  **Analyze the Request:** The user is stuck on the Hollow Knight Mantis boss fight.\n" +
      "2.  **Identify Game/Context:** The game is Hollow Knight. [hidden]\n" +
      '    *   Key info: "The three sisters on the thrones in the Mantis Village do not attack until you challenge them."';

    it("draws the step titles only: the finished one faded with a tick, the current one last", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({ liveThinking: { summary: "Reading the wiki.", reasoning: { partial: TWO_STEPS, seconds: 2 } } })}
        />,
      );

      const steps = [...container.querySelectorAll<HTMLElement>(".bonsai-chat-reasoning-live-step")];
      expect(steps.map((el) => el.textContent)).toEqual(["Analyze the Request ✓", "Identify Game/Context…"]);
      expect(steps[0].style.opacity).toBe("0.55");
      expect(steps[1].style.opacity).toBe("");
      expect(drawn(container)).not.toMatch(/three sisters|Key info|\[hidden\]|Hollow Knight/);
    });

    it("keeps an early step once the newest slice has moved past it", () => {
      const props = baseProps({ liveThinking: { summary: null, reasoning: { partial: TWO_STEPS, seconds: 2 } } });
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      rerender(
        <MainTabChatTranscript
          {...props}
          liveThinking={{ summary: null, reasoning: { partial: "5.  Consult Local Knowledge Base:\n[hidden]", seconds: 6 } }}
        />,
      );

      expect(
        [...container.querySelectorAll(".bonsai-chat-reasoning-live-step")].map((el) => el.textContent),
      ).toEqual(["Analyze the Request ✓", "Identify Game/Context ✓", "Consult Local Knowledge Base…"]);
    });

    it("forgets the last turn's steps once a new question empties the slice", () => {
      const props = baseProps({ liveThinking: { summary: null, reasoning: { partial: TWO_STEPS, seconds: 2 } } });
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      rerender(<MainTabChatTranscript {...props} liveThinking={{ summary: "Reading the wiki.", reasoning: null }} />);
      rerender(
        <MainTabChatTranscript
          {...props}
          liveThinking={{ summary: null, reasoning: { partial: "1.  **Analyze the Request:** a new one.", seconds: 1 } }}
        />,
      );

      expect(
        [...container.querySelectorAll(".bonsai-chat-reasoning-live-step")].map((el) => el.textContent),
      ).toEqual(["Analyze the Request…"]);
    });

    it("draws nothing for thinking with no step heading yet, and the stock phrase has stepped aside", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({
            liveThinking: { summary: "Reading the wiki.", reasoning: { partial: "The armour is on the front.", seconds: 4 } },
          })}
        />,
      );

      expect(container.querySelector(".bonsai-chat-reasoning-live")).toBeNull();
      expect(container.querySelector(".bonsai-chat-thinking-line")).toBeNull();
    });

    it("draws no spinner inside the block", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({ liveThinking: { summary: "Reading the wiki.", reasoning: { partial: TWO_STEPS, seconds: 4 } } })}
        />,
      );

      const block = container.querySelector(".bonsai-chat-reasoning-live");
      expect(block).not.toBeNull();
      expect(block?.querySelector(".bonsai-thinking-spinner")).toBeNull();
      /* And the stock phrase has stepped aside, rather than sitting above the model's own steps. */
      expect(container.querySelector(".bonsai-chat-thinking-line")).toBeNull();
    });

    it("swaps the block for the fold line the moment the answer starts", () => {
      const props = baseProps({
        liveThinking: { summary: null, reasoning: { partial: TWO_STEPS, seconds: 41 } },
      });
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      expect(container.querySelector(".bonsai-chat-reasoning-live")).not.toBeNull();
      expect(container.querySelector(".bonsai-chat-reasoning-fold")).toBeNull();

      rerender(
        <MainTabChatTranscript
          {...props}
          isStreamingPreview
          streamDisplayText="Flank it and shoot the"
        />,
      );

      expect(container.querySelector(".bonsai-chat-reasoning-live")).toBeNull();
      /*
       * The seconds come from the still-running question's own count, which the computer side stops
       * the moment the answer starts — so the number does not creep up while the answer types itself
       * out, and it already matches the one the finished answer will carry.
       */
      expect(
        container
          .querySelector(".bonsai-chat-reasoning-fold")
          ?.querySelector(".bonsai-chat-details-divider-label")?.textContent,
      ).toBe("Show reasoning · 41 s");
    });

    it("changes nothing with thinking off", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...baseProps({ liveThinking: { summary: "Reading the wiki.", reasoning: null } })}
        />,
      );

      expect(container.querySelector(".bonsai-chat-reasoning-live")).toBeNull();
      expect(container.querySelector(".bonsai-chat-thinking-line")?.textContent).toContain(
        "Reading the wiki.",
      );
    });

    /* Roadmap: "With thinking off, the waiting spinner can keep spinning through the whole answer". */
    it("with thinking off, drops the waiting line and its spinner once the answer's first words arrive", () => {
      const props = baseProps({ liveThinking: { summary: "Reading the wiki.", reasoning: null } });
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      expect(container.querySelector(".bonsai-thinking-spinner")).not.toBeNull();

      rerender(<MainTabChatTranscript {...props} isStreamingPreview streamDisplayText="Flank it and" />);

      expect(container.querySelector(".bonsai-chat-thinking-line")).toBeNull();
      expect(container.querySelector(".bonsai-thinking-spinner")).toBeNull();
    });

    it("with thinking off and no streaming preview, drops the waiting line once real answer text lands", () => {
      const props = baseProps({ liveThinking: { summary: "Reading the wiki.", reasoning: null } });
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      rerender(<MainTabChatTranscript {...props} ollamaResponse="Flank it and shoot the soft belly." />);

      expect(container.querySelector(".bonsai-chat-thinking-line")).toBeNull();
      expect(container.querySelector(".bonsai-thinking-spinner")).toBeNull();
    });
  });
}

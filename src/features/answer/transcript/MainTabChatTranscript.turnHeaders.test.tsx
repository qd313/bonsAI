/**
 * Title: The small pieces of the chat list: the "N earlier" pill, the create position, a turn's title, a collapse
 *
 * Purpose: Pin which archived turns the "N earlier" pill stands in for, what the create position shows, how an open
 * turn's question title expands and collapses, and that collapsing an open question keeps the ring on its own
 * header. Each block below is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx and buildTurnHeaderElement.tsx.
 *
 * Does not: cover how "N earlier" opens by day or game (the earlierByDay and earlierByGame files) or prove real
 * pixels (the Deck pictures do).
 */
import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { type TransparencySnapshot } from "../../../types/inputTransparency";

// Title: "N earlier" collapsed-history pill tests
// Purpose: Pin which archived turns the pill stands in for, and that expanding it reveals them.
// Used for: Regression coverage for redesign plan 28 item 13 (board 8e -> A, decision D-G).
// Solves: "Earlier" must never swallow the newest visible turn — on the ordinary path that turn
//         is archived, not live, so a naive "collapse all archived turns" hides the newest answer.
// Does not: Cover expanding the pill or the focus hand-off that follows. The pill activates through
//           `onActivate`/`onOKButton`, the same Steam A-button path every turn header uses, and the
//           test harness strips those props on purpose (src/test-harness/fakeDeckyUi.tsx) — so
//           expansion is on-Deck row CHAT-SLOTS-V3-07, not a click here.
{

  function turn(n: number): AskThreadCollapsedTurn {
    return { id: `t${n}`, question: `question number ${n}`, answer: `answer number ${n}` };
  }

  function renderTranscript(turns: AskThreadCollapsedTurn[]) {
    const props: MainTabChatTranscriptProps = {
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
      askThreadCollapsed: turns,
      expandedTurnKey: turns.length ? turns[turns.length - 1].id : "live",
      askThreadDisplayQuestion: "",
    };
    return render(<MainTabChatTranscript {...props} />);
  }

  function turnSlots(container: HTMLElement): number {
    return container.querySelectorAll(".bonsai-chat-turn-slot").length;
  }

  describe('"N earlier" collapsed history pill', () => {
    it("does not render with one archived turn", () => {
      const { container } = renderTranscript([turn(1)]);
      expect(container.querySelector(".bonsai-chat-earlier-pill")).toBeNull();
      expect(turnSlots(container)).toBe(1);
    });

    it("does not render with two archived turns, because only one of them is earlier", () => {
      const { container } = renderTranscript([turn(1), turn(2)]);
      expect(container.querySelector(".bonsai-chat-earlier-pill")).toBeNull();
      expect(turnSlots(container)).toBe(2);
    });

    it("collapses the older turns behind one pill and always keeps the newest visible", () => {
      const { container } = renderTranscript([turn(1), turn(2), turn(3), turn(4)]);
      expect(container.querySelector(".bonsai-chat-earlier-pill")?.textContent).toBe("3 earlier");
      expect(turnSlots(container)).toBe(1);
      expect(container.textContent).toContain("question number 4");
      expect(container.textContent).not.toContain("question number 1");
    });

    it("counts every older turn, not just the ones it can fit", () => {
      const { container } = renderTranscript([turn(1), turn(2), turn(3), turn(4), turn(5), turn(6)]);
      expect(container.querySelector(".bonsai-chat-earlier-pill")?.textContent).toBe("5 earlier");
      expect(turnSlots(container)).toBe(1);
    });

    it("renders nothing at all with no turns", () => {
      const { container } = renderTranscript([]);
      expect(container.querySelector(".bonsai-chat-earlier-pill")).toBeNull();
      expect(turnSlots(container)).toBe(0);
    });
  });
}

// Title: [+] create-position screen tests
// Purpose: Pin what the create position shows and, as importantly, what it hides.
// Used for: Regression coverage for the "two new chat screens" report, 2026-08-31.
// Solves: Cycling onto [+] leaves the active slot alone by design, so anything slot-specific that
//         keeps rendering there — the session context strip, Save chat — describes a slot the
//         screen claims not to be. On device that made [+] and a real empty slot look like
//         interchangeable "new chat screens".
// Does not: Cover the Ask-from-[+] flow (create first, then submit) — that lives in MainTab and
//           is proven on-Deck (CHAT-SLOTS-V3-15).
{

  const TURNS: AskThreadCollapsedTurn[] = [
    { id: "t1", question: "old question", answer: "old answer" },
  ];

  function renderTranscript(overrides: Partial<MainTabChatTranscriptProps> = {}) {
    const props: MainTabChatTranscriptProps = {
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
      canSaveDesktopNote: true,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: TURNS,
      expandedTurnKey: "t1",
      askThreadDisplayQuestion: "",
      transparencySnapshot: { raw_question: "old question" } as TransparencySnapshot,
      ...overrides,
    };
    return render(<MainTabChatTranscript {...props} />);
  }

  describe("the [+] create-position screen", () => {
    it("shows the empty state and hides the active slot's transcript", () => {
      const { container } = renderTranscript({ showEmptySlotPreview: true });
      expect(container.querySelector(".bonsai-chat-empty-state")).not.toBeNull();
      expect(container.querySelector(".bonsai-chat-turn-slot")).toBeNull();
      expect(container.textContent).not.toContain("old question");
    });

    it("hides the active slot's session context strip and Save chat", () => {
      const { container } = renderTranscript({ showEmptySlotPreview: true });
      expect(container.querySelector(".bonsai-session-context-strip")).toBeNull();
      expect(container.querySelector(".bonsai-save-chat-desktop-row")).toBeNull();
    });

    /* Plan 74 P74-LOCAL-CMD-CHAT: cycling to [+] must not draw the last reply's lines on the
       new-chat spot. */
    it("hides the last reply's slow-answer lines", () => {
      const props = {
        ollamaResponse: "The Tank is weak against fire.",
        elapsedSeconds: 99,
      };
      const there = renderTranscript({ ...props, showEmptySlotPreview: true });
      expect(there.container.textContent).not.toContain("prefer GPU");
    });

    /* The transcript is the witness that the gate is [+]-only. Save chat used to be one too; since
       plan 72 it is an action in the chats menu (ChatsMenu.tsx), so no chat draws the old button under
       its last answer any more, even one with an answer to save. */
    it("keeps an ordinary slot's transcript, with no Save chat button under it", () => {
      const { container } = renderTranscript({ canSaveDesktopNote: true });
      expect(container.textContent).toContain("old question");
      expect(container.querySelector(".bonsai-save-chat-desktop-row")).toBeNull();
      expect(container.textContent).not.toContain("Save chat to Desktop");
    });
  });
}

// Title: Turn header question-title expand/collapse tests
// Purpose: Pin D60 — an OPEN turn's question header shows the whole question; a CLOSED turn keeps
//          today's single cut line. Regression coverage for roadmap "the question you just asked
//          is cut to one line" (two-star, chat).
// Used for: MainTabChatTranscript turn header title rendering, archived and live turns.
// Solves: The question was cut twice — a 60-letter slice in chatTurnTitle.ts, then a one-line CSS
//         rule that cuts again around 48 letters — so the 60-letter cap was never actually seen.
//         D60 (docs/audit/maintainer-decisions-locked.md) settled: open reuses the existing A-button
//         open state (no new D-pad stop), full text up to a five-line cap.
// Does not: Cover the five-line CSS clamp itself (jsdom does not compute layout) or the focus-driven
//           fade cue for a cut CLOSED question — that is a separate Features entry (D60 Q3), not
//           built here.
{

  const LONG_QUESTION =
    "What is the single best strategy for dealing with a swarm of exploders " +
    "when I only have the starter loadout and no upgrades yet at all";

  function baseProps(): MainTabChatTranscriptProps {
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
    };
  }

  function titleText(container: HTMLElement): string | null {
    return container.querySelector(".bonsai-chat-turn-row-title")?.textContent ?? null;
  }

  describe("turn header question title — open vs closed (D60)", () => {
    it("shows the whole question, un-truncated, when the live turn is open", () => {
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        askThreadDisplayQuestion: LONG_QUESTION,
        expandedTurnKey: "live",
      };
      const { container } = render(<MainTabChatTranscript {...props} />);
      expect(titleText(container)).toBe(LONG_QUESTION);
    });

    it("keeps today's single cut line when the live turn is closed", () => {
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        askThreadDisplayQuestion: LONG_QUESTION,
        isAsking: true,
        expandedTurnKey: null,
      };
      const { container } = render(<MainTabChatTranscript {...props} />);
      const text = titleText(container);
      expect(text).not.toBe(LONG_QUESTION);
      expect(text?.length).toBe(60);
      expect(text?.endsWith("…")).toBe(true);
    });

    it("shows the whole question, un-truncated, for an OPEN archived turn", () => {
      const turn: AskThreadCollapsedTurn = {
        id: "t1",
        question: LONG_QUESTION,
        answer: "Kite them into a corridor.",
      };
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        askThreadCollapsed: [turn],
        expandedTurnKey: "t1",
      };
      const { container } = render(<MainTabChatTranscript {...props} />);
      expect(titleText(container)).toBe(LONG_QUESTION);
    });

    it("keeps today's single cut line for a CLOSED archived turn", () => {
      const turn: AskThreadCollapsedTurn = {
        id: "t1",
        question: LONG_QUESTION,
        answer: "Kite them into a corridor.",
      };
      const other: AskThreadCollapsedTurn = { id: "t2", question: "a short one", answer: "ok" };
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        askThreadCollapsed: [turn, other],
        expandedTurnKey: "t2",
      };
      const { container } = render(<MainTabChatTranscript {...props} />);
      const titles = Array.from(container.querySelectorAll(".bonsai-chat-turn-row-title")).map(
        (el) => el.textContent
      );
      const closedTitle = titles.find((t) => t !== "a short one");
      expect(closedTitle).not.toBe(LONG_QUESTION);
      expect(closedTitle?.length).toBe(60);
      expect(closedTitle?.endsWith("…")).toBe(true);
    });
  });
}

// Title: Collapsing an open question keeps the ring on its own header
// Purpose: Pin the fix for roadmap "Pressing A on an open question closes it and drops the
//          highlight" — the answer used to fold away with the ring landing nowhere, so the next
//          D-pad press had to place it fresh instead of moving it.
// Used for: MainTabChatTranscript.tsx's collapse-refocus effect (the useLayoutEffect keyed on
//           expandedTurnKey, and the headerRef plumbed into buildTurnHeaderElement).
// Solves: While a turn is open and offers Retry (D77), activation sits on the INNER
//         `.bonsai-chat-turn-row-body` stop. Collapsing drops Retry, which changes the header
//         from two child stops to one and unmounts whichever stop held the ring — Steam had
//         nothing left to fall back to (seen 2026-09-06 while checking the corner icons;
//         workshop:test-evidence/press-question-not-retry.json: press routed, focus moved the
//         question -> "nothing"). The header's OUTER element keeps the same key across that
//         change, so this hands the ring back to it once the turn collapses.
// Does not: Prove the fix on-device. The Deck check this owes: open the newest question, press A
//           to close it, and confirm the highlight stays on the question's own row rather than
//           needing an extra press to place it again.
{

  function baseProps(): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "the boss enters phase two at half health",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      askThreadDisplayQuestion: "what about its second phase",
      onRetryLastResponse: () => {},
    };
  }

  function outerHeaderEl(container: HTMLElement): HTMLElement | null {
    /*
     * All three of the header's own elements (outer row, inner body while Retry shows, and the
     * title span) carry the same data-bonsai-turn-id — the outer one is the first in document
     * order, which is exactly the element the fix hands the ring back to.
     */
    return container.querySelector('[data-bonsai-turn-id="live"]');
  }

  describe("collapsing an open question keeps the ring on its own header", () => {
    it("focuses the header's outer row once the live turn collapses", () => {
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        expandedTurnKey: "live",
      };
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);

      const headerBefore = outerHeaderEl(container);
      expect(headerBefore).not.toBeNull();
      /*
       * jsdom only moves `document.activeElement` for an element Decky itself has already made
       * focusable on device (a real tabindex, assigned once Steam registers the control) — this
       * stub carries none, so a spy on the element's own `focus` proves the call happened without
       * this test stamping a tabindex onto it. Stamping one here would repeat exactly the mistake
       * AGENTS.md's focus-graph section warns against: a real Steam-owned control can carry no
       * tabindex at all, and "add one when missing" broke three of them on device (PERM-JUMP-01).
       */
      const focusSpy = vi.spyOn(headerBefore as HTMLElement, "focus");

      rerender(<MainTabChatTranscript {...props} expandedTurnKey={null} />);

      const headerAfter = outerHeaderEl(container);
      /* Same DOM node survives the collapse — proves the fix hands focus to the row that stayed on
         screen, not to some freshly-mounted replacement. */
      expect(headerAfter).toBe(headerBefore);
      expect(focusSpy).toHaveBeenCalledWith({ preventScroll: true });
    });

    it("does nothing when a turn opens rather than closes", () => {
      const props: MainTabChatTranscriptProps = {
        ...baseProps(),
        expandedTurnKey: null,
      };
      const { container, rerender } = render(<MainTabChatTranscript {...props} />);
      const header = outerHeaderEl(container);
      expect(header).not.toBeNull();
      const focusSpy = vi.spyOn(header as HTMLElement, "focus");

      rerender(<MainTabChatTranscript {...props} expandedTurnKey="live" />);

      /* Opening is not the bug this fix addresses — nothing should move focus on the way in. */
      expect(focusSpy).not.toHaveBeenCalled();
    });
  });
}

/**
 * Title: Panels and lines drawn under or inside an answer
 *
 * Purpose: Pin what the drawn answer shows in its panels and lines: the merged Show details and Show diagnostics,
 * the strategy panels that follow the newest answer, the "No close match" line that is never taken off the screen,
 * and the gap under the "From the notes" card. Each block below is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx, buildKbNotesBlockElement.tsx and the strategy panels.
 *
 * Does not: walk the D-pad (the walk files do) or prove real pixels (the Deck pictures do). The topic is loose:
 * these files are grouped for what each looks for in the drawn answer.
 */
import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { type LastExchangeSnapshot } from "../../../types/backgroundAsk";
import {
  type AskDiagnosticsSnapshot,
  type ContextChip,
  type KbAttachedNote,
  type TransparencySnapshot,
} from "../../../types/inputTransparency";
import {
  type AskThreadCollapsedTurn,
  type StrategyChecklistState,
  type StrategyGuideBranchesPayload,
} from "../../../types/bonsaiUi";
import { readFileSync } from "node:fs";
import { findSrcFile } from "../../../test-harness/repoPaths";
import { buildAnswerBubbleSection } from "../bubble/answerBubble";

// Title: Fold diagnostics into details tests
// Purpose: Pin the merged Show details / Show diagnostics surface — one entry point, diagnostics
//          reachable only via the Developer details chip, same verbose-logging gate as before.
// Used for: Regression coverage for roadmap "Fold Show diagnostics into Show details".
// Solves: The two-button shape (Show details next to Show diagnostics) cost a QA cycle on
//         2026-08-17 because neither name said which was which.
// Does not: Cover the D-pad focus graph change — see liveTurnFocusGraph.test.ts.
{

  const DEVELOPER_CHIP: ContextChip = {
    id: "developer",
    rank: 999,
    label: "Developer details",
    attached: true,
    tier_class: "",
    body: {
      title: "Full transparency snapshot",
      paths: [],
      bullets: ["Raw RPC snapshot JSON below"],
    },
  };

  const ASK_DIAGNOSTICS: AskDiagnosticsSnapshot = {
    models_before_policy: ["llama3:8b", "llama3:70b"],
    models_after_policy: ["llama3:8b"],
    model_succeeded: "llama3:8b",
    policy_tier: "foss",
  };

  function snapshot(overrides: Partial<TransparencySnapshot> = {}): TransparencySnapshot {
    return {
      route: "ollama",
      raw_question: "how do i dodge the exploders",
      sanitizer_action: "none",
      sanitizer_reason_codes: [],
      text_after_sanitizer: "how do i dodge the exploders",
      ollama_model: "llama3:8b",
      system_prompt: null,
      user_text_for_model: null,
      user_image_count: 0,
      attachment_paths: [],
      assistant_raw: null,
      assistant_after_attachment_format: null,
      final_response: "Keep your distance and strafe.",
      applied: null,
      success: true,
      app_id: "",
      app_name: "",
      pc_ip: "",
      error_message: "",
      elapsed_seconds: 1.2,
      context_chips: [DEVELOPER_CHIP],
      ask_diagnostics: ASK_DIAGNOSTICS,
      ...overrides,
    };
  }

  const LAST_EXCHANGE: LastExchangeSnapshot = {
    question: "how do i dodge the exploders",
    answer: "Keep your distance and strafe.",
  };

  function renderTranscript(overrides: Partial<MainTabChatTranscriptProps>) {
    const props: MainTabChatTranscriptProps = {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "Keep your distance and strafe.",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      expandedTurnKey: "live",
      askThreadDisplayQuestion: "how do i dodge the exploders",
      lastExchange: LAST_EXCHANGE,
      onRetryLastResponse: () => {},
      ...overrides,
    };
    return render(<MainTabChatTranscript {...props} />);
  }

  function clickShowDetails(container: HTMLElement) {
    const toggle = container.querySelector('[aria-label="Show details"]');
    expect(toggle).not.toBeNull();
    fireEvent.click(toggle!);
  }

  /*
   * Roadmap: "Fold Show diagnostics into Show details" (closed 2026-08-28). Two adjacent buttons
   * (Show details / Show diagnostics) used to do overlapping jobs — this suite pins the merged
   * shape: exactly one entry point, and the raw ask_diagnostics dump reachable only by opening it
   * and landing on the "Developer details" chip, still gated on desktop verbose logging.
   */
  describe("Show diagnostics folded into Show details", () => {
    it("never renders the old standalone Ask diagnostics control", () => {
      const { container } = renderTranscript({
        transparencySnapshot: snapshot(),
        desktopAskVerboseLogging: true,
      });

      // Before Show details is opened.
      expect(container.querySelector(".bonsai-ask-diagnostics")).toBeNull();
      expect(container.textContent).not.toContain("Show diagnostics");

      clickShowDetails(container);

      // And after — the second button never comes back.
      expect(container.querySelector(".bonsai-ask-diagnostics")).toBeNull();
      expect(container.textContent).not.toContain("Show diagnostics");
      expect(container.textContent).not.toContain("Hide diagnostics");
    });

    it("shows the raw ask_diagnostics JSON inside the Developer details chip once details are open", () => {
      const { container } = renderTranscript({
        transparencySnapshot: snapshot(),
        desktopAskVerboseLogging: true,
      });

      clickShowDetails(container);

      expect(container.textContent).toContain("Developer details");
      expect(container.textContent).toContain("models_before_policy");
      expect(container.textContent).toContain("llama3:70b");
    });

    it("keeps the diagnostics JSON out of the chip body when desktop verbose logging is off", () => {
      const { container } = renderTranscript({
        transparencySnapshot: snapshot(),
        desktopAskVerboseLogging: false,
      });

      clickShowDetails(container);

      // The chip itself (and its lightweight summary) still renders — only the raw dump is gated.
      expect(container.textContent).toContain("Developer details");
      expect(container.textContent).not.toContain("models_before_policy");
    });

    it("keeps the diagnostics JSON out when the backend returned none, even with logging on", () => {
      const { container } = renderTranscript({
        transparencySnapshot: snapshot({ ask_diagnostics: null }),
        desktopAskVerboseLogging: true,
      });

      clickShowDetails(container);

      expect(container.textContent).toContain("Developer details");
      expect(container.textContent).not.toContain("models_before_policy");
    });
  });
}

// (no header in the old file)
{

  const BRANCHES: StrategyGuideBranchesPayload = {
    question: "Which exploder problem are you hitting?",
    options: [
      { id: "swarm", label: "They swarm me in tunnels" },
      { id: "chip", label: "They chip my shield on open ground" },
    ],
  };

  const CHECKLIST: StrategyChecklistState = {
    title: "Before the next dive",
    items: [
      { id: "kite", label: "Kite them into a corridor" },
      { id: "shield", label: "Save the shield for the third wave" },
    ],
    checkedIds: [],
  };

  const ARCHIVED_TURN: AskThreadCollapsedTurn = {
    id: "53780637-0d91-46bc-b29c-4eb56427ee11",
    question: "how do i deal with the exploders",
    answer: "Keep your distance and let them come to you.",
    transparency: null,
  };

  function renderTranscript(overrides: Partial<MainTabChatTranscriptProps>) {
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
      askMode: "strategy",
      strategyGuideBranches: BRANCHES,
      onStrategyBranchPick: () => {},
      strategyChecklist: CHECKLIST,
      onStrategyChecklistToggle: () => {},
      ...overrides,
    };
    return render(<MainTabChatTranscript {...props} />);
  }

  describe("strategy panels follow the newest answer, live or archived", () => {
    /*
     * STRAT-BRANCH-01, frontend half. The backend parsed two branch options and the picker still did
     * not appear on device, because both panels were gated on `expandedTurnKey === "live"` and the
     * post-Ask slot reload re-points that key at the archived turn's id the instant the answer lands
     * (useChatSlots.applySlotTranscript). This is the state the device was measured in: one archived
     * turn, expanded, nothing live. Before the fix both counts here were 0.
     */
    it("renders the picker and the checklist on an expanded archived turn", () => {
      const { container } = renderTranscript({
        askThreadCollapsed: [ARCHIVED_TURN],
        expandedTurnKey: ARCHIVED_TURN.id,
        askThreadDisplayQuestion: "",
        lastExchange: {
          question: ARCHIVED_TURN.question,
          answer: ARCHIVED_TURN.answer,
        } as MainTabChatTranscriptProps["lastExchange"],
      });

      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(1);
      expect(container.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(2);
      expect(container.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
    });

    /*
     * The panels sit between the answer bubble and the reply actions in the live turn, and their D-pad
     * edge exits return false so the parent turn-slot Focusable walks to those two siblings. Rendering
     * them anywhere else in the archived slot would silently reroute the walk, so order is asserted
     * rather than mere presence.
     */
    it("keeps the picker between the answer bubble and the reply actions", () => {
      const { container } = renderTranscript({
        askThreadCollapsed: [ARCHIVED_TURN],
        expandedTurnKey: ARCHIVED_TURN.id,
        lastExchange: {
          question: ARCHIVED_TURN.question,
          answer: ARCHIVED_TURN.answer,
        } as MainTabChatTranscriptProps["lastExchange"],
        onRetryLastResponse: () => {},
      });

      const slot = container.querySelector(".bonsai-chat-turn-slot");
      expect(slot).not.toBeNull();
      const children = Array.from(slot!.children);
      const indexOf = (selector: string) =>
        children.findIndex((el) => el.matches(selector) || el.querySelector(selector));

      const bubble = indexOf(".bonsai-chat-ai-bubble");
      const picker = indexOf(".bonsai-strategy-branch-picker");
      const checklist = indexOf(".bonsai-strategy-checklist-panel");

      expect(bubble).toBeGreaterThanOrEqual(0);
      expect(picker).toBeGreaterThan(bubble);
      expect(checklist).toBeGreaterThan(picker);
    });

    /*
     * Both payloads describe the newest answer only. Attaching them to an older expanded turn would
     * offer branches for an answer that is no longer the one on screen.
     */
    it("does not attach the panels to an older expanded turn", () => {
      const older: AskThreadCollapsedTurn = {
        id: "older-turn",
        question: "what does the drop pod do",
        answer: "It extracts you.",
        transparency: null,
      };
      const { container } = renderTranscript({
        askThreadCollapsed: [older, ARCHIVED_TURN],
        expandedTurnKey: older.id,
      });

      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(0);
      expect(container.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(0);
    });

    /* The live path is unchanged: a still-live answer keeps both panels. */
    it("still renders both panels on the live turn", () => {
      const { container } = renderTranscript({
        askThreadDisplayQuestion: "how do i deal with the exploders",
        ollamaResponse: "Keep your distance and let them come to you.",
        expandedTurnKey: "live",
      });

      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(1);
      expect(container.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
    });

    /* Never two copies: a live turn and an archived turn can be on screen at the same time. */
    it("renders the panels once when a live turn and an archived turn coexist", () => {
      const { container } = renderTranscript({
        askThreadCollapsed: [ARCHIVED_TURN],
        askThreadDisplayQuestion: "and what about the shellbacks",
        expandedTurnKey: ARCHIVED_TURN.id,
      });

      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(1);
      expect(container.querySelectorAll(".bonsai-strategy-checklist-panel")).toHaveLength(1);
    });
  });

  /*
   * Terse mode (Speed answers in three lines) ends every Speed reply with the same branch menu a
   * Strategy reply gets. The picker is drawn from the menu itself, not from the ask mode, so a Speed
   * transcript with a menu shows it, and one without a menu shows none.
   */
  describe("the branch picker on a Speed answer (Terse mode)", () => {
    const baseOverrides = {
      askMode: "speed" as const,
      strategyChecklist: null,
      askThreadCollapsed: [ARCHIVED_TURN],
      expandedTurnKey: ARCHIVED_TURN.id,
      lastExchange: {
        question: ARCHIVED_TURN.question,
        answer: ARCHIVED_TURN.answer,
      } as MainTabChatTranscriptProps["lastExchange"],
    };

    it("draws the picker when a Speed answer came with a menu", () => {
      const { container } = renderTranscript(baseOverrides);
      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(1);
      expect(container.querySelectorAll(".bonsai-strategy-branch-btn")).toHaveLength(2);
    });

    it("draws no picker when a Speed answer came without one", () => {
      const { container } = renderTranscript({ ...baseOverrides, strategyGuideBranches: null });
      expect(container.querySelectorAll(".bonsai-strategy-branch-picker")).toHaveLength(0);
    });
  });
}

// Title: The "No close match" line is never taken off the screen
// Purpose: Pin that an answer the back end saved with its "No close match in my notes" line shows
//          that line, even when the answer's words echo an attached note and the gold notes block
//          shows under it (plan 98, consult 1). The screen used to delete the line in that case
//          (plan 87 K1), which hid the warning exactly when the AI had built an answer on a wrong
//          note (the made-up "Bone Hydra" in Hades). The back end now adds the line only when the
//          question names a thing no attached note mentions (plan 98 lane L), and a block and the
//          line on the same reply is allowed (the maintainer's call, 2026-09-07). Every case is a
//          real saved turn from the fixtures file the notes-block rule is tested on (question,
//          answer and attached notes word for word), so the shape is the one the back end emits.
// Used for: MainTabChatTranscript.tsx.
// Does not: Decide whether the back end should add the line (that is kb_not_in_notes_notice.py)
//           or judge an answer. It renders the transcript the way the Deck does and reads what is
//           on the page.
{

  type Case = { why: string; question: string; answer: string; notes: Partial<KbAttachedNote>[] };

  const fixtures = JSON.parse(
    readFileSync(findSrcFile("kbNoteUsedByAnswer.fixtures.json"), "utf-8")
  ) as Case[];

  const LINE = "No close match in my notes";
  /** The footer exactly as kb_not_in_notes_notice.py appends it (blank line, rule, italic line). */
  const FOOTER = "\n\n—\n*No close match in my notes, this answer leans on the model's own knowledge.*";

  function fixture(why: string): Case {
    const hit = fixtures.find((c) => c.why.startsWith(why));
    expect(hit, `no fixture starting "${why}"`).toBeTruthy();
    return hit!;
  }

  function archivedTurn(question: string, answer: string, notes: Partial<KbAttachedNote>[]): AskThreadCollapsedTurn {
    return {
      id: "t1",
      question,
      answer,
      transparency: {
        route: "ollama",
        success: true,
        context_chips: [{ id: "kb", rank: 1, label: "KB", attached: true, tier_class: "", body: { title: "t", paths: [], bullets: [] } }],
        overflow_skips: [],
        kb_attached_notes: notes as KbAttachedNote[],
      },
    };
  }

  function props(turn: AskThreadCollapsedTurn): MainTabChatTranscriptProps {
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
      askMode: "strategy",
      askThreadCollapsed: [turn],
      expandedTurnKey: turn.id,
      askThreadDisplayQuestion: "",
      lastExchange: null,
    };
  }

  function screenOf(turn: AskThreadCollapsedTurn) {
    const { container } = render(<MainTabChatTranscript {...props(turn)} />);
    return {
      hasLine: (container.textContent ?? "").includes(LINE),
      hasBlock: container.querySelector(".bonsai-kb-notes-block") !== null,
      text: container.textContent ?? "",
    };
  }

  describe("a saved answer shows its No close match line, whatever the notes block shows", () => {
    it("answer echoes an attached note (shotgun answered from the Gravity Gun note): block and line both show", () => {
      const c = fixture("the shotgun question");
      expect(c.answer).toContain(LINE); // the saved answer really carries the footer
      const screen = screenOf(archivedTurn(c.question, c.answer, c.notes));
      expect(screen.hasBlock).toBe(true);
      expect(screen.hasLine).toBe(true);
    });

    it("answer named the boss the question only described (Broken Vessel): block and line both show", () => {
      const c = fixture("the boss past the crystal spike area");
      expect(c.answer).toContain(LINE);
      const screen = screenOf(archivedTurn(c.question, c.answer, c.notes));
      expect(screen.hasBlock).toBe(true);
      expect(screen.hasLine).toBe(true);
    });

    it("notes attached but none used (the 2026-10-08 Deck case): line stays, no block", () => {
      // Real Deep Rock Galactic: Survivor notes (the first fixture), the horse question from the
      // Deck evidence file, and the reply it described: no horses, then the footer.
      const drg = fixture("Driller upgrades");
      const question = "in deep rock galactic survivor how do I tame a horse";
      const answer = `There is nothing about horses in Deep Rock Galactic: Survivor, so I have no info on taming one.${FOOTER}`;
      const screen = screenOf(archivedTurn(question, answer, drg.notes));
      expect(screen.hasBlock).toBe(false);
      expect(screen.hasLine).toBe(true);
    });

    it("notes attached, none used, on the Half-Life horse reply: line stays, no block", () => {
      const c = fixture("taming a horse");
      const screen = screenOf(archivedTurn(c.question, c.answer, c.notes));
      expect(screen.hasBlock).toBe(false);
      expect(screen.hasLine).toBe(true);
    });

    it("a reply with no footer is untouched whatever the notes did", () => {
      const c = fixture("electrified water");
      expect(c.answer).not.toContain(LINE);
      const screen = screenOf(archivedTurn(c.question, c.answer, c.notes));
      expect(screen.hasBlock).toBe(true);
      expect(screen.hasLine).toBe(false);
      expect(screen.text).toContain(c.answer.split("\n")[0]!.slice(0, 20));
    });
  });

  describe("the newest answer (the live slot) shows the line the same way", () => {
    function liveScreen(question: string, answer: string, notes: Partial<KbAttachedNote>[]) {
      const { container } = render(
        <MainTabChatTranscript
          {...props(archivedTurn(question, answer, notes))}
          askThreadCollapsed={[]}
          expandedTurnKey="live"
          askThreadDisplayQuestion={question}
          ollamaResponse={answer}
          lastExchange={{ question, answer }}
          liveThinking={{ summary: null, reasoning: null, kbAttachedNotes: notes as KbAttachedNote[] }}
          transparencySnapshot={null}
        />
      );
      return {
        hasLine: (container.textContent ?? "").includes(LINE),
        hasBlock: container.querySelector(".bonsai-kb-notes-block") !== null,
      };
    }

    it("keeps the line on a finished answer that echoes a note, and the block shows too", () => {
      const c = fixture("the shotgun question");
      expect(liveScreen(c.question, c.answer, c.notes)).toEqual({ hasLine: true, hasBlock: true });
    });

    it("keeps the line on a finished answer that used none, and no block shows", () => {
      const c = fixture("taming a horse");
      expect(liveScreen(c.question, c.answer, c.notes)).toEqual({ hasLine: true, hasBlock: false });
    });
  });
}

// Title: Room under the "From the notes" card
// Purpose: Pin that the bronze note card keeps a gap under it, so on the newest answer (the card is
//          the last thing in the chat) it does not touch the suggestion chip row below
//          (P79-M10-CARD-CHIP-GAP: Deck measured 0 px).
// Used for: buildKbNotesBlockElement.tsx via MainTabChatTranscript.tsx.
// Does not: Prove the pixels on the Deck, and does not test the chip row itself.
{

  describe("the note card on the newest answer", () => {
    it("has 8 px above and an empty 8 px non-focus spacer below, so the chip row below does not touch it", () => {
      const turn: AskThreadCollapsedTurn = {
        id: "t1",
        question: "what is a good first upgrade in Hollow Knight",
        answer: "Nail upgrades and Pale Ore are a good first upgrade.",
        transparency: {
          route: "ollama",
          success: true,
          context_chips: [],
          overflow_skips: [],
          kb_attached_notes: [
            {
              name: "Nail upgrades and Pale Ore",
              kind: "mechanic",
              card: "Pale Ore upgrades the nail.",
              trust_tier: "wiki_verified",
              source_host: "hollowknight.wiki",
              source_license: "CC-BY-SA-4.0",
              domain: "strategy",
              game_title: "Hollow Knight",
            },
          ],
        },
      };
      const props = {
        fullBleedRowStyle: {},
        isAsking: false,
        selectedAttachment: null,
        ollamaContext: {},
        unifiedInput: "",
        showSlowWarning: false,
        latencyWarningSeconds: 30,
        ollamaResponse: "",
        elapsedSeconds: null,
        lastApplied: null,
        canSaveDesktopNote: false,
        onOpenDesktopNoteSave: () => {},
        askMode: "strategy",
        askThreadCollapsed: [turn],
        expandedTurnKey: turn.id,
        askThreadDisplayQuestion: "",
        lastExchange: null,
      } as unknown as MainTabChatTranscriptProps;
      const { container } = render(<MainTabChatTranscript {...props} />);
      const card = container.querySelector(".bonsai-kb-notes-block") as HTMLElement;
      expect(card).not.toBeNull();
      expect(card.style.marginTop).toBe("8px");
      const gap = card.nextElementSibling as HTMLElement;
      expect(gap?.className).toBe("bonsai-kb-notes-block-gap");
      expect(gap.style.height).toBe("8px");
      expect(gap.getAttribute("aria-hidden")).toBe("true");
      expect(gap.hasAttribute("tabindex")).toBe(false);
      expect(gap.style.pointerEvents).toBe("none");
      expect(gap.children.length).toBe(0);
      /* The turn slot lays its children out with a row gap (real stylesheet rule). Total room from the
         card's bottom to whatever comes next = spacer + the gap between card and spacer, which is that
         row gap only if the two are separate children of the slot. */
      const slotGap = Number(/bonsai-chat-turn-slot \{[^}]*?gap: (\d+)px/.exec(buildAnswerBubbleSection())?.[1]);
      expect(slotGap).toBeGreaterThan(0);
      const parent = card.parentElement as HTMLElement;
      const gapBetween = parent.classList.contains("bonsai-chat-turn-slot") ? slotGap : 0;
      expect(parent.contains(gap)).toBe(true);
      expect(parent.className).not.toContain("bonsai-chat-turn-slot");
      expect(gap.style.height === "8px" ? 8 + gapBetween : -1).toBe(8);
    });
  });
}

/**
 * Title: D-pad walks over the rows under an answer: a checklist, the Copy icon, the Show details chips
 *
 * Purpose: Walk the real transcript in the panel's page onto a Strategy checklist drawn alone, along the Copy icon
 * and a checklist, and through the Show details chips and the Session chip while the page may lack focus. Each block
 * below is one old test file, with its own header above it.
 *
 * Used for: buildAnswerBubbleElement.tsx, buildAnswerCornerSlots.tsx, liveTurnFocusGraph.ts,
 * buildTurnHeaderElement.tsx, ContextChipLadder.tsx and buildDetailsPanelElement.tsx.
 *
 * Does not: prove real pixels or colours (the Deck pictures do), or cover the summed-up row
 * (MainTabChatTranscript.summaryNote.test.tsx).
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  QUESTION_BOX,
  dockChipsStop,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type ChipLayout,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import { type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { repoRoot } from "../../../test-harness/repoPaths";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";
import { buildToastAnswerLines } from "../notices/toastAnswerPreview";
import { CHECKLIST_ALONE_TEXT } from "./noWordsAnswer";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { registerNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { focusBottomOfNewestReply } from "../../../shared/dpad/liveTurnFocusGraph";
import { type KbAttachedNote, type TransparencySnapshot } from "../../../types/inputTransparency";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

// Title: A checklist alone stands alone: no answer bubble, and the D-pad walks straight onto its steps
// Purpose: Pin board 11 tab 6's second pick (card f2-B, plan 111) at the level the Deck check looks at: what is
//          drawn and where the ring goes. When the AI wrote only a checklist there is no answer bubble and so no
//          Copy; the steps, the rating row and Show details are there. Down from the question lands on step 1, Up
//          from step 1 goes back to it, no press is dead, no stop comes twice; with the lines that can stand
//          between (Show reasoning, the summed-up row), in a reopened chat, with an older question above it, and
//          where the list itself is not drawn: there an ordinary answer bubble says it was a checklist.
// Used for: buildAnswerBubbleElement.tsx, liveTurnFocusGraph.ts (`focusIntoAnswerBody`), buildTurnHeaderElement.tsx
//          (`focusAboveMissingAnswer`) and the checklist and rating row that call them. The answer's text is the
//          back end's own mark (tests/contracts/no-words-answers.json).
// Solves: "No response text." stood over a checklist that was fine.
// Does not: Decide which answer is a checklist alone (tests/test_no_words_answers.py), or walk a checklist that
//          has an answer over it (MainTabChatTranscript.checklistCopyWalk.test.tsx).
{
  const MARK = (JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "no-words-answers.json"), "utf-8")) as { checklist_alone: string })
    .checklist_alone;
  const SHOWN = "The answer is a checklist, with no other words.";
  const ASKED = "give me the steps to reach the City of Tears";
  const QUESTION = "question";
  const STEPS = ["Take the lift down", "Cross the Fungal Wastes", "Go through the big door"];
  const HELPFUL = "Mark reply helpful";
  const DETAILS = "Show details";
  const REASONING = "Show reasoning";
  const NOTE = "summed-up row";
  const DOCK = ["suggestion chips", QUESTION_BOX];
  const STAMP =
    ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header:not(.bonsai-chat-turn-row-header--with-retry), " +
    ".bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-chat-reasoning-fold";

  const host = () => panel.page().host;

  function names(el: HTMLElement): string | null {
    if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
    if (el.classList.contains("bonsai-chat-summary-note")) return NOTE;
    if (el.classList.contains("bonsai-chat-turn-row-body")) return QUESTION;
    if (el.classList.contains("bonsai-chat-turn-row-header")) return `row: ${el.textContent?.trim()}`;
    if (el.classList.contains("bonsai-strategy-checklist-step")) return el.textContent?.replace(/^✔/, "").trim() ?? null;
    if (el.textContent?.trim().startsWith(REASONING)) return REASONING;
    return null;
  }

  const LIST: Partial<MainTabChatTranscriptProps> = {
    lastExchange: { question: ASKED, answer: MARK, askMode: "strategy" },
    liveReplyFeedbackRating: null,
    strategyChecklist: {
      title: "Reach the City of Tears",
      items: STEPS.map((label, i) => ({ id: `s${i + 1}`, label })),
      checkedIds: [],
      revealedIds: STEPS.map((_, i) => `s${i + 1}`),
    },
    onStrategyChecklistToggle: () => {},
  };
  const savedTurn = (over: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({ id: "t-list", question: ASKED, answer: MARK, ...over });
  /** The chat as it is read from its file: the newest turn open. */
  const saved = (over: Partial<MainTabChatTranscriptProps> = {}, turn = savedTurn(), before: AskThreadCollapsedTurn[] = []) =>
    chatProps({ ...LIST, ...over }, [...before, turn], turn.id);
  /** The same turn at the moment the answer finishes, before the reload. */
  const justFinished = chatProps({ ...LIST, askThreadDisplayQuestion: ASKED, ollamaResponse: MARK, onRetryLastResponse: () => {} }, [], "live");
  const draw = (props: MainTabChatTranscriptProps) => panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);

  /** The list is not drawn, so the answer says so: one ordinary section, without the saved brackets. */
  function expectTheSentence(): void {
    const sections = [...host().querySelectorAll<HTMLElement>(".bonsai-answer-stop")];
    expect(sections.map((s) => s.textContent?.trim())).toEqual([SHOWN]);
    expect(host().textContent).not.toContain(MARK);
    expect(host().querySelector(".bonsai-strategy-checklist-panel")).toBeNull();
  }

  function expectNoAnswerBubble(): void {
    expect(host().querySelector(".bonsai-chat-ai-bubble")).toBeNull();
    expect(host().querySelector('[aria-label="Copy reply text"]')).toBeNull();
    expect(host().textContent).not.toContain(MARK);
    expect(host().textContent).not.toContain("No response text.");
  }

  describe.each([
    ["reopened from its file", () => saved()],
    ["just finished", () => justFinished],
  ])("a checklist alone, %s", (_name, props) => {
    it("draws the steps, the rating row and Show details, and no answer bubble", () => {
      expect(CHECKLIST_ALONE_TEXT).toBe(MARK);
      const s = draw(props());
      expectNoAnswerBubble();
      const drawn = s.stops().map(s.nameOf);
      for (const name of [...STEPS, HELPFUL, DETAILS]) expect(drawn.some((d) => d.startsWith(name)), name).toBe(true);
    });

    it.each([true, false])("Down from the question is step 1, Up from step 1 is the question (page focused: %s)", async (focused) => {
      const s = draw(props());
      for (let i = 0; i < 3; i++) {
        s.put(QUESTION);
        panel.page().setFocused(focused);
        expect(await s.press("onMoveDown")).toBe("claimed");
        expect(s.nameOf(panel.page().ring())).toBe(STEPS[0]);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(panel.page().ring())).toBe(QUESTION);
        panel.page().setFocused(true);
      }
    });
  });

  const THOUGHT = savedTurn({ reasoning: { text: "They want a route.", seconds: 12, tokens: 30 } });
  const SUMMED = savedTurn({ chatSummary: "written" });

  describe("the whole walk, with Steam's glide", () => {
    const cases: [string, MainTabChatTranscriptProps, string[]][] = [
      ["plain", saved(), []],
      ["with the model's thinking", saved({}, THOUGHT), [REASONING]],
      ["in a chat that summed itself up", saved({}, SUMMED), [NOTE]],
      ["with both", saved({}, { ...THOUGHT, chatSummary: "written" }), [REASONING, NOTE]],
    ];
    it.each(cases.flatMap((c) => (["top", "padded", "center"] as SteamScrollRule[]).map((rule) => [c[0], rule, c[1], c[2]] as const)))(
      "%s, %s: down to the question box and up again, no stop twice",
      async (_name, rule, props, between) => {
        const s = draw(props);
        drawDockUnder(panel.page(), s, chipRowExitUp);
        const { onScreen } = glideEveryPress(panel.page(), rule);
        s.put(QUESTION);
        const down = await walkOnScreen(panel.page(), s, "onMoveDown", QUESTION_BOX, onScreen);
        expect(down).toEqual([QUESTION, ...between, ...STEPS, HELPFUL, "Suggest as a tip", DETAILS, ...DOCK]);
        const up = await walkOnScreen(panel.page(), s, "onMoveUp", QUESTION, onScreen);
        expect(up).toEqual([...down].reverse());
      },
    );
  });

  describe("where the checklist is not drawn", () => {
    const newer: AskThreadCollapsedTurn = { id: "t-new", question: "and then?", answer: "Go on to the east." };

    it("an older turn opened again says so, and the walk is the question, the sentence, Show details, and back", async () => {
      const s = draw(chatProps({ ...LIST, lastExchange: { question: newer.question, answer: newer.answer, askMode: "strategy" } }, [
        { ...savedTurn(), transparency: chatProps({}, [], null).transparencySnapshot },
        newer,
      ], "t-list"));
      expectTheSentence();
      const row = `row: ${ASKED}`;
      s.put(row);
      expect(await s.walk("onMoveDown", DETAILS)).toEqual([row, "section 0", DETAILS]);
      expect(await s.walk("onMoveUp", row)).toEqual([DETAILS, "section 0", row]);
    });

    it.each([
      ["its game closed, saved", () => saved({ strategyChecklist: null })],
      ["its game closed, just finished", () => ({ ...justFinished, strategyChecklist: null })],
      ["another mode", () => saved({ askMode: "speed", lastExchange: { question: ASKED, answer: MARK, askMode: "speed" } })],
    ] as [string, () => MainTabChatTranscriptProps][])("the newest turn with its list gone (%s): the question, the sentence, Helpful, and back", async (_name, props) => {
      const s = draw(props());
      expectTheSentence();
      s.put(QUESTION);
      expect(await s.walk("onMoveDown", HELPFUL)).toEqual([QUESTION, "section 0", HELPFUL]);
      expect(await s.walk("onMoveUp", QUESTION)).toEqual([HELPFUL, "section 0", QUESTION]);
    });

    it("Copy gives the sentence as it is shown", () => {
      expect(buildAnswerCopyText({ body: MARK, askQuestion: ASKED })).toBe(SHOWN);
    });

    it("with an older folded question above it, the list still stands under the newest one", async () => {
      const s = draw(saved({}, savedTurn(), [{ id: "t-old", question: "who is Hornet", answer: "A rival." }]));
      expectNoAnswerBubble();
      s.put("row: who is Hornet");
      expect(await s.walk("onMoveDown", STEPS[0]!)).toEqual(["row: who is Hornet", QUESTION, STEPS[0]]);
    });
  });

  describe("at the finish", () => {
    const WRITING = '```bonsai-strategy-checklist\n{"title":"Reach';
    const streaming = (shown: string, over: Partial<MainTabChatTranscriptProps> = {}) =>
      chatProps({ ...LIST, strategyChecklist: null, lastExchange: null, isAsking: true, isStreamingPreview: true, streamDisplayText: shown, askThreadDisplayQuestion: ASKED, ...over }, [], "live");

    it("the ring on the waiting chip goes to step 1, and the mark never flashes by", async () => {
      let show: (next: MainTabChatTranscriptProps) => void = () => {};
      const Turn = () => {
        const [now, setNow] = React.useState(() => streaming(WRITING));
        show = setNow;
        return <MainTabChatTranscript {...now} />;
      };
      const s = panel.draw(<Turn />, STAMP, names);
      s.put("section 0");
      act(() => show(streaming(`${WRITING} the City`))); // the next letters land: the transcript notes where the ring is
      act(() => show(streaming(MARK.slice(0, 9), { ...LIST, isAsking: false })));
      expect(host().textContent).not.toContain(MARK.slice(0, 9));
      act(() => show(justFinished));
      expectNoAnswerBubble();
      expect(s.nameOf(panel.page().ring())).toBe(STEPS[0]);
    });

    it("the notification has no words to show, so it is the plain one", () => {
      expect(buildToastAnswerLines(MARK)).toBeNull();
    });
  });
}

// Title: The Copy icon and a Strategy checklist, walked with the D-pad (plan 103 F1, part 1)
// Purpose: Pin row P103-CHECKLIST-COPY-01 at the level the Deck check looks at, where Steam's ring is. On the Deck
//          (workshop:test-evidence/plan103-P103-M-CHECKLIST.json, 3 of 3) Up from a checklist's step 1 landed on the
//          Copy icon, and Down from the Copy icon skipped every step and landed on "Mark reply helpful". The real
//          transcript (an answer with Copy in its corner, a checklist, the reply row) is drawn in the panel's page and
//          pressed the way Steam calls it; a press no handler claims is Steam's own step to the stop drawn next, which
//          is how the Copy icon came to be Steam's choice for Up from step 1.
// Used for: buildAnswerCornerSlots.tsx (Down from Copy), liveTurnFocusGraph.ts (`focusDownFromAnswerCorner`,
//           `focusUpFromStrategyChecklist`) and the transcript's checklist (`onMoveUpFromFirst`).
// Solves: Down from Copy lands on the first choice button or step 1 when they are drawn; Up from step 1 lands on
//         the last choice button, else the answer's last section, never on Copy; the steps walk both ways, with
//         the panel's page holding the browser's focus and without it.
// Does not: Scroll (the pane holds the whole turn; liveTurnFocusGraph.checklistWalk.test.ts walks with Steam's
//           scroll modelled). Draws the summed-up note only in the last block (a chat that summed itself up; the
//           note sits above the answer since plan 107 T1, and its own walk is
//           MainTabChatTranscript.summaryNoteAbove.test.tsx).
{
  const QUESTION = "how do I get from Dirtmouth down to the City of Tears";
  const PARAGRAPH = (lead: string) => `${lead} ` + "The route runs on past the next few rooms and a bench. ".repeat(12);
  const ANSWER = [PARAGRAPH("Head west out of the Crossroads."), PARAGRAPH("Drop through the Fungal Wastes.")].join("\n\n");
  const STEP_1 = "Move West from Crossroads to Greenpath";
  const STEPS = [STEP_1, "Take the lift down to the Wastes", "Ride the stag to the City"];
  const COPY = "Copy reply text";
  const HELPFUL = "Mark reply helpful";
  const A = "A. Leaving the Forgotten Crossroads";
  const B = "B. Exploring the Fungal Wastes";

  /** A finished Strategy answer on the live turn, not yet rated, with its checklist (every step shown). */
  function props(over: Partial<MainTabChatTranscriptProps>): MainTabChatTranscriptProps {
    return chatProps(
      {
        ollamaResponse: ANSWER,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer: ANSWER, askMode: "strategy" },
        onRetryLastResponse: () => {},
        liveReplyFeedbackRating: null,
        strategyChecklist: {
          title: "Navigating from Dirtmouth to the City of Tears",
          items: STEPS.map((label, i) => ({ id: `s${i + 1}`, label })),
          checkedIds: [],
          revealedIds: STEPS.map((_, i) => `s${i + 1}`),
        },
        onStrategyChecklistToggle: () => {},
        ...over,
      },
      [],
      "live",
    );
  }

  /** The choice menu, drawn together with the checklist: the case the Deck never put on screen (both at once). */
  const WITH_CHOICES: Partial<MainTabChatTranscriptProps> = {
    strategyGuideBranches: {
      question: "Where are you at in Hollow Knight?",
      options: [
        { id: "a", label: "Leaving the Forgotten Crossroads" },
        { id: "b", label: "Exploring the Fungal Wastes" },
      ],
    },
    onStrategyBranchPick: () => {},
  };

  /** The current test's panel page. */
  const page = () => panel.page();

  const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-chat-summary-note";
  const NOTE = "summed-up note";
  function stopName(el: HTMLElement): string | null {
    if (el.classList.contains("bonsai-chat-summary-note")) return NOTE;
    if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
    if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
    if (el.classList.contains("bonsai-strategy-checklist-step")) {
      return el.textContent?.replace(/^✔/, "").trim().slice(0, 40) ?? null;
    }
    return null;
  }
  function draw(over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
    return panel.draw(<MainTabChatTranscript {...props(over)} />, STAMP, stopName);
  }
  /** The answer's last section, by name, whatever number the cut gave it. */
  function lastSection(s: TranscriptWalk): string {
    const sections = s.stops().map(s.nameOf).filter((n) => n.startsWith("section "));
    return sections[sections.length - 1]!;
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("P103-CHECKLIST-COPY-01, %s", (_label, focused) => {
    it("Down from the Copy icon lands on step 1, three times running", async () => {
      const s = draw();
      for (let i = 0; i < 3; i++) {
        s.put(COPY);
        page().setFocused(focused);
        await s.press("onMoveDown");
        expect(s.nameOf(page().ring())).toBe(STEP_1);
        expect(s.nameOf(page().active())).toBe(STEP_1);
        page().setFocused(true);
      }
    });

    it("Up from step 1 lands on the answer's last section, not on the Copy icon, three times running", async () => {
      const s = draw();
      for (let i = 0; i < 3; i++) {
        s.put(STEP_1);
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(page().ring())).not.toBe(COPY);
        expect(s.nameOf(page().ring())).toBe(lastSection(s));
        page().setFocused(true);
      }
    });

    it("walks Up from Helpful through every step to the last section, and Down again to Helpful, no stop twice", async () => {
      const s = draw();
      s.put(HELPFUL);
      page().setFocused(focused);
      expect(await s.walk("onMoveUp", lastSection(s))).toEqual([HELPFUL, ...[...STEPS].reverse(), lastSection(s)]);
      expect(await s.walk("onMoveDown", HELPFUL)).toEqual([lastSection(s), ...STEPS, HELPFUL]);
    });

    it("with the choices drawn too: Down from Copy lands on A, Up from step 1 on the last choice, both walks mirror", async () => {
      const s = draw(WITH_CHOICES);
      s.put(COPY);
      page().setFocused(focused);
      await s.press("onMoveDown");
      expect(s.nameOf(page().ring())).toBe(A);

      page().setFocused(true);
      s.put(STEP_1);
      page().setFocused(focused);
      await s.press("onMoveUp");
      expect(s.nameOf(page().ring())).toBe(B);

      page().setFocused(true);
      s.put(HELPFUL);
      page().setFocused(focused);
      const up = await s.walk("onMoveUp", lastSection(s));
      expect(up).toEqual([HELPFUL, ...[...STEPS].reverse(), B, A, lastSection(s)]);
      expect(await s.walk("onMoveDown", HELPFUL)).toEqual([...up].reverse());
    });
  });

  /**
   * A chat that summed itself up: the answer is the newest saved turn, so the summed-up note is drawn right above it
   * (plan 107 T1; it was between the answer and the checklist, buildChatSummaryNoteElement.tsx). Every step is shown.
   */
  function summedUpChat(): MainTabChatTranscriptProps {
    const turn = { id: "t-summed", question: QUESTION, answer: ANSWER, chatSummary: "written" as const };
    return { ...props({ ollamaResponse: "", askThreadDisplayQuestion: "", expandedTurnKey: turn.id }), askThreadCollapsed: [turn] };
  }

  /*
   * Plan 104 F1 part 3 made both ways go by the note when it sat between the answer and the checklist. Plan 107 T1 moved
   * it above the answer, so neither way meets it now: Copy and step 1 go to each other's side as in a chat with no note.
   */
  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("P103-CHECKLIST-COPY-01 under a summed-up note, %s", (_label, focused) => {
    it("Down from Copy lands on step 1 and Up from step 1 on the last section, never the note above the answer", async () => {
      const s = draw(summedUpChat());
      expect(s.stops().map(s.nameOf)).toContain(NOTE);
      s.put(COPY);
      page().setFocused(focused);
      expect(await s.press("onMoveDown")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(STEP_1);
      expect(s.nameOf(page().active())).toBe(STEP_1);

      page().setFocused(true);
      s.put(STEP_1);
      page().setFocused(focused);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(lastSection(s));
      expect(s.nameOf(page().active())).toBe(lastSection(s));
    });
  });
}

// Title: The Show details chips and the Session chip, walked with the D-pad while the panel's page may lack focus
// Purpose: Pin rows P103-DETAILS-STRIP-01 and P105-DETAILS-CHIPS-01 at the level the Deck check looks at, where Steam's
//          ring is. Plan 103 F1 gave the details panel's ways in their own Steam stops: with the panel's page out of the
//          browser's focus a plain focus() does not carry Steam's ring, so a hop onto the panel said "did not land" and
//          the chain under the answer went on to the suggestion chips past the open panel. Plan 105 took the "This
//          answer / Session" strip away: Down from "Hide details" (or from the notes line) lands on the open chip, and
//          Session is the grid's last chip, dashed, its box the chat's Session view with Sum up this chat on top.
// Used for: ContextChipLadder.tsx (the grid's root hands Steam's transfer to the open chip's own node, the Session chip
//           included), buildDetailsPanelElement.tsx (the Session chip's way into its box and back), focusPerTurnRow.ts
//           (`registerRowNav`), and the chains in MainTabChatTranscript.tsx and liveTurnFocusGraph.ts that reach them.
// Solves: With the page's focus and without it: Down from "Hide details" lands on the first chip, or on the notes line
//         and then the first chip; Right and Left walk every chip once, Session last, its box opening in the chip box's
//         place and closing again; on chips wrapped onto rows, Down crosses to the Session chip and goes into its box
//         onto Sum up, and Up walks back out; B on the Session chip and on an answer chip closes the panel with the ring
//         on "Show details"; coming back, Down from "Hide details" lands on the chip left open, Session included. Every
//         walk visits no stop twice and claims no press the ring did not follow. The page sends no focus events while
//         it lacks focus, as on the Deck (transcriptPanelWalk.tsx).
// Does not: Scroll (the pane holds the whole turn); the walk with Steam's scroll modelled is
//           ContextChipLadder.sessionWalk.test.tsx.
{
  const QUESTION = "how do I get more charm notches";
  const ANSWER_PLAIN = "Buy them from Salubra in the Forgotten Crossroads, and look for the ones hidden in the world.";
  const ANSWER_NAMING_NOTE = "Charms and notches go together: buy notches from Salubra and find the rest in the world.";
  const NOTE: KbAttachedNote = {
    name: "Charms and notches",
    kind: "mechanic",
    card: "Summary: every charm costs notches; Salubra sells more.",
    trust_tier: "wiki_verified",
    source_host: "hollowknight.wiki",
    source_license: "CC-BY-SA-3.0",
    domain: "strategy",
    game_title: "Hollow Knight",
  };
  /** Four chips in the Show details grid, in this order, then the Session chip (one row, or rows of two). */
  const CHIPS = ["Game context", "Notes", "Model", "Tips"].map((label, i) => ({
    label, rank: i + 1, id: `chip-${i + 1}`, attached: true, tier_class: "", body: { title: label, paths: [], bullets: [] },
  }));

  const HIDE = "Hide details";
  const NOTES = "notes line";
  const DOCK = "suggestion chips";
  const FIRST_CHIP = "Game context";
  const SESSION = "Session · 1";
  const SUM_UP = "Sum up";
  const ALL_CHIPS = [...CHIPS.map((c) => c.label), SESSION];

  /** A finished answer on the live turn, not rated, its Show details panel listing four chips. */
  function props(answer: string, notes: KbAttachedNote[], over: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return chatProps(
      {
        askMode: "speed",
        ollamaResponse: answer,
        askThreadDisplayQuestion: QUESTION,
        lastExchange: { question: QUESTION, answer },
        liveReplyFeedbackRating: null,
        transparencySnapshot: {
          route: "ollama",
          success: true,
          final_response: answer,
          context_chips: CHIPS,
          kb_attached_notes: notes,
        } as unknown as TransparencySnapshot,
        ...over,
      },
      [],
      "live",
    );
  }

  /** The current test's panel page. */
  const page = () => panel.page();

  const STAMP = [
    ".bonsai-answer-stop", ".bonsai-chat-turn-row-body", ".bonsai-chat-details-divider", ".bonsai-kb-notes-block",
    ".bonsai-chip-ladder-chip", ".bonsai-spoiler-reveal-target", ".bonsai-sumup-btn", ".bonsai-details-session-row",
  ].join(", ");
  function stopName(el: HTMLElement): string | null {
    if (el.classList.contains("bonsai-kb-notes-block")) return NOTES;
    if (el.classList.contains("bonsai-sumup-btn")) return SUM_UP;
    if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
    if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
    if (el.classList.contains("bonsai-details-session-row")) return "session row";
    return null;
  }
  /** Draw the screen with the dock's chips under it, open Show details, and leave the ring on "Hide details". */
  async function drawWithDetailsOpen(p: MainTabChatTranscriptProps, chips?: ChipLayout): Promise<TranscriptWalk> {
    const screen = panel.draw(<MainTabChatTranscript {...p} />, STAMP, stopName, chips);
    /* Drawn after the chat, so Steam's own Down from the chat's last stop would reach it, as it does the dock. */
    registerNavFocus("preset-carousel", dockChipsStop(page(), () => focusBottomOfNewestReply()).nav);
    screen.put("Show details");
    expect(await screen.button("onOKButton")).toBe(true);
    expect(screen.nameOf(page().ring())).toBe(HIDE);
    return screen;
  }
  /** The words on the open chip of the panel's own grid. */
  function openChip(): string {
    return page().host.querySelector(".bonsai-chip-ladder > .bonsai-chip-ladder-grid > .bonsai-chip-ladder-chip--active")?.textContent ?? "";
  }
  function sessionBoxDrawn(): boolean {
    return page().host.querySelector(".bonsai-chip-ladder .bonsai-details-session-body") !== null;
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("P103-DETAILS-STRIP-01 and P105-DETAILS-CHIPS-01, %s", (_label, focused) => {
    describe.each([
      ["no notes line above the chips", ANSWER_PLAIN, [] as KbAttachedNote[], [HIDE, FIRST_CHIP]],
      ["a notes line between Hide details and the chips", ANSWER_NAMING_NOTE, [NOTE], [HIDE, NOTES, FIRST_CHIP]],
    ])("%s", (_shape, answer, notes, toChips) => {
      it("Down from Hide details reaches the first chip, three times running, through the notes line when one is drawn", async () => {
        const s = await drawWithDetailsOpen(props(answer, notes));
        for (let i = 0; i < 3; i++) {
          page().setFocused(focused);
          expect(await s.walk("onMoveDown", FIRST_CHIP)).toEqual(toChips);
          page().setFocused(true);
          s.put(HIDE);
        }
      });

      it("Right walks every chip once, Session last, its box opening in the chip box's place; Left walks back", async () => {
        const s = await drawWithDetailsOpen(props(answer, notes));
        page().setFocused(focused);
        await s.walk("onMoveDown", FIRST_CHIP);
        expect(await s.walk("onMoveRight", SESSION)).toEqual(ALL_CHIPS);
        expect(openChip()).toBe(SESSION);
        expect(sessionBoxDrawn()).toBe(true);
        expect(await s.walk("onMoveLeft", FIRST_CHIP)).toEqual([...ALL_CHIPS].reverse());
        expect(openChip()).toBe(FIRST_CHIP);
        expect(sessionBoxDrawn()).toBe(false);
      });

      it("B on the Session chip, and B on an answer chip, close the panel and leave the ring on Show details", async () => {
        const s = await drawWithDetailsOpen(props(answer, notes));
        page().setFocused(focused);
        await s.walk("onMoveDown", FIRST_CHIP);
        await s.walk("onMoveRight", SESSION);
        expect(await s.button("onCancelButton")).toBe(true);
        expect(page().host.querySelector(".bonsai-chip-ladder")).toBeNull();
        expect(s.nameOf(page().ring())).toBe("Show details");

        page().setFocused(true);
        expect(await s.button("onOKButton")).toBe(true);
        /* Opened again on the Session chip, left open; Left back to an answer chip, then its B. */
        expect(openChip()).toBe(SESSION);
        page().setFocused(focused);
        await s.walk("onMoveDown", SESSION);
        expect(await s.press("onMoveLeft")).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe("Tips");
        expect(await s.button("onCancelButton")).toBe(true);
        expect(page().host.querySelector(".bonsai-chip-ladder")).toBeNull();
        expect(s.nameOf(page().ring())).toBe("Show details");
      });
    });

    it("Down from Hide details lands on the chip that was open, the ring and the page's focus together", async () => {
      const s = await drawWithDetailsOpen(props(ANSWER_PLAIN, []));
      await s.walk("onMoveDown", FIRST_CHIP);
      /* A step to the next chip, made with the page's focus: chip steps are plain hops between siblings. */
      await s.press("onMoveRight");
      expect(s.nameOf(page().ring())).toBe("Notes");
      page().setFocused(focused);
      await s.press("onMoveUp");
      expect(s.nameOf(page().ring())).toBe(HIDE);
      await s.press("onMoveDown");
      expect(s.nameOf(page().ring())).toBe("Notes");
      expect(s.nameOf(page().active())).toBe("Notes");
    });

    it("chips on rows of two: Down crosses the rows onto the Session chip and into its box onto Sum up, and Up walks back out", async () => {
      const s = await drawWithDetailsOpen(props(ANSWER_PLAIN, []), { chipsPerRow: 2 });
      page().setFocused(focused);
      const down = await s.walk("onMoveDown", SUM_UP);
      expect(down).toEqual([HIDE, FIRST_CHIP, "Model", SESSION, SUM_UP]);
      expect(sessionBoxDrawn()).toBe(true);
      expect(await s.walk("onMoveUp", HIDE)).toEqual([...down].reverse());
    });

    it("chips on rows of three: Down from an answer chip on the Session chip's row leaves for the suggestion chips, and Up comes back", async () => {
      const s = await drawWithDetailsOpen(props(ANSWER_PLAIN, []), { chipsPerRow: 3 });
      page().setFocused(focused);
      const down = await s.walk("onMoveDown", DOCK);
      expect(down).toEqual([HIDE, FIRST_CHIP, "Tips", DOCK]);
      expect(sessionBoxDrawn()).toBe(false);
      expect(await s.walk("onMoveUp", HIDE)).toEqual([...down].reverse());
    });

    it("chips on rows of two: Right and Left step chip to chip and the ring follows every step", async () => {
      const s = await drawWithDetailsOpen(props(ANSWER_PLAIN, []), { chipsPerRow: 2 });
      page().setFocused(focused);
      await s.walk("onMoveDown", FIRST_CHIP);
      for (const [key, lands] of [["onMoveRight", "Notes"], ["onMoveRight", "Model"], ["onMoveLeft", "Notes"], ["onMoveLeft", FIRST_CHIP]] as const) {
        expect(await s.press(key), `${key} onto ${lands}`).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe(lands);
        expect(s.nameOf(page().active())).toBe(lands);
      }
    });

    it("a covered answer's caption is no stop: Down from Hide details goes straight to the chips", async () => {
      const covered = "```bonsai-spoiler\nThat is Charms and notches.\n```";
      const s = await drawWithDetailsOpen(props(covered, [NOTE], { strategySpoilerMaskingEnabled: true }));
      expect(page().host.querySelector(".bonsai-kb-notes-covered-caption")).not.toBeNull();
      page().setFocused(focused);
      expect(await s.walk("onMoveDown", FIRST_CHIP)).toEqual([HIDE, FIRST_CHIP]);
    });
  });
}

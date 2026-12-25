/**
 * Title: The "summed itself up" row above an answer, and the D-pad walk onto it
 *
 * Purpose: Pin where the summed-up row sits above the answer it speaks of, its own presses, and the D-pad walk onto
 * it, with and without the panel's page holding focus. Each block below is one old test file, with its own header
 * above it.
 *
 * Used for: buildChatSummaryNoteElement.tsx, MainTabChatTranscript.tsx, buildTurnHeaderElement.tsx,
 * NotesReadLine.tsx and liveTurnFocusGraph.ts.
 *
 * Does not: prove real pixels or colours (the Deck pictures do), or build the summary itself (that is the back end's
 * job).
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  QUESTION_BOX as BOX,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import { type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { TEST_GLOSSARY_APP_ID, clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { type KbAttachedNote, type TransparencySnapshot } from "../../../types/inputTransparency";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

// Title: The "summed itself up" row sits above the answer it speaks of, and the D-pad meets it on the way down
// Purpose: Pin the maintainer's pick (board 6, tab 1, choice A) at the level the Deck check looks at: on screen the row
//          ("The chat summed itself up before this answer. Press to read what it kept.") is drawn after the question
//          and right above the answer bubble, touching it, and the D-pad lands on it between the question and the
//          answer's first section, both ways. The real transcript is drawn into the panel's page
//          (transcriptPanelWalk.tsx) with the dock's chips and a question box under it, every drawn row given ten
//          times its height so the turn is taller than the Deck's reading band, and Steam's glide runs after every
//          press (deckAnswerWalk.ts's `steamGlide`, three rules). Each walk goes from the top of the transcript down to
//          the question box and from the box back up, bounded, no stop twice, every landing on screen.
// Used for: buildChatSummaryNoteElement.tsx (the row and its own moves), MainTabChatTranscript.tsx (where the row is
//           drawn; the Show reasoning line's Down), buildTurnHeaderElement.tsx and NotesReadLine.tsx (Down into the
//           answer), and the "below the answer" chains the row left: buildAnswerBubbleElement.tsx,
//           buildReplyActionsElement.tsx, liveTurnFocusGraph.ts.
// Solves: Before the move the row was drawn under the answer and Down from the question skipped it: the place test and
//         every landing-order test below fail on that code.
// Does not: Draw the chat's name or the tab bar above the transcript (the walk starts at the transcript's top stop), or
//           measure real pixels: every element is a row in drawn order, so "touching" means nothing is drawn between the
//           row and the bubble.
{
  const QUESTION = "how do I beat the Mantis Lords";
  const LONG = (lead: string) => `${lead} ` + "Watch their lunges and jump the boomerangs as they come back. ".repeat(6);
  const ANSWER = [LONG("Fight them one at a time first."), LONG("Then two at once in the second phase."), "Rest at the bench after."].join("\n\n");
  /** An answer that names the note it read, so its notes block is drawn under it. */
  const NAMING_NOTE = `Wear the Lifeblood Core for the fight.

${LONG("Then two at once in the second phase.")}`;
  const COVERED = `Fight them one at a time first.\n\n\`\`\`bonsai-spoiler\nThe third lord joins at half health.\n\`\`\`\n\nRest at the bench after.`;
  const ROW = "summed-up row";
  const RETRY = "Retry same prompt";
  const STAMP =
    ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-kb-notes-block, .bonsai-chat-reasoning-fold";

  const NOTE: KbAttachedNote = {
    name: "Lifeblood Core",
    kind: "boss",
    card: "Summary: a charm that gives blue masks.",
    trust_tier: "wiki_verified",
    source_host: "hollowknight.wiki",
    source_license: "CC-BY-SA-3.0",
    domain: "strategy",
    game_title: "Hollow Knight",
  };
  const WITH_NOTE = {
    route: "ollama",
    success: true,
    context_chips: [{ id: "kb", rank: 1, label: "KB", attached: true, tier_class: "", body: { title: "t", paths: [], bullets: [] } }],
    overflow_skips: [],
    kb_attached_notes: [NOTE],
  } as unknown as TransparencySnapshot;

  function summed(id: string, answer = ANSWER, extra: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn {
    return { id, question: QUESTION, answer, chatSummary: "written", ...extra };
  }
  const OLDER: AskThreadCollapsedTurn = { id: "t-old", question: "where is the first charm", answer: "In the Crossroads." };

  interface Shape {
    turns: AskThreadCollapsedTurn[];
    over?: Partial<MainTabChatTranscriptProps>;
    /** Open Show details before walking. */
    details?: boolean;
    /** The open turn: the newest saved one unless set ("live" while an answer writes). */
    open?: string;
    /** The stop drawn right over the row (the question unless the turn has a Show reasoning line). */
    above?: RegExp;
  }

  const finished = (turn: AskThreadCollapsedTurn): Partial<MainTabChatTranscriptProps> => ({
    lastExchange: { question: QUESTION, answer: turn.answer, askMode: "strategy" },
    liveReplyFeedbackRating: null,
  });

  const SHAPES: Array<[string, Shape]> = [
    ["a finished answer, the first of its chat", { turns: [summed("t1")], over: finished(summed("t1")) }],
    ["a later answer, with an older question above it", { turns: [OLDER, summed("t2")], over: finished(summed("t2")) }],
    ["a stopped answer", { turns: [summed("t1", "Fight them one at a time first. Then")], over: { lastExchange: null, askStopped: true } }],
    ["an answer with a notes block", { turns: [summed("t1", NAMING_NOTE, { transparency: WITH_NOTE })], over: finished(summed("t1", NAMING_NOTE)) }],
    [
      "an answer with a Show reasoning line",
      {
        turns: [summed("t1", ANSWER, { reasoning: { text: "They want a plan.", seconds: 18, tokens: 40 } })],
        over: finished(summed("t1")),
        above: /^reasoning line$/,
      },
    ],
    ["an answer with a spoiler cover", { turns: [summed("t1", COVERED)], over: { ...finished(summed("t1", COVERED)), strategySpoilerMaskingEnabled: true } }],
    ["an answer with Show details open", { turns: [summed("t1", ANSWER, { transparency: WITH_NOTE })], over: finished(summed("t1")), details: true }],
    [
      "an answer with a Strategy checklist",
      {
        turns: [summed("t1")],
        over: {
          ...finished(summed("t1")),
          strategyChecklist: { title: "Steps", items: [{ id: "s1", label: "Rest at the bench" }, { id: "s2", label: "Fight" }], checkedIds: [], revealedIds: ["s1", "s2"] },
          onStrategyChecklistToggle: () => {},
        },
      },
    ],
    [
      "an answer with choices",
      {
        turns: [summed("t1")],
        over: {
          ...finished(summed("t1")),
          strategyGuideBranches: { question: "Which part?", options: [{ id: "a", label: "The first lord" }, { id: "b", label: "The second phase" }] },
          onStrategyBranchPick: () => {},
        },
      },
    ],
  ];

  const page = () => panel.page();

  function names(el: HTMLElement): string | null {
    if (el.classList.contains("bonsai-chat-summary-note")) return ROW;
    if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
    if (el.classList.contains("bonsai-chat-turn-row-body")) return `question:${el.textContent?.slice(0, 16)}`;
    if (el.classList.contains("bonsai-chat-turn-row-header")) return `older row:${el.textContent?.slice(0, 16)}`;
    if (el.classList.contains("bonsai-kb-notes-block")) return "notes block";
    if (el.classList.contains("bonsai-chat-reasoning-fold")) return "reasoning line";
    return null;
  }

  /** The transcript, the dock's chips (their real Up) and a question box under them whose Up is the chips. */
  function drawScreen(shape: Shape): TranscriptWalk {
    const last = shape.turns[shape.turns.length - 1]!;
    const s = panel.draw(<MainTabChatTranscript {...chatProps({ ...shape.over }, shape.turns, shape.open ?? last.id)} />, STAMP, names);
    drawDockUnder(page(), s, chipRowExitUp);
    return s;
  }

  const glide = (rule: SteamScrollRule) => glideEveryPress(page(), rule);
  const walkTo = (s: TranscriptWalk, key: "onMoveUp" | "onMoveDown", until: string, onScreen: () => void) =>
    walkOnScreen(page(), s, key, until, onScreen);

  const firstSection = (trail: string[]) => trail.find((n) => n.startsWith("section "));

  describe.each(SHAPES)("the summed-up row on %s", (_label, shape) => {
    it("is drawn after the question and right above the answer bubble, touching it", () => {
      const s = drawScreen(shape);
      const host = page().host;
      const row = host.querySelector<HTMLElement>(".bonsai-chat-summary-note")!;
      const slot = row.closest(".bonsai-chat-turn-slot")!;
      const bubble = slot.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
      const question = slot.querySelector<HTMLElement>(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")!;
      expect(row.getBoundingClientRect().bottom, "the row's foot is below the answer's top").toBeLessThanOrEqual(bubble.getBoundingClientRect().top);
      expect(row.getBoundingClientRect().top).toBeGreaterThan(question.getBoundingClientRect().top);
      /* Nothing drawn between the row and the bubble: the row's piece is the bubble's piece's neighbour. */
      const pieceOf = (el: Element) => Array.from(slot.children).find((c) => c.contains(el))!;
      expect(pieceOf(row).nextElementSibling).toBe(pieceOf(bubble));
      expect(s.stops().map(s.nameOf)).toContain(ROW);
    });

    describe.each([
      ["with the page's focus", true],
      ["with the page's focus gone", false],
    ])("%s", (_f, focused) => {
      it.each(["top", "padded", "center"] as SteamScrollRule[])(
        "%s glide: down from the top to the question box meets the row between the question and the answer, and up is the mirror",
        async (rule) => {
          const s = drawScreen(shape);
          if (shape.details) {
            s.put("Show details");
            expect(await s.button("onOKButton")).toBe(true);
          }
          const { onScreen, scrolled } = glide(rule);
          /* The transcript's top stop (Retry is reached by Left only, so the walk starts beside it). */
          const top = s.stops().find((el) => s.nameOf(el) !== RETRY)!;
          page().setFocused(true);
          s.put(s.nameOf(top));
          page().setFocused(focused);
          const down = await walkTo(s, "onMoveDown", BOX, onScreen);
          if (process.env.WALK_DEBUG) console.log("DOWN", _label, focused, rule, down.join(" > "));
          expect(down[down.length - 1]).toBe(BOX);
          const at = down.indexOf(ROW);
          expect(at, down.join(" > ")).toBeGreaterThan(0);
          expect(down[at - 1], down.join(" > ")).toMatch(shape.above ?? /^question:/);
          expect(down[at + 1], down.join(" > ")).toBe(firstSection(down));
          expect(down).not.toContain(RETRY);
          expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);

          const up = await walkTo(s, "onMoveUp", s.nameOf(top), onScreen);
          if (process.env.WALK_DEBUG) console.log("UP  ", _label, focused, rule, up.join(" > "));
          const upAt = up.indexOf(ROW);
          expect(upAt, up.join(" > ")).toBeGreaterThan(0);
          expect(up[upAt - 1], up.join(" > ")).toMatch(/^section /);
          expect(up.slice(upAt + 1).some((n) => n.startsWith("section ")), up.join(" > ")).toBe(false);
        },
      );
    });
  });

  describe("the row's own presses", () => {
    const shape = SHAPES[0]![1];
    it("Up from the answer's first section lands on the row, then Up on the question, never Retry first", async () => {
      const s = drawScreen(shape);
      s.put("section 0");
      page().setFocused(false);
      expect(await s.walk("onMoveUp", `question:${QUESTION.slice(0, 16)}`, 3)).toEqual(["section 0", ROW, `question:${QUESTION.slice(0, 16)}`]);
    });

    it("Down from the answer's last section and Up from Mark reply helpful never land on the row", async () => {
      const s = drawScreen(shape);
      const sections = s.stops().map(s.nameOf).filter((n) => n.startsWith("section "));
      s.put(sections[sections.length - 1]!);
      for (let i = 0; i < 4 && s.nameOf(page().ring()).startsWith("section "); i++) await s.press("onMoveDown");
      expect(s.nameOf(page().ring())).toBe("Mark reply helpful");
      await s.press("onMoveUp");
      expect(s.nameOf(page().ring())).not.toBe(ROW);
    });

    it("A on the row opens Show details with its Session chip open; B is left to Steam", async () => {
      const s = drawScreen(shape);
      s.put(`question:${QUESTION.slice(0, 16)}`);
      expect(await s.press("onMoveDown")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(ROW);
      expect(await s.button("onCancelButton")).toBe(false);
      expect(await s.button("onOKButton")).toBe(true);
      expect(page().host.querySelector(".bonsai-chip-ladder-chip--session.bonsai-chip-ladder-chip--active")).not.toBeNull();
    });
  });

  describe("an answer still writing", () => {
    it("draws no summed-up row for a question whose chat was not summed up, though the one before was", () => {
      drawScreen({
        turns: [summed("t1")],
        open: "live",
        over: { isAsking: true, isStreamingPreview: true, streamDisplayText: "Fight them one", askThreadDisplayQuestion: "and the next one?", lastExchange: null },
      });
      expect(page().host.querySelector(".bonsai-chat-summary-note")).toBeNull();
    });
  });

  /*
   * Up off the top of the answer is a named move onto the row, not Steam's guess: on the Deck, on the old layout, Steam's
   * own Up from the answer's first section went to Retry, not to the stop drawn just above (the harness's "the stop
   * before in drawn order" is wrong for this press). Here Steam's own Up from inside the answer goes to Retry, as the
   * Deck did, so only the named move can put the ring on the row.
   */
  describe("Up off the top of the answer is a named move onto the row (second opinion, plan 107 T1)", () => {
    const COVER_FIRST = "```bonsai-spoiler\nThe third lord joins at half health.\n```\n\nRest at the bench after.";
    const WITH_WORD = "Kiting works here: back away while you keep slashing.\n\nRest at the bench after.";

    function steamUpFromAnswerGoesToRetry(s: TranscriptWalk): void {
      const pg = page();
      const press = pg.press.bind(pg);
      pg.press = (key, step) =>
        press(key, key === "onMoveUp" && step ? (from) => (from.closest(".bonsai-chat-ai-bubble") ? s.byName(RETRY) : step(from)) : step);
    }

    function drawWith(turn: AskThreadCollapsedTurn, over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
      const s = drawScreen({ turns: [turn], over: { ...finished(turn), ...over } });
      steamUpFromAnswerGoesToRetry(s);
      return s;
    }

    describe.each([
      ["with the page's focus", true],
      ["with the page's focus gone", false],
    ])("%s", (_f, focused) => {
      it("Up from the answer's first section lands on the row by the named move", async () => {
        const s = drawWith(summed("t1"));
        s.put("section 0");
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe(ROW);
        expect(s.nameOf(page().active())).toBe(ROW);
      });

      it("Up from a cover in the answer's first section lands on the row by the named move", async () => {
        const s = drawWith(summed("t1", COVER_FIRST), { strategySpoilerMaskingEnabled: true });
        const cover = page().host.querySelector<HTMLElement>(".bonsai-spoiler-reveal-target button")!;
        /* The cover is the answer's first stop: the row is the stop drawn right before it. */
        const names = s.stops().map(s.nameOf);
        expect(names[names.indexOf(s.nameOf(cover)) - 1]).toBe(ROW);
        page().setFocused(true);
        act(() => page().steamMove(cover));
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe(ROW);
        expect(s.nameOf(page().active())).toBe(ROW);
      });

      /* Up from the word is first the answer's own step back onto its section (unchanged); the next Up is the named move. */
      it("Up from a glossary word in the answer's first section goes to its section, then to the row by the named move", async () => {
        primeGlossary();
        try {
          const s = drawWith(summed("t1", WITH_WORD, { appId: TEST_GLOSSARY_APP_ID }));
          const word = page().host.querySelector<HTMLElement>(".bonsai-drg-glossary-term");
          expect(word, "the glossary word was not drawn").not.toBeNull();
          expect(word!.closest(".bonsai-answer-stop")?.getAttribute("data-bonsai-chunk-index")).toBe("0");
          page().setFocused(true);
          act(() => page().steamMove(word!));
          page().setFocused(focused);
          expect(await s.press("onMoveUp")).toBe("claimed");
          expect(s.nameOf(page().ring())).toBe("section 0");
          expect(await s.press("onMoveUp")).toBe("claimed");
          expect(s.nameOf(page().ring())).toBe(ROW);
          expect(s.nameOf(page().active())).toBe(ROW);
        } finally {
          clearGlossary();
        }
      });

      /* Not left to Steam: on a freshly drawn chat Steam's own Up went to Retry (plan 114, lane UR). */
      it("a turn with no row: Up from the first section names the question's text, never Retry", async () => {
        const plain: AskThreadCollapsedTurn = { id: "t1", question: QUESTION, answer: ANSWER };
        const s = drawWith(plain);
        s.put("section 0");
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(page().ring()?.getAttribute("aria-label")).toBe("Your question");
      });
    });
  });
}

// Title: The summed-up note, walked with the D-pad while the panel's page may lack focus
// Purpose: Pin the summed-up note at the level the Deck check looks at, where Steam's ring is. The note
//          under an answer that came right after the chat summed itself up ("The chat summed itself up before this
//          answer. Press to read what it kept.") was a stop the plugin knew only by its element, so only a plain
//          focus() reached it: with the panel's page out of the browser's focus that moves the page's focus and not
//          Steam's ring, and Down from the answer's last section, Up from "Mark reply helpful" and Up from the first
//          choice each claimed a press that moved nothing. Wave six's paths (Down from Copy, Up from a checklist's
//          first step) passed over the note in that state instead. The note now has its own Steam nav node, the way
//          "Show details" does, so every way onto it is Steam's transfer in both states.
// Used for: buildChatSummaryNoteElement.tsx (the note's nav node), and the chains that reach it now that the note sits above the answer:
//           buildTurnHeaderElement.tsx and liveTurnFocusGraph.ts (`focusIntoAnswerFromAbove`, Down from the
//           question); those it left: buildAnswerBubbleElement.tsx, buildReplyActionsElement.tsx,
//           MainTabChatTranscript.tsx (the choices' Up) and liveTurnFocusGraph.ts (Down from Copy, Up from step 1).
// Solves: The note sits right above the answer (its ways in are the question's Down and the first
//         section's Up). With the page's focus and without it: Down from the question and Up from the first section
//         land on the note with Steam's ring and the page's focus together; Down from the last section, Down from Copy,
//         Up from Helpful and Up from choice A no longer lead to it; the walk through it is bounded and visits no stop
//         twice; A on the note, reached by a press, opens Show details with its Session chip open; B on it is
//         left to Steam, as on every line of the answer. The page sends no focus events while it lacks focus, as on the
//         Deck (transcriptPanelWalk.tsx). The walk with Steam's scroll modelled is
//         MainTabChatTranscript.summaryNote.test.tsx.
// Does not: Scroll (the pane holds the whole turn; nothing here depends on where the pane is). The block D0 Deck run
//           could not put a summed-up note on screen (workshop:test-evidence/plan104-P104-M-SUMMARY-NOTE.json), so no
//           Deck reading backs these numbers yet.
{
  const QUESTION = "how do I beat the Mantis Lords";
  const PARAGRAPH = (lead: string) => `${lead} ` + "Watch their lunges and jump the boomerangs as they come back. ".repeat(10);
  const ANSWER = [PARAGRAPH("Fight them one at a time first."), PARAGRAPH("Then two at once in the second phase.")].join("\n\n");
  const HELPFUL = "Mark reply helpful";
  const COPY = "Copy reply text";
  const A = "A. I keep dying to the first one";
  const NOTE = "summed-up note";

  /** The newest saved answer, right after the chat summed itself up: its summed-up note is drawn right above it. */
  const TURN: AskThreadCollapsedTurn = { id: "t-summed", question: QUESTION, answer: ANSWER, chatSummary: "written" };

  function props(over: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return chatProps(
      { lastExchange: { question: QUESTION, answer: ANSWER, askMode: "strategy" }, liveReplyFeedbackRating: null, ...over },
      [TURN],
      TURN.id,
    );
  }

  const WITH_CHOICES: Partial<MainTabChatTranscriptProps> = {
    strategyGuideBranches: {
      question: "Which part gives you trouble?",
      options: [
        { id: "a", label: "I keep dying to the first one" },
        { id: "b", label: "The second phase is too fast" },
      ],
    },
    onStrategyBranchPick: () => {},
  };

  /** The current test's panel page. */
  const page = () => panel.page();

  const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-chat-summary-note";
  function stopName(el: HTMLElement): string | null {
    if (el.classList.contains("bonsai-chat-summary-note")) return NOTE;
    if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
    if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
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
  /** One press from `from` with the page in the test's focus state; the ring and the page's focus must agree after it. */
  async function pressFrom(s: TranscriptWalk, from: string, key: "onMoveUp" | "onMoveDown", focused: boolean): Promise<string> {
    page().setFocused(true);
    s.put(from);
    page().setFocused(focused);
    expect(await s.press(key), `${key} from ${from}`).toBe("claimed");
    const ring = s.nameOf(page().ring());
    expect(s.nameOf(page().active()), `${key} from ${from}: the page's focus is not where the ring is`).toBe(ring);
    return ring;
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("P104-SUMMARY-NOTE-STOP-01, %s", (_label, focused) => {
    it("Down from the question lands on the summed-up note, three times running", async () => {
      const s = draw();
      for (let i = 0; i < 3; i++) expect(await pressFrom(s, "question", "onMoveDown", focused)).toBe(NOTE);
    });

    /* Up off the top of the answer is a named move onto the note (the second opinion's change; Steam's own Up went to Retry on the Deck). */
    it("Up from the answer's first section lands on the summed-up note, three times running", async () => {
      const s = draw();
      for (let i = 0; i < 3; i++) {
        page().setFocused(true);
        s.put("section 0");
        page().setFocused(focused);
        expect(await s.press("onMoveUp")).toBe("claimed");
        expect(s.nameOf(page().ring())).toBe(NOTE);
        expect(s.nameOf(page().active())).toBe(NOTE);
      }
    });

    it("Down from the last section, Down from Copy and Up from Mark reply helpful no longer lead to the note", async () => {
      const s = draw();
      expect(await pressFrom(s, lastSection(s), "onMoveDown", focused)).toBe(HELPFUL);
      expect(await pressFrom(s, COPY, "onMoveDown", focused)).toBe(HELPFUL);
      expect(await pressFrom(s, HELPFUL, "onMoveUp", focused)).toBe(lastSection(s));
    });

    it("walks Down from the question through the note to the first section, and Up again to the question, no stop twice", async () => {
      const s = draw();
      s.put("question");
      page().setFocused(focused);
      const down = await s.walk("onMoveDown", "section 0");
      expect(down).toEqual(["question", NOTE, "section 0"]);
      expect(await s.walk("onMoveUp", "question")).toEqual([...down].reverse());
    });

    it("with the choices drawn: Up from choice A lands on the last section, not the note above the answer", async () => {
      const s = draw(WITH_CHOICES);
      expect(await pressFrom(s, A, "onMoveUp", focused)).toBe(lastSection(s));
    });

    it("A on the note, reached by a press, opens Show details with its Session chip open; B is left to Steam", async () => {
      const s = draw();
      expect(await pressFrom(s, "question", "onMoveDown", focused)).toBe(NOTE);
      expect(await s.button("onCancelButton")).toBe(false);
      expect(s.nameOf(page().ring())).toBe(NOTE);
      expect(await s.button("onOKButton")).toBe(true);
      /* Plan 105: Session is the last Show details chip, dashed, and its box (Sum up this chat on top) is drawn. */
      const sessionChip = page().host.querySelector(".bonsai-chip-ladder-chip--session.bonsai-chip-ladder-chip--active");
      expect(sessionChip?.textContent ?? "").toMatch(/^Session · /);
      expect(page().host.querySelector(".bonsai-chip-ladder .bonsai-details-session-body .bonsai-sumup-btn")).not.toBeNull();
    });
  });
}

/**
 * Title: The "summed itself up" row sits above the answer it speaks of, and the D-pad meets it on the way down (plan 107 T1)
 * Purpose: Pin the maintainer's pick (board 6, tab 1, choice A) at the level the Deck check looks at: on screen the row
 *          ("The chat summed itself up before this answer. Press to read what it kept.") is drawn after the question
 *          and right above the answer bubble, touching it, and the D-pad lands on it between the question and the
 *          answer's first section, both ways. The real transcript is drawn into the panel's page
 *          (transcriptPanelWalk.tsx) with the dock's chips and a question box under it, every drawn row given ten
 *          times its height so the turn is taller than the Deck's reading band, and Steam's glide runs after every
 *          press (deckAnswerWalk.ts's `steamGlide`, three rules). Each walk goes from the top of the transcript down to
 *          the question box and from the box back up, bounded, no stop twice, every landing on screen.
 * Used for: buildChatSummaryNoteElement.tsx (the row and its own moves), MainTabChatTranscript.tsx (where the row is
 *           drawn; the Show reasoning line's Down), buildTurnHeaderElement.tsx and NotesReadLine.tsx (Down into the
 *           answer), and the "below the answer" chains the row left: buildAnswerBubbleElement.tsx,
 *           buildReplyActionsElement.tsx, liveTurnFocusGraph.ts.
 * Solves: Before the move the row was drawn under the answer and Down from the question skipped it: the place test and
 *         every landing-order test below fail on that code.
 * Does not: Draw the chat's name or the tab bar above the transcript (the walk starts at the transcript's top stop), or
 *           measure real pixels: every element is a row in drawn order, so "touching" means nothing is drawn between the
 *           row and the bubble.
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { dockChipsStop, transcriptPanelEachTest, type TranscriptWalk } from "../../../test-harness/transcriptPanelWalk";
import type { PanelNavEl } from "../../../test-harness/lostFocusPanel";
import { DECK_SCREEN, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { TEST_GLOSSARY_APP_ID, clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { registerNavFocus, takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import type { KbAttachedNote, TransparencySnapshot } from "../../../types/inputTransparency";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "how do I beat the Mantis Lords";
const LONG = (lead: string) => `${lead} ` + "Watch their lunges and jump the boomerangs as they come back. ".repeat(6);
const ANSWER = [LONG("Fight them one at a time first."), LONG("Then two at once in the second phase."), "Rest at the bench after."].join("\n\n");
/** An answer that names the note it read, so its notes block is drawn under it. */
const NAMING_NOTE = `Wear the Lifeblood Core for the fight.

${LONG("Then two at once in the second phase.")}`;
const COVERED = `Fight them one at a time first.\n\n\`\`\`bonsai-spoiler\nThe third lord joins at half health.\n\`\`\`\n\nRest at the bench after.`;
const ROW = "summed-up row";
const RETRY = "Retry same prompt";
const CHIPS = "suggestion chips";
const BOX = "question box";
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-kb-notes-block, .bonsai-chat-reasoning-fold";
/** Each drawn 4 px row stands 40 px tall in the glide's pane, so a turn is several times the band and must scroll. */
const ROW_SCALE = 10;
const DOCK_TOP = 290;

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

const panel = transcriptPanelEachTest();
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
  registerNavFocus("preset-carousel", dockChipsStop(page(), chipRowExitUp).nav);
  const box = page().doc.createElement("div") as PanelNavEl;
  box.setAttribute("tabindex", "0");
  box.setAttribute("aria-label", BOX);
  box.__nav = { onMoveUp: () => takeNavFocus("preset-carousel") };
  page().host.appendChild(box);
  registerNavFocus("unified-input", { current: { TakeFocus: () => (page().steamMove(box), true) } });
  (s.byName(CHIPS) as PanelNavEl).__nav!.onMoveDown = () => takeNavFocus("unified-input");
  return s;
}

/**
 * Steam's glide after every press under `rule`, every row ROW_SCALE times its height. Returns an on-screen check for
 * the ringed stop and how far the pane has scrolled.
 */
function glide(rule: SteamScrollRule): { onScreen: () => void; scrolled: () => number } {
  const pg = page();
  const pane = pg.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  let scroll = 0;
  Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: (v: number) => (scroll = v), configurable: true });
  const proto = (pg.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
  const drawn = proto.getBoundingClientRect;
  proto.getBoundingClientRect = function scaled(this: Element) {
    const r = drawn.call(this);
    if (this === pane || !pane.contains(this)) return r;
    const top = r.top * ROW_SCALE + DECK_SCREEN.paneTop - scroll;
    return { ...r, top, bottom: top + r.height * ROW_SCALE, height: r.height * ROW_SCALE, y: top } as DOMRect;
  };
  const press = pg.press.bind(pg);
  pg.press = (key, step) => {
    const out = press(key, step);
    const ring = pg.ring();
    if (ring && pane.contains(ring)) steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: DOCK_TOP });
    return out;
  };
  const onScreen = () => {
    const ring = pg.ring();
    if (!ring || !pane.contains(ring)) return;
    const r = ring.getBoundingClientRect();
    expect(r.top >= DECK_SCREEN.paneTop - 1 && r.bottom <= DOCK_TOP + 4, `${ring.textContent?.slice(0, 30)} at ${r.top}-${r.bottom}`).toBe(true);
  };
  return { onScreen, scrolled: () => scroll };
}

/** Press one way until the ring stops or reaches `until`; no stop twice, every landing on screen. */
async function walkTo(s: TranscriptWalk, key: "onMoveUp" | "onMoveDown", until: string, onScreen: () => void): Promise<string[]> {
  const trail = [s.nameOf(page().ring())];
  for (let i = 0; i < 40 && trail[trail.length - 1] !== until; i++) {
    const before = page().ring();
    await s.press(key);
    if (page().ring() === before) break;
    const now = s.nameOf(page().ring());
    expect(trail, `${now} visited twice: ${trail.join(" -> ")}`).not.toContain(now);
    trail.push(now);
    onScreen();
  }
  return trail;
}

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
  it("draws no summed-up row: the row comes only on a saved answer", () => {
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

    it("a turn with no row is unchanged: Up from the first section is still left to Steam", async () => {
      const plain: AskThreadCollapsedTurn = { id: "t1", question: QUESTION, answer: ANSWER };
      const s = drawWith(plain);
      s.put("section 0");
      page().setFocused(focused);
      expect(await s.press("onMoveUp")).toBe("declined");
      expect(s.nameOf(page().ring())).toBe(RETRY);
    });
  });
});

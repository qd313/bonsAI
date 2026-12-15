/**
 * Title: Down from a stopped answer with nothing drawn under it goes on down, never back up to Retry (plan 107 FL);
 *        Up from the chips comes into it, never straight to Retry (plan 109 FA)
 * Purpose: Pin the come-back loop at the level the Deck check looks at. Stop an answer, leave that chat and come back:
 *          the kept part was saved with no details, and leaving cleared the last exchange, the "stopped" mark and the
 *          live details copy, so nothing is drawn under the answer (no Helpful row, no Show details). Down from the
 *          answer's last stop used to try Retry first, which sits above the answer, and the ring went round Retry, the
 *          question and the answer for ever (workshop:test-evidence/cancel1118-CHATS.json). Also the in-chat variant
 *          (the mark on, no rating row, details with nothing to list), and both on a turn that carries the
 *          "summed itself up" row, which lane T1 moved above the answer so it no longer catches the press.
 *          The real transcript is drawn into the panel's page with the chat's name above it and the dock's chips and
 *          question box under it; Steam's glide runs after every press (three rules), with and without the page's
 *          focus; every walk is bounded and visits no stop twice. Plan 109 FA adds the way up: on the Deck Up from a
 *          chip went to Retry at the turn's top and skipped the answer (workshop:test-evidence/plan109-M-GAPS.json).
 * Used for: buildAnswerBubbleElement.tsx (the answer's Down past its last stop), liveTurnFocusGraph.ts
 *           (`focusDownFromLiveAnswerBubble`, `focusBottomOfNewestReply`), MainTabChatTranscript.tsx (what is
 *           drawn under a turn).
 * Solves: Before the fix Down from the last section landed on Retry and the walk from the chat's name looped; before
 *         plan 109 FA's fix Up from the chips landed on Retry.
 * Does not: Model Decky's real bar (the chat's name is a stand-in stop above the pane) or the dock's Show details
 *           copy (the chips stand for the dock's slot, whichever face it shows).
 */
import { describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX,
  REOPENED_STOPPED,
  STOPPED_NOTHING_TO_LIST,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
  type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { TEST_GLOSSARY_APP_ID, clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "give me twenty steps to beat Hornet";
const LONG = (lead: string) => `${lead} ` + "Watch her dash and jump the needle as it comes back. ".repeat(6);
/** A kept part: three long sections, the last one cut off mid-list as a stop leaves it. */
const KEPT = [LONG("1. Learn her moves first."), LONG("2. Heal only after her needle throw."), "3. Keep"].join("\n\n");
/** The sighting's shape: the answer's last stop is a tap-to-define word, not a section. */
const KEPT_ENDING_ON_A_WORD = [LONG("1. Learn her moves first."), "2. Try kiting her round the arena."].join("\n\n");
const RETRY = "Retry same prompt";
const COPY = "Copy reply text";
const CHIPS = "suggestion chips";
const ROW = "summed-up row";
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note, .bonsai-kb-notes-block, .bonsai-chat-earlier-pill-row";

/** Two older questions, so the "2 earlier" line is drawn under the chat's name, as in the sighting. */
const OLDER: AskThreadCollapsedTurn[] = [
  { id: "t-a", question: "where is the first charm", answer: "In the Crossroads." },
  { id: "t-b", question: "where is Greenpath", answer: "Past the Crossroads, to the west." },
];

const stopped = (answer: string, extra: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({
  id: "t-stopped",
  question: QUESTION,
  answer,
  ...extra,
});

interface Shape {
  turn: AskThreadCollapsedTurn;
  over: Partial<MainTabChatTranscriptProps>;
  glossary?: boolean;
}

const SHAPES: Array<[string, Shape]> = [
  ["reopened after leaving the chat", { turn: stopped(KEPT), over: REOPENED_STOPPED }],
  ["reopened after leaving the chat, with the summed-up row", { turn: stopped(KEPT, { chatSummary: "written" }), over: REOPENED_STOPPED }],
  [
    "reopened after leaving the chat, ending on a tap-to-define word",
    { turn: stopped(KEPT_ENDING_ON_A_WORD, { appId: TEST_GLOSSARY_APP_ID }), over: REOPENED_STOPPED, glossary: true },
  ],
  /* Plan 111: a long answer whose later part failed; the line about it sits under the answer and is no stop. */
  ["reopened, with the line about the rest that did not arrive", { turn: stopped(KEPT, { restMissing: "too_slow" }), over: REOPENED_STOPPED }],
  ["still in the chat, details with nothing to list", { turn: stopped(KEPT), over: STOPPED_NOTHING_TO_LIST }],
  [
    "still in the chat, details with nothing to list, with the summed-up row",
    { turn: stopped(KEPT, { chatSummary: "written" }), over: STOPPED_NOTHING_TO_LIST },
  ],
];

const panel = transcriptPanelEachTest();
const page = () => panel.page();

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-chat-summary-note")) return ROW;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return `question:${el.textContent?.slice(0, 16)}`;
  if (el.classList.contains("bonsai-chat-turn-row-header")) return `older row:${el.textContent?.slice(0, 16)}`;
  if (el.classList.contains("bonsai-chat-earlier-pill-row")) return "earlier line";
  if (el.classList.contains("bonsai-drg-glossary-term")) return `word:${el.textContent?.trim()}`;
  return null;
}

/** The chat's name, the transcript with the stopped answer open, and the dock's chips and question box under it. */
function drawScreen(shape: Shape): TranscriptWalk {
  if (shape.glossary) primeGlossary();
  const turns = [...OLDER, shape.turn];
  const s = panel.draw(<MainTabChatTranscript {...chatProps(shape.over, turns, shape.turn.id)} />, STAMP, names);
  drawChatNameAbove(page());
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}

/** The stopped answer's bubble (the newest one drawn). */
function stoppedBubble(): HTMLElement {
  const bubbles = page().host.querySelectorAll<HTMLElement>(".bonsai-chat-ai-bubble");
  return bubbles[bubbles.length - 1]!;
}

/** The names of the stopped answer's words: its sections and any tap-to-define word (not the Copy corner). */
function answerStopNames(s: TranscriptWalk): string[] {
  const inside = s.stops().filter((el) => stoppedBubble().contains(el)).map(s.nameOf);
  return inside.filter((n) => n.startsWith("section ") || n.startsWith("word:"));
}

/** The answer's last section's name. */
function lastSection(s: TranscriptWalk): string {
  return answerStopNames(s).filter((n) => n.startsWith("section ")).pop()!;
}

const RULES: SteamScrollRule[] = ["top", "padded", "center"];

/*
 * Plan 111: the line about the missing rest is no stop, so with nothing under the answer that takes the ring nothing
 * would scroll it out from behind the dock. Leaving the answer downwards does, from its last part and from Copy.
 */
describe("the line under an answer whose rest did not arrive", () => {
  const DOCK_TOP = 290;
  describe.each(RULES)("%s glide", (rule) => {
    it.each(["the last part", COPY])("is wholly above the dock once Down has left %s", async (from) => {
      const s = drawScreen({ turn: stopped(KEPT, { restMissing: "lost" }), over: REOPENED_STOPPED });
      glideEveryPress(page(), rule);
      const dock = page().doc.createElement("div");
      dock.className = "bonsai-main-tab-dock";
      dock.getBoundingClientRect = () => ({ top: DOCK_TOP, bottom: DOCK_TOP + 100, height: 100 }) as DOMRect;
      const pane = page().host.querySelector<HTMLElement>(".TabContentsScroll")!;
      pane.appendChild(dock);
      /* Room to scroll to the turn's end: the harness's pane is 100 px short of it once its rows are stretched. */
      Object.defineProperty(pane, "scrollHeight", { value: pane.clientHeight + 4000, configurable: true });
      const line = page().host.querySelector<HTMLElement>(".bonsai-chat-rest-missing-line")!;
      page().setFocused(true);
      s.put(from === COPY ? COPY : lastSection(s));
      const last = s.byName(lastSection(s));
      pane.scrollTop += last.getBoundingClientRect().bottom - DOCK_TOP; // where a walk Down leaves it: its end on the dock
      expect(line.getBoundingClientRect().bottom, "nothing to show: the line is in view already").toBeGreaterThan(DOCK_TOP);
      for (let i = 0; i < 10 && s.nameOf(page().ring()) !== CHIPS; i++) await s.press("onMoveDown");
      expect(s.nameOf(page().ring())).toBe(CHIPS);
      expect(line.getBoundingClientRect().bottom, "the line's foot is behind the dock").toBeLessThanOrEqual(DOCK_TOP + 4);
      expect(line.matches("button, [tabindex]") || line.querySelector("button, [tabindex]"), "the line is a stop").toBeFalsy();
    });
  });
});

describe.each(SHAPES)("a stopped answer %s", (_label, shape) => {
  it("draws nothing under the answer, and Retry above it", () => {
    const s = drawScreen(shape);
    clearGlossary();
    const host = page().host;
    expect(host.querySelector(".bonsai-chat-details-divider"), "a Show details line is drawn").toBeNull();
    const live = s.stops().map(s.nameOf);
    expect(live).toContain(RETRY);
    const helpful = host.querySelector(".bonsai-chat-reply-actions-row");
    expect(helpful, "a rating row under half an answer").toBeNull();
  });

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("%s", (_f, focused) => {
    it.each(RULES)("%s glide: Down from the answer's last stop lands on the dock, never on Retry", async (rule) => {
      try {
        const s = drawScreen(shape);
        const { onScreen } = glideEveryPress(page(), rule);
        page().setFocused(true);
        s.put(lastSection(s));
        page().setFocused(focused);
        /* Down until the ring leaves the answer: a tap-to-define word in the last section is the answer's last stop. */
        const trail = [s.nameOf(page().ring())];
        for (let i = 0; i < 3 && stoppedBubble().contains(page().ring()); i++) {
          await s.press("onMoveDown");
          trail.push(s.nameOf(page().ring()));
          onScreen();
        }
        expect(trail, trail.join(" > ")).not.toContain(RETRY);
        expect(trail[trail.length - 1], trail.join(" > ")).toBe(CHIPS);
      } finally {
        clearGlossary();
      }
    });

    it.each(RULES)("%s glide: from the chat's name, Down reaches the question box with no stop twice, and Up does not loop", async (rule) => {
      try {
        const s = drawScreen(shape);
        const { onScreen, scrolled } = glideEveryPress(page(), rule);
        const last = lastSection(s);
        page().setFocused(true);
        s.put(CHAT_NAME);
        page().setFocused(focused);
        const down = await walkOnScreen(page(), s, "onMoveDown", QUESTION_BOX, onScreen);
        if (process.env.WALK_DEBUG) console.log("DOWN", _label, focused, rule, down.join(" > "));
        expect(down[down.length - 1], down.join(" > ")).toBe(QUESTION_BOX);
        expect(down, down.join(" > ")).not.toContain(RETRY);
        expect(down, down.join(" > ")).toContain(last);
        expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);

        /* The walk back: the chips' Up comes into the answer (plan 109 FA), never straight to Retry, no stop twice. */
        const up = await walkOnScreen(page(), s, "onMoveUp", CHAT_NAME, onScreen);
        if (process.env.WALK_DEBUG) console.log("UP  ", _label, focused, rule, up.join(" > "));
        expect(up.slice(0, 2), up.join(" > ")).toEqual([QUESTION_BOX, CHIPS]);
        expect(answerStopNames(s), up.join(" > ")).toContain(up[2]);
        /* The stand-in's own Up from a section that holds a tap-to-define word has no stop to step to (a stop here
           is an innermost node, and that section holds one), so that shape's walk is not asked to reach the top. */
        if (!shape.glossary) expect(up[up.length - 1], up.join(" > ")).toBe(CHAT_NAME);
      } finally {
        clearGlossary();
      }
    });

    /*
     * Plan 109 FA (the second opinion's call): Down from the Copy icon with nothing drawn under the answer was claimed
     * by no handler, so the ring went wherever Steam's own pick sent it (on the Deck the first chip, part 1). It now
     * goes the named way the answer's last part goes down: the chips are handed the ring by the plugin.
     */
    it.each(RULES)("%s glide: Down from the Copy icon is claimed and hands the ring to the chips", async (rule) => {
      try {
        const s = drawScreen(shape);
        const { onScreen } = glideEveryPress(page(), rule);
        page().setFocused(true);
        s.put(COPY);
        page().setFocused(focused);
        const transfersBefore = page().transfers.length;
        expect(await s.press("onMoveDown"), "no handler claimed Down from Copy").toBe("claimed");
        onScreen();
        expect(s.nameOf(page().ring())).toBe(CHIPS);
        expect(page().transfers.slice(transfersBefore).map((el) => s.nameOf(el))).toContain(CHIPS);
      } finally {
        clearGlossary();
      }
    });

    /*
     * Plan 109 FA, the Deck's reading (workshop:test-evidence/plan109-M-GAPS.json, part 1, read twice): Up from a chip
     * went to "Retry same prompt" at the turn's top and skipped the answer. With nothing drawn under the answer, its
     * last part is the stop right above the dock.
     */
    it.each(RULES)("%s glide: Up from the chips lands on the answer's last part, never on Retry", async (rule) => {
      try {
        const s = drawScreen(shape);
        const { onScreen } = glideEveryPress(page(), rule);
        page().setFocused(true);
        s.put(CHIPS);
        page().setFocused(focused);
        await s.press("onMoveUp");
        onScreen();
        const landed = s.nameOf(page().ring());
        expect(landed).not.toBe(RETRY);
        /* The last part: the answer's last section itself, or a tap-to-define word inside it. */
        const sections = stoppedBubble().querySelectorAll<HTMLElement>(".bonsai-answer-stop");
        expect(sections[sections.length - 1]!.contains(page().ring()), `landed on ${landed}`).toBe(true);
        /* With the page's focus gone the stand-in's transfer onto a section holding a word lands on the word while the
           page's focus stays on the section; the ring is what Steam presses from, and it is in the last part. */
        if (focused) expect(s.nameOf(page().active()), "the page's focus is not where the ring is").toBe(landed);
      } finally {
        clearGlossary();
      }
    });
  });
});

/* Plan 111, board 11 tab 9, choice A: no "Was this helpful?" row under half an answer, so Show details is next. */
describe.each([
  ["stopped", stopped(KEPT)],
  ["broken off", stopped(KEPT, { restMissing: "lost" })],
])("an answer that was %s, with Show details under it", (_label, turn) => {
  const DETAILS = "Show details";
  const over = {
    ...STOPPED_NOTHING_TO_LIST,
    transparencySnapshot: { ...STOPPED_NOTHING_TO_LIST.transparencySnapshot, context_chips: [{ id: "game", label: "Game", used: true }] },
  } as unknown as Partial<MainTabChatTranscriptProps>;
  describe.each([true, false])("page focused: %s", (focused) => {
    it.each(RULES)("%s glide: Down and Up step between the answer and Show details with no stop between", async (rule) => {
      const s = drawScreen({ turn, over });
      const { onScreen } = glideEveryPress(page(), rule);
      const line = page().host.querySelector<HTMLElement>(".bonsai-chat-details-divider");
      expect(line, "no Show details line").not.toBeNull();
      expect(page().host.textContent).not.toContain("Was this helpful?");
      expect(page().host.querySelector(".bonsai-chat-reply-actions-row, .bonsai-chat-feedback-row__label"), "a rating row").toBeNull();
      page().setFocused(true);
      s.put(lastSection(s));
      page().setFocused(focused);
      await s.press("onMoveDown");
      onScreen();
      expect(page().ring(), `landed on ${s.nameOf(page().ring())}, not ${DETAILS}`).toBe(line);
      await s.press("onMoveUp");
      onScreen();
      expect(s.nameOf(page().ring())).toBe(lastSection(s));
    });
  });
});

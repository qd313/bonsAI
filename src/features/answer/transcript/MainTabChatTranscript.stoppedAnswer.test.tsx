/**
 * Title: Down from a stopped answer, and Up from the whole of a tall answer
 *
 * Purpose: Walk the real transcript's answer on the Deck's numbers: Down from an answer whose rest did not arrive
 * must go on down and never back up to Retry, and Up from the whole of a tall answer must reach the question and the
 * chat's name. Each block below is one old test file, with its own header above it.
 *
 * Used for: buildAnswerBubbleElement.tsx, liveTurnFocusGraph.ts, MainTabChatTranscript.tsx,
 * answerBubbleNavigation.ts and answerBubbleUpFromWhole.ts.
 *
 * Does not: prove real pixels or colours (the Deck pictures do), or walk the answer without the transcript
 * (answerBubbleNavigation.*.test.ts do).
 */
import { afterEach, describe, expect, it, vi } from "vitest";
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
import { DECK_SCREEN, WALK_RULES, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { TEST_GLOSSARY_APP_ID, clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import React from "react";
import { act, render } from "@testing-library/react";
import { findFirstSpoilerFenceIn, revealSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

// Title: Down from a stopped answer with nothing drawn under it goes on down, never back up to Retry (plan 107 FL);
//        Up from the chips comes into it, never straight to Retry (plan 109 FA)
// Purpose: Pin the come-back loop at the level the Deck check looks at. Stop an answer, leave that chat and come back:
//          the kept part was saved with no details, and leaving cleared the last exchange, the "stopped" mark and the
//          live details copy, so nothing is drawn under the answer (no Helpful row, no Show details). Down from the
//          answer's last stop used to try Retry first, which sits above the answer, and the ring went round Retry, the
//          question and the answer for ever (workshop:test-evidence/cancel1118-CHATS.json). Also the in-chat variant
//          (the mark on, no rating row, details with nothing to list), and both on a turn that carries the
//          "summed itself up" row, which lane T1 moved above the answer so it no longer catches the press.
//          The real transcript is drawn into the panel's page with the chat's name above it and the dock's chips and
//          question box under it; Steam's glide runs after every press (three rules), with and without the page's
//          focus; every walk is bounded and visits no stop twice. Plan 109 FA adds the way up: on the Deck Up from a
//          chip went to Retry at the turn's top and skipped the answer (workshop:test-evidence/plan109-M-GAPS.json).
// Used for: buildAnswerBubbleElement.tsx (the answer's Down past its last stop), liveTurnFocusGraph.ts
//           (`focusDownFromLiveAnswerBubble`, `focusBottomOfNewestReply`), MainTabChatTranscript.tsx (what is
//           drawn under a turn).
// Solves: Before the fix Down from the last section landed on Retry and the walk from the chat's name looped; before
//         plan 109 FA's fix Up from the chips landed on Retry.
// Does not: Model Decky's real bar (the chat's name is a stand-in stop above the pane) or the dock's Show details
//           copy (the chips stand for the dock's slot, whichever face it shows).
{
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
}

// Title: Up from the whole of a tall answer reaches the question and the chat's name (P111-LONG-ANSWER-UP)
// Purpose: The Deck, 16 December: LB then RB on a chat whose newest answer is 22 parts and 6,257 points tall left
//          Steam's ring round the WHOLE answer, its end on screen. Each Up then only moved the page 80 points with
//          the ring left there, so the top was some 73 presses away, and eighteen presses looked like a ring that was
//          stuck (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json). This draws the real transcript in the
//          panel's page in the Deck's numbers (pane 52 to 454, dock at 351), puts the ring where Steam put it, and
//          presses Up until the chat's name. The same start on the answers whose walk has stops or rules of its own:
//          an opened cover with underlined words, a shut cover, a checklist under the answer, a stopped answer, and
//          an answer that grows a part at every press. Each with the page's focus and without it.
// Used for: answerBubbleNavigation.ts (the bubble's own Up) and answerBubbleUpFromWhole.ts.
// Solves: the check the Deck makes: one press per part, the ring always whole on screen, then out of the top. After
//         every press the ring moved, the ringed stop is whole in view (the rig's "visible"), and no stop came twice.
// Does not: Prove why Steam rings the whole answer when the tab comes back; that is Steam's own choice. A checklist
//           that IS the whole answer draws no answer bubble (MainTabChatTranscript.checklistAlone.test.tsx), so this
//           start does not exist there. Without the page's focus Steam can only be sent to a part, never to a
//           word or "tap to hide" in it, so there an opened cover is one stop of the walk, not several.
{
  const PARTS = 22;
  /** One part's height: 22 of them and the bubble's own 9-point frame make the Deck's 6,257. */
  const PART_PX = (6257 - 18) / PARTS;
  /** A part that is only a shut cover: 55 points and its margins, as the Deck measured one. */
  const SHUT_PX = 71;
  const DOCK_TOP = 351;
  /** Where the answer starts on the page: the question and the chat's own rows are above it. */
  const BUBBLE_TOP = 100;
  /** The walk's own slack at the dock (`revealBelowDock`). */
  const EDGE_SLACK = 4;
  const STAMP =
    ".bonsai-chat-ai-bubble, .bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-drg-glossary-term";
  const COVER = "shut cover";
  const HIDE = "tap to hide";

  const part = (i: number) => `Upgrade ${i}: ${"Take this one before the next, since it pays back over the whole dive. ".repeat(9).trim()}`;
  const parts = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, i) => part(from + i)).join("\n\n");
  /** A story game: its covers stay shut until pressed, where a game with no story has them opened by the plugin. */
  const HOLLOW_KNIGHT = "367520";
  const QUESTION = "Give me a full Scout build, every upgrade in order.";

  function names(el: HTMLElement): string | null {
    if (el.closest(".bonsai-spoiler-reveal-target")) return COVER;
    if (el.closest(".bonsai-spoiler-collapse-target")) return HIDE;
    if (el.classList.contains("bonsai-drg-glossary-term")) return `word ${el.querySelector(".bonsai-drg-glossary-term-text")?.textContent}`;
    if (el.classList.contains("bonsai-answer-stop")) return `part ${Number(el.getAttribute("data-bonsai-chunk-index")) + 1}`;
    if (el.classList.contains("bonsai-chat-turn-row-body") || el.getAttribute("aria-label") === "Your question") return "question";
    if (el.classList.contains("bonsai-chat-ai-bubble")) return "whole";
    return null;
  }

  const bubbleOf = (pane: HTMLElement) => pane.querySelector<HTMLElement>(".bonsai-chat-ai-bubble")!;
  const partsOf = (pane: HTMLElement) => Array.from(pane.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
  const heightOf = (stop: Element) => (stop.querySelector(".bonsai-spoiler-reveal-target") ? SHUT_PX : PART_PX);
  /** Where the answer's first `count` parts end on the page. */
  const endOfParts = (pane: HTMLElement, count: number) =>
    partsOf(pane).slice(0, count).reduce((y, stop) => y + heightOf(stop), BUBBLE_TOP + 9);
  const answerEnd = (pane: HTMLElement) => endOfParts(pane, Infinity) + 9;

  /** The screen in the Deck's numbers, worked out afresh at every look, so an answer can grow under the ring. */
  function inDeckNumbers(): HTMLElement {
    const page = panel.page();
    const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
    let scroll = 0;
    Object.defineProperty(pane, "scrollTop", { get: () => scroll, set: (v: number) => (scroll = v), configurable: true });
    Object.defineProperty(pane, "clientHeight", { value: 402, configurable: true });
    Object.defineProperty(pane, "scrollHeight", { get: () => answerEnd(pane) + 309, configurable: true });
    const proto = (page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
    const other = proto.getBoundingClientRect;
    const box = (top: number, bottom: number) =>
      ({ top, bottom, left: 52, right: 319, width: 267, height: bottom - top, x: 52, y: top, toJSON: () => ({}) }) as DOMRect;
    proto.getBoundingClientRect = function deckBox(this: Element) {
      if (this === pane) return box(DECK_SCREEN.paneTop, DECK_SCREEN.paneBottom);
      if (!pane.contains(this)) return other.call(this);
      const at = (top: number, bottom: number) => box(top + DECK_SCREEN.paneTop - scroll, bottom + DECK_SCREEN.paneTop - scroll);
      const stop = this.closest(".bonsai-answer-stop");
      if (stop) {
        const top = endOfParts(pane, Number(stop.getAttribute("data-bonsai-chunk-index")));
        if (this.closest(".bonsai-spoiler-reveal-target")) return at(top + 8, top + 63);
        if (this.closest(".bonsai-spoiler-collapse-target")) return at(top + 8, top + 28);
        const word = this.closest(".bonsai-drg-glossary-term");
        if (!word) return at(top, top + heightOf(stop));
        const line = top + 90 + 60 * Array.from(stop.querySelectorAll(".bonsai-drg-glossary-term")).indexOf(word);
        return at(line, line + 15);
      }
      const bubble = bubbleOf(pane);
      if (bubble.contains(this) || this.contains(bubble)) return at(BUBBLE_TOP, answerEnd(pane));
      const all = Array.from(pane.querySelectorAll("*"));
      const [i, before] = [all.indexOf(this), all.indexOf(bubble)];
      if (i < before) return at((i * BUBBLE_TOP) / before, ((i + 1) * BUBBLE_TOP) / before);
      const under = answerEnd(pane) + (i - before - bubble.querySelectorAll("*").length) * 4;
      return at(under, under + 28);
    };
    const dock = page.doc.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    dock.getBoundingClientRect = () => box(DOCK_TOP, DECK_SCREEN.paneBottom);
    page.host.appendChild(dock);
    const find = pane.querySelector.bind(pane);
    pane.querySelector = ((sel: string) => (sel === ".bonsai-main-tab-dock" ? dock : find(sel))) as typeof pane.querySelector;
    return pane;
  }

  /** Draw the chat, the ring round the whole answer with the answer's end `end` points down the screen. */
  function wholeRinged(element: React.ReactElement, end: number, focused: boolean, ready?: (pane: HTMLElement) => void) {
    const s = panel.draw(element, STAMP, names);
    const page = panel.page();
    drawChatNameAbove(page);
    const pane = inDeckNumbers();
    ready?.(pane);
    pane.scrollTop = answerEnd(pane) + DECK_SCREEN.paneTop - end;
    act(() => page.steamMove(bubbleOf(pane)));
    page.setFocused(focused);
    return { s, pane };
  }

  /** Up until the chat's name; every press checked as the header says. `between` runs before each press. */
  async function upToTheChatsName(s: TranscriptWalk, pane: HTMLElement, rule?: SteamScrollRule, between?: () => void): Promise<string[]> {
    const page = panel.page();
    const trail: string[] = [];
    for (let press = 1; press <= 40 && trail[trail.length - 1] !== CHAT_NAME; press += 1) {
      between?.();
      const [before, shown] = [page.ring(), pane.scrollTop];
      await s.press("onMoveUp");
      const ring = page.ring()!;
      const now = s.nameOf(ring);
      const said = `press ${press} (${[...trail, now].join(" > ")})`;
      expect(ring !== before || pane.scrollTop < shown, `${said}: nothing moved, page ${pane.scrollTop}`).toBe(true);
      if (ring === before) continue;
      /* Small stops, and all stops out of the answer, are brought on screen by Steam's glide: none modelled, none checked. */
      if (pane.contains(ring) && (rule || now.startsWith("part "))) {
        steamGlide(ring, pane, rule, { paneTop: DECK_SCREEN.paneTop, dockTop: DOCK_TOP });
        const r = ring.getBoundingClientRect();
        const whole = r.top >= DECK_SCREEN.paneTop - 1 && r.bottom <= DOCK_TOP + EDGE_SLACK;
        expect(whole, `${said}: at ${r.top} to ${r.bottom}`).toBe(true);
      }
      expect(trail, `${said}: visited twice`).not.toContain(now);
      trail.push(now);
    }
    return trail;
  }

  const down = (from: number, to: number) => Array.from({ length: from - to + 1 }, (_, i) => `part ${from - i}`);
  /** The walk's end, once part 1 is behind it. */
  function expectOutAtTheTop(trail: string[]) {
    const said = trail.join(" > ");
    expect(trail.slice(trail.indexOf("part 1") + 1), said).toContain("question");
    expect(trail[trail.length - 1], said).toBe(CHAT_NAME);
  }
  const inAnswer = (trail: string[]) => trail.slice(0, trail.indexOf("part 1") + 1);

  const chat = (answer: string, over: Partial<MainTabChatTranscriptProps> = {}, turn: Partial<AskThreadCollapsedTurn> = {}) => (
    <MainTabChatTranscript {...chatProps(over, [{ id: "t-1", question: QUESTION, answer, ...turn }], "t-1")} />
  );

  const FOCUS = [["with the page's focus", true], ["without the page's focus", false]] as const;

  describe.each(FOCUS)("Steam's ring round the whole of an answer, %s", (_, focused) => {
    afterEach(() => {
      clearGlossary();
      resetSpoilerFenceOpenCountForTests();
    });

    it.each(WALK_RULES)("%s glide: 22 parts, its end at 375 as on the Deck: the 22nd, then every part to the chat's name", async (rule) => {
      const { s, pane } = wholeRinged(chat(parts(1, PARTS)), 375, focused);
      expect(partsOf(pane)).toHaveLength(PARTS);
      expect(Math.round(bubbleOf(pane).getBoundingClientRect().top)).toBe(-5882);
      const trail = await upToTheChatsName(s, pane, rule);
      expect(inAnswer(trail)).toEqual(down(22, 1));
      expectOutAtTheTop(trail);
    });

    describe.each(WALK_RULES)("%s glide", (rule) => {
      const WORDS = [
        { id: "kiting", term: "kiting", peek: "Backing away.", full: "Backing away while you shoot." },
        { id: "overclock", term: "overclock", peek: "A weapon mod.", full: "A mod that changes a weapon." },
      ].map((word) => ({ ...word, gameTitle: "Hollow Knight" }));
      const SECRET = `The last boss is beaten by kiting and an overclock. ${"Keep to the edge of the cave and wait for it to turn. ".repeat(6).trim()}`;
      const COVERED = `${parts(1, 4)}\n\n\`\`\`bonsai-spoiler\n${SECRET}\n\`\`\`\n\n${parts(6, 8)}`;

      it.each([
        ["three parts up", 375, down(8, 6)], ["whole on screen", 69 + 4 * PART_PX, []],
      ] as const)("an opened cover %s: its words last to first, its tap to hide line, then the part above", async (_where, end, toIt) => {
        primeGlossary(HOLLOW_KNIGHT, WORDS);
        const { s, pane } = wholeRinged(chat(COVERED, {}, { appId: HOLLOW_KNIGHT }), end, focused, (p) => {
          const shut = findFirstSpoilerFenceIn(bubbleOf(p), () => true);
          act(() => expect(revealSpoilerFence(shut!)).toBe(true)); // what A on the cover does
        });
        expect(pane.textContent).toContain("The last boss is beaten");
        const trail = await upToTheChatsName(s, pane, rule);
        /* Without the page's focus Steam is sent to the cover's part, and rings the first stop it finds in there. */
        const cover = focused ? ["word overclock", "word kiting", HIDE] : [expect.stringMatching(/^(word kiting|tap to hide)$/)];
        expect(inAnswer(trail)).toEqual([...toIt, ...cover, ...down(4, 1)]);
        expectOutAtTheTop(trail);
      });

      it.each([["three parts up", 375, [...down(8, 6), COVER]], ["whole on screen", 260 + 3 * PART_PX, [COVER]]] as const)("a shut cover %s: the ring on it, and never opened", async (_where, end, toIt) => {
        primeGlossary(HOLLOW_KNIGHT, WORDS);
        const { s, pane } = wholeRinged(chat(COVERED, {}, { appId: HOLLOW_KNIGHT }), end, focused);
        const trail = await upToTheChatsName(s, pane, rule, () => expect(pane.textContent).not.toContain("The last boss"));
        expect(pane.textContent).not.toContain("The last boss");
        expect(inAnswer(trail)).toEqual([...toIt, ...down(4, 1)]);
        expectOutAtTheTop(trail);
      });

      it("a checklist under the answer: up through the answer, never down into its steps", async () => {
        const strategyChecklist = {
          title: "The dive", checkedIds: [], revealedIds: ["s1", "s2"],
          items: [{ id: "s1", label: "Take the first upgrade" }, { id: "s2", label: "Mine the gold" }],
        };
        const answer = parts(1, 5);
        const live = chatProps(
          {
            ollamaResponse: answer, askThreadDisplayQuestion: QUESTION, lastExchange: { question: QUESTION, answer, askMode: "strategy" },
            strategyChecklist, onStrategyChecklistToggle: () => {},
          },
          [], "live",
        );
        const { s, pane } = wholeRinged(<MainTabChatTranscript {...live} />, 375, focused);
        expect(pane.querySelectorAll(".bonsai-strategy-checklist-step")).toHaveLength(2);
        const trail = await upToTheChatsName(s, pane, rule);
        expect(inAnswer(trail)).toEqual(down(5, 1));
        expectOutAtTheTop(trail);
      });

      it("a stopped answer, reopened", async () => {
        const kept = `${parts(1, 5)}\n\nUpgrade 6: Take`;
        const { s, pane } = wholeRinged(chat(kept, REOPENED_STOPPED, { outcome: "stopped" }), 375, focused);
        const count = partsOf(pane).length;
        const trail = await upToTheChatsName(s, pane, rule);
        expect(inAnswer(trail)).toEqual(down(count, 1));
        expectOutAtTheTop(trail);
      });

      it("an answer still growing, a part more at every press", async () => {
        let written = 5;
        const growing = () => (
          <MainTabChatTranscript
            {...chatProps(
              {
                isAsking: true, isStreamingPreview: true, streamDisplayText: parts(1, written), lastExchange: null,
                askThreadDisplayQuestion: QUESTION,
              },
              [], "live",
            )}
          />
        );
        const { s, pane } = wholeRinged(growing(), 375, focused);
        expect(partsOf(pane)).toHaveLength(5);
        const trail = await upToTheChatsName(s, pane, rule, () => {
          written += 1;
          render(growing(), { container: pane });
        });
        expect(partsOf(pane).length).toBeGreaterThan(8);
        expect(inAnswer(trail)).toEqual(down(5, 1));
        expectOutAtTheTop(trail);
      });
    });
  });
}

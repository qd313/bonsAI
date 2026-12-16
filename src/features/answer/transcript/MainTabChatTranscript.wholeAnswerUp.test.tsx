/**
 * Title: Up from the whole of a tall answer reaches the question and the chat's name (P111-LONG-ANSWER-UP)
 * Purpose: The Deck, 16 December: LB then RB on a chat whose newest answer is 22 parts and 6,257 points tall left
 *          Steam's ring round the WHOLE answer, its end on screen. Each Up then only moved the page 80 points with
 *          the ring left there, so the top was some 73 presses away, and eighteen presses looked like a ring that was
 *          stuck (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json). This draws the real transcript in the
 *          panel's page in the Deck's numbers (pane 52 to 454, dock at 351), puts the ring where Steam put it, and
 *          presses Up until the chat's name. The same start on the answers whose walk has stops or rules of its own:
 *          an opened cover with underlined words, a shut cover, a checklist under the answer, a stopped answer, and
 *          an answer that grows a part at every press. Each with the page's focus and without it.
 * Used for: answerBubbleNavigation.ts (the bubble's own Up) and answerBubbleUpFromWhole.ts.
 * Solves: the check the Deck makes: one press per part, the ring always whole on screen, then out of the top. After
 *         every press the ring moved, the ringed stop is whole in view (the rig's "visible"), and no stop came twice.
 * Does not: Prove why Steam rings the whole answer when the tab comes back; that is Steam's own choice. A checklist
 *           that IS the whole answer draws no answer bubble (MainTabChatTranscript.checklistAlone.test.tsx), so this
 *           start does not exist there. Without the page's focus Steam can only be sent to a part, never to a
 *           word or "tap to hide" in it, so there an opened cover is one stop of the walk, not several.
 */
import type React from "react";
import { act, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME, REOPENED_STOPPED, drawChatNameAbove, transcriptPanelEachTest, type TranscriptWalk,
} from "../../../test-harness/transcriptPanelWalk";
import { DECK_SCREEN, WALK_RULES, steamGlide, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import { clearGlossary, primeGlossary } from "../../../test-harness/glossaryTestTerms";
import { findFirstSpoilerFenceIn, revealSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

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

const panel = transcriptPanelEachTest();
afterEach(() => {
  clearGlossary();
  resetSpoilerFenceOpenCountForTests();
});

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

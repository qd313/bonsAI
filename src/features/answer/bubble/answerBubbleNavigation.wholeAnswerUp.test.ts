/**
 * Title: Up with Steam's ring round the whole of a tall answer, from anywhere in it
 *
 * Purpose: P111-LONG-ANSWER-UP. On the Deck LB then RB left the ring round a whole 6,257-point answer, and each Up
 * moved the page 80 points with the ring left there (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json).
 * These tests press Up from the whole answer with the page at many places in it, under Steam's glide rules and
 * none, with covers and underlined words among the parts, and with a part taller than the screen: the first press
 * puts the ring on a part on screen and never moves the page down, the walk then reaches the top with no stop
 * twice and no press that changes nothing, in about a press per part. With the top on screen Up leaves at once.
 * The last group has the panel's page without the browser's focus: Steam refusing the ring, or bringing it late.
 *
 * Used for: answerBubbleUpFromWhole.ts and its caller in answerBubbleNavigation.ts.
 *
 * Does not: draw the real screen; MainTabChatTranscript.wholeAnswerUp.test.tsx does, up to the chat's name.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { WALK_RULES, resetDeckAnswerWalk, shapedAnswer, walkAnswer } from "../../../test-harness/deckAnswerWalk";
import type { AnswerShape, Box, SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";

/** The Deck's pane (52 to 454) and its dock, 299 points of answer between them. */
const DECK = { paneTop: 52, paneBottom: 454, dockTop: 351 };
/** Where the first part starts on the page. */
const TOP = 150;

/** Parts one under the other from `TOP`. */
function stacked(heights: number[]): Box[] {
  let y = TOP;
  return heights.map((height) => [y, (y += height)] as Box);
}

/** The Scout answer: 22 parts, 6,239 points of them. */
const SCOUT: AnswerShape = {
  sections: stacked(Array.from({ length: 22 }, (_, i) => (i % 3 === 0 ? 255 : i % 3 === 1 ? 298 : 297))),
  covers: [],
  start: 0,
};
/** Short and long parts, one of them 700 points; a cover at a part's head, one deep in the tall part, one alone. */
const MIXED: AnswerShape = {
  sections: stacked([120, 290, 700, 60, 71, 240, 310, 180]),
  covers: [[1, [278, 333]], [2, [1000, 1055]], [4, [1328, 1383]]],
  start: 0,
};
/** Underlined words in that answer: two deep in the tall part, one in the 310-point part. */
const MIXED_WORDS: Array<[part: number, top: number]> = [[2, 800], [2, 1180], [6, 1800]];

/** The answer with the page scrolled to `scrollTop` and the ring on its whole bubble. */
function wholeRinged(shape: AnswerShape, scrollTop: number, rule?: SteamScrollRule, dockLift = true) {
  resetDeckAnswerWalk();
  const a = shapedAnswer(shape, rule, DECK.dockTop, { paneTop: DECK.paneTop, paneBottom: DECK.paneBottom, dockLift });
  Object.defineProperty(a.pane, "scrollHeight", { value: 8000, configurable: true });
  const words = (shape === MIXED ? MIXED_WORDS : []).map(([part, top]) => a.word(a.stops[part]!, [top, top + 15]));
  /* A part's covers and words in the page's own order: the walk reads covers by that. */
  for (const stop of a.stops) stop.append(...([...stop.children] as HTMLElement[]).sort((x, y) => a.top(x) - a.top(y)));
  a.pane.scrollTop = scrollTop;
  a.bubble.focus();
  const label = (el: Element | null) => (words.includes(el as HTMLElement) ? `word${words.indexOf(el as HTMLElement) + 1}` : a.label(el));
  return { ...a, label };
}

/** Page places through an answer: from its top just off the screen to its end a little above the dock. */
function places(shape: AnswerShape): number[] {
  const end = shape.sections[shape.sections.length - 1]![1] - DECK.dockTop + 40;
  const out: number[] = [];
  for (let at = TOP - DECK.paneTop + 20; at <= end; at += 97) out.push(at);
  return out;
}

beforeEach(resetDeckAnswerWalk);

describe.each([["the Scout answer", SCOUT], ["covers and a part taller than the screen", MIXED]] as const)("%s", (_, shape) => {
  it("the first Up, from any place in it, rings a part on screen and never moves the page down", () => {
    for (const at of places(shape)) {
      const a = wholeRinged(shape, at, undefined, false);
      expect(a.up(), `page ${at}`).toBe(true);
      const ring = document.activeElement as HTMLElement;
      expect(a.stops.some((stop) => stop.contains(ring)), `page ${at}: the ring is on no part`).toBe(true);
      expect(a.bottom(ring) > DECK.paneTop && a.top(ring) < DECK.dockTop, `page ${at}: the ring is off screen`).toBe(true);
      expect(a.pane.scrollTop, `page ${at}: moved down`).toBeLessThanOrEqual(at);
    }
  });

  it.each(WALK_RULES)("%s glide: Up from any place in it goes out at the top, no stop twice, no press that does nothing", (rule) => {
    for (const at of places(shape)) {
      const a = wholeRinged(shape, at, rule);
      const walk = walkAnswer(a, "up", 60, false);
      const said = `page ${at}: ${walk.presses.join(" > ")}`;
      expect(walk.yielded, said).toBe(true);
      expect(walk.problems.filter((p) => /dead|wrong way/.test(p)), said).toEqual([]);
      expect(new Set(walk.landings).size, said).toBe(walk.landings.length);
      expect(walk.landings[walk.landings.length - 1], said).toBe("section1");
    }
  });
});

it("the Scout answer from its end: a press for each part, so never more than one for each screen of it", () => {
  const a = wholeRinged(SCOUT, SCOUT.sections[21]![1] + 9 - 375); // the Deck's place: the answer's end at 375
  const walk = walkAnswer(a, "up", 60);
  expect(walk.yielded).toBe(true);
  expect(walk.problems).toEqual([]);
  expect(walk.presses.length - 1).toBeLessThanOrEqual(22);
});

it("with the answer's top on screen Up leaves it at once, the ring and the page where they were", () => {
  const a = wholeRinged(SCOUT, TOP - DECK.paneTop);
  expect(a.up()).toBe(false);
  expect(document.activeElement).toBe(a.bubble);
  expect(a.pane.scrollTop).toBe(TOP - DECK.paneTop);
});

describe("the panel's page without the browser's focus", () => {
  let page: PanelPage | null = null;
  afterEach(() => page?.remove());

  /** `gives`: Steam's transfer onto a part moves the ring at once, after the press, or not at all. */
  function lostFocus(gives: "at once" | "late" | "never") {
    const a = wholeRinged(SCOUT, SCOUT.sections[21]![1] + 9 - 375, undefined, false);
    page = mountPanelPage();
    const here = page;
    here.host.appendChild(here.doc.adoptNode(a.pane));
    let late: HTMLElement | null = null;
    for (const stop of a.stops) {
      const TakeFocus = () => {
        if (gives === "at once") here.steamMove(stop);
        if (gives === "late") late = stop;
        return true;
      };
      registerRowNav(stop, { current: { TakeFocus } });
    }
    here.steamMove(a.bubble);
    here.setFocused(false);
    const up = () => {
      const before = { ring: here.ring(), page: a.pane.scrollTop };
      const handled = a.up();
      if (late) here.steamMove(late);
      late = null;
      return { handled, changed: here.ring() !== before.ring || a.pane.scrollTop < before.page };
    };
    return { ...a, up, ring: here.ring };
  }

  it.each(["at once", "late"] as const)("Steam gives a part the ring %s: the same walk to the top, the ring on screen", (gives) => {
    const a = lostFocus(gives);
    for (let press = 1; press <= 30; press += 1) {
      const { handled, changed } = a.up();
      if (!handled) break;
      expect(changed, `press ${press} changed nothing`).toBe(true);
      const ring = a.ring()!;
      expect(ring, `press ${press}`).not.toBe(a.bubble);
      expect(a.bottom(ring) > DECK.paneTop && a.top(ring) < DECK.dockTop, `press ${press}: off screen`).toBe(true);
    }
    expect(a.ring()).toBe(a.stops[0]);
  });

  it("Steam never gives a part the ring: every Up still moves the page up, to the answer's top and out", () => {
    const a = lostFocus("never");
    let handled = true;
    for (let press = 1; press <= 100 && handled; press += 1) {
      const now = a.up();
      handled = now.handled;
      if (handled) expect(now.changed, `press ${press} changed nothing`).toBe(true);
    }
    expect(handled).toBe(false);
    expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(DECK.paneTop - 4);
  });
});

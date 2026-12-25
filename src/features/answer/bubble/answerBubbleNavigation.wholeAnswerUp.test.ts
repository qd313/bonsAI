/**
 * Title: Up with Steam's ring round the whole of a tall answer, from anywhere in it
 *
 * Purpose: P111-LONG-ANSWER-UP. On the Deck LB then RB left the ring round a whole 6,257-point answer, and each Up
 * moved the page 80 points with the ring left there (workshop:test-evidence/plan111-P111-Z-LONG-ANSWER-UP.json).
 * These tests press Up from the whole answer with the page at many places in it, under Steam's glide rules and
 * none, with covers and underlined words among the parts, and with a part taller than the screen.
 * - Which part the first Up rings: the topmost one whole on screen, else the one showing the most, the lower on a tie.
 * - After every press the ring passes the rig's own rule: "visible", every point of it in view. A part taller than the
 *   screen can never pass that, so it must fill the screen instead. And the press moved the ring or the page.
 * - The walk reaches the top, no stop twice. With the answer's top on screen Up leaves at once.
 * All of it again with the panel's page without the browser's focus: Steam gives the ring at once, late, or never
 * (then one press asks, and the next ones scroll). And with the page focused and Steam's mark a moment late, as the
 * Deck has it: the press counts, the page is not scrolled on top.
 *
 * Used for: answerBubbleUpFromWhole.ts, its caller in answerBubbleNavigation.ts, and `landGoingUpInPlace`.
 *
 * Does not: draw the real screen; MainTabChatTranscript.stoppedAnswer.test.tsx does, up to the chat's name.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { WALK_RULES, resetDeckAnswerWalk, shapedAnswer, steamGlide } from "../../../test-harness/deckAnswerWalk";
import type { AnswerShape, Box, SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { yieldAfterEachCase } from "../../../test-harness/yieldAfterEachCase";

yieldAfterEachCase();

/** The Deck's pane (52 to 454) and its dock, 299 points of answer between them. */
const DECK = { paneTop: 52, paneBottom: 454, dockTop: 351 };
/** Points a stop may be short of whole: the walk's own slack at the dock (`revealBelowDock`). */
const EDGE_SLACK = 4;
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

type Gives = "page focused" | "at once" | "late" | "never" | "never, page focused" | "late, page focused";
type Setup = { rule?: SteamScrollRule; dockLift?: boolean; words?: Array<[part: number, top: number]>; gives?: Gives };

let page: PanelPage | null = null;
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  page?.remove();
  page = null;
});

/**
 * The answer in the panel's page, scrolled to `scrollTop`, Steam's ring on its whole bubble. `gives`: with the page
 * focused (the everyday case) the ring follows the page's focus; else the page lacks it, and Steam's transfer onto a
 * part moves the ring at once, after the press, or not at all. "late, page focused": the page's focus goes to the part
 * inside the press and the mark leaves the whole answer only after it.
 */
function wholeRinged(shape: AnswerShape, scrollTop: number, setup: Setup = {}) {
  const { rule, dockLift = true, words: wordsAt = shape === MIXED ? MIXED_WORDS : [], gives = "page focused" } = setup;
  page?.remove();
  resetDeckAnswerWalk();
  const a = shapedAnswer(shape, rule, DECK.dockTop, { paneTop: DECK.paneTop, paneBottom: DECK.paneBottom, dockLift });
  Object.defineProperty(a.pane, "scrollHeight", { value: 8000, configurable: true });
  const words = wordsAt.map(([part, top]) => a.word(a.stops[part]!, [top, top + 15]));
  const here = (page = mountPanelPage()); // last, so the plugin takes this page for its own
  here.host.appendChild(here.doc.adoptNode(a.pane));
  /* A part's covers and words in the page's own order: the walk reads covers by that. */
  for (const stop of a.stops) stop.append(...([...stop.children] as HTMLElement[]).sort((x, y) => a.top(x) - a.top(y)));
  a.pane.scrollTop = scrollTop;
  let late: HTMLElement | null = null;
  for (const stop of a.stops) {
    const TakeFocus = () => {
      if (gives === "at once") here.steamMove(stop);
      if (gives === "late") late = stop;
      return true;
    };
    registerRowNav(stop, { current: { TakeFocus } });
  }
  here.setFocused(true);
  here.steamMove(a.bubble);
  here.setFocused(gives.endsWith("page focused"));
  let onWhole = true;
  if (gives === "never, page focused" || gives === "late, page focused") {
    here.doc.addEventListener("focusin", (e) => {
      if (!onWhole) return;
      if (gives === "late, page focused") late = e.target as HTMLElement;
      here.ring()?.classList.remove("gpfocus");
      a.bubble.classList.add("gpfocus");
    }, true);
  }
  const name = (el: Element | null) =>
    words.includes(el as HTMLElement) ? `word${words.indexOf(el as HTMLElement) + 1}` : el === a.bubble ? "whole" : a.label(el);
  /** One Up, then Steam's late ring if any, Steam's glide, and every later placing pass run to its end. */
  const up = () => {
    const before = here.ring();
    const handled = a.up();
    if (late) {
      onWhole = false;
      here.steamMove(late);
    }
    late = null;
    const ring = here.ring()!;
    if (ring !== before && gives !== "page focused") steamGlide(ring, a.pane, rule, { paneTop: DECK.paneTop, dockTop: DECK.dockTop });
    vi.advanceTimersByTime(1000);
    return handled;
  };
  /** How much of the ringed stop is missing from the screen, against the rig's rule (see the header). 0 passes. */
  const missing = () => {
    const ring = here.ring()!;
    const [top, bottom] = [a.top(ring), a.bottom(ring)];
    const shows = Math.min(bottom, DECK.dockTop) - Math.max(top, DECK.paneTop);
    const short = Math.min(bottom - top, DECK.dockTop - DECK.paneTop) - Math.max(0, shows);
    return short <= EDGE_SLACK ? 0 : Math.round(short);
  };
  /** Up until the answer gives the press up: every stop the ring was on, in order, each press checked strictly. */
  const walkUp = () => {
    const trail: string[] = [];
    const landings: string[] = [];
    for (let press = 1; press <= 60; press += 1) {
      const [ring, shown] = [here.ring(), a.pane.scrollTop];
      const handled = up();
      const now = here.ring()!;
      const said = `from page ${scrollTop}, press ${press}: ${[...trail, name(now)].join(" > ")}`;
      if (!handled) return { landings, presses: press - 1, said };
      trail.push(name(now));
      if (now !== ring && !now.contains(ring)) landings.push(name(now));
      if (press === 1) landings[0] = name(now);
      expect(now !== ring || a.pane.scrollTop < shown, `${said}: nothing moved`).toBe(true);
      /* With no glide modelled nothing places a small stop, which on the Deck is Steam's own part of the landing. */
      if (now !== a.bubble && (rule || !a.covers.includes(now))) expect(missing(), `${said}: ${a.top(now)} to ${a.bottom(now)}, points missing`).toBe(0);
    }
    throw new Error(`Up never left the answer: ${trail.join(" > ")}`);
  };
  /** LB and RB: Steam's ring round the whole answer again, no press made in it. */
  const backOnWhole = () => {
    onWhole = false;
    here.steamMove(a.bubble);
    onWhole = true;
  };
  return { ...a, up, missing, walkUp, name, backOnWhole, ring: () => name(here.ring()) };
}

/** Page places through an answer: from its top just off the screen to its end a little above the dock. */
function places(shape: AnswerShape): number[] {
  const end = shape.sections[shape.sections.length - 1]![1] - DECK.dockTop + 40;
  const out: number[] = [];
  for (let at = TOP - DECK.paneTop + 20; at <= end; at += 37) out.push(at);
  return out;
}

describe("which part the first Up rings", () => {
  /** Parts of these heights, the page placed so part `n` starts at screen y `at`. */
  const first = (heights: number[], n: number, at: number) => {
    const shape: AnswerShape = { sections: stacked(heights), covers: [], start: 0 };
    const a = wholeRinged(shape, shape.sections[n - 1]![0] - at);
    expect(a.up()).toBe(true);
    expect(a.missing()).toBe(0);
    return a.ring();
  };

  it("not a one-point sliver under the header: the part that fills the screen below it", () => {
    expect(first([284, 284, 284], 2, 53)).toBe("section2");
  });
  it("the Deck's case: the last part, 15 points of it behind the question box", () => {
    expect(first([284, 284, 284], 3, 82)).toBe("section3");
  });
  it("the topmost of several whole parts, not the cut one above it", () => {
    expect(first([284, 90, 90, 90], 2, 60)).toBe("section2");
  });
  it("a whole part wins over a cut one that shows more", () => {
    expect(first([290, 60, 290], 2, 252)).toBe("section2");
  });
  it("none whole: the part showing the most", () => {
    expect(first([290, 290], 2, 240)).toBe("section1");
    expect(first([290, 290], 2, 150)).toBe("section2");
  });
  it("a tie: the lower part", () => {
    expect(first([290, 290, 290], 3, DECK.paneTop + (DECK.dockTop - DECK.paneTop) / 2)).toBe("section3");
  });
});

describe("a part taller than the screen, its end behind the question box", () => {
  const TALL: AnswerShape = { sections: stacked([120, 900, 120]), covers: [], start: 0 };
  it.each([
    ["wholly on screen: the word", 340 - 15, "word1"],
    ["with 2 of its 15 points showing: the part", 349, "section2"],
    ["cut off by the header: the part", DECK.paneTop - 8, "section2"],
  ])("its last word %s", (_, wordTop, expected) => {
    const a = wholeRinged(TALL, 500, { words: [[1, 500 + wordTop]] });
    expect(a.up()).toBe(true);
    expect(a.ring()).toBe(expected);
    expect(a.pane.scrollTop).toBe(500);
    expect(a.missing()).toBe(0);
  });
});

const SHAPES = [["the Scout answer", SCOUT], ["covers, words and a part taller than the screen", MIXED]] as const;

describe.each(SHAPES)("%s", (_, shape) => {
  it.each(WALK_RULES)("%s glide: Up from any place in it goes out at the top, every press strict, no stop twice", (rule) => {
    for (const at of places(shape)) {
      const { landings, said } = wholeRinged(shape, at, { rule }).walkUp();
      expect(new Set(landings).size, said).toBe(landings.length);
      expect(landings[landings.length - 1], said).toBe("section1");
    }
  });

  it.each(["at once", "late"] as const)("the page without the browser's focus, Steam's ring %s: the same, part by part", (gives) => {
    for (const rule of WALK_RULES) {
      for (const at of places(shape)) {
        const { landings, said } = wholeRinged(shape, at, { rule, gives, dockLift: false }).walkUp();
        expect(new Set(landings).size, said).toBe(landings.length);
        expect(landings[landings.length - 1], said).toBe("section1");
      }
    }
  });

  it.each(["never", "never, page focused"] as const)("Steam's ring stays on the whole answer (%s): Up scrolls up, then out", (gives) => {
    for (const at of places(shape)) {
      const a = wholeRinged(shape, at, { gives, dockLift: false });
      let presses = 0;
      for (let shown = at; a.up(); shown = a.pane.scrollTop) {
        presses += 1;
        /* The first press only asks for the part, and places it. */
        if (presses === 1) continue;
        expect(a.pane.scrollTop, `from page ${at}, press ${presses}`).toBeLessThan(shown);
      }
      expect(a.ring()).toBe("whole");
      expect(a.top(a.stops[0]!)).toBeGreaterThanOrEqual(DECK.paneTop - 4);
    }
  });
});

describe.each(SHAPES)("%s, the page focused and Steam's mark a moment late", (_, shape) => {
  it("the first Up counts: the same stop and the same place as with the mark at once, from any place", () => {
    for (const at of places(shape)) {
      const prompt = wholeRinged(shape, at);
      expect(prompt.up()).toBe(true);
      const wanted = { ring: prompt.ring(), page: prompt.pane.scrollTop };
      const late = wholeRinged(shape, at, { gives: "late, page focused" });
      expect(late.up()).toBe(true);
      expect({ ring: late.ring(), page: late.pane.scrollTop }, `from page ${at}`).toEqual(wanted);
    }
  });

  it("the ring back on the whole answer later, no press between: Up steps into a part again", () => {
    const a = wholeRinged(shape, places(shape)[20]!, { gives: "late, page focused" });
    a.up();
    a.backOnWhole();
    a.up();
    expect(a.ring()).not.toBe("whole");
  });
});

it("the Scout answer from its end, as the Deck had it: one press for each of its 22 parts", () => {
  const { landings, presses, said } = wholeRinged(SCOUT, SCOUT.sections[21]![1] + 9 - 375).walkUp();
  expect(landings, said).toEqual(Array.from({ length: 22 }, (_, i) => `section${22 - i}`));
  expect(presses).toBe(22);
});

it("with the answer's top on screen Up leaves it at once, the ring and the page where they were", () => {
  const a = wholeRinged(SCOUT, TOP - DECK.paneTop);
  expect(a.up()).toBe(false);
  expect(a.ring()).toBe("whole");
  expect(a.pane.scrollTop).toBe(TOP - DECK.paneTop);
});

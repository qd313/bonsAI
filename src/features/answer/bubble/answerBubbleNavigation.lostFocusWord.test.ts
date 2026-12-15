/**
 * Title: Down and Up through a long answer while the page has lost focus and Steam rings a section's first word
 *
 * Purpose: Plan 111 row P111-XD-LONG-ANSWER-TRAP: Down was stuck in a very long answer until Quick Access was
 * closed and opened again. The one loop found by reading the code: the panel's page is without the browser's
 * focus, so a section is reached by Steam's own transfer, and Steam gives the ring to the first underlined word
 * inside the section, not to the section. Down scrolled 80 px, the word was cut off, the walk "handed the ring
 * to the section" (the ring stayed on the word), and scrolled back to the section's top. Every press the same.
 *
 * Built on the Deck's pane (deckAnswerWalk.ts) inside a page whose focus a test takes away (lostFocusPanel.tsx).
 * Steam's glide follows the RING here, and only when the ring moved, under the three rules and none.
 * `late`: the ring arrives once the press is over. That is what the Deck's own log shows for a transfer onto a
 * section (workshop:test-evidence/plan97-P97-L14-FREEZE-try4-hops-raw.txt and -try5-hops-raw.txt: every such line
 * reads followed false, with the ring still on the stop before), so a walk that only works when the ring moves at
 * once is caught.
 *
 * The last group is the other way round: where Steam does give the section the ring, the walk must be the focused
 * walk, press for press. Words and covers have no nav node in the plugin, so without the page's focus the walk
 * cannot hop onto them; that group gives them one, or no lost-focus walk could have their stops to compare.
 *
 * Does not: prove that Steam really picks the first word on the Deck. The rig cannot take the page's focus away.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import {
  PANE_TOP, WALK_DOCKS, WALK_RULES, deckAnswer, resetDeckAnswerWalk, steamGlide,
} from "../../../test-harness/deckAnswerWalk";
import type { Box, SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";

/** Section heights, and how far down each section its words sit: at the head, in the middle, at the end. */
const LONG: Array<[height: number, words: number[]]> = [
  [180, []], [420, [10, 200, 390]], [130, [40]], [520, [5, 260]], [300, [250]], [90, []], [450, [60]], [140, [100]],
];

/** The same with a shut cover at a section's head (words after it or none) and one further down a tall section. */
const COVERED: Array<[height: number, words: number[], covers: number[]]> = [
  [180, [60], []], [300, [], [8]], [420, [100, 200, 390], [8]], [240, [40, 90], []], [520, [5, 260], [330]],
  [71, [], [8]], [450, [60], []], [160, [100], [8]],
];

type Case = { rule: SteamScrollRule | undefined; dock: number; late: boolean; lands: "word" | "section" };

let page: PanelPage;
beforeEach(resetDeckAnswerWalk);
afterEach(() => page.remove());

type Layout = Array<[height: number, words: number[], covers?: number[]]>;

/** `innerNav`: words and covers take Steam's transfer too (see the header). */
function longAnswer({ rule, dock, late, lands }: Case, layout: Layout = LONG, innerNav = false) {
  const boxes: Box[] = [];
  const wordsAt: Array<[number, Box]> = [];
  const coversAt: Array<[number, Box]> = [];
  let y = 120;
  layout.forEach(([height, words, covers = []], i) => {
    boxes.push([y, y + height]);
    for (const at of words) wordsAt.push([i, [y + at, y + at + 15]]);
    for (const at of covers) coversAt.push([i, [y + at, y + at + 55]]);
    y += height + 8;
  });
  const a = deckAnswer(boxes, 0, undefined, { dockTop: dock, dockLift: false });
  Object.defineProperty(a.pane, "scrollHeight", { value: y + 400, configurable: true });
  page = mountPanelPage();
  page.host.appendChild(page.doc.adoptNode(a.pane));
  const covers = coversAt.map(([i, box]) => a.cover(a.stops[i]!, box));
  const words = wordsAt.map(([i, box]) => a.word(a.stops[i]!, box));
  /* A section's stops in the page's own order, top to bottom: the walk reads covers by that and words by place. */
  for (const stop of a.stops) stop.append(...([...stop.children] as HTMLElement[]).sort((x, y) => a.top(x) - a.top(y)));
  let pending: HTMLElement | null = null;
  const giveNav = (el: HTMLElement, target: HTMLElement) => {
    const TakeFocus = () => {
      if (late) pending = target;
      else page.steamMove(target);
      return true;
    };
    registerRowNav(el, { current: { TakeFocus } });
  };
  a.stops.forEach((stop, i) => {
    const firstWord = words[wordsAt.findIndex(([section]) => section === i)];
    giveNav(stop, lands === "word" && firstWord ? firstWord : stop);
  });
  if (innerNav) [...words, ...covers].forEach((el) => giveNav(el, el));
  const name = (el: Element | null) => {
    const w = words.indexOf(el as HTMLElement);
    const c = covers.indexOf(el as HTMLElement);
    if (c >= 0) return `cover${c + 1}`;
    return w >= 0 ? `word${w + 1}` : `section${a.stops.indexOf(el as HTMLDivElement) + 1}`;
  };
  const glideFrom = (before: HTMLElement | null) => {
    const ring = page.ring();
    if (ring && ring !== before) steamGlide(ring, a.pane, rule, { paneTop: PANE_TOP, dockTop: dock });
  };
  const press = (dir: "down" | "up" | "enter") => {
    const before = page.ring();
    const handled = dir === "enter" ? a.enterFromAbove() : dir === "down" ? a.down() : a.up();
    if (pending) page.steamMove(pending);
    pending = null;
    glideFrom(before);
    return handled;
  };
  /**
   * Press one way until the answer gives the press up, at most `limit` times. `repeats`: a ring and scroll position
   * the walk had already been in. `back`: a press that left the ring where it was and moved the pane the wrong way.
   */
  const walk = (dir: "down" | "up", limit: number) => {
    const at = () => `${name(page.ring())}@${a.pane.scrollTop}`;
    const log = [at()];
    const repeats: string[] = [];
    const back: string[] = [];
    let left = false;
    for (let i = 1; i <= limit && !left; i += 1) {
      const before = page.ring();
      const scroll = a.pane.scrollTop;
      if (!press(dir)) {
        left = true;
        break;
      }
      const moved = a.pane.scrollTop - scroll;
      if (before === page.ring() && (dir === "down" ? moved <= 0 : moved >= 0)) back.push(`press ${i}: ${at()}`);
      if (log.includes(at())) repeats.push(`press ${i}: ${at()}`);
      log.push(at());
    }
    return { left, repeats, back, trail: log.join(" > ") };
  };
  return { ...a, words, walk, press };
}

const CASES: Case[] = WALK_RULES.flatMap((rule) => WALK_DOCKS.flatMap((dock) => [true, false].flatMap((late) =>
  (["word", "section"] as const).map((lands) => ({ rule, dock, late, lands })))));

describe("a long answer while the panel's page has lost the browser's focus", () => {
  it.each(CASES)("rule $rule, dock $dock, ring late $late, transfer lands on the $lands: 30 Downs reach the end", (c) => {
    const a = longAnswer(c);
    page.steamMove(a.stops[0]!);
    page.setFocused(false);
    const down = a.walk("down", 30);
    expect(down.repeats, down.trail).toEqual([]);
    expect(down.back, down.trail).toEqual([]);
    expect(down.left, down.trail).toBe(true);
    expect(a.stops[a.stops.length - 1]!.contains(page.ring()), down.trail).toBe(true);

    /* And back up from there, the press turned round in place: the mirror, to the first section. */
    const up = a.walk("up", 30);
    expect(up.repeats, up.trail).toEqual([]);
    expect(up.back, up.trail).toEqual([]);
    expect(up.left, up.trail).toBe(true);
    expect(page.ring()).toBe(a.stops[0]);
  });

  /* The focus goes away while the ring is on a word the walk put it on: the first, the second or the last of one section. */
  it.each(CASES.flatMap((c) => [0, 1, 2].map((word) => ({ ...c, word }))))(
    "rule $rule, dock $dock, ring late $late, lands on the $lands: focus lost on word $word, Down and Up both get out",
    ({ word, ...c }) => {
      for (const dir of ["down", "up"] as const) {
        resetDeckAnswerWalk();
        const a = longAnswer(c);
        const at = a.words[word]!;
        a.pane.scrollTop = Math.max(0, a.top(at) - PANE_TOP - 60);
        page.steamMove(at);
        page.setFocused(false);
        const walk = a.walk(dir, 30);
        /* Up from the first word asks Steam for the section once: that one press may find nothing to move. */
        const still = dir === "up" && word === 0 && c.lands === "word" ? 1 : 0;
        expect(walk.repeats.length, `${dir}: ${walk.trail}`).toBeLessThanOrEqual(still);
        expect(walk.back.length, `${dir}: ${walk.trail}`).toBeLessThanOrEqual(still);
        expect(walk.left, `${dir}: ${walk.trail}`).toBe(true);
        if (dir === "down") page.remove();
      }
    },
  );
});

describe("Steam gives the section the ring: the lost-focus walk is the focused walk, press for press", () => {
  const walkBothWays = (c: Case, layout: Layout, focused: boolean) => {
    resetDeckAnswerWalk();
    const a = longAnswer(c, layout, true);
    page.steamMove(a.control([96, 112]));
    page.setFocused(focused);
    expect(a.press("enter")).toBe(true); // Down from the row above the answer
    const down = a.walk("down", 60);
    const up = a.walk("up", 60);
    expect([down.left, up.left], `${down.trail} || ${up.trail}`).toEqual([true, true]);
    return { down: down.trail, up: up.trail };
  };

  it.each(CASES.filter((c) => c.lands === "section").flatMap((c) => [
    { ...c, shape: "words", layout: LONG as Layout },
    { ...c, shape: "words and covers", layout: COVERED as Layout },
  ]))("rule $rule, dock $dock, ring late $late, $shape", ({ layout, shape, ...c }) => {
    const focused = walkBothWays(c, layout, true);
    page.remove();
    expect(focused.down).toContain("word1@");
    if (shape !== "words") expect(focused.down).toContain("cover1@");
    expect(walkBothWays(c, layout, false)).toEqual(focused);
  });
});

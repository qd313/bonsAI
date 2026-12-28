/**
 * Title: Into the opened reasoning, through it and out again, with the panel's page in and out of the browser's focus
 * Purpose: The opened reasoning puts itself in the readable band when the highlight lands on it, and it heard of that by
 *          the page's focus event alone. With the page's focus lost it stayed where it was, partly behind the question
 *          box, and Up or B out of it moved the page's focus while Steam's highlight stayed: a dead press.
 * Used for: buildReasoningFoldElement.tsx and reasoningBlockReading.ts, in the Deck's numbers of plan 82 (M5), with
 *           Steam's own scroll after every press.
 * Does not: Know how long Steam's glide really runs or draw its way: here it arrives in one step after 100 ms.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { steamBubbleGlide, steamGlide, WALK_RULES, type Box, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { takeNavFocus, registerNavFocus, resetNavFocusRegistry, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { Focusable } from "@decky/ui";
import { buildReasoningFold } from "./buildReasoningFoldElement";

/** The readable band on the Deck in that reading, and the boxes in page coordinates. */
const PANE = { top: 88, bottom: 765, dockTop: 601 };
const BOXES: Record<"line" | "block" | "answer", Box> = { line: [235, 250], block: [258, 1076], answer: [1097, 1187] };
type Stop = keyof typeof BOXES;

/**
 * The Deck's own screen (workshop:test-evidence/plan118-T4-REASONING.json): the pane from 52 to 454, the "Show details"
 * strip at 351, a 1126-point block. With its end on the strip the page stands at 956; Steam's own scroll then took it to
 * 13, which is the block's start 116 points under the pane's top. The strip's place is a fraction, as places on the Deck
 * are: a whole number hides the fault. Page coordinates; the page stands at 0 to begin with.
 */
const DECK: Screen = { pane: { top: 52, bottom: 454, dockTop: 351.33 }, boxes: { line: [159, 173], block: [181, 1307], answer: [1328, 1418] }, scroll: 0 };
type Screen = { pane: typeof PANE; boxes: typeof BOXES; scroll?: number };
const PLAN82: Screen = { pane: PANE, boxes: BOXES };

let page: PanelPage;
let toggled: number;
beforeEach(() => {
  resetNavFocusRegistry();
  toggled = 0;
  page = mountPanelPage({ steamCalls: true });
});
afterEach(() => {
  cleanup();
  page.remove();
});

function draw(rule: SteamScrollRule | undefined, focused: boolean, screen: Screen = PLAN82) {
  const { pane: PANE, boxes: BOXES } = screen;
  const answerNav: NavRefHolder = { current: null };
  registerNavFocus("preset-carousel", answerNav);
  const { container } = render(
    <div className="TabContentsScroll">
      {buildReasoningFold({
        turnId: "t",
        open: true,
        seconds: 18,
        text: "1. Analyze the request.",
        onToggle: () => (toggled += 1),
        onMoveUp: () => false,
        onMoveDown: () => takeNavFocus("preset-carousel"),
      })}
      <Focusable className="answer" {...({ navRef: answerNav, focusable: true } as object)}>
        the answer
      </Focusable>
      <div className="bonsai-main-tab-dock" />
    </div>,
    { container: page.host },
  );
  const pane = container.firstElementChild as HTMLElement;
  const [line, block, answer, dock] = Array.from(pane.children) as HTMLElement[];
  const els: Record<Stop, HTMLElement> = { line: line!, block: block!, answer: answer! };
  let scroll = screen.scroll ?? 31;
  const writes: number[] = [];
  Object.defineProperties(pane, {
    scrollTop: { get: () => scroll, set: (v: number) => (writes.push(v), (scroll = v)) },
    scrollHeight: { value: 4000 },
    clientHeight: { value: PANE.bottom - PANE.top },
  });
  const box = (el: HTMLElement, at: () => Box) => {
    el.getBoundingClientRect = () => ({ top: at()[0], bottom: at()[1], height: at()[1] - at()[0], left: 0, right: 300, width: 300 }) as DOMRect;
  };
  box(pane, () => [PANE.top, PANE.bottom]);
  box(dock!, () => [PANE.dockTop, PANE.bottom]);
  const names = Object.keys(BOXES) as Stop[];
  names.forEach((name) => {
    els[name].setAttribute("tabindex", "0");
    box(els[name], () => [BOXES[name][0] - scroll, BOXES[name][1] - scroll]);
  });
  const at = () => names.find((name) => els[name] === page.ring()) ?? "nothing";
  act(() => page.steamMove(els.line));
  page.setFocused(focused);

  const afterwards = () => {
    steamGlide(page.ring()!, pane, rule, { paneTop: PANE.top, dockTop: PANE.dockTop });
    expect(page.active(), "the page's focus is where the highlight is").toBe(page.ring());
  };
  /** Presses one way until `until`; every stop once, no press claimed for nothing. */
  const walk = (key: MoveKey, until: Stop) => {
    const stops: string[] = [at()];
    for (let i = 0; i < 9 && at() !== until; i += 1) {
      const before = [at(), scroll].join();
      let said = "";
      act(() => {
        said = page.press(key, (from) => els[names[names.findIndex((n) => els[n] === from) + (key === "onMoveDown" ? 1 : -1)]!] ?? null);
      });
      afterwards();
      expect(`${said} ${[at(), scroll].join() === before}`, `press ${i} at ${before}`).not.toBe("claimed true");
      if (at() !== stops[stops.length - 1]) stops.push(at());
    }
    return stops;
  };
  const top = (name: Stop) => els[name].getBoundingClientRect().top;
  const bottom = (name: Stop) => els[name].getBoundingClientRect().bottom;
  /*
   * Steam's own scroll for the block, in the middle of the move that brings the ring: after the page's focus event, so its
   * goal is reckoned from where the block has just placed itself, and before Steam tells the block (which is all it hears
   * without the page's focus). It is a glide: the page is there a moment later, unless a write to the page stops it, as
   * a real browser does. The other stops are small and have `steamGlide` above.
   */
  const steamScrolls = () => {
    page.steamScroll = (el) => {
      if (el !== els.block) return;
      const from = scroll;
      steamBubbleGlide(el, pane, PANE.top, PANE.bottom);
      const goal = scroll;
      scroll = from;
      const written = writes.length;
      window.setTimeout(() => writes.length === written && (scroll = goal), 100);
    };
  };
  return { els, walk, at, top, bottom, writes, afterwards, steamScrolls, pane };
}

const FOCUS = [["present", true], ["lost", false]] as const;
describe.each(FOCUS)("the page's focus %s", (_name, focused) => {
  describe.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))("Steam's scroll: %s", (_rule, rule) => {
    it("the reasoning starts under the header coming down, ends on the box coming up, and Up leaves it for its line", () => {
      const f = draw(rule, focused);
      expect(f.walk("onMoveDown", "block")).toEqual(["line", "block"]);
      expect(Math.round(f.top("block"))).toBeGreaterThanOrEqual(PANE.top);
      expect(Math.round(f.top("block"))).toBeLessThanOrEqual(PANE.top + 10);
      expect(f.walk("onMoveDown", "answer")).toEqual(["block", "answer"]);
      expect(f.walk("onMoveUp", "block")).toEqual(["answer", "block"]);
      expect(Math.round(f.bottom("block"))).toBe(PANE.dockTop);
      expect(f.walk("onMoveUp", "line")).toEqual(["block", "line"]);
      expect(f.top("line")).toBeGreaterThanOrEqual(PANE.top);
    });
  });

  it("is placed once for one landing, though the page and Steam both speak", () => {
    const f = draw(undefined, focused);
    f.writes.length = 0;
    f.walk("onMoveDown", "block");
    expect(f.writes).toHaveLength(1);
  });

  it("B half way down closes it with the highlight on the line, on screen", () => {
    const f = draw(undefined, focused);
    f.walk("onMoveDown", "block");
    act(() => void page.press("onMoveDown"));
    act(() => void (f.els.block as PanelNavEl).__nav!.onCancelButton!({ preventDefault: () => {} }));
    f.afterwards();
    expect(f.at()).toBe("line");
    expect(f.top("line")).toBeGreaterThanOrEqual(PANE.top);
    expect(toggled).toBe(1);
  });
});

/* What Steam's own scroll does to the landing, on the Deck's own screen (plan 118, test builds 2 and 4). */
describe.each(FOCUS)("Steam's own scroll on the way into the block, the page's focus %s", (_name, focused) => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => void vi.useRealTimers());

  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  /** Down to the answer, then Up into the block: the landing from below. */
  function upFromTheAnswer(heeded = true) {
    const f = draw(undefined, focused, DECK);
    /* A Steam that does not know the switch asks nobody and scrolls. */
    if (!heeded) delete (f.els.block as PanelNavEl).__nav!.fnScrollIntoViewHandler;
    f.steamScrolls();
    f.walk("onMoveDown", "answer");
    wait(1000);
    f.pane.scrollTop = 1273; // the answer read from its top, as on the film's first picture
    f.walk("onMoveUp", "block");
    return f;
  }

  it("coming up from the answer, the end of the thinking stands on the strip at once and stays", () => {
    const f = upFromTheAnswer();
    expect(Math.round(f.bottom("block"))).toBe(351);
    const landed = f.pane.scrollTop;
    wait(3000);
    expect(f.pane.scrollTop).toBe(landed);
  });

  it("a landing that broke into a glide, and stopped short by its last frames, is put right at once", () => {
    const f = upFromTheAnswer();
    f.pane.scrollTop -= 75; // measured in a real browser: 881 instead of 956
    wait(50);
    expect(Math.round(f.bottom("block"))).toBe(351);
  });

  it("each further Up reads on by a screen to the start, then goes to the line", () => {
    const f = upFromTheAnswer();
    const band = DECK.pane.dockTop - DECK.pane.top;
    let presses = 0;
    while (f.at() === "block" && presses < 9) {
      const was = f.top("block");
      wait(700); // as soon as the Deck's second press
      act(() => void page.press("onMoveUp"));
      presses += 1;
      if (f.at() !== "block") break;
      expect(f.top("block") - was).toBeGreaterThan(0);
      expect(f.top("block") - was).toBeLessThan(band);
      const placed = f.pane.scrollTop;
      wait(3000);
      expect(f.pane.scrollTop).toBe(placed);
    }
    expect(f.at()).toBe("line");
    expect(presses).toBe(Math.ceil((1126 - band) / (band - 32)) + 1);
  });

  it("coming down from the line, Down reads on to the end of the thinking and nothing moves it back", () => {
    const f = draw(undefined, focused, DECK);
    f.steamScrolls();
    f.walk("onMoveDown", "block");
    expect(Math.round(f.top("block"))).toBe(DECK.pane.top);
    act(() => void page.press("onMoveDown"));
    const read = f.pane.scrollTop;
    wait(3000);
    expect(f.pane.scrollTop).toBe(read);
    expect(f.walk("onMoveDown", "answer")).toEqual(["block", "answer"]);
  });

  it("a Steam that scrolls it all the same leaves the end behind the strip, and one look puts it back", () => {
    const f = upFromTheAnswer(false);
    wait(1000);
    expect(Math.round(f.bottom("block"))).toBe(351);
  });
});

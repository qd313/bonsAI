/**
 * Title: Into the opened reasoning, through it and out again, with the panel's page in and out of the browser's focus
 * Purpose: The opened reasoning puts itself in the readable band when the highlight lands on it, and it heard of that by
 *          the page's focus event alone. With the page's focus lost it stayed where it was, partly behind the question
 *          box, and Up or B out of it moved the page's focus while Steam's highlight stayed: a dead press.
 * Used for: buildReasoningFoldElement.tsx and reasoningBlockReading.ts, in the Deck's numbers of plan 82 (M5), with
 *           Steam's own scroll after every press.
 * Does not: Know what Steam's glide does while the block places itself; that is the Deck's row.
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
 * The Deck's own screen (workshop:test-evidence/plan118-T2-REASONING.json): the pane to 454, the "Show details" strip
 * at 351, a 926-point block. Page coordinates, scroll 31 as the set-up starts.
 */
const DECK: Screen = { pane: { top: 55, bottom: 454, dockTop: 351 }, boxes: { line: [190, 205], block: [212, 1138], answer: [1159, 1249] } };
type Screen = { pane: typeof PANE; boxes: typeof BOXES };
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
  let scroll = 31;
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
   * Steam's own scroll for a stop taller than its padded band, which runs after the press with the page's focus
   * present and not without it: "nearest" inside the pane less 116 at the top and 80 at the bottom. Measured on the
   * Deck: coming up, the block's end at 374 = 454 - 80 while the page had its focus, at the strip without it.
   */
  const lateGlide = () => {
    if (focused && page.ring() === els.block) steamBubbleGlide(els.block, pane, PANE.top, PANE.bottom);
  };
  return { els, walk, at, top, bottom, writes, afterwards, lateGlide, pane };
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

/* What Steam's own scroll does after the landing, on the Deck's own screen (plan 118, second test build). */
describe.each(FOCUS)("Steam's own scroll after the landing, the page's focus %s", (_name, focused) => {
  describe.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))("Steam's scroll: %s", (_rule, rule) => {
    beforeEach(() => void vi.useFakeTimers());
    afterEach(() => void vi.useRealTimers());

    /** Down to the answer, then Up into the block: the landing from below, with Steam's scroll after it. */
    function upFromTheAnswer() {
      const f = draw(rule, focused, DECK);
      f.walk("onMoveDown", "block");
      f.walk("onMoveDown", "answer");
      f.walk("onMoveUp", "block");
      f.lateGlide();
      return f;
    }

    it("coming up from the answer, the block still ends on the strip a moment later", () => {
      const f = upFromTheAnswer();
      act(() => void vi.advanceTimersByTime(1000));
      expect(Math.round(f.bottom("block"))).toBe(DECK.pane.dockTop);
    });

    it("an Up pressed straight after the landing reads on, and nothing pulls the block back", () => {
      const f = upFromTheAnswer();
      act(() => void page.press("onMoveUp"));
      const after = f.pane.scrollTop;
      act(() => void vi.advanceTimersByTime(1000));
      expect(f.at()).toBe("block");
      expect(f.pane.scrollTop).toBe(after);
    });
  });
});

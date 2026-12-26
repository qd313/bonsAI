/**
 * Title: The follow while an answer writes, frame by frame, on a model of the Deck's two pages
 *
 * Purpose: Checks what a person watching a writing answer sees in every drawn frame: the page only ever
 * moves forward, by no more than the text that arrived, and no new line is first drawn behind the question
 * box and then hopped into view. This is the level the Deck check reads (the pane's scrollTop and the
 * answer's end against the question box's top, once a frame).
 *
 * Used for: useStreamScrollPin.ts.
 *
 * Solves: The older test file's page lays out and reports in the same tick as the commit, with one window.
 * The Deck has two: the plugin's code runs in one page and the panel is drawn in another. A size observer
 * made in the plugin's page is not driven by the panel page's frames (useAskBarInitialRingClaim.ts, plan
 * 81), and on the Deck one never followed a writing answer at all (plan105-P105-M-ANSWER-FOLLOW.json:
 * scrollTop 0 while the answer grew 345 px). So here the panel is its own page (an iframe), with its own
 * size observer that reports once a frame when a watched box changed, and the plugin page's observer stays
 * silent, as on the Deck.
 *
 * Does not: Know real heights (the stream is a script of heights, one per frame) or draw anything.
 *
 * How it works: `deckPane()` builds the panel page: Steam's scroll pane, the transcript column the follow
 * watches, the transcript inside it and the question box's dock stuck to the pane's bottom. The pane clamps
 * its scrollTop to its range whenever it is laid out, as a browser does. `frame()` is one frame of the
 * panel's page, in a browser's order: timers that came due, this frame's text (React's commit), the scroll
 * event for a move made since the last frame, the panel page's size observers, then the drawn frame is noted.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";

import { useStreamScrollPin } from "./useStreamScrollPin";

/** One frame at 60 frames a second, the Deck's own rate. */
const FRAME_MS = 1000 / 60;
/** The chat pane on the Deck's own screen (plan109-P105-ANSWER-FOLLOW-01.json: 52 to 454). */
const PANE_PX = 402;
/** The question box's dock, stuck to the pane's bottom. */
const DOCK_PX = 108;
/** The top of the dock: the lowest point of the pane a person can read. */
const FOLD_PX = PANE_PX - DOCK_PX;
/** One line of answer text. */
const LINE_PX = 21;
/** Steam's own scroll-padding-bottom on the pane (docs/lessons-learned.md): scrollIntoView honours it. */
const STEAM_SCROLL_PADDING_BOTTOM_PX = 80;
/** Frames between two new lines: about 70 px a second, as measured on the Deck (plan 105: 60 to 80). */
const FRAMES_PER_LINE = 18;

/** `moves`: how many times the follow moved the page in this frame. */
type Sample = { top: number; hidden: number; moves: number };

function rect(top: number, bottom: number): DOMRect {
  return { top, bottom, left: 0, right: 0, width: 0, height: bottom - top, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
}

/** The plugin page's size observer: never reports on the panel's page, as on the Deck. */
class SilentResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function deckPane(startHeight: number) {
  const host = document.createElement("iframe");
  document.body.appendChild(host);
  const page = host.contentDocument!;
  const pageWindow = host.contentWindow as unknown as Window & typeof globalThis;

  /* The panel page's own size observer: reports once a frame, for a watched box whose height changed. */
  type Watch = { callback: () => void; seen: Map<Element, number>; live: boolean };
  const watches: Watch[] = [];
  class PageResizeObserver {
    private readonly watch: Watch;
    constructor(callback: () => void) {
      this.watch = { callback, seen: new Map(), live: true };
      watches.push(this.watch);
    }
    observe(el: Element) {
      this.watch.seen.set(el, Number.NaN);
    }
    unobserve(el: Element) {
      this.watch.seen.delete(el);
    }
    disconnect() {
      this.watch.live = false;
    }
  }
  (pageWindow as unknown as { ResizeObserver: unknown }).ResizeObserver = PageResizeObserver;

  const pane = page.createElement("div");
  pane.className = "TabContentsScroll";
  const anchor = page.createElement("div");
  anchor.className = "bonsai-chat-main-column";
  const transcript = page.createElement("div");
  transcript.className = "bonsai-chat-transcript";
  const dock = page.createElement("div");
  dock.className = "bonsai-main-tab-dock";
  anchor.appendChild(transcript);
  pane.append(anchor, dock);
  page.body.appendChild(pane);

  /** The transcript's own height: what the answer's text needs. */
  let written = startHeight;
  let top = 0;
  let topAtLastEvent = 0;
  let moves = 0;
  /* The column is at least as tall as its min-height, like any box. */
  const columnHeight = () => Math.max(written, parseFloat(anchor.style.minHeight) || 0);
  const maxTop = () => Math.max(0, columnHeight() + DOCK_PX - PANE_PX);
  /** The browser lays the pane out: a position past the range is pulled back into it. */
  const laidOutTop = () => {
    if (top > maxTop()) top = maxTop();
    return top;
  };

  Object.defineProperty(pane, "scrollTop", {
    configurable: true,
    get: laidOutTop,
    set: (next: number) => {
      top = Math.max(0, Math.min(maxTop(), next));
    },
  });
  Object.defineProperty(pane, "scrollHeight", { configurable: true, get: () => Math.max(PANE_PX, columnHeight() + DOCK_PX) });
  Object.defineProperty(pane, "clientHeight", { configurable: true, get: () => PANE_PX });
  pane.getBoundingClientRect = () => rect(0, PANE_PX);
  anchor.getBoundingClientRect = () => rect(-laidOutTop(), columnHeight() - laidOutTop());
  transcript.getBoundingClientRect = () => rect(-laidOutTop(), written - laidOutTop());
  /* Stuck to the pane's bottom whenever the chat is longer than the pane; at its end it sits there anyway. */
  dock.getBoundingClientRect = () => rect(FOLD_PX, PANE_PX);
  /* Chrome's block "end": the box's bottom plus its scroll margin on the pane's bottom less its scroll padding. */
  anchor.scrollIntoView = () => {
    const margin = parseFloat(anchor.style.scrollMarginBottom || "0") || 0;
    const wanted = columnHeight() + margin - (PANE_PX - STEAM_SCROLL_PADDING_BOTTOM_PX);
    const before = laidOutTop();
    top = Math.max(0, Math.min(maxTop(), wanted));
    if (top !== before) moves += 1;
  };

  const samples: Sample[] = [];

  /** One frame of the panel's page; `commit` is what React writes in it (the answer's new height, the new text). */
  const frame = (commit?: () => void) => {
    act(() => {
      vi.advanceTimersByTime(FRAME_MS);
    });
    act(() => {
      commit?.();
    });
    act(() => {
      const now = laidOutTop();
      if (now !== topAtLastEvent) {
        topAtLastEvent = now;
        pane.dispatchEvent(new pageWindow.Event("scroll"));
      }
      for (let pass = 0; pass < 4; pass += 1) {
        let reported = false;
        for (const watch of watches) {
          if (!watch.live) continue;
          let changed = false;
          for (const [el, height] of watch.seen) {
            const next = el.getBoundingClientRect().height;
            if (next !== height) {
              watch.seen.set(el, next);
              changed = true;
            }
          }
          if (changed) {
            reported = true;
            watch.callback();
          }
        }
        if (!reported) break;
      }
    });
    const drawnTop = laidOutTop();
    samples.push({ top: drawnTop, hidden: Math.max(0, written - drawnTop - FOLD_PX), moves });
    moves = 0;
  };

  return {
    anchorRef: { current: anchor },
    anchor,
    samples,
    frame,
    /** The answer's text now needs this much height. */
    setWritten: (height: number) => {
      written = height;
    },
    get written() {
      return written;
    },
  };
}

/** Mount the follow on a writing answer and run `heights`, one per frame (the same height: nothing new that frame). */
function writeAnswer(heights: readonly number[], startHeight: number, ready?: (pane: ReturnType<typeof deckPane>) => void) {
  const pane = deckPane(startHeight);
  ready?.(pane);
  const hook = renderHook(({ text, asking }: { text: string; asking: boolean }) => useStreamScrollPin(pane.anchorRef, text, asking), {
    initialProps: { text: "", asking: true },
  });
  pane.frame();
  let text = "";
  for (const height of heights) {
    if (height === pane.written) {
      pane.frame();
      continue;
    }
    text += "x";
    const next = text;
    pane.frame(() => {
      pane.setWritten(height);
      hook.rerender({ text: next, asking: true });
    });
  }
  return { pane, hook };
}

/** A plain answer: `seconds` of text, a new line every FRAMES_PER_LINE frames. */
function plainAnswer(seconds: number, startHeight: number): number[] {
  const heights: number[] = [];
  let height = startHeight;
  for (let f = 1; f <= seconds * 60; f += 1) {
    if (f % FRAMES_PER_LINE === 0) height += LINE_PX;
    heights.push(height);
  }
  return heights;
}

/** `heights` with passing changes laid over it: from frame `from`, for `frames` frames, the answer is `by` px taller (shorter when negative). */
function withDips(heights: readonly number[], dips: ReadonlyArray<{ from: number; frames: number; by: number }>): number[] {
  return heights.map((height, f) => dips.reduce((h, d) => (f >= d.from && f < d.from + d.frames ? h + d.by : h), height));
}

/** The frames where the page moved back, as "frame 12: 300 -> 252", for a failure message. */
function backwardMoves(samples: readonly Sample[]): string[] {
  const out: string[] = [];
  for (let i = 1; i < samples.length; i += 1) {
    if (samples[i]!.top < samples[i - 1]!.top - 0.5) out.push(`frame ${i}: ${samples[i - 1]!.top} -> ${samples[i]!.top}`);
  }
  return out;
}

/** Each new line moves the page once at most: a second move for the same text is the flicker seen on the Deck. */
function expectOneMovePerLine(pane: ReturnType<typeof deckPane>, lines: number) {
  expect(Math.max(...pane.samples.map((s) => s.moves)), "the most moves in one frame").toBeLessThanOrEqual(1);
  expect(pane.samples.reduce((n, s) => n + s.moves, 0), "moves in the whole answer").toBeLessThanOrEqual(lines + 1);
  expect(backwardMoves(pane.samples)).toEqual([]);
}

describe("the follow while an answer writes, frame by frame on the Deck's two pages", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal("ResizeObserver", SilentResizeObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  /*
   * The Deck check's first line. Before: the only thing that looked while an answer wrote on the Deck was a timer,
   * every 0.4 s, so one or two lines were written behind the question box and then the page hopped by all of them.
   */
  it("follows each new line in the frame it appears: no line is drawn behind the question box first", () => {
    const { pane } = writeAnswer(plainAnswer(10, 250), 250);

    const hiddenFrames = pane.samples.filter((s) => s.hidden > 0.5);
    expect(hiddenFrames.length, `frames with text behind the question box (worst ${Math.max(0, ...hiddenFrames.map((s) => s.hidden))} px)`).toBe(0);

    expect(backwardMoves(pane.samples)).toEqual([]);
    const steps = pane.samples.slice(1).map((s, i) => s.top - pane.samples[i]!.top);
    expect(Math.max(...steps), "the largest move in one frame").toBeLessThanOrEqual(LINE_PX);
    /* And it did follow: the page ends where the answer ends. */
    expect(pane.samples[pane.samples.length - 1]!.top).toBe(pane.written + DOCK_PX - PANE_PX);
  });

  /*
   * The Deck check's second line. A writing answer does not only grow: it gets a little shorter for a moment
   * when text settles into its final shape (Deck 2026-10-14: a few px, about seven times in one answer;
   * 2026-10-22: +48 px, then back over half a second). The follow keeps the page at its very end, and a page
   * at its end that gets shorter is pulled back by the browser itself, then followed forward again.
   */
  it("never moves back when the answer gets a little shorter for a moment", () => {
    const heights = withDips(plainAnswer(10, 250), [
      { from: 100, frames: 6, by: -12 },
      { from: 200, frames: 30, by: 48 },
      { from: 320, frames: 20, by: -40 },
      { from: 450, frames: 2, by: -6 },
    ]);
    const { pane } = writeAnswer(heights, 250);

    expect(backwardMoves(pane.samples)).toEqual([]);
    expect(pane.samples.filter((s) => s.hidden > 0.5).length, "frames with text behind the question box").toBe(0);
    /* The room a dip left under the text was filled by the lines after it: the page ends where the answer ends. */
    expect(pane.samples[pane.samples.length - 1]!.top).toBe(pane.written + DOCK_PX - PANE_PX);
  });

  it("closes the page up at once when far more than a passing dip goes (an opened turn closed): no blank stretch is held", () => {
    const grown = plainAnswer(4, 250);
    const tall = grown[grown.length - 1]!;
    const { pane } = writeAnswer([...grown, tall - 300, tall - 300, tall - 300], 250);

    const last = pane.samples[pane.samples.length - 1]!;
    expect(last.top).toBe(Math.max(0, pane.written + DOCK_PX - PANE_PX));
    expect(pane.anchor.getBoundingClientRect().height).toBe(pane.written);
  });

  it("holds nothing once the answer ends: the transcript is as tall as its text", () => {
    const heights = withDips(plainAnswer(4, 250), [{ from: 236, frames: 10, by: -30 }]);
    const { pane, hook } = writeAnswer(heights, 250);
    /* The answer ended in the middle of a dip: the column is still held 30 px taller than the text. */
    expect(pane.anchor.getBoundingClientRect().height).toBe(pane.written + 30);

    pane.frame(() => hook.rerender({ text: "done", asking: false }));

    expect(pane.anchor.style.minHeight).toBe("");
    expect(pane.anchor.getBoundingClientRect().height).toBe(pane.written);
  });

  /*
   * plan114-B1-P113-RETRY-AFTER-FINISH.json: the highlight on a three-line question, its top 57 px under the title. The
   * page followed the answer by 63 px, and the question's first line went under the title.
   */
  describe("with the highlight on the question's row", () => {
    /** The pane's top is the title's lower edge (0 here); under it the pane fades over about this much. */
    const FADE_PX = 20;
    /** The highlight on a control `at` px down the chat, in the question's row (whose top is at `rowAt`) or in the dock. */
    const highlight = (where: "question" | "dock", at: number, rowAt = at) => (pane: ReturnType<typeof deckPane>) => {
      const page = pane.anchor.ownerDocument;
      const row = page.createElement("div");
      if (where === "question") row.className = "bonsai-chat-turn-row-header";
      const control = page.createElement("div");
      control.className = "gpfocus";
      control.getBoundingClientRect = () => {
        const top = at - pane.anchor.parentElement!.scrollTop;
        return rect(top, top + 60);
      };
      row.getBoundingClientRect = () => {
        const top = rowAt - pane.anchor.parentElement!.scrollTop;
        return rect(top, top + at - rowAt + 60);
      };
      row.appendChild(control);
      (where === "dock" ? page.querySelector(".bonsai-main-tab-dock")! : pane.anchor.firstElementChild!).appendChild(row);
    };

    it.each([
      ["the question's text", 57],
      ["Retry, at the foot of a three-line question", 115],
    ])("%s: the question's first line stays clear of the title for the whole answer", (_name, at) => {
      const rowAt = 57;
      const { pane } = writeAnswer(plainAnswer(10, 250), 250, highlight("question", at, rowAt));

      const highest = Math.min(...pane.samples.map((s) => rowAt - s.top));
      expect(highest, "the question's top, from the title's lower edge").toBeGreaterThanOrEqual(FADE_PX);
      /* The page did follow, as far as there was room. */
      expect(highest).toBeLessThan(FADE_PX + 3);
      expectOneMovePerLine(pane, 33);
    });

    it("the newest line is still brought up while there is room for it", () => {
      const { pane } = writeAnswer(plainAnswer(1, 280), 280, highlight("question", 200));
      expect(pane.samples.slice(1).filter((s) => s.hidden > 0.5).length, "frames with text behind the question box").toBe(0);
      expect(pane.samples[pane.samples.length - 1]!.top).toBeGreaterThan(0);
    });

    it("a question already higher than that is left where it is", () => {
      const { pane } = writeAnswer(plainAnswer(3, 250), 250, highlight("question", 12));
      expect(pane.samples.every((s) => s.top === 0)).toBe(true);
    });

    it("on Retry, a question whose first line is already under the title is left where it is", () => {
      const { pane } = writeAnswer(plainAnswer(3, 250), 250, highlight("question", 150, 5));
      expect(pane.samples.every((s) => s.top === 0 && s.moves === 0)).toBe(true);
    });

    it("with the highlight in the dock the page follows to the answer's end, as before", () => {
      const { pane } = writeAnswer(plainAnswer(10, 250), 250, highlight("dock", 0));
      expect(pane.samples[pane.samples.length - 1]!.top).toBe(pane.written + DOCK_PX - PANE_PX);
    });
  });

  /*
   * The highlight on a part of the answer that is still being written. The browser stops 80 px past what the follow
   * asked for (the pane's own scroll padding), so the part's first lines went under the title.
   */
  describe("with the highlight on a part of the writing answer", () => {
    const FADE_PX = 20;
    /** A part that starts `at` px down the chat and reaches to the end of what is written. */
    const partFrom = (at: number) => (pane: ReturnType<typeof deckPane>) => {
      const part = pane.anchor.ownerDocument.createElement("div");
      part.className = "gpfocus";
      part.getBoundingClientRect = () => {
        const top = pane.anchor.parentElement!.scrollTop;
        return rect(at - top, pane.written - top);
      };
      pane.anchor.firstElementChild!.appendChild(part);
    };

    it.each([57, 150, 260])("a part that starts %i px down keeps its first line clear of the title for a long answer", (at) => {
      const { pane } = writeAnswer(plainAnswer(30, 280), 280, partFrom(at));

      const highest = Math.min(...pane.samples.map((s) => at - s.top));
      expect(highest, "the part's top, from the title's lower edge").toBeGreaterThanOrEqual(FADE_PX);
      /* The page did follow, as far as there was room. */
      expect(highest).toBeLessThan(FADE_PX + 3);
      expectOneMovePerLine(pane, 100);
    });

    it("the newest line is still brought up, once a line, while there is room for it", () => {
      const { pane } = writeAnswer(plainAnswer(2, 280), 280, partFrom(260));
      /* The step is rounded to stop short, so up to a pixel may stay below. */
      expect(Math.max(...pane.samples.slice(1).map((s) => s.hidden))).toBeLessThanOrEqual(1);
      expect(pane.samples[pane.samples.length - 1]!.top).toBeGreaterThan(100);
      expectOneMovePerLine(pane, 6);
    });

    it("a part whose top is already under the title is left where it is", () => {
      const { pane } = writeAnswer(plainAnswer(3, 280), 280, partFrom(12));
      expect(pane.samples.every((s) => s.top === 0 && s.moves === 0)).toBe(true);
    });
  });

  /*
   * plan117-C5-FOLD-SMALL.json: the power suggestion's block goes out of the answer as it ends, and the answer's foot
   * (Helpful, Show details) comes in under it. The page stood at 703, then 276, 734, 763 and 276. The answer had been
   * drawn at half its height for a moment (useBonsaiAskOrchestration.test.ts holds that); drawn whole at once, the page
   * may move once.
   */
  describe("a block taken out of the answer as it ends", () => {
    const FOOT_PX = 120;
    const ring = (where: "box" | "answer") => (pane: ReturnType<typeof deckPane>) => {
      const el = pane.anchor.ownerDocument.createElement("div");
      el.className = "gpfocus";
      const at = 700;
      el.getBoundingClientRect = () => rect(at - pane.anchor.parentElement!.scrollTop, at + 200 - pane.anchor.parentElement!.scrollTop);
      (where === "box" ? pane.anchor.parentElement!.querySelector(".bonsai-main-tab-dock")! : pane.anchor.firstElementChild!).appendChild(el);
    };

    it.each([
      ["box", 60], ["box", 120], ["box", 200],
      ["answer", 60], ["answer", 120], ["answer", 200],
    ] as const)("highlight in the %s, a block of %i px: the page moves once at most, never back and forth", (where, block) => {
      const { pane, hook } = writeAnswer(plainAnswer(12, 280), 280, ring(where));
      const from = pane.samples.length - 1;
      pane.frame(() => {
        pane.setWritten(pane.written - block + FOOT_PX);
        hook.rerender({ text: "finished", asking: false });
      });
      for (let f = 0; f < 90; f += 1) pane.frame();

      const tops = pane.samples.slice(from).map((s) => s.top);
      const steps = tops.slice(1).map((top, n) => top - tops[n]!).filter((d) => Math.abs(d) > 0.5);
      expect(steps.length, `the page's moves: ${steps.join(", ")}`).toBeLessThanOrEqual(1);
      expect(Math.abs(steps[0] ?? 0)).toBeLessThanOrEqual(Math.max(block, FOOT_PX));
    });
  });
});

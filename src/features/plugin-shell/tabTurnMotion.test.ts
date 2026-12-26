/**
 * Title: The page turn's drawing on a plain tab (plan 108a, lane G)
 * Purpose: Pin what the drawing of a page turn does and, above all, when it draws nothing. With a stand-in for the
 *          element's own animate() (jsdom has none), a page turn followed by the pane's `scroll` event draws once,
 *          with the picked start, length and easing, for each of board 7's looks; the hop's start keeps the ringed
 *          row inside the band. Nothing is drawn with Steam's Reduce Motion on (the maintainer checks that on the
 *          Deck by hand, so these are its only automatic proof), with a game running in the lighter mode, for a
 *          move under 20 px, with no `scroll` event inside 100 ms, or with no animate() on the element; settle()
 *          stops a drawing at once and removes a listener still waiting.
 * Used for: tabTurnMotion.ts, and tabMotionHeld in tabGlide.ts.
 * Does not: Walk a tab or model Steam's scroll: TabBodyFocusRoot.walk.test.tsx does that with the motion on.
 */
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi, type Mock } from "vitest";

import { createTabTurnMotion, TAB_TURN_LOOK, TAB_TURN_MIN_PX, TAB_TURN_MS, type TabTurnLook } from "./tabTurnMotion";
import { TAB_GLIDE_EASE } from "./tabGlide";
import { stubReducedMotion } from "../../test-harness/reducedMotion";
import type { TabBodyTurnRow } from "../../shared/dpad/useTabBodyFocusScroll";

const LOOKS: TabTurnLook[] = ["glide", "hop-glide", "fade", "blur"];

/**
 * The Deck's own screen, Settings with every section open: the pane 430 px high from y 24, Steam's band 116 and 80 px
 * in from its edges plus the plan's 2 px of slack, a press moving the page 137.3 px (plan108a-P108A-M-PROBE.json).
 */
const BAND = { bandTop: 24 + 118, bandBottom: 24 + 430 - 82 };
const STEP = 137.3;
const row = (top: number, height = 38): TabBodyTurnRow => ({ top, bottom: top + height, ...BAND });

interface Drawing {
  keyframes: Keyframe[];
  options: KeyframeAnimationOptions;
  cancel: Mock<() => void>;
  onfinish: (() => void) | null;
  oncancel: (() => void) | null;
}

/** A pane with a tab body in it; the body's animate() is a stand-in that records every drawing, unless told not to. */
function stage({ look = TAB_TURN_LOOK, animate = true }: { look?: TabTurnLook; animate?: boolean } = {}) {
  const pane = document.createElement("div");
  const root = document.createElement("div");
  pane.appendChild(root);
  document.body.appendChild(pane);
  const drawings: Drawing[] = [];
  if (animate) {
    root.animate = ((keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      const d: Drawing = { keyframes, options, cancel: vi.fn(() => d.oncancel?.()), onfinish: null, oncancel: null };
      drawings.push(d);
      return d as unknown as Animation;
    }) as unknown as HTMLElement["animate"];
  }
  const listen = vi.spyOn(pane, "addEventListener");
  const unlisten = vi.spyOn(pane, "removeEventListener");
  const motion = createTabTurnMotion(() => root, look);
  /** The pane's own `scroll` event, as the panel's page sends it before painting the frame the page moved in. */
  const scroll = () => pane.dispatchEvent(new Event("scroll"));
  const scrollListens = () => listen.mock.calls.filter(([type]) => type === "scroll").length;
  return { pane, root, drawings, motion, scroll, scrollListens, unlisten };
}

/** The drawn start of a glide (`translateY(<n>px)` in its first keyframe). */
const startOf = (d: Drawing) => Number(/translateY\((-?[\d.]+)px\)/.exec(String(d.keyframes[0]!.transform))![1]);

/** What Steam says is running (the test setup's fake starts with a game up). */
const setRunningApp = (app: unknown) => {
  (Router as { MainRunningApp: unknown }).MainRunningApp = app;
};
const originalRunningApp = Router.MainRunningApp;

beforeEach(() => {
  setRunningApp(null);
});
afterEach(() => {
  setRunningApp(originalRunningApp);
  Reflect.deleteProperty(window, "__bonsaiGameLoad");
  vi.unstubAllGlobals();
  vi.useRealTimers();
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("the picked look", () => {
  it("is B, a short hop then a glide, over the tab slide's 180 ms; moves under 20 px are not drawn", () => {
    expect(TAB_TURN_LOOK).toBe("hop-glide");
    expect(TAB_TURN_MS).toBe(180);
    expect(TAB_TURN_MIN_PX).toBe(20);
  });
});

describe("a page turn, then the pane's scroll event", () => {
  it("draws once on the tab body, with the length and easing of the tab slide and nothing kept at the end", () => {
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    expect(s.drawings).toHaveLength(0);
    s.scroll();
    s.scroll();
    expect(s.drawings).toHaveLength(1);
    expect(s.drawings[0]!.options).toEqual({ duration: TAB_TURN_MS, easing: TAB_GLIDE_EASE });
    expect(s.drawings[0]!.options).not.toHaveProperty("fill");
    expect(s.drawings[0]!.keyframes[1]).toEqual({ transform: "translateY(0px)" });
  });

  it("listens for that event in the capture phase, and only until it comes", () => {
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    expect(s.scrollListens()).toBe(1);
    const [, , capture] = vi.mocked(s.pane.addEventListener).mock.calls.find(([type]) => type === "scroll")!;
    expect(capture).toBe(true);
    s.scroll();
    expect(s.unlisten).toHaveBeenCalledWith("scroll", expect.any(Function), true);
  });

  for (const look of LOOKS) {
    it(`"${look}": the drawing's start`, () => {
      const s = stage({ look });
      s.motion.turned(s.pane, STEP, row(300));
      s.scroll();
      const [first, last] = s.drawings[0]!.keyframes;
      if (look === "fade") expect([first, last]).toEqual([{ opacity: 0.5 }, { opacity: 1 }]);
      else if (look === "blur") expect([first, last]).toEqual([{ filter: "blur(3px)" }, { filter: "blur(0px)" }]);
      /* The whole move, or (the hop) only as far back as keeps the row's bottom at the band's bottom: 372 - 338 = 34. */
      else expect(startOf(s.drawings[0]!)).toBeCloseTo(look === "glide" ? STEP : 34, 5);
    });
  }

  it('"hop-glide", the four cases of the sum: Down and Up, each with and without a hop', () => {
    const cases: [movedBy: number, top: number, start: number][] = [
      [STEP, 150, STEP], // Down, the row high in the band: the whole move is drawn
      [STEP, 300, 34], // Down, the row near the band's bottom: drawn from 34 px, the other 103.3 px at once
      [-138, 330, -138], // Up, the row low in the band: the whole move is drawn
      [-138, 160, -18], // Up, the row near the band's top: drawn from -18 px (142 - 160)
    ];
    for (const [movedBy, top, start] of cases) {
      const s = stage();
      s.motion.turned(s.pane, movedBy, row(top));
      s.scroll();
      expect(startOf(s.drawings[0]!), `${movedBy} px with the row at ${top}`).toBeCloseTo(start, 5);
    }
  });

  it('"hop-glide" never draws the ringed row outside the band, and never further back than the move', () => {
    for (const movedBy of [-525, -138, -60, -20, 20, 60, STEP, 525]) {
      for (let top = BAND.bandTop; top + 38 <= BAND.bandBottom; top += 7) {
        const s = stage();
        s.motion.turned(s.pane, movedBy, row(top));
        s.scroll();
        const start = startOf(s.drawings[0]!);
        expect(top + start, `${movedBy} at ${top}: top`).toBeGreaterThanOrEqual(BAND.bandTop - 1e-9);
        expect(top + 38 + start, `${movedBy} at ${top}: bottom`).toBeLessThanOrEqual(BAND.bandBottom + 1e-9);
        expect(Math.abs(start), `${movedBy} at ${top}: size`).toBeLessThanOrEqual(Math.abs(movedBy));
        expect(start * movedBy, `${movedBy} at ${top}: the same way as the move`).toBeGreaterThanOrEqual(0);
      }
    }
  });
});

describe("with Steam's Reduce Motion on, nothing is drawn (the maintainer's hand check on the Deck, row P108A-REDUCED-01)", () => {
  it("for every look, both ways, small and large moves: no drawing, and no listener left waiting", () => {
    vi.useFakeTimers();
    stubReducedMotion(true);
    for (const look of LOOKS) {
      for (const movedBy of [TAB_TURN_MIN_PX, STEP, 525, -TAB_TURN_MIN_PX, -138, -525]) {
        const s = stage({ look });
        s.motion.turned(s.pane, movedBy, row(movedBy > 0 ? 300 : 160));
        s.scroll();
        vi.advanceTimersByTime(1000);
        s.scroll();
        expect(s.drawings, `${look}, ${movedBy} px`).toHaveLength(0);
        expect(s.scrollListens(), `${look}, ${movedBy} px`).toBe(0);
      }
    }
  });

  it("is read at every turn: switched on mid-walk, the next turn draws nothing and the one still running stops", () => {
    stubReducedMotion(false);
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings).toHaveLength(1);
    stubReducedMotion(true);
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings).toHaveLength(1);
    expect(s.drawings[0]!.cancel).toHaveBeenCalledTimes(1);
    stubReducedMotion(false);
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings, "switched off again, it draws").toHaveLength(2);
  });

  it("a turn decided under Reduce Motion stays undrawn even if it is switched off before the scroll event", () => {
    stubReducedMotion(true);
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    stubReducedMotion(false);
    s.scroll();
    expect(s.drawings).toHaveLength(0);
  });
});

describe("with a game running", () => {
  it("draws nothing while the plugin is in its lighter mode (the Deck: 9.7 frames a second lost, 5 allowed)", () => {
    setRunningApp({ appid: 1145350, display_name: "Hades II" });
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings).toHaveLength(0);
    expect(s.scrollListens()).toBe(0);
  });

  it("follows the Deck's own switch for the lighter mode (never lighter: draws even with a game)", () => {
    setRunningApp({ appid: 1145350, display_name: "Hades II" });
    (window as { __bonsaiGameLoad?: unknown }).__bonsaiGameLoad = { off: true };
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings).toHaveLength(1);
  });
});

describe("draws nothing", () => {
  it("for a move under 20 px, either way; from 20 px it draws", () => {
    for (const movedBy of [0, 1, 19.9, -19.9]) {
      const s = stage();
      s.motion.turned(s.pane, movedBy, row(150));
      s.scroll();
      expect(s.drawings, `${movedBy} px`).toHaveLength(0);
      expect(s.scrollListens(), `${movedBy} px`).toBe(0);
    }
    const s = stage();
    s.motion.turned(s.pane, -TAB_TURN_MIN_PX, row(300));
    s.scroll();
    expect(s.drawings).toHaveLength(1);
  });

  it("when no scroll event comes within 100 ms: the listener is removed and a later scroll draws nothing", () => {
    vi.useFakeTimers();
    const late = stage();
    late.motion.turned(late.pane, STEP, row(150));
    vi.advanceTimersByTime(99);
    expect(late.unlisten).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(late.unlisten).toHaveBeenCalledWith("scroll", expect.any(Function), true);
    late.scroll();
    expect(late.drawings).toHaveLength(0);

    const inTime = stage();
    inTime.motion.turned(inTime.pane, STEP, row(150));
    vi.advanceTimersByTime(99);
    inTime.scroll();
    expect(inTime.drawings).toHaveLength(1);
  });

  it("when the element has no animate() (jsdom), or the tab body is gone", () => {
    const bare = stage({ animate: false });
    expect(() => {
      bare.motion.turned(bare.pane, STEP, row(150));
      bare.scroll();
    }).not.toThrow();
    expect(bare.scrollListens()).toBe(0);

    const s = stage();
    const gone = createTabTurnMotion(() => null);
    gone.turned(s.pane, STEP, row(150));
    s.scroll();
    expect(s.drawings).toHaveLength(0);
  });
});

describe("settle()", () => {
  it("cancels a running drawing at once, and is safe to call again or when nothing runs", () => {
    const s = stage();
    expect(() => s.motion.settle()).not.toThrow();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    s.motion.settle();
    expect(s.drawings[0]!.cancel).toHaveBeenCalledTimes(1);
    s.motion.settle();
    expect(s.drawings[0]!.cancel).toHaveBeenCalledTimes(1);
  });

  it("removes a listener still waiting, so the scroll event that follows draws nothing", () => {
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.motion.settle();
    expect(s.unlisten).toHaveBeenCalledWith("scroll", expect.any(Function), true);
    s.scroll();
    expect(s.drawings).toHaveLength(0);
  });

  it("leaves a drawing that has finished alone", () => {
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    s.drawings[0]!.onfinish?.();
    s.motion.settle();
    expect(s.drawings[0]!.cancel).not.toHaveBeenCalled();
  });

  it("a new turn while one is drawn stops the first before the second waits: one drawing at a time", () => {
    const s = stage();
    s.motion.turned(s.pane, STEP, row(150));
    s.scroll();
    s.motion.turned(s.pane, STEP, row(150));
    expect(s.drawings[0]!.cancel).toHaveBeenCalledTimes(1);
    s.scroll();
    expect(s.drawings).toHaveLength(2);
  });
});

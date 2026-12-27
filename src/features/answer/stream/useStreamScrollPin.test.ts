import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";

import { forgetAnswerPartLeft, rememberAnswerPartLeft } from "../../../shared/dpad/answerPartLeft";
import { useStreamScrollPin } from "./useStreamScrollPin";

/*
 * On the Deck the follow is driven by a ResizeObserver on the transcript, not by every commit:
 * reading the tail's position during React's commit forced the whole panel to be laid out early on
 * every step of the text reveal -- the largest single cost while answer text appeared (profiled
 * 2026-09-24). The test setup's own ResizeObserver never fires, so this file stands in one it can
 * fire: `layout()` is the browser finishing a layout, which is when a real one reports.
 */
type WatchedBy = { callback: () => void; observed: Element[]; disconnected: boolean };
let watchers: WatchedBy[] = [];

class ControllableResizeObserver {
  private readonly record: WatchedBy;
  constructor(callback: () => void) {
    this.record = { callback, observed: [], disconnected: false };
    watchers.push(this.record);
  }
  observe(el: Element) {
    this.record.observed.push(el);
  }
  unobserve() {}
  disconnect() {
    this.record.disconnected = true;
  }
}

beforeEach(() => {
  watchers = [];
  vi.stubGlobal("ResizeObserver", ControllableResizeObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

/** The browser laid the page out: every observer still watching reports once. */
function layout() {
  act(() => {
    for (const w of watchers) if (!w.disconnected) w.callback();
  });
}

/** A commit, then the layout that follows it -- what one step of a streaming answer is. */
function commit<P>(rerender: (props: P) => void, props: P) {
  act(() => rerender(props));
  layout();
}

const VIEWPORT_BOTTOM = 250;

/**
 * jsdom has no layout, so the parts the hook reads are modelled by hand: a scroll container with a
 * settable scrollTop and a fixed 0–250 viewport, and an anchor whose on-screen rect moves as the
 * container scrolls, the way a real one does.
 *
 * scrollIntoView is modelled rather than spied into a void, because on device it is the ONLY way
 * the hook can move the pane — Steam's scroller erases direct scrollTop writes (measured
 * 2026-08-31). The model does what Chrome does with `block: "end"`: put the anchor's bottom at the
 * viewport bottom minus its scroll-margin-bottom, clamped to the scroll range. It deliberately
 * fires no scroll event — neither does jsdom — so late self-scroll events are delivered by hand
 * via emitScroll where a test needs one.
 */
function makeTranscript(opts: { contentBottom: number; scrollHeight?: number }) {
  const scroll = document.createElement("div");
  scroll.className = "TabContentsScroll";

  let scrollTop = 0;
  let contentBottom = opts.contentBottom;
  let directWrites = 0;

  Object.defineProperty(scroll, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (next: number) => {
      directWrites += 1;
      scrollTop = next;
      scroll.dispatchEvent(new Event("scroll"));
    },
  });
  Object.defineProperty(scroll, "scrollHeight", {
    configurable: true,
    get: () => opts.scrollHeight ?? 2000,
  });
  Object.defineProperty(scroll, "clientHeight", {
    configurable: true,
    get: () => VIEWPORT_BOTTOM,
  });
  scroll.getBoundingClientRect = () => rect(0, VIEWPORT_BOTTOM);

  const anchor = document.createElement("div");
  anchor.className = "bonsai-chat-main-column";
  /* Document-space bottom minus how far we have scrolled — i.e. where it actually appears. */
  anchor.getBoundingClientRect = () => rect(0 - scrollTop, contentBottom - scrollTop);
  const scrollIntoView = vi.fn(() => {
    const margin = parseFloat(anchor.style.scrollMarginBottom || "0") || 0;
    const max = Math.max(0, (opts.scrollHeight ?? 2000) - VIEWPORT_BOTTOM);
    scrollTop = Math.max(0, Math.min(max, contentBottom - (VIEWPORT_BOTTOM - margin)));
  });
  anchor.scrollIntoView = scrollIntoView;
  /* This page has no padding of its own at the end. Steam's 80 px are modelled in the .deckFrames neighbour. */
  scroll.style.setProperty("scroll-padding-bottom", "0px");
  scroll.appendChild(anchor);
  document.body.appendChild(scroll);

  return {
    anchorRef: { current: anchor },
    scroll,
    anchor,
    scrollIntoView,
    /* A scroll event delivered after the fact, carrying a position nobody moved to since. Real
       scroll events are asynchronous; this is what one looks like arriving late. */
    emitScroll: () => scroll.dispatchEvent(new Event("scroll")),
    /** More tokens arrived: the transcript got taller. */
    grow: (by: number) => {
      contentBottom += by;
    },
    /** A swipe or a D-pad panel step. */
    userScrollTo: (top: number) => {
      scroll.scrollTop = top;
    },
    get scrollTop() {
      return scrollTop;
    },
    get directWrites() {
      return directWrites;
    },
  };
}

function rect(top: number, bottom: number): DOMRect {
  return {
    top,
    bottom,
    left: 0,
    right: 0,
    width: 0,
    height: bottom - top,
    x: 0,
    y: top,
    toJSON: () => ({}),
  } as DOMRect;
}

function mount(t: ReturnType<typeof makeTranscript>, enabled = true) {
  const hook = renderHook(
    ({ text }: { text: string }) => useStreamScrollPin(t.anchorRef, text, enabled),
    { initialProps: { text: "" } }
  );
  layout();
  return hook;
}

describe("stream scroll follow", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  it("brings newly arrived text into view", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);

    commit(rerender, { text: "first tokens" });

    // 150px of transcript was below the fold; the tail now sits on the bottom edge.
    expect(t.scrollTop).toBe(150);
  });

  it("keeps following as the answer grows", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);

    commit(rerender, { text: "first" });
    t.grow(120);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(270);
  });

  it("does nothing while the whole transcript still fits", () => {
    const t = makeTranscript({ contentBottom: 200 });
    const { rerender } = mount(t);

    commit(rerender, { text: "short" });

    expect(t.scrollTop).toBe(0);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  /*
   * Steam's TabContentsScroll ignores scrollTop assignment: its own scroller re-asserts the value
   * it has recorded around every commit, so a direct write is erased before paint — measured on
   * device 2026-08-31, ~300 consecutive writes with zero effect. Everything this hook does must
   * therefore go through scrollIntoView, which Steam adopts. A direct write here would pass every
   * jsdom test and be a no-op on the Deck; this test is the tripwire for that regression.
   */
  it("moves the pane only via scrollIntoView, never by assigning scrollTop", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);

    commit(rerender, { text: "first tokens" });
    t.grow(120);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(270); // it moved...
    expect(t.directWrites).toBe(0); // ...and not by writing scrollTop
    expect(t.scrollIntoView).toHaveBeenCalledWith({ block: "end", behavior: "auto" });
  });

  /*
   * The behaviour this hook was originally written for. Scrolling up to re-read something must not
   * be undone by the next partial.
   */
  it("holds position once the user scrolls up", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });

    act(() => t.userScrollTo(20));
    t.grow(120);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(20);
  });

  /*
   * Walking the reply with the D-pad while it is written. A step near the end takes no pin (it is
   * inside the slack), so without this the follow scrolled the ring's own control off screen —
   * six of eight stops on the Deck, 2026-09-18.
   */
  it("holds still while the gamepad ring is on something inside the transcript", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });
    expect(t.scrollTop).toBe(150);

    const control = document.createElement("div");
    control.className = "gpfocus";
    t.anchor.appendChild(control);
    t.grow(120);
    commit(rerender, { text: "first second" });
    expect(t.scrollTop).toBe(150);

    control.className = "";
    t.grow(60);
    commit(rerender, { text: "first second third" });
    expect(t.scrollTop).toBe(330);
  });

  it("keeps following while the ring is on the dock, outside the transcript", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const dock = document.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    // Parked at the viewport's bottom edge, covering nothing, so the follow's arithmetic is unchanged.
    dock.getBoundingClientRect = () => rect(VIEWPORT_BOTTOM, VIEWPORT_BOTTOM);
    const dockButton = document.createElement("div");
    dockButton.className = "gpfocus";
    dock.appendChild(dockButton);
    t.scroll.appendChild(dock);
    const { rerender } = mount(t);

    commit(rerender, { text: "first tokens" });

    expect(t.scrollTop).toBe(150);
  });

  /* On the Deck 2026-09-23 (plan 64) a ring on the chat row, above the transcript, was carried
     off the top of the pane as the answer grew. */
  it("holds still while the ring is on the chat row above the transcript", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });
    expect(t.scrollTop).toBe(150);

    const chatRow = document.createElement("div");
    chatRow.className = "gpfocus";
    t.scroll.insertBefore(chatRow, t.anchor);
    t.grow(120);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(150);
  });

  /*
   * Plan 105 (P105-M-ANSWER-FOLLOW, Deck 2026-11-17): with the ring on a term inside the writing answer
   * the page stayed at the top and the newest line fell 235 px below the fold. Holding still was too
   * much: the follow goes as far as keeps the ring's own top readable under the title (clear of the 20 px
   * the pane fades over), and no further.
   */
  describe("with the ring on the writing answer", () => {
    /** A ring whose on-screen rect moves with the pane, `top` px below the pane's top at rest. */
    function ringAt(t: ReturnType<typeof makeTranscript>, top: number, parent: HTMLElement = t.anchor) {
      const control = document.createElement("div");
      control.className = "gpfocus";
      control.getBoundingClientRect = () => rect(top - t.scrollTop, top + 30 - t.scrollTop);
      parent.appendChild(control);
      return control;
    }

    it("brings the newest line to the fold when the ring can stay in view", () => {
      const t = makeTranscript({ contentBottom: 400 });
      ringAt(t, 200);
      const { rerender } = mount(t);

      commit(rerender, { text: "first tokens" });

      // 150 px of tail was below the fold and the ring has 180 px of room above it.
      expect(t.scrollTop).toBe(150);
    });

    it("stops following where the ring would leave the top of the pane", () => {
      const t = makeTranscript({ contentBottom: 400 });
      ringAt(t, 100);
      const { rerender } = mount(t);

      commit(rerender, { text: "first tokens" });
      expect(t.scrollTop).toBe(80); // the ring's top is now 20 px under the pane's top, clear of its fade

      t.grow(120);
      commit(rerender, { text: "first tokens, more" });
      expect(t.scrollTop).toBe(80); // no room left: the ring wins over the newest line
    });

    it("does not follow when the ring is already above the pane", () => {
      const t = makeTranscript({ contentBottom: 400 });
      ringAt(t, -80);
      const { rerender } = mount(t);

      commit(rerender, { text: "first tokens" });

      expect(t.scrollTop).toBe(0);
    });

    it("is not stopped by a ring that sits on a wrapper around the whole transcript", () => {
      const t = makeTranscript({ contentBottom: 400 });
      const wrapper = document.createElement("div");
      wrapper.className = "gpfocus";
      wrapper.getBoundingClientRect = () => rect(0 - t.scrollTop, 400 - t.scrollTop);
      t.scroll.insertBefore(wrapper, t.anchor);
      wrapper.appendChild(t.anchor);
      const { rerender } = mount(t);

      commit(rerender, { text: "first tokens" });

      expect(t.scrollTop).toBe(150);
    });
  });

  /*
   * Plan 105 (Deck 2026-11-17, ring on nothing in the transcript): the page did not move at all while
   * the answer grew from 713 to 1058 px. The follow hangs on one size observer, so when that observer
   * stays quiet nothing else ever looked. A slow look every so often now catches what it missed.
   */
  it("still follows when the size observer never reports", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = renderHook(
      ({ text }: { text: string }) => useStreamScrollPin(t.anchorRef, text, true),
      { initialProps: { text: "" } }
    ); // no layout() here: the observer stays quiet from the start
    act(() => rerender({ text: "first tokens" }));
    expect(t.scrollTop).toBe(0);

    act(() => vi.advanceTimersByTime(600));

    expect(t.scrollTop).toBe(150);
  });

  it("does not follow while a place waits for the way back from another tab, and follows again after it", () => {
    const t = makeTranscript({ contentBottom: 400 });
    rememberAnswerPartLeft({ via: "tab", answerKey: "live", stop: t.anchor, index: 1, top: 0, returning: false });
    const { rerender } = mount(t);
    commit(rerender, { text: "first tokens" });
    expect(t.scrollTop).toBe(0);

    forgetAnswerPartLeft();
    commit(rerender, { text: "first tokens, and more" });
    expect(t.scrollTop).toBe(150);
  });

  it("stops looking when the answer ends", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = renderHook(
      ({ text, on }: { text: string; on: boolean }) => useStreamScrollPin(t.anchorRef, text, on),
      { initialProps: { text: "first", on: true } }
    );
    act(() => rerender({ text: "final", on: false }));
    act(() => vi.advanceTimersByTime(2000)); // past the window in which the foot is brought up
    t.scrollIntoView.mockClear();
    t.grow(200);

    act(() => vi.advanceTimersByTime(5000));

    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  /*
   * 48px of slack, so nudging the view slightly off the bottom — or a D-pad step that lands just
   * short of it — still counts as watching the answer rather than reading back.
   */
  it("treats a small gap from the bottom as still watching", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });

    act(() => t.userScrollTo(120)); // tail sits 30px below the fold, inside the slack
    t.grow(100);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(250);
  });

  it("resumes following when the user scrolls back down", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });
    act(() => t.userScrollTo(0));

    act(() => t.userScrollTo(150));
    t.grow(100);
    commit(rerender, { text: "first second" });

    expect(t.scrollTop).toBe(250);
  });

  /*
   * Reported on device 2026-08-07: following worked, then locked a paragraph short of the tail.
   *
   * `scroll` events are asynchronous, so one caused by the follow itself lands a frame or more
   * later — by which time the reveal has added text and the tail is below the fold again. Read as
   * "the user scrolled up", that pins the view at the position the follow just set, and nothing
   * moves for the rest of the answer.
   */
  it("does not mistake its own scroll for the user's when it arrives late", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    commit(rerender, { text: "first" });
    expect(t.scrollTop).toBe(150);

    t.grow(200);
    act(() => t.emitScroll());

    commit(rerender, { text: "first second" });
    expect(t.scrollTop).toBe(350);
  });

  /*
   * On device the answer ran past the bottom edge while the panel reported itself fully scrolled —
   * the QAM's scroll range does not always cover its own content. scrollIntoView clamps to the
   * range it has; asking is still right, because the browser may move an ancestor that can.
   */
  it("still asks the browser when the panel will not scroll far enough", () => {
    const t = makeTranscript({ contentBottom: 400, scrollHeight: 300 });
    const { rerender } = mount(t);

    commit(rerender, { text: "first" });

    expect(t.scrollTop).toBe(50); // clamped at the container's maximum
    expect(t.scrollIntoView).toHaveBeenCalledWith({ block: "end", behavior: "auto" });
  });

  /* A pin taken during the previous answer, or by the scrollIntoView that fires as a turn opens,
     must not freeze the next one before a token has arrived. */
  it("starts each answer following again", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = renderHook(
      ({ text, on }: { text: string; on: boolean }) => useStreamScrollPin(t.anchorRef, text, on),
      { initialProps: { text: "", on: true } }
    );
    act(() => t.userScrollTo(0));
    commit(rerender, { text: "first", on: true });
    expect(t.scrollTop).toBe(0); // pinned, as it should be

    commit(rerender, { text: "first", on: false }); // the answer finished
    commit(rerender, { text: "new answer", on: true }); // the next one starts

    expect(t.scrollTop).toBe(150);
  });

  it("stays out of the way when streaming is off", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t, false);

    commit(rerender, { text: "first" });

    expect(t.scrollTop).toBe(0);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  it("is a no-op without a scroll container", () => {
    const orphan = document.createElement("div");
    document.body.appendChild(orphan);
    const anchorRef = { current: orphan };

    expect(() =>
      renderHook(({ text }: { text: string }) => useStreamScrollPin(anchorRef, text, true), {
        initialProps: { text: "tokens" },
      })
    ).not.toThrow();
  });
});

/*
 * After the Ask ends. These passes used to deliver the answer's tail into view, to undo the slot
 * reload's rebuild that threw the pane back to 0 (measured 2026-08-31). Since plan 93 the reload
 * keeps the live turn's elements (useLiveTurnTwin.ts), and the tail delivery was itself the jump the
 * maintainer reported: on the Deck 2026-10-13 (plan93-M4-ANSWER-FINISH.json) the pane jumped
 * 1,264.7 px to the end 0.26 s after the finish. The view now stays put; only a ring stranded wholly
 * out of view on a control in the chat is brought back.
 */
describe("after the answer finishes", () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  function mountAsk(t: ReturnType<typeof makeTranscript>) {
    const hook = renderHook(
      ({ text, on }: { text: string; on: boolean }) => useStreamScrollPin(t.anchorRef, text, on),
      { initialProps: { text: "streaming", on: true } }
    );
    layout();
    return hook;
  }

  it("does not jump a page on the commit that ends the Ask, though the tail is far below the fold", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mountAsk(t);
    expect(t.scrollTop).toBe(150);
    t.scrollIntoView.mockClear();

    // Growth the streaming passes never saw, a page of it (plan 93's 1,264 px): the final text and
    // "follow off" land together. A foot's worth comes up (see "the answer's foot" below), this does not.
    t.grow(1000);
    commit(rerender, { text: "final answer text", on: false });

    expect(t.scrollTop).toBe(150);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  it("does not jump a page in the passes after the finish either", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mountAsk(t);
    t.scrollIntoView.mockClear();

    t.grow(1000);
    commit(rerender, { text: "final answer text", on: false });
    act(() => vi.advanceTimersByTime(2000));

    expect(t.scrollTop).toBe(150);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  /*
   * On the Deck 2026-09-23 (plan 64): Down 0.8s after an answer finished put the ring on "40
   * earlier", and the 900ms delivery pass then scrolled to the end of the answer, leaving the ring
   * 656px above the pane. A ring left wholly out of view (a rebuild the twin could not prevent) is
   * the one thing still brought back, and only its own control.
   */
  it("brings the ring's own control back when it is wholly out of view", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mountAsk(t);

    commit(rerender, { text: "final answer text", on: false });
    const control = document.createElement("div");
    control.className = "gpfocus";
    control.getBoundingClientRect = () => rect(-300, -260);
    control.scrollIntoView = vi.fn();
    t.anchor.appendChild(control);
    act(() => vi.advanceTimersByTime(1000));

    expect(control.scrollIntoView).toHaveBeenCalledWith({ block: "nearest", behavior: "auto" });
    expect(t.scrollTop).toBe(150);
  });

  it("leaves a ring that can be seen exactly where it is", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mountAsk(t);

    commit(rerender, { text: "final answer text", on: false });
    const control = document.createElement("div");
    control.className = "gpfocus";
    control.getBoundingClientRect = () => rect(100, 140);
    control.scrollIntoView = vi.fn();
    t.anchor.appendChild(control);
    act(() => vi.advanceTimersByTime(1000));

    expect(control.scrollIntoView).not.toHaveBeenCalled();
  });

  it("stops delivering once the window has passed", () => {
    vi.useFakeTimers();
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mountAsk(t);

    commit(rerender, { text: "final answer text", on: false });
    act(() => vi.advanceTimersByTime(2000));
    const callsAfterWindow = t.scrollIntoView.mock.calls.length;

    // Idle life goes on: a slot switch swaps the text while the follow is off.
    act(() => t.userScrollTo(0));
    t.grow(300);
    commit(rerender, { text: "a different slot's answer", on: false });

    expect(t.scrollIntoView.mock.calls.length).toBe(callsAfterWindow);
    expect(t.scrollTop).toBe(0);
  });
});

/*
 * Plan 105 (P105-M-ANSWER-END, Deck 2026-11-17): a long answer finished with the page 96.6 px (Hades)
 * and 167.6 px (Stardew) short of its end. The "Was this helpful?" row, Show details and the rest of
 * the answer's foot are drawn only once the Ask ends, below where the follow had left the page, so
 * the Helpful buttons sat behind the dock or off screen. This is that screen: a dock covering the
 * foot of the pane, a row that appears at the finish, and where its box is afterwards.
 */
describe("the answer's foot at the finish", () => {
  const DOCK_TOP = 180;
  const ROW_HEIGHT = 116;

  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    document.body.innerHTML = "";
  });

  /** A transcript with the Ask dock sticky over the pane's last 70 px, and a streaming answer that has been followed. */
  function longAnswer() {
    const t = makeTranscript({ contentBottom: 400 });
    const dock = document.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    dock.getBoundingClientRect = () => rect(DOCK_TOP, VIEWPORT_BOTTOM);
    t.scroll.appendChild(dock);
    const hook = renderHook(
      ({ text, on }: { text: string; on: boolean }) => useStreamScrollPin(t.anchorRef, text, on),
      { initialProps: { text: "streaming", on: true } }
    );
    layout();
    return { t, dock, rerender: hook.rerender };
  }

  /** The finish: the rating row appears at the foot of the transcript in the same commit the Ask ends. */
  function finishWithRow(t: ReturnType<typeof makeTranscript>, rerender: (p: { text: string; on: boolean }) => void) {
    const rowTop = t.anchor.getBoundingClientRect().bottom + t.scrollTop;
    const row = document.createElement("div");
    row.className = "bonsai-reply-actions";
    row.getBoundingClientRect = () => rect(rowTop - t.scrollTop, rowTop + ROW_HEIGHT - t.scrollTop);
    t.anchor.appendChild(row);
    t.grow(ROW_HEIGHT);
    commit(rerender, { text: "final answer text", on: false });
    return row;
  }

  it("brings the rating row fully above the dock when the page was following", () => {
    const { t, rerender } = longAnswer();
    expect(t.anchor.getBoundingClientRect().bottom).toBe(DOCK_TOP); // following: the tail sits at the fold

    const row = finishWithRow(t, rerender);

    expect(row.getBoundingClientRect().top).toBeGreaterThanOrEqual(0);
    expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(DOCK_TOP);
    expect(t.directWrites).toBe(0); // by scrollIntoView, as everything here is
  });

  it("moves the page by the row's own height at the finish, and no more", () => {
    const { t, rerender } = longAnswer();
    const before = t.scrollTop;

    const row = finishWithRow(t, rerender);

    // The same numbers the Deck measured, in miniature: the row starts below the fold...
    expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(DOCK_TOP);
    // ...and the page moved by the row's own height, no more.
    expect(t.scrollTop - before).toBe(ROW_HEIGHT);
  });

  it("moves nothing when the person had scrolled up to read", () => {
    const { t, rerender } = longAnswer();
    act(() => t.userScrollTo(20));
    t.scrollIntoView.mockClear();

    finishWithRow(t, rerender);

    expect(t.scrollTop).toBe(20);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });

  it("moves nothing when the ring is on a control in the chat that can be seen", () => {
    const { t, rerender } = longAnswer();
    const chip = document.createElement("div");
    chip.className = "gpfocus";
    chip.getBoundingClientRect = () => rect(100 - 0, 140 - 0);
    chip.scrollIntoView = vi.fn();
    t.anchor.appendChild(chip);
    t.scrollIntoView.mockClear();
    const top = t.scrollTop;

    finishWithRow(t, rerender);

    expect(t.scrollTop).toBe(top);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
    expect(chip.scrollIntoView).not.toHaveBeenCalled();
  });

  it("still brings the row up when the ring is on the question box in the dock", () => {
    const { t, dock, rerender } = longAnswer();
    const box = document.createElement("div");
    box.className = "gpfocus";
    dock.appendChild(box);

    const row = finishWithRow(t, rerender);

    expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(DOCK_TOP);
  });

  it("stands down when the person scrolls in the second after the finish", () => {
    vi.useFakeTimers();
    const { t, rerender } = longAnswer();
    finishWithRow(t, rerender);
    act(() => t.userScrollTo(60));
    t.grow(80); // a late block (notes) arrives below the fold
    t.scrollIntoView.mockClear();

    act(() => vi.advanceTimersByTime(1000));

    expect(t.scrollTop).toBe(60);
    expect(t.scrollIntoView).not.toHaveBeenCalled();
  });
});

describe("the observer, not every commit, follows the stream", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  function countLayoutReads(t: ReturnType<typeof makeTranscript>) {
    const count = { n: 0 };
    const real = t.anchor.getBoundingClientRect;
    t.anchor.getBoundingClientRect = () => {
      count.n += 1;
      return real.call(t.anchor);
    };
    return count;
  }

  it("does not read the page's layout on a commit that only changed the text", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender } = mount(t);
    const reads = countLayoutReads(t);

    act(() => rerender({ text: "first" }));
    act(() => rerender({ text: "first second" }));
    act(() => rerender({ text: "first second third" }));

    expect(reads.n).toBe(0);
  });

  it("keeps one observer for the whole answer, on the transcript, and drops it at the end", () => {
    const t = makeTranscript({ contentBottom: 400 });
    const { rerender, unmount } = mount(t);

    commit(rerender, { text: "a" });
    commit(rerender, { text: "a b" });
    commit(rerender, { text: "a b c" });

    expect(watchers).toHaveLength(1);
    expect(watchers[0]!.observed).toEqual([t.anchor]);
    unmount();
    expect(watchers[0]!.disconnected).toBe(true);
  });
});

/**
 * Title: Something new on the page waits until nobody is pressing, scrolling or typing
 * Purpose: Pin when it may come (no finger down, half a second without a button, key, touch or scrolling, a new name
 *          waits anew), and that the control with the highlight under it stays where it stood on the screen, while nothing
 *          moves for a highlight above it or in the dock.
 * Used for: arrivesInPeace.ts, with the place under an answer (UnderAnswerSlot.tsx) that calls it.
 * Does not: Measure real pixels: every leaf is 20 high, a hidden one 0.
 */
import { act, cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { UnderAnswerSlot, type UnderAnswerRow } from "../../features/answer/transcript/UnderAnswerSlot";
import { useArrivesInPeace } from "./arrivesInPeace";

describe("when it may come", () => {
  beforeEach(() => void vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] }));
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });
  const hear = (type: string) => act(() => void document.body.dispatchEvent(new Event(type, { bubbles: true })));
  const pass = (ms: number) => act(() => void vi.advanceTimersByTime(ms));
  const wants = () => renderHook((name: string | null) => useArrivesInPeace(name), { initialProps: null as string | null });

  it("at once on a page left alone, and goes at once", () => {
    const view = wants();
    pass(1000);
    view.rerender("offer");
    expect(view.result.current).toBe("offer");
    view.rerender(null);
    expect(view.result.current).toBeNull();
  });

  it.each(["vgp_onbuttondown", "keydown", "input", "wheel", "scroll"])("half a second after the last %s", (type) => {
    const view = wants();
    hear(type);
    view.rerender("offer");
    pass(400);
    hear(type);
    pass(499);
    expect(view.result.current).toBeNull();
    pass(2);
    expect(view.result.current).toBe("offer");
  });

  it.each([["pointerdown", "pointerup"], ["touchstart", "touchend"], ["touchstart", "touchcancel"]])("never while a finger is down: %s, %s", (down, up) => {
    const view = wants();
    hear(down);
    view.rerender("offer");
    pass(5000);
    expect(view.result.current).toBeNull();
    hear(up);
    pass(490);
    expect(view.result.current).toBeNull();
    pass(600);
    expect(view.result.current).toBe("offer");
  });

  it("and a second one waits for itself", () => {
    const view = wants();
    pass(1000);
    view.rerender("one");
    hear("keydown");
    view.rerender("two");
    expect(view.result.current).toBeNull();
    pass(600);
    expect(view.result.current).toBe("two");
  });
});

describe("the control with the highlight stays where it stood", () => {
  const HIGH = 20;
  const offer: UnderAnswerRow = {
    line: { words: "Change it?", coming: null, comesUp: "never", rowRef: () => {} },
    buttons: [{ label: "Change it", onPress: () => {} }, { label: "No", onPress: () => {} }],
  };
  let real: typeof Element.prototype.getBoundingClientRect;
  beforeEach(() => {
    real = Element.prototype.getBoundingClientRect;
    Element.prototype.getBoundingClientRect = function stacked(this: Element) {
      const pane = this.closest(".TabContentsScroll")!;
      const leaves = Array.from(pane.querySelectorAll("*")).filter((el) => !el.childElementCount && !el.closest('[style*="display: none"]'));
      const mine = leaves.findIndex((el) => el === this || this.contains(el));
      const top = mine * HIGH - pane.scrollTop;
      return { top, bottom: top + HIGH, height: HIGH, left: 0, right: 0, width: 0, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    };
  });
  afterEach(() => {
    Element.prototype.getBoundingClientRect = real;
    cleanup();
  });

  function screen(row: UnderAnswerRow | null) {
    return (
      <div className="TabContentsScroll">
        <button>Answer</button>
        <UnderAnswerSlot row={row} up={() => true} down={() => true} />
        <button>Helpful</button>
        <div className="bonsai-main-tab-dock">
          <button>Question box</button>
        </div>
      </div>
    );
  }
  it.each([["Helpful", 3], ["Answer", 0], ["Question box", 0]])("with the highlight on %s", (name, leavesIn) => {
    const view = render(screen(null));
    const ringed = Array.from(view.container.querySelectorAll("button")).find((b) => b.textContent === name)!;
    const pane = view.container.querySelector<HTMLElement>(".TabContentsScroll")!;
    ringed.classList.add("gpfocus");
    pane.scrollTop = 10;
    const before = ringed.getBoundingClientRect().top;
    view.rerender(screen(offer));
    expect(view.container.textContent).toContain("Change it?");
    expect(pane.scrollTop).toBe(10 + leavesIn * HIGH);
    if (name !== "Question box") expect(ringed.getBoundingClientRect().top).toBe(before);
  });
});

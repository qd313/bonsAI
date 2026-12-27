/**
 * Title: The opened "From the notes" box is read to its end with the D-pad
 *
 * Purpose: The order the Deck was measured in (workshop:test-evidence/plan118-T5-TABS.json): the highlight on the closed
 * box, A opens it, it runs from 56 to 517 with the "Show details" strip at 351, and Down went straight on to a
 * suggestion with the page still at 6835. About 170 points were never on screen.
 *
 * Used for: buildKbNotesBlockElement.tsx and useKbNotesFold.ts, on reasoningBlockReading.ts, with the lift that brings a
 * control out from behind the bottom bar (useDockClearanceOnFocus.ts) running, as in the Main tab.
 *
 * Solves: Every point of the note must have been in the readable part once going down, and once coming up, and the page
 * must stay where a press left it. With the page's focus and without it.
 *
 * Does not: Lay a page out: the places are the Deck's numbers, in page coordinates.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";
import { steamBubbleGlide } from "../../test-harness/deckAnswerWalk";
import { registerNavFocus, resetNavFocusRegistry, takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { Focusable } from "@decky/ui";
import { useDockClearanceOnFocus } from "../../shared/dpad/useDockClearanceOnFocus";
import { buildSection6Section } from "../../styles/sections/section-6";
import { buildKbNotesBlockElement, focusKbNotesBlock } from "./buildKbNotesBlockElement";
import { useKbNotesFold } from "./useKbNotesFold";

const PANE = { top: 52, bottom: 454, strip: 351 };
const BAND = PANE.strip - PANE.top;
const NOTE_TOP = 6891;
const CLOSED_PX = 48;
const NOTE = { name: "Upgrades and overclocks", kind: "mechanic", card: "Pick one weapon.", trust_tier: "bonsai", game_title: "Deep Rock Galactic: Survivor" };

let page: PanelPage;
beforeEach(() => {
  resetNavFocusRegistry();
  vi.useFakeTimers();
  page = mountPanelPage({ steamCalls: true });
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
});
const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

/** The box under "Show details" and over the suggestions. `notePx`: its height open. `belowPx`: what is drawn under it. */
function draw(focused: boolean, notePx = 461, belowPx = 8) {
  const aboveNav: NavRefHolder = { current: null };
  const belowNav: NavRefHolder = { current: null };
  registerNavFocus("unified-input", aboveNav);
  registerNavFocus("preset-carousel", belowNav);
  let open = false;
  function Chat() {
    const column = React.useRef<HTMLDivElement | null>(null);
    useDockClearanceOnFocus(column);
    const fold = useKbNotesFold();
    open = fold.isKbNotesOpen("t");
    return (
      <div className="TabContentsScroll">
        <div ref={column}>
          <Focusable className="above" {...({ navRef: aboveNav, focusable: true } as object)}>Show details</Focusable>
          {buildKbNotesBlockElement({
            turnKey: "t",
            notes: [NOTE] as never,
            open,
            onToggle: () => fold.toggleKbNotesOpen("t"),
            onMoveUp: () => takeNavFocus("unified-input"),
            onMoveDown: () => takeNavFocus("preset-carousel"),
            headerRef: (el) => void (fold.kbNotesHeaderElRefs.current.t = el),
          })}
          <div className="bonsai-main-tab-dock">
            <Focusable className="below" {...({ navRef: belowNav, focusable: true, onMoveUp: () => focusKbNotesBlock("t") } as object)}>a suggestion</Focusable>
          </div>
        </div>
      </div>
    );
  }
  render(<Chat />, { container: page.host });
  const el = (selector: string) => page.host.querySelector<HTMLElement>(selector)!;
  const pane = el(".TabContentsScroll");
  const note = el(".bonsai-kb-notes-block");
  [note, el(".above"), el(".below")].forEach((stop) => stop.setAttribute("tabindex", "0")); // as Steam stamps its stops
  const noteEnd = () => NOTE_TOP + (open ? notePx : CLOSED_PX);
  const max = () => noteEnd() + belowPx + (PANE.bottom - PANE.strip) - (PANE.bottom - PANE.top);
  let at = 6640;
  const placed = () => Math.min(at, max());
  const writes: number[] = [];
  Object.defineProperties(pane, {
    scrollTop: { get: placed, set: (v: number) => (writes.push(v), (at = Math.min(v, max()))) },
    scrollHeight: { get: () => max() + PANE.bottom - PANE.top },
    clientHeight: { value: PANE.bottom - PANE.top },
  });
  const box = (of: Element, top: () => number, bottom: () => number) => {
    of.getBoundingClientRect = () => ({ top: top(), bottom: bottom(), height: bottom() - top(), left: 0, right: 300, width: 300 }) as DOMRect;
  };
  box(pane, () => PANE.top, () => PANE.bottom);
  box(el(".bonsai-main-tab-dock"), () => PANE.strip, () => PANE.bottom);
  box(el(".below"), () => PANE.strip + 4, () => PANE.strip + 28);
  box(el(".above"), () => NOTE_TOP - 34 - placed(), () => NOTE_TOP - 14 - placed());
  box(note, () => NOTE_TOP - placed(), () => noteEnd() - placed());
  box(note.firstElementChild!, () => NOTE_TOP - placed(), () => NOTE_TOP + CLOSED_PX - placed());
  note.scrollIntoView = () => (pane.scrollTop = noteEnd() - PANE.strip + 6);
  /* Steam's own scroll for the box, where Steam runs it: a glide that is there a moment later, unless a write stops it. */
  page.steamScroll = (stop) => {
    if (stop !== note) return;
    const from = at;
    steamBubbleGlide(stop, pane, PANE.top, PANE.bottom);
    const goal = at;
    at = from;
    const written = writes.length;
    window.setTimeout(() => writes.length === written && (at = goal), 100);
  };
  const ringOn = () => page.ring()?.className.match(/above|below|kb-notes-block/)?.[0] ?? "nothing";
  act(() => page.steamMove(note));
  wait(1000);
  page.setFocused(focused);
  const pressA = () => {
    act(() => void (note as PanelNavEl).__nav!.onOKButton!());
    wait(1000);
  };
  /** Presses one way until the highlight leaves the box. Out: the parts of the note that were on screen, one a press. */
  const read = (key: "onMoveDown" | "onMoveUp") => {
    const seen: Array<[number, number]> = [];
    for (let i = 0; i < 12; i += 1) {
      const r = note.getBoundingClientRect();
      if (ringOn() === "kb-notes-block") seen.push([Math.max(PANE.top, r.top) - r.top, Math.min(PANE.strip, r.bottom) - r.top]);
      else break;
      act(() => void page.press(key));
      const left = pane.scrollTop;
      wait(1000); // Steam's glide and every late look have run
      if (ringOn() === "kb-notes-block") expect(pane.scrollTop, "the page stays where the press left it").toBe(left);
      expect(page.active()?.className, "the page's focus is where the highlight is").toBe(page.ring()?.className);
    }
    return seen;
  };
  return { pane, note, pressA, read, ringOn, rect: () => note.getBoundingClientRect(), isOpen: () => open };
}

/** The first point of the note that was never on screen, or its height. */
function readUpTo(seen: Array<[number, number]>, tolerance = 5): number {
  let done = 0;
  for (const [from, to] of [...seen].sort((a, b) => a[0] - b[0])) if (from <= done + tolerance) done = Math.max(done, to);
  return done;
}

const FOCUS = [["kept", true], ["lost", false]] as const;
describe.each(FOCUS)("the page's focus %s", (_name, focused) => {
  /* The measured note, one of several screens, and the measured one with "Show details" open under it. */
  it.each([[461, 8], [1500, 8], [461, 900]])("a note of %i points (%i drawn under it) is read to its end and back up", (px, below) => {
    const f = draw(focused, px, below);
    f.pressA();
    expect(Math.round(f.rect().top)).toBe(PANE.top + 4); // as measured: 56
    const down = f.read("onMoveDown");
    expect(f.ringOn()).toBe("below");
    expect(readUpTo(down)).toBeGreaterThanOrEqual(px - 5);
    expect(down.length).toBe(Math.ceil((px - BAND + 4) / (BAND - 32)) + 1);

    act(() => void page.press("onMoveUp"));
    wait(1000);
    expect(f.ringOn()).toBe("kb-notes-block");
    expect(Math.round(f.rect().bottom), "coming up, its end stands on the strip").toBe(PANE.strip);
    const up = f.read("onMoveUp");
    expect(f.ringOn()).toBe("above");
    expect(readUpTo(up)).toBeGreaterThanOrEqual(px - 5);
  });

  it("coming up into it, its end stands on the strip at once, and neither Steam's scroll nor a late look moves it", () => {
    const f = draw(focused, 1500);
    f.pressA();
    f.read("onMoveDown");
    act(() => void page.press("onMoveUp"));
    for (const ms of [0, 120, 200, 1000]) {
      wait(ms);
      expect(Math.round(f.rect().bottom), `${ms} ms on`).toBe(PANE.strip);
    }
  });

  it("two quick presses down: the page stays with the second one", () => {
    const f = draw(focused, 1500);
    f.pressA();
    f.read("onMoveUp");
    expect(f.ringOn()).toBe("above");
    act(() => void page.steamMove(f.note));
    wait(60);
    act(() => void page.press("onMoveDown"));
    const left = f.pane.scrollTop;
    expect(f.rect().top).toBeLessThan(PANE.top - 200);
    wait(2000);
    expect(f.pane.scrollTop).toBe(left);
  });

  it("a note that fits, and a closed box, stay one stop", () => {
    const f = draw(focused, 200);
    expect(f.read("onMoveDown")).toHaveLength(1);
    act(() => void page.press("onMoveUp"));
    wait(1000);
    f.pressA();
    expect(f.isOpen()).toBe(true);
    expect(f.read("onMoveDown")).toHaveLength(1);
    expect(f.ringOn()).toBe("below");
  });

  it("A half way down closes the box with it still on screen", () => {
    const f = draw(focused, 1500, 900);
    f.pressA();
    act(() => void page.press("onMoveDown"));
    act(() => void page.press("onMoveDown"));
    expect(f.rect().top).toBeLessThan(0);
    f.pressA();
    expect(f.isOpen()).toBe(false);
    expect(f.ringOn()).toBe("kb-notes-block");
    expect(f.rect().top).toBeGreaterThanOrEqual(PANE.top);
    expect(f.rect().bottom).toBeLessThanOrEqual(PANE.strip);
  });
});

it("the box draws its own white frame, for Steam's is placed once and stays as small as the closed box was", () => {
  draw(true);
  page.host.classList.add("bonsai-scope");
  const css = buildSection6Section().replace(/\/\*[\s\S]*?\*\//g, "");
  const frames = Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g)).filter(([, , body]) => /outline:\s*2px solid/.test(body!));
  const note = page.host.querySelector<HTMLElement>(".bonsai-kb-notes-block")!;
  expect(frames.some(([, s]) => note.matches(s!.trim()))).toBe(true);
  act(() => page.steamMove(page.host.querySelector<HTMLElement>(".above")!));
  expect(frames.some(([, s]) => note.matches(s!.trim()))).toBe(false);
});

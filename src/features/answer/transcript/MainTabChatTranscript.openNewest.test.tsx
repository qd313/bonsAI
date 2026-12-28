/**
 * Title: A on the newest question while it is closed: the highlight stays on it, and the answer's start is in view
 *
 * Purpose: The order the Deck was measured in (workshop:test-evidence/plan118-T5-TABS.json, 2 of 2): an earlier question
 * is open, the newest one is a closed row at the end of the page, A opens it. No highlight anywhere afterwards, and only
 * the top of the question above the bottom bar, the page at 68.7.
 *
 * Used for: openedQuestion.ts, with buildTurnHeaderElement.tsx and MainTabChatTranscript.tsx, which call it.
 *
 * Solves: Opened, the newest question carries Retry and its row stops being a stop: the words inside it are the stop.
 * Steam takes the tabindex off the row, the browser drops the page's focus there and then (tried in Chrome), and Steam
 * lets its highlight go. The stand-in for Steam's Focusable below does the same.
 *
 * Does not: Lay a page out. The places are the Deck's own numbers, in page coordinates.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { markNow } from "../../../test-harness/steamMark";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const Nav = withPanelNav(stubs.Focusable) as React.ComponentType<Record<string, unknown>>;
  /* Steam's Focusable: a stop, with a tabindex, only while A does something on it. */
  const Focusable = React.forwardRef<HTMLElement, Record<string, unknown>>(function SteamStop(props, ref) {
    const el = React.useRef<HTMLElement | null>(null);
    const isStop = Boolean(props.onActivate || props.onOKButton || props.focusable);
    /* Steam's mark is part of what Steam draws, so a redraw with another class keeps it. */
    const marked = el.current?.classList.contains("gpfocus");
    React.useLayoutEffect(() => void (marked && el.current!.classList.add("gpfocus")));
    React.useLayoutEffect(() => {
      if (isStop) return el.current!.setAttribute("tabindex", "0");
      const doc = el.current!.ownerDocument;
      // focus-patterns-allow: the stand-in for the browser, which drops the focus of a row that stops being a stop.
      const held = doc.activeElement === el.current;
      el.current!.removeAttribute("tabindex");
      if (!held) return;
      el.current!.blur();
      /* Steam lets its highlight go on the page's blur, but only while the page has the browser's focus. */
      if (doc.hasFocus()) markNow(doc, null);
    }, [isStop]);
    const set = (node: HTMLElement | null) => {
      el.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    };
    return <Nav {...props} ref={set} data-frame-off={String(props.noFocusRing === true)} />;
  });
  return { ...stubs, Focusable, Button: withPanelNav(stubs.Button) };
});

import { MainTabChatTranscript } from "./MainTabChatTranscript";
import { buildQuestionBubbleSection } from "./questionBubble";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";

/** The Deck's own screen: the page from 52 to 454, the bottom bar's top at 351, Steam's own room of 116 and 80. */
const PANE = { top: 52, bottom: 454, dock: 351, roomTop: 116, roomBottom: 80 };
/** Page coordinates. With these the page's old way ("nearest") ends at the measured 68.7. */
const QUESTION = { top: 388.7, bottom: 442.7 };
const TURNS = [turn("older", "how do I unlock new biomes"), turn("newest", "give me a full Scout build, every upgrade in order")];

let page: PanelPage;
let scroll: number;
let steamGlides: number;
beforeEach(() => {
  resetNavFocusRegistry();
  vi.useFakeTimers();
  page = mountPanelPage({ steamCalls: true });
  steamGlides = 0;
  page.steamScroll = () => (steamGlides += 1);
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
});

/** The selectors of the sheet that draw a white frame. */
function framed(el: HTMLElement): boolean {
  const css = buildQuestionBubbleSection().replace(/\/\*[\s\S]*?\*\//g, "");
  return Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g)).some(([, s, body]) => /outline:\s*2px solid/.test(body!) && el.matches(s!.trim()));
}

/** `earlierOpen` is the question that is open before the press; A then runs on the row of `pressed`. */
function pressRow(focused: boolean, pressed: "older" | "newest", answerEnd = 1400) {
  let open: string | null = pressed === "newest" ? "older" : "newest";
  const draw = () => (
    <div className="TabContentsScroll">
      <MainTabChatTranscript {...chatProps({ onRetryLastResponse: () => {}, onTurnActivate: (k) => (open = k) }, TURNS, open)} />
      <div className="bonsai-main-tab-dock" />
    </div>
  );
  const out = render(draw(), { container: page.host });
  page.host.classList.add("bonsai-scope");
  const pane = page.host.firstElementChild as HTMLElement;
  scroll = 330.7;
  Object.defineProperties(pane, {
    scrollTop: { get: () => scroll, set: (v: number) => (scroll = v) },
    scrollHeight: { get: () => answerEnd + 103 },
    clientHeight: { value: PANE.bottom - PANE.top },
  });
  const box = (el: Element, top: () => number, bottom: () => number) => {
    el.getBoundingClientRect = () => ({ top: top(), bottom: bottom(), height: bottom() - top(), left: 0, right: 300, width: 300 }) as DOMRect;
  };
  box(pane, () => PANE.top, () => PANE.bottom);
  box(pane.querySelector(".bonsai-main-tab-dock")!, () => PANE.dock, () => PANE.bottom);
  const row = page.host.querySelector<HTMLElement>(`.bonsai-chat-turn-row-header[data-bonsai-turn-id="${pressed}"]`)!;
  box(row, () => QUESTION.top - scroll, () => QUESTION.bottom - scroll);
  box(row.parentElement!, () => QUESTION.top - scroll, () => answerEnd - scroll);
  row.scrollIntoView = () => {
    const low = QUESTION.bottom - scroll - (PANE.bottom - PANE.roomBottom);
    const high = QUESTION.top - scroll - (PANE.top + PANE.roomTop);
    if (low > 0) scroll += low;
    else if (high < 0) scroll += high;
  };
  act(() => page.steamMove(row));
  page.setFocused(focused);
  act(() => void (row as PanelNavEl).__nav!.onActivate!());
  expect(open).toBe(pressed);
  steamGlides = 0;
  scroll = 0; // the answer above has folded away and the page is that much shorter
  act(() => out.rerender(draw()));
  act(() => void vi.advanceTimersByTime(1200));
  /** A on the words the highlight is on: the question closes. */
  const close = () => {
    act(() => void (page.ring() as PanelNavEl).__nav!.onOKButton!());
    open = null; // as the plugin does: the open question pressed once more
    act(() => out.rerender(draw()));
    act(() => void vi.advanceTimersByTime(1200));
  };
  return { row, close, place: () => row.getBoundingClientRect() };
}

const FOCUS = [["kept", true], ["lost", false]] as const;
describe.each(FOCUS)("the page's focus %s", (_name, focused) => {
  it("the newest question opened: the highlight is on its words, with its frame, and the page's focus with it", () => {
    const { row } = pressRow(focused, "newest");
    const ring = page.ring();
    expect(ring?.className ?? "nothing").toContain("bonsai-chat-turn-row-body");
    expect(row.contains(ring)).toBe(true);
    expect(page.active()).toBe(ring);
    expect(framed(ring!)).toBe(true);
    /* A on it closes it again: it is a live stop, not only a frame. */
    expect((ring as PanelNavEl).__nav!.onOKButton).toBeTypeOf("function");
  });

  it.each(["newest", "older"] as const)("the %s question opened stands in view with the start of its answer", (which) => {
    const { place } = pressRow(focused, which);
    expect(place().top).toBeGreaterThanOrEqual(PANE.top);
    /* Half the screen's readable part for the answer: about six lines. */
    expect(PANE.dock - place().bottom).toBeGreaterThanOrEqual((PANE.dock - PANE.top) / 2);
    /* And no further than that asks: the question does not jump to the top. */
    expect(place().top).toBeGreaterThan(PANE.top + 40);
  });

  it("A again closes it: the highlight, its frame and the page's focus are on the closed question", () => {
    const { row, close } = pressRow(focused, "newest");
    close();
    expect(row.className).toContain("--collapsed");
    expect(page.ring()?.className ?? "nothing").toBe(row.className);
    expect(page.active()?.className).toBe(row.className);
    expect(framed(row)).toBe(true);
  });

  it("Steam's own scroll stays out of the opening, and does its work again afterwards", () => {
    const { row } = pressRow(focused, "newest");
    expect(steamGlides).toBe(0);
    const words = row.querySelector<HTMLElement>(".bonsai-chat-turn-row-body")!;
    act(() => page.steamMove(words));
    expect(steamGlides).toBe(1);
  });

  it("a short answer asks for no more room than it has", () => {
    const { place } = pressRow(focused, "newest", QUESTION.bottom + 40);
    expect(PANE.dock - place().bottom).toBeGreaterThanOrEqual(40);
    expect(PANE.dock - place().bottom).toBeLessThan(60);
  });
});

it("a question opened by something else than A on its row does not pull the highlight over", () => {
  const draw = (open: string) => <MainTabChatTranscript {...chatProps({ onRetryLastResponse: () => {} }, TURNS, open)} />;
  const out = render(draw("older"), { container: page.host });
  const older = page.host.querySelector<HTMLElement>('.bonsai-chat-turn-row-header[data-bonsai-turn-id="older"]')!;
  act(() => page.steamMove(older));
  act(() => out.rerender(draw("newest")));
  act(() => void vi.advanceTimersByTime(1200));
  expect(page.ring()).toBe(older);
});

it("the last question of the chat, closed, keeps room for its frame above the bottom bar", () => {
  const css = buildQuestionBubbleSection().replace(/\/\*[\s\S]*?\*\//g, "");
  render(<MainTabChatTranscript {...chatProps({ onRetryLastResponse: () => {} }, TURNS, "older")} />, { container: page.host });
  page.host.classList.add("bonsai-scope");
  const rows = Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-chat-turn-row-header"));
  const room = Array.from(css.matchAll(/([^{}]+)\{\s*margin-bottom:\s*(\d+)px !important;\s*\}/g)).filter(([, s]) =>
    rows[rows.length - 1]!.matches(s!.trim()),
  );
  expect(room).toHaveLength(1);
  expect(Number(room[0]![2])).toBeGreaterThanOrEqual(18); // the bar's own fade
  expect(rows.slice(0, -1).some((r) => r.matches(room[0]![1]!.trim()))).toBe(false);
});

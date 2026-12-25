/**
 * Title: The place where you read is kept
 *
 * Purpose: Two ways to lose it on the Deck, in its 22-part answer. Up from the row at the bottom, the page dragged to the
 * middle: 2900 to 5949, the answer's end, 10 of 10 (workshop:test-evidence/plan114-B7-MENU-BACK.json). These tests press
 * Up as Steam does, on the real transcript at the Deck's sizes, and read what a person sees: which part has the
 * highlight and where it stands on the screen. And LB then RB: the answer is drawn anew, Steam rings the whole of it and
 * scrolls to its end, 5717 (read on the Deck on 24 December, 3 of 3). Here through the real shell's tab switch.
 *
 * Used for: answerReadingPlace.ts and its callers in chatTranscriptNavHelpers.ts, answerBubbleReturn.ts and
 * answerPartLeft.ts with their calls in useBonsaiPluginShell.ts.
 *
 * Does not: Know how far Steam glides after a landing. A glide is put in by hand where it matters.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { Button } from "@decky/ui";

import { dockChipsStop, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { steamScrollIntoView } from "../../../test-harness/deckAnswerWalk";
import { useDockClearanceOnFocus } from "../../../shared/dpad/useDockClearanceOnFocus";
import { drawLongAnswerChat, PANE_BOTTOM, PANE_TOP, PARTS, type LongAnswerOptions } from "../../../test-harness/longAnswerPanel";
import { useBonsaiPluginShell } from "../../plugin-shell/useBonsaiPluginShell";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const kit = transcriptPanelEachTest();
beforeEach(() => void vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

/** The bottom row's top edge on the outside monitor, and on the Deck's own screen. */
const [DOCK_TOP, SMALL_DOCK_TOP] = [655, 351];
const CHIPS = "suggestion chips";

/**
 * The highlight on the chips at the bottom, then the page dragged to `scrollTop` as by a finger. That is the only way
 * there: with the D-pad alone the way down to the bottom row ends at the answer's end (read on the Deck, 24 December).
 */
function readingAt(scrollTop: number, focused = true, options: LongAnswerOptions = {}) {
  const chat = drawLongAnswerChat(kit, { dockTop: DOCK_TOP, ...options });
  dockChipsStop(chat.page, chipRowExitUp);
  chat.walk.put(CHIPS);
  chat.pane.scrollTop = scrollTop;
  chat.page.setFocused(focused);
  const dockTop = options.dockTop ?? DOCK_TOP;
  const place = () => {
    const { top, bottom } = chat.page.ring()!.getBoundingClientRect();
    return { top, bottom, above: top - PANE_TOP, below: dockTop - bottom };
  };
  return { ...chat, place, partNumber: () => Number(/^Answer, part (\d+)$/.exec(chat.ring())?.[1] ?? NaN) };
}

/** A finger put on the page. */
const touch = (chat: { pane: HTMLElement }) => act(() => void chat.pane.dispatchEvent(new Event("pointerdown", { bubbles: true })));

describe.each([
  ["the page has the browser's focus", true],
  ["the page has lost the browser's focus", false],
])("Up from the bottom row in the middle of a long answer, %s", (_, focused) => {
  it.each([400, 1500, 2900, 3218, 4700])("page at %d: the words just above, in the middle of the screen", async (at) => {
    const chat = readingAt(at, focused);
    const wholeBefore = Array.from({ length: PARTS }, (_n, i) => i + 1).filter((n) => {
      const r = chat.part(n).getBoundingClientRect();
      return r.top >= PANE_TOP && r.bottom <= DOCK_TOP;
    });
    await chat.up();
    expect(chat.partNumber()).toBe(wholeBefore[wholeBefore.length - 1]);
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
    expect(Math.abs(chat.pane.scrollTop - at)).toBeLessThan(DOCK_TOP - PANE_TOP);
  });

  it("from the very top of the page: a part that was on screen, not the answer's end", async () => {
    const chat = readingAt(0, focused);
    await chat.up();
    expect(chat.partNumber()).toBe(1);
    expect(chat.pane.scrollTop).toBeLessThan(200);
  });

  it.each([2900, 3000, 3100])("on the Deck's own small screen, page at %d, no part whole: one that filled at least half of it", async (at) => {
    const chat = readingAt(at, focused, { dockTop: SMALL_DOCK_TOP });
    const before = Array.from({ length: PARTS }, (_n, i) => {
      const r = chat.part(i + 1).getBoundingClientRect();
      return Math.min(r.bottom, SMALL_DOCK_TOP) - Math.max(r.top, PANE_TOP);
    });
    await chat.up();
    expect(before[chat.partNumber() - 1]).toBeGreaterThanOrEqual((SMALL_DOCK_TOP - PANE_TOP) / 2 - 1);
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
  });

  it("a part taller than the screen shows its start", async () => {
    const heights = Array.from({ length: PARTS }, (_n, i) => (i === 9 ? 1100 : 245));
    const chat = readingAt(2700, focused, { partHeights: heights });
    await chat.up();
    expect(chat.partNumber()).toBe(10);
    expect(chat.place().top).toBeCloseTo(PANE_TOP, 0);
  });

  it.each([2900, 3218])("page at %d, Steam slides for a part outside its strip: the page moves once, straight to its place", async (at) => {
    const chat = readingAt(at, focused, { steamSlides: true });
    chat.moves.length = 0;
    await chat.up();
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(chat.moves).toEqual([chat.pane.scrollTop]);
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
  });

  it("the part grows a moment later, as when its cover opens: the page stays", async () => {
    const heights = Array.from({ length: PARTS }, () => 245);
    const chat = readingAt(2700, focused, { partHeights: heights });
    act(() => void chat.page.press("onMoveUp"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(200)));
    const placed = chat.pane.scrollTop;
    heights[chat.partNumber() - 1] = 400;
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(chat.pane.scrollTop).toBe(placed);
  });

  it("Steam glides the page after the press: the part is back in the middle", async () => {
    const chat = readingAt(2900, focused);
    act(() => void chat.page.press("onMoveUp"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(100)));
    chat.pane.scrollTop += 232;
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
  });

  it("Steam glides in small steps for a while, past the first look: the part is in the middle at the end", async () => {
    const chat = readingAt(2900, focused);
    act(() => void chat.page.press("onMoveUp"));
    for (let ms = 30; ms <= 210; ms += 30) {
      await act(async () => void (await vi.advanceTimersByTimeAsync(30)));
      chat.pane.scrollTop = 2781 + ms / 5;
    }
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
  });

  it("a finger drags the page right after the press: it stays where the finger put it", async () => {
    const chat = readingAt(2900, focused);
    act(() => void chat.page.press("onMoveUp"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(50)));
    touch(chat);
    chat.pane.scrollTop = 2500;
    await act(async () => void (await vi.advanceTimersByTimeAsync(1200)));
    expect(chat.pane.scrollTop).toBe(2500);
  });

  it("going on Up: part by part to the first one, none twice", async () => {
    const chat = readingAt(2900, focused);
    await chat.up();
    const trail = [chat.partNumber()];
    while (trail[trail.length - 1] !== 1 && trail.length < 30) {
      await chat.up();
      trail.push(chat.partNumber());
    }
    expect(trail).toEqual(Array.from({ length: trail[0]! }, (_n, i) => trail[0]! - i));
  });

  it("a quick Down in a tall part reads on, and the page is not pulled back", async () => {
    const heights = Array.from({ length: PARTS }, (_n, i) => (i === 9 ? 1100 : 245));
    const chat = readingAt(2700, focused, { partHeights: heights });
    act(() => void chat.page.press("onMoveUp"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(50)));
    const start = chat.pane.scrollTop;
    act(() => void chat.page.press("onMoveDown"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(1200)));
    expect(chat.partNumber()).toBe(10);
    expect(chat.pane.scrollTop).toBe(start + 80);
  });

  it("the answer's end on screen: the row under the answer, as before", async () => {
    const chat = readingAt(5949, focused);
    await chat.up();
    expect(chat.partNumber()).toBeNaN();
    expect(chat.ring()).not.toBe(CHIPS);
    expect(chat.pane.scrollTop).toBeGreaterThan(5900);
  });

  it("only a long question on screen, the answer still under it: the question, and the page stays", async () => {
    const chat = readingAt(0, focused, { answerTop: 700 });
    await chat.up();
    expect(chat.ring()).toBe("Your question");
    expect(chat.pane.scrollTop).toBe(0);
  });
});

/** What can stand at the chat's end, and the name of the stop Up meets there. */
const SUMMED_UP = {
  chatSumUp: { summary: { text: "You asked about the Scout." }, canSumUp: true, justSummedUp: true },
  transparencySnapshot: { route: "ollama", success: true, context_chips: [{ id: "kb", rank: 1, label: "KB", attached: true, body: { title: "t", paths: [], bullets: [] } }] },
} as unknown as Partial<MainTabChatTranscriptProps>;
/** A question of the plugin's own that waits for an answer from the person (ChatEndSlot.tsx). */
const CARD: Partial<MainTabChatTranscriptProps> = {
  chatEndCards: { heldQuestion: { element: <Button aria-label="Look at the log">Look at the log</Button> } },
};
const AT_THE_END: Array<[string, Partial<MainTabChatTranscriptProps>, RegExp]> = [
  ["the chat is summed up", SUMMED_UP, /^The chat is summed up/],
  ["a card that waits for an answer", CARD, /^Look at the log$/],
  ["the chat is summed up, and a waiting card under it", { ...SUMMED_UP, ...CARD }, /^Look at the log$/],
];

it("Steam refuses the highlight: the page is back where it was", async () => {
  const chat = readingAt(2900, false);
  for (let n = 1; n <= PARTS; n += 1) registerRowNav(chat.part(n), { current: { TakeFocus: () => false } });
  await chat.up();
  expect(chat.partNumber()).toBeNaN();
  expect(chat.pane.scrollTop).toBe(2900);
});

describe.each([
  ["the page has the browser's focus", true],
  ["the page has lost the browser's focus", false],
])("a note at the chat's end, %s", (_, focused) => {
  it.each(AT_THE_END)("%s: Up from the middle keeps the place, and goes on Up from there", async (_what, props) => {
    const chat = readingAt(2900, focused, { props });
    await chat.up();
    expect(chat.partNumber()).toBe(11);
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
    await chat.up();
    expect(chat.partNumber()).toBe(10);
  });

  it.each(AT_THE_END)("%s: with the chat's end on screen Up still reaches it first", async (_what, props, stop) => {
    const chat = readingAt(5949, focused, { props });
    await chat.up();
    expect(chat.ring()).toMatch(stop);
  });

  it.each(AT_THE_END)("%s: from the middle it is met again on the way Down, no stop twice", async (_what, props, stop) => {
    const chat = readingAt(5000, focused, { props });
    await chat.up();
    expect(chat.partNumber()).toBeGreaterThan(0);
    const trail = [chat.ring()];
    for (let i = 0; i < 40 && !stop.test(trail[trail.length - 1]!); i += 1) {
      const [ring, at] = [chat.page.ring(), chat.pane.scrollTop];
      await chat.down();
      if (chat.page.ring() !== ring) trail.push(chat.ring());
      else expect(chat.pane.scrollTop, `dead press on ${chat.ring()}`).toBeGreaterThan(at);
    }
    expect(trail[trail.length - 1], trail.join(" > ")).toMatch(stop);
    expect(new Set(trail).size, trail.join(" > ")).toBe(trail.length);
  });
});

describe.each([
  ["the page has the browser's focus", true],
  ["the page has lost the browser's focus", false],
])("LB and RB in the middle of a long answer, %s", (_, focused) => {
  /** The highlight on part `n`, its top `top` points down the pane, and the shell whose tabs LB and RB switch. */
  function onPart(n: number, top: number) {
    const chat = drawLongAnswerChat(kit, { dockTop: DOCK_TOP });
    const shell = renderHook(() => useBonsaiPluginShell({ getSessionSnapshot: () => ({}) as never }));
    chat.walk.put(`Answer, part ${n}`);
    chat.pane.scrollTop += chat.part(n).getBoundingClientRect().top - PANE_TOP - top;
    chat.page.setFocused(focused);
    const show = (tab: string) => act(() => shell.result.current.onTabsShowTab(tab));
    return {
      ...chat,
      show,
      away: async () => (show("search"), await chat.leaveMain()),
      back: async () => (show("main"), await chat.backOnMain()),
      stands: () => [chat.ring(), Math.round(chat.page.ring()!.getBoundingClientRect().top - PANE_TOP) || 0],
    };
  }

  it.each([[11, 116], [16, 300], [2, 0], [22, 200]])("part %d comes back with the highlight, at the same place", async (n, top) => {
    const chat = onPart(n, top);
    const before = chat.stands();
    const old = chat.part(n);
    await chat.away();
    await chat.back();
    expect(old.isConnected).toBe(false);
    expect(chat.stands()).toEqual(before);
  });

  it("five times in a row, also through two tabs", async () => {
    const chat = onPart(12, 116);
    const before = chat.stands();
    for (let i = 0; i < 5; i += 1) {
      await chat.away();
      if (i % 2) chat.show("ollama");
      await chat.back();
      expect(chat.stands()).toEqual(before);
    }
  });

  it("LB, RB, LB, RB faster than the highlight comes back: still the same place", async () => {
    const chat = onPart(12, 116);
    const before = chat.stands();
    await chat.away();
    chat.show("main");
    chat.drawMain();
    chat.show("search");
    await chat.leaveMain();
    await chat.back();
    expect(chat.stands()).toEqual(before);
  });

  it("LB while the page is still sliding, the highlight back on the part already: it ends where it began", async () => {
    const chat = onPart(12, 116);
    const before = chat.stands();
    await chat.away();
    chat.show("main");
    chat.drawMain();
    await act(async () => void (await vi.advanceTimersByTimeAsync(120)));
    expect(chat.ring()).toBe("Answer, part 12");
    chat.pane.scrollTop = 5717;
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(before);
  });

  it("Up or Down after the way back, then LB and RB at once: the new part, not the old one", async () => {
    const chat = onPart(12, 116);
    await chat.away();
    chat.show("main");
    chat.drawMain();
    await act(async () => void (await vi.advanceTimersByTimeAsync(120)));
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 13");
    const before = chat.stands();
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(before);
  });

  it("a finger drags the page right after the way back: it stays where the finger put it, and is left from there", async () => {
    const chat = onPart(12, 116);
    await chat.away();
    chat.show("main");
    chat.drawMain();
    await act(async () => void (await vi.advanceTimersByTimeAsync(120)));
    touch(chat);
    chat.pane.scrollTop -= 60;
    await act(async () => void (await vi.advanceTimersByTimeAsync(1200)));
    expect(chat.stands()).toEqual(["Answer, part 12", 176]);
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(["Answer, part 12", 176]);
  });

  it("a finger on the other tab does not lose the place", async () => {
    const chat = onPart(12, 116);
    const before = chat.stands();
    await chat.away();
    touch(chat);
    await chat.back();
    expect(chat.stands()).toEqual(before);
  });

  it("with the lift off the bottom row at work, which does move for the whole answer", async () => {
    const chat = onPart(12, 116);
    const before = chat.stands();
    const proto = (chat.page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype;
    proto.scrollIntoView = function (this: HTMLElement, arg) {
      steamScrollIntoView(chat.pane, this, PANE_BOTTOM)(arg);
    };
    renderHook(() => useDockClearanceOnFocus({ current: chat.pane }));
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(before);
  });

  it("then Down and Up go on from there", async () => {
    const chat = onPart(11, 116);
    await chat.away();
    await chat.back();
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 12");
    await chat.up();
    expect(chat.ring()).toBe("Answer, part 11");
  });

  it("the highlight on the bottom row when Main was left: a later ring round the answer is not moved", async () => {
    const chat = onPart(11, 116);
    dockChipsStop(chat.page, chipRowExitUp);
    chat.walk.put(CHIPS);
    await chat.away();
    await chat.back();
    expect(chat.ring()).toBe("the whole answer");
  });

  it("back on Main with the highlight elsewhere for a while: the old part is forgotten", async () => {
    const chat = onPart(11, 116);
    await chat.away();
    chat.show("main");
    await act(async () => void (await vi.advanceTimersByTimeAsync(1500)));
    await chat.backOnMain();
    expect(chat.ring()).toBe("the whole answer");
  });
});

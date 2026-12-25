/**
 * Title: The place where you read is kept
 *
 * Purpose: Two ways to lose it on the Deck, in its 22-part answer. Up from the row at the bottom, the page dragged to the
 * middle: 2900 to 5949, the answer's end, 10 of 10 (workshop:test-evidence/plan114-B7-MENU-BACK.json). These tests press
 * Up as Steam does, on the real transcript at the Deck's sizes, and read what a person sees: which part has the
 * highlight and where it stands on the screen.
 *
 * Used for: answerReadingPlace.ts and its callers in chatTranscriptNavHelpers.ts.
 *
 * Does not: Know how far Steam glides after a landing. A glide is put in by hand where it matters.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

import { dockChipsStop, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { drawLongAnswerChat, PANE_TOP, PARTS, type LongAnswerOptions } from "../../../test-harness/longAnswerPanel";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";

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

  it("Steam glides the page after the press: the part is back in the middle", async () => {
    const chat = readingAt(2900, focused);
    act(() => void chat.page.press("onMoveUp"));
    await act(async () => void (await vi.advanceTimersByTimeAsync(100)));
    chat.pane.scrollTop += 232;
    await act(async () => void (await vi.advanceTimersByTimeAsync(1000)));
    expect(Math.abs(chat.place().above - chat.place().below)).toBeLessThanOrEqual(2);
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

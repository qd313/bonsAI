/**
 * Title: What the row above the question box shows with the suggestions off, and that it never comes or goes
 * Purpose: Pin the maintainer's pick (board 22, tab 1, `b1-B`): with no suggestions the answer's Show details line
 *          keeps its place above the question box and nothing else fills it. An empty chat has no row at all; from
 *          the first question on the row is there and stays there while a person scrolls, so the dock never changes
 *          height. The first-time help button and the offer of a new screenshot are not suggestions and still show;
 *          an extra suggestion that the AI adds by itself goes too, and so does the blank kept for it.
 * Used for: MainTabPresetRow.tsx and MainTab.tsx (when a chat counts as empty), drawn as the real Main tab.
 * Does not: Press the D-pad (MainTabPresetRow.countWalk.test.tsx) or measure points on a real screen: what keeps the
 *           height here is that the line is drawn in the slot at a chip's height, seen or hidden.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent } from "@testing-library/react";

import {
  Harness, aboveTheChat, closeMain, nameOf, offerChip, openMain, press, questionBox, resetMain, ring, root, settle,
  suggestionChips, view, type Knobs,
} from "../../test-harness/freshScreenshotMain";
import { buildDetailsSlotSection } from "../answer/details/detailsSlotStyles";
import type { MainTabProps } from "../main-tab/MainTab";
import { PRESET_CHIP_HEIGHT_PX } from "./presetRowLayout";

vi.mock("@decky/ui", async () => (await import("../../test-harness/ringDeckyUi")).deckyUiWithRing());

beforeEach(resetMain);
afterEach(closeMain);

const AI_WORDS = "Try the flamethrower on the boss";
const row = () => root.querySelector<HTMLElement>(".bonsai-preset-row-host");
const line = () => root.querySelector<HTMLElement>(".bonsai-details-slot__line");
/** A chat with one finished answer, open. */
const CHAT: Partial<MainTabProps> = {
  askThreadCollapsed: [{ id: "t1", question: "How do I beat Soul Master?", answer: "Hit him from below." }],
  expandedTurnKey: "t1",
};
const off = (over: Partial<MainTabProps> = {}, knobs: Knobs = {}): Knobs => ({ allowed: false, ...knobs, over: { suggestionCount: 0, ...over } });
const redraw = (knobs: Knobs) => act(() => view.rerender(<Harness {...knobs} />));

describe("suggestions off, an empty chat", () => {
  it("has no row at all, and nothing of the slot", async () => {
    await openMain(off());
    expect(row()).toBeNull();
    expect(line()).toBeNull();
    expect(suggestionChips()).toBeNull();
  });

  it("the suggestions on, the same empty chat keeps its two, and one with a count of one", async () => {
    await openMain({ allowed: false, over: { suggestionCount: 2 } });
    expect(root.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(2);
    redraw({ allowed: false, over: { suggestionCount: 1 } });
    expect(root.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(1);
  });

  it("still shows the first-time help button", async () => {
    await openMain(off({}, { helpChip: true }));
    expect(row()?.textContent).toBe("How to use bonsAI");
  });

  it("still offers the screenshot just taken; attaching it leaves the ring on the question box and no row", async () => {
    await openMain(off({}, { allowed: true }));
    expect(offerChip()).not.toBeNull();
    press("onMoveUp");
    expect(nameOf(ring())).toBe("screenshot offer");
    await act(async () => void fireEvent.click(offerChip()!));
    await settle();
    expect(row()).toBeNull();
    expect(nameOf(ring())).toBe("question box");
  });

  it("another chat's question on its way does not bring the row here", async () => {
    await openMain(off({ isForeignPendingAsk: true }, { isAsking: true }));
    expect(row()).toBeNull();
  });

  it("Up from the question box is the stop above the chat", async () => {
    await openMain(off());
    expect(press("onMoveUp")).toBe(true);
    expect(aboveTheChat).toHaveLength(1);
  });
});

describe("a pair of buttons in place of the suggestions", () => {
  const pressed: string[] = [];
  const PAIR = {
    left: { label: "I beat Soul Master", onPress: () => void pressed.push("beat") },
    right: { label: "Still stuck", onPress: () => void pressed.push("stuck") },
  };
  const words = () => Array.from(row()?.querySelectorAll("button") ?? []).map((b) => b.getAttribute("aria-label") ?? b.textContent);
  const button = (label: string) => row()!.querySelector<HTMLElement>(`button[aria-label="${label}"]`)!;
  const withPair = (suggestionCount: 0 | 1 | 2, over: Partial<MainTabProps> = {}, knobs: Knobs = {}): Knobs => ({
    allowed: false, ...knobs, over: { ...CHAT, suggestionCount, suggestionPair: PAIR, ...over },
  });
  beforeEach(() => void (pressed.length = 0));

  it.each([0, 1, 2] as const)("shows both, and no suggestion, with a count of %i", async (count) => {
    await openMain(withPair(count));
    expect(words()).toEqual(["I beat Soul Master", "Still stuck"]);
    act(() => button("Still stuck").click());
    act(() => button("I beat Soul Master").click());
    expect(pressed).toEqual(["stuck", "beat"]);
  });

  it("gives way to the first-time help button and to the screenshot just taken", async () => {
    await openMain(withPair(0, {}, { helpChip: true }));
    expect(row()?.textContent).toBe("How to use bonsAI");
    redraw(withPair(0, {}, { allowed: true }));
    await settle();
    expect(offerChip()).not.toBeNull();
    expect(words()).toHaveLength(1);
  });

  it("waits while the ring is on a suggestion, and comes once it has left the row", async () => {
    await openMain(withPair(2, { suggestionPair: null }));
    press("onMoveUp");
    const chip = ring();
    redraw(withPair(2));
    expect(ring()).toBe(chip);
    expect(words()).not.toContain("Still stuck");
    act(() => questionBox().focus());
    await settle();
    expect(words()).toEqual(["I beat Soul Master", "Still stuck"]);
  });

  it.each([
    [0, "question box"],
    [2, "suggestion chips"],
  ] as const)("goes from under the ring with a count of %i: the ring moves on to the %s, never to nothing", async (count, to) => {
    await openMain(withPair(count));
    act(() => button("Still stuck").focus());
    redraw(withPair(count, { suggestionPair: null }));
    await settle();
    expect(nameOf(ring())).toBe(to);
  });

  it("leaves the ring alone when the press has already put it somewhere", async () => {
    await openMain(withPair(2));
    act(() => button("Still stuck").focus());
    redraw(withPair(2, { suggestionPair: null }));
    act(() => questionBox().focus());
    await settle();
    expect(nameOf(ring())).toBe("question box");
  });
});

describe("suggestions off, from the first question on", () => {
  it("the row's place is there while the question is asked, while it is answered and after, and holds no suggestion", async () => {
    await openMain(off());
    const ASKED = { askThreadDisplayQuestion: "How do I beat Soul Master?", expandedTurnKey: "live" as const };
    for (const knobs of [
      off(ASKED, { isAsking: true }),
      off({ ...ASKED, isStreamingPreview: true, streamDisplayText: "Hit him" }, { isAsking: true }),
      off(CHAT),
    ]) {
      redraw(knobs);
      expect(row()).not.toBeNull();
      expect(line(), "the line, seen or hidden, is what keeps the height").not.toBeNull();
      expect(suggestionChips()).toBeNull();
      expect(row()?.querySelector("button")).toBeNull();
    }
    expect(questionBox()).not.toBeNull();
  });

  it("the hidden line still takes a chip's height: it is hidden, never removed from the layout", () => {
    const css = buildDetailsSlotSection();
    expect(css).toMatch(new RegExp(`\\.bonsai-details-slot__line\\s*\\{[^}]*height: ${PRESET_CHIP_HEIGHT_PX}px`));
    expect(css).not.toMatch(/display: none/);
  });

  it("the AI's own extra suggestion does not show, nor the blank kept for the next one", async () => {
    await openMain({ allowed: false, aiChip: true, over: CHAT });
    expect(root.textContent).toContain(AI_WORDS);
    redraw(off(CHAT, { aiChip: true }));
    expect(root.textContent).not.toContain(AI_WORDS);
    /* With the suggestions on, the next question keeps a blank for it; off, it does not. */
    const blank = () => root.querySelector(".bonsai-preset-inject-placeholder");
    redraw({ allowed: false, aiChip: true, over: CHAT });
    redraw({ allowed: false, isAsking: true, over: CHAT });
    expect(blank()).not.toBeNull();
    redraw(off(CHAT, { isAsking: true }));
    expect(blank()).toBeNull();
  });
});

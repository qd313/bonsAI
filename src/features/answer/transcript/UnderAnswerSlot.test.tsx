/**
 * Title: The place for one row of buttons between an answer and "Was this helpful?"
 *
 * Purpose: Pin that the empty place changes nothing (no room, no stop), that a stand-in button in it is met once going
 * Down and once going Up, with the panel's page in the browser's focus and out of it, under Steam's scroll three ways,
 * that only the first row handed in is drawn, and that a press which takes the row away does not lose the highlight.
 *
 * Used for: UnderAnswerSlot.tsx, buildReplyActionsElement.tsx, buildAnswerBubbleElement.tsx, liveTurnFocusGraph.ts,
 * replyStopRegistry.ts, MainTabChatTranscript.tsx.
 *
 * Does not: Decide what stands in the place (plan 117's "Show the rest" and "Tell me more"), or measure real pixels.
 */
import { act } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import type { UnderAnswerRow } from "./UnderAnswerSlot";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();

const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body")) return "question";
  if (el.matches(".bonsai-strategy-branch-btn")) return el.textContent;
  return null;
};
const row = (...labels: string[]): UnderAnswerRow => ({ buttons: labels.map((label) => ({ label, onPress: () => {} })) });
const REST = "Stand-in rest";
const STEPS = "Stand-in steps";
const HELPFUL = "Mark reply helpful";
const RATABLE: Partial<MainTabChatTranscriptProps> = { liveReplyFeedbackRating: null };
const CHOICES: Partial<MainTabChatTranscriptProps> = {
  strategyGuideBranches: { question: "Where?", options: [{ id: "a", label: "Gate" }, { id: "b", label: "Boss" }] } as MainTabChatTranscriptProps["strategyGuideBranches"],
  onStrategyBranchPick: () => {},
};
const CHECKLIST: Partial<MainTabChatTranscriptProps> = {
  strategyChecklist: { title: "The way", items: [{ id: "s1", label: "Step one" }, { id: "s2", label: "Step two" }], checkedIds: [], revealedIds: ["s1", "s2"] },
  onStrategyChecklistToggle: () => {},
};
const LIVE: Partial<MainTabChatTranscriptProps> = {
  ...RATABLE, askThreadCollapsed: [], expandedTurnKey: "live", ollamaResponse: "Run on the gel.", askThreadDisplayQuestion: "live one",
};

let set: (over: Partial<MainTabChatTranscriptProps>) => void = () => {};
function draw(over: Partial<MainTabChatTranscriptProps>) {
  function Screen() {
    const [now, setNow] = useState(over);
    set = (o) => act(() => setNow((was) => ({ ...was, ...o })));
    return <MainTabChatTranscript {...chatProps({}, [turn("a", "question a")], "a")} {...now} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
const filled = (over: Partial<MainTabChatTranscriptProps>, ...labels: string[]) =>
  draw({ ...over, underAnswerRows: () => [row(...labels)] });

describe("with nothing in it", () => {
  it.each([["no rows at all", undefined], ["an empty list", () => []], ["only empty entries", () => [null, undefined, row()]]] as const)(
    "%s: the chat is drawn exactly as before",
    (_l, underAnswerRows) => {
      draw(RATABLE);
      const before = page().host.querySelector(".bonsai-chat-transcript")!.innerHTML;
      set({ underAnswerRows });
      expect(page().host.querySelector(".bonsai-chat-transcript")!.innerHTML).toBe(before);
      expect(page().host.querySelector(".bonsai-chat-under-answer")).toBeNull();
    },
  );
});

/* The answer's shape, the stop right above the row, and the one right under it. */
const SHAPES: Array<[string, Partial<MainTabChatTranscriptProps>, string | RegExp, string]> = [
  ["a finished answer", RATABLE, /^section/, HELPFUL],
  ["an answer rated Helpful", { liveReplyFeedbackRating: "up" }, /^section/, "Suggest as a tip"],
  ["an answer rated Not really", { liveReplyFeedbackRating: "down" }, /^section/, "Bad info"],
  ["choice buttons", { ...RATABLE, ...CHOICES }, "B. Boss", HELPFUL],
  ["a checklist", { ...RATABLE, ...CHECKLIST }, /Step two/, HELPFUL],
  ["choices and a checklist", { ...RATABLE, ...CHOICES, ...CHECKLIST }, /Step two/, HELPFUL],
  ["a stopped answer", { lastExchange: null, askStopped: true }, /^section/, "Show details"],
  ["a live answer not saved yet", LIVE, /^section/, HELPFUL],
  ["a stopped answer with no details, the row its lowest stop", { ...LIVE, askStopped: true, lastExchange: null, transparencySnapshot: null, onRetryLastResponse: () => {} }, /^section/, "suggestion chips"],
  ["an older saved answer with no rating and no details, the row its lowest stop", { lastExchange: null, transparencySnapshot: null, askThreadCollapsed: [{ ...turn("a", "question a"), transparency: undefined }] }, /^section/, "suggestion chips"],
];

describe.each(SHAPES)("the walk under %s", (_label, over, above, under) => {
  describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
    it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet the button once, in its place", async (rule) => {
      const s = filled(over, REST);
      const { onScreen } = glideEveryPress(page(), rule);
      s.put("section 0");
      page().setFocused(focused);
      const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
      const up = await walkOnScreen(page(), s, "onMoveUp", "section 0", onScreen);
      expect(down.at(-1)).toBe(BOX);
      expect(up.at(-1)).toBe("section 0");
      for (const trail of [down, up]) expect(trail.filter((n) => n === REST), trail.join(" > ")).toHaveLength(1);
      expect(down[down.indexOf(REST) - 1], down.join(" > ")).toMatch(above);
      expect(down[down.indexOf(REST) + 1], down.join(" > ")).toBe(under);
      expect(up[up.indexOf(REST) + 1], up.join(" > ")).toMatch(above);
    });
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("the ways in and along, %s", (_f, focused) => {
  it("Down from Copy lands on the row", async () => {
    const s = filled(RATABLE, REST);
    s.put("Copy reply text");
    page().setFocused(focused);
    expect(await s.press("onMoveDown")).toBe("claimed");
    expect(s.nameOf(page().ring())).toBe(REST);
  });

  it("Up from Helpful lands on the row's first button, whichever was used last", async () => {
    const s = filled(RATABLE, REST, STEPS);
    s.put(STEPS);
    s.put(HELPFUL);
    page().setFocused(focused);
    await s.press("onMoveUp");
    expect(s.nameOf(page().ring())).toBe(REST);
  });

  it("Right and Left step between two buttons and hold at the ends", async () => {
    resetLeftEdgeForTests();
    const s = filled(RATABLE, REST, STEPS);
    s.put(REST);
    page().setFocused(focused);
    const step = async (key: "onMoveLeft" | "onMoveRight") => [await s.press(key), s.nameOf(page().ring())];
    expect(await step("onMoveRight")).toEqual(["claimed", STEPS]);
    expect(await step("onMoveRight")).toEqual(["claimed", STEPS]);
    expect(await step("onMoveLeft")).toEqual(["claimed", REST]);
    expect(await step("onMoveLeft")).toEqual(["claimed", REST]);
  });

  it("lets the third Left in a row out to Steam's menu, from the first button", () => {
    resetLeftEdgeForTests();
    const s = filled(RATABLE, REST, STEPS);
    s.put(REST);
    page().setFocused(focused);
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it("Down and Up from the second button leave the row", async () => {
    const s = filled(RATABLE, REST, STEPS);
    s.put(STEPS);
    page().setFocused(focused);
    await s.press("onMoveDown");
    expect(s.nameOf(page().ring())).toBe(HELPFUL);
    s.put(STEPS);
    await s.press("onMoveUp");
    expect(s.nameOf(page().ring())).toMatch(/^section/);
  });
});

describe("what stands in it", () => {
  it("draws only the first row handed in that has a button, and a press runs that button", () => {
    const pressed = vi.fn();
    draw({ ...RATABLE, underAnswerRows: () => [null, row(), { buttons: [{ label: REST, onPress: pressed }] }, row(STEPS)] });
    const drawn = page().host.querySelectorAll<HTMLElement>(".bonsai-chat-under-answer button");
    expect([...drawn].map((b) => b.textContent)).toEqual([REST]);
    act(() => drawn[0]!.click());
    expect(pressed).toHaveBeenCalledTimes(1);
  });

  it("is asked for by the open turn's own key", () => {
    const rows = vi.fn((key: string) => [row(`for ${key}`)]);
    draw({ ...RATABLE, askThreadCollapsed: [turn("a", "question a"), turn("b", "question b")], underAnswerRows: rows });
    expect(page().host.querySelector(".bonsai-chat-under-answer")!.textContent).toBe("for a");
    expect(rows.mock.calls.every(([key]) => key === "a")).toBe(true);
  });

  it("keeps the very same button, highlight and all, when only its words change", () => {
    const s = filled(RATABLE, REST);
    s.put(REST);
    const was = page().ring();
    set({ underAnswerRows: () => [row("Writing")] });
    expect(page().ring()).toBe(was);
    expect(was!.textContent).toBe("Writing");
  });

  it.each([true, false])("hands the highlight down when the row goes away under it (page focus %s)", async (focused) => {
    const s = filled(RATABLE, REST);
    s.put(REST);
    page().setFocused(focused);
    vi.useFakeTimers();
    try {
      set({ underAnswerRows: undefined });
      await act(async () => void vi.advanceTimersByTime(300));
      expect(s.nameOf(page().ring())).toBe(HELPFUL);
    } finally {
      vi.useRealTimers();
    }
  });
});

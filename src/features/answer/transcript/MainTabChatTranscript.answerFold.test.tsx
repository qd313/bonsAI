/**
 * Title: A long answer folds to its start and "Show the rest"
 *
 * Purpose: Pin what a person sees and presses. A finished answer taller than its room shows its start, the plugin's own
 * lines and "Show the rest". One press brings the rest and puts the highlight on it. It never folds under a reader, and
 * folding never moves what the person is looking at. Drawn through the real transcript, on a page laid out by its words.
 *
 * Used for: src/features/answer/fold/, and its ways in from answerBubbleNavigation.ts and ChatTranscriptHintRows.tsx.
 *
 * Does not: Say where an answer is cut (whereAnswerFolds.test.ts), or measure real pixels.
 */
import { Button } from "@decky/ui";
import { act } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { DOCK_TOP, PANE_TOP, drawFoldingChat } from "../../../test-harness/foldedAnswerPanel";
import { QUESTION_BOX, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { forgetAnswerPartLeft, rememberAnswerPartLeft } from "../../../shared/dpad/answerPartLeft";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const kit = transcriptPanelEachTest();
beforeEach(() => void vi.useFakeTimers());
afterEach(() => {
  forgetAnswerPartLeft();
  vi.useRealTimers();
});

const START = "Hit Soul Master from below while he makes orbs. " + "Stand right beside him when he throws one orb. ".repeat(6).trim();
const paragraph = (name: string) => `${name}: ` + "he teleports between every attack, so watch where he appears. ".repeat(5).trim();
const REST = ["First", "Second", "Third", "Fourth", "Last"].map(paragraph).join("\n\n");
const LONG = `${START}\n\n${REST}`;
const SAFETY = "—\n**bonsAI safety check:** this reply describes deleting save data. Back up the folder before deleting anything.";
const COVER = "```bonsai-spoiler\nHe comes back through the roof.\n```";
const MORE = "Show the rest ▸";
const LESS = "Show less ▾";
const HELPFUL = "Mark reply helpful";

/* What is remembered goes by the answer's key, so each test has its own. */
let id = "";
let count = 0;
beforeEach(() => (id = `turn-${(count += 1)}`));

type Props = Partial<MainTabChatTranscriptProps>;
/** A saved answer, open on the screen. */
const saved = (answer: string, over: Props = {}, rule?: SteamScrollRule, above = 0) =>
  drawFoldingChat(kit, chatProps({ liveReplyFeedbackRating: null, ...over }, [{ ...turn(id, "how do I beat him"), answer }], id), { rule, above });

const LIVE: Props = { askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: "how do I beat him", liveReplyFeedbackRating: null };
/** The answer still being written, all its words there, the page following its end. */
async function writing(answer = LONG, above = 0) {
  const chat = await drawFoldingChat(kit, chatProps({ ...LIVE, isAsking: true, isStreamingPreview: true, streamDisplayText: answer, lastExchange: null }, [], "live"), { above });
  chat.pane.scrollTop = 9999;
  chat.moves.length = 0;
  return {
    ...chat,
    finish: () =>
      chat.show({ isAsking: false, isStreamingPreview: false, streamDisplayText: "", ollamaResponse: answer, lastExchange: { question: "q", answer } as Props["lastExchange"] }),
  };
}

type Chat = Awaited<ReturnType<typeof drawFoldingChat>>;
const words = (chat: Chat) => chat.answer().textContent ?? "";
const folded = (chat: Chat) => words(chat).includes(MORE) && !words(chat).includes("Last:");

describe("a saved answer that is opened", () => {
  it("shows its start and the button, from the first moment, the page not moved", async () => {
    const chat = await saved(LONG);
    expect(chat.atFirst).toBe(START + MORE);
    expect(words(chat)).toBe(START + MORE);
    expect(chat.moves).toEqual([]);
  });

  it("is folded in its first frame when the chat is switched with the page far down", async () => {
    const chat = await saved(LONG, {}, undefined, 800);
    chat.walk.put(MORE);
    await chat.pressA();
    chat.pane.scrollTop = 900;
    const other = `${id}-other`;
    /* Whole, this answer would begin over the screen and end under it. */
    chat.show({ askThreadCollapsed: [{ ...turn(other, "q"), answer: LONG }], expandedTurnKey: other });
    expect(folded(chat)).toBe(true);
  });

  it("comes back with one press, the highlight on the first new words, and folds again with the next", async () => {
    const chat = await saved(LONG);
    chat.walk.put(MORE);
    const top = chat.topOf(chat.answer());
    await chat.pressA();
    expect(words(chat).startsWith(START)).toBe(true);
    expect(words(chat).endsWith(LESS)).toBe(true);
    for (const name of ["First:", "Third:", "Last:"]) expect(words(chat)).toContain(name);
    expect(chat.ring()).toBe("part 1");
    expect(chat.page.ring()!.textContent).toMatch(/^First:/);
    expect(chat.page.active()).toBe(chat.page.ring());
    expect(chat.page.ring()!.getBoundingClientRect().top).toBeGreaterThanOrEqual(PANE_TOP);
    expect(top).toBeGreaterThanOrEqual(PANE_TOP);

    chat.walk.put(LESS);
    chat.pane.scrollTop = 9999;
    const button = chat.page.ring()!;
    const at = button.getBoundingClientRect().top;
    await chat.pressA();
    expect(folded(chat)).toBe(true);
    expect(chat.page.ring()).toBe(button);
    const now = button.getBoundingClientRect();
    expect(now.top >= PANE_TOP && now.bottom <= DOCK_TOP, `${at} -> ${now.top}`).toBe(true);
  });

  it("reaches the new words also when they can take the highlight only a moment later, the page's focus gone", async () => {
    const chat = await saved(LONG);
    chat.walk.put(MORE);
    chat.page.setFocused(false);
    /* Steam does not bring its ring to a part it has been given this instant. */
    const ready = Date.now() + 100;
    const transferTo = chat.page.transferTo;
    chat.page.transferTo = (el) => (Date.now() < ready ? el.focus() : transferTo(el));
    await chat.pressA();
    expect(chat.ring()).toBe(LESS);
    await chat.later(300);
    expect(chat.ring()).toBe("part 1");
    const at = chat.moves.length;
    await chat.later(3000);
    expect(chat.ring()).toBe("part 1");
    expect(chat.moves).toHaveLength(at);
  });

  it.each([["with the page's focus", true], ["with the page's focus gone", false]])(
    "takes the highlight out of the rest when a finger presses Show less, the button still under the finger, %s",
    async (_f, focused) => {
      const chat = await saved(LONG, {}, undefined, 900);
      chat.walk.put(MORE);
      await chat.pressA();
      chat.walk.put("part 3");
      chat.page.setFocused(focused);
      chat.pane.scrollTop = 9999;
      const less = chat.walk.byName(LESS);
      const at = chat.topOf(less);
      act(() => less.click());
      await chat.later(300);
      expect(folded(chat)).toBe(true);
      expect(chat.ring()).toBe(MORE);
      expect(Math.abs(chat.topOf(chat.page.ring()!) - at)).toBeLessThanOrEqual(1);
    },
  );

  it("keeps the plugin's safety line in sight, folded and open, and takes it all along with Copy", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const chat = await saved(`${LONG}\n\n${SAFETY}`);
    expect(folded(chat)).toBe(true);
    expect(words(chat)).toContain("bonsAI safety check:");
    chat.walk.byName("Copy reply text").click();
    await chat.later(20);
    expect(writeText.mock.calls[0]?.[0]).toContain("Last:");
    chat.walk.put(MORE);
    await chat.pressA();
    expect(words(chat).split("bonsAI safety check:")).toHaveLength(2);
  });

  it("leaves an answer that fits its room alone", async () => {
    const chat = await saved(`${START}\n\nWhen he gasps, he is dazed.`);
    await chat.later(3000);
    expect(words(chat)).not.toContain(MORE);
  });

  it("goes on with a list's numbers when it is cut between two items", async () => {
    const chat = await saved(`He has many moves.\n\n${["First", "Second", "Last"].map((n) => `1. ${paragraph(n)}`).join("\n")}`);
    expect(folded(chat)).toBe(true);
    expect(words(chat)).not.toContain("Second:");
    chat.walk.put(MORE);
    await chat.pressA();
    expect([...chat.answer().querySelectorAll("ol")].map((ol) => ol.start)).toEqual([1, 2]);
  });

  it("does not fold the choices and the steps under it", async () => {
    const chat = await saved(LONG, {
      strategyGuideBranches: { question: "Where?", options: [{ id: "a", label: "Gate" }, { id: "b", label: "Boss" }] } as Props["strategyGuideBranches"],
      onStrategyBranchPick: () => {},
      strategyChecklist: { title: "The way", items: [{ id: "s1", label: "Step one" }, { id: "s2", label: "Step two" }], checkedIds: [], revealedIds: ["s1", "s2"] },
      onStrategyChecklistToggle: () => {},
    });
    expect(folded(chat)).toBe(true);
    for (const kept of ["A. Gate", "B. Boss", "Step one", "Step two"]) expect(chat.pane.textContent).toContain(kept);
  });

  it("keeps a cover shut, also one the person had opened before it folded", async () => {
    const chat = await saved(`${START}\n\n${COVER}\n\n${REST}`);
    expect(words(chat)).not.toContain("roof");
    chat.walk.put(MORE);
    await chat.pressA();
    expect(chat.ring()).toBe("cover");
    expect(words(chat)).not.toContain("roof");
    chat.answer().querySelector<HTMLElement>(".bonsai-spoiler-reveal-target button")?.click();
    await chat.later(20);
    expect(words(chat)).toContain("roof");
    chat.walk.put(LESS);
    await chat.pressA();
    await chat.pressA();
    expect(words(chat)).not.toContain("roof");
  });

  it.each([["opened", true], ["folded", false]])("is still %s after another tab was on the screen", async (_s, open) => {
    const chat = await saved(LONG);
    if (open) {
      chat.walk.put(MORE);
      await chat.pressA();
    }
    chat.show(null);
    chat.show({});
    await chat.later(3000);
    expect(folded(chat)).toBe(!open);
  });

  it("comes back whole from another tab when the person was reading in it", async () => {
    rememberAnswerPartLeft({ via: "tab", answerKey: id, stop: document.body, index: 2, top: 60, returning: false });
    const chat = await saved(LONG);
    expect(chat.atFirst).toContain("Last:");
    expect(chat.atFirst).not.toContain(MORE);
  });
});

describe("an answer that has just been written", () => {
  /* Somebody reads along with the highlight in the question box: the page follows, and no press says "I am done". */
  it("stays whole until the person presses something, then folds after a second", async () => {
    const chat = await writing();
    chat.walk.put(QUESTION_BOX);
    await chat.later(3000);
    expect(words(chat)).toContain("Last:");
    chat.finish();
    await chat.later(10_000);
    expect(words(chat)).not.toContain(MORE);
    expect(chat.topOf(chat.answer())).toBeLessThan(PANE_TOP);
    await chat.go("onMoveUp");
    expect(chat.ring()).toBe("suggestion chips");
    await chat.later(900);
    expect(words(chat)).not.toContain(MORE);
    chat.moves.length = 0;
    await chat.later(200);
    expect(folded(chat)).toBe(true);
    expect(chat.topOf(chat.answer())).toBe(PANE_TOP + 8);
    expect(chat.moves).toHaveLength(1);
    await chat.later(3000);
    expect(chat.moves).toHaveLength(1);
  });

  it("stays whole when the panel was closed and opened, and bonsAI has put the highlight on the question box", async () => {
    const chat = await writing();
    chat.walk.put("part 2");
    chat.finish();
    await chat.later(2000);
    /* B closes the panel: the last press heard, and the count it began ends with the panel. */
    chat.pressY();
    chat.page.doc.dispatchEvent(new Event("visibilitychange"));
    chat.walk.put(QUESTION_BOX);
    chat.moves.length = 0;
    await chat.later(10_000);
    expect(words(chat)).not.toContain(MORE);
    expect(chat.moves).toEqual([]);
    await chat.go("onMoveUp");
    await chat.later(1100);
    expect(folded(chat)).toBe(true);
  });

  it.each([
    ["the page moved", (chat: Chat) => void (chat.pane.scrollTop -= 6)],
    ["a finger down", (chat: Chat) => void chat.answer().dispatchEvent(new Event("pointerdown", { bubbles: true }))],
  ])("starts the second over with %s, and never starts one by it", async (_what, happens) => {
    const chat = await writing();
    chat.walk.put(QUESTION_BOX);
    chat.finish();
    await chat.later(2000);
    happens(chat);
    await chat.later(3000);
    expect(words(chat)).not.toContain(MORE);
    chat.pressY();
    await chat.later(900);
    happens(chat);
    await chat.later(900);
    expect(words(chat)).not.toContain(MORE);
    await chat.later(200);
    expect(folded(chat)).toBe(true);
  });

  it("leaves a short answer alone that ends while another Quick Access tab is open", async () => {
    const short = `${START}\n\nWhen he gasps, he is dazed.`;
    const chat = await writing(short);
    chat.walk.put(QUESTION_BOX);
    chat.pressY();
    chat.finish();
    chat.pressY();
    chat.otherTab(true);
    await chat.later(3000);
    chat.show({ askThreadCollapsed: [{ ...turn(id, "q"), answer: short }, { ...turn(`${id}-b`, "q"), answer: short }], expandedTurnKey: `${id}-b`, askThreadDisplayQuestion: "", ollamaResponse: "" });
    chat.otherTab(false);
    await chat.later(1000);
    expect(words(chat)).not.toContain(MORE);
  });

  it("still folds when the chat's reload comes within the second after the press", async () => {
    const chat = await writing();
    chat.walk.put(QUESTION_BOX);
    chat.finish();
    chat.pressY();
    await chat.later(500);
    chat.show({ askThreadCollapsed: [{ ...turn(id, "how do I beat him"), answer: LONG }], expandedTurnKey: id, askThreadDisplayQuestion: "", ollamaResponse: "" });
    await chat.later(600);
    expect(folded(chat)).toBe(true);
  });

  it("does not fold while the highlight is in it", async () => {
    const chat = await writing();
    chat.walk.put("part 1");
    chat.finish();
    chat.pressY();
    await chat.later(10_000);
    expect(words(chat)).not.toContain(MORE);
    chat.walk.put("Copy reply text");
    chat.pressY();
    await chat.later(10_000);
    expect(words(chat)).not.toContain(MORE);
  });

  it.each([["with the page's focus", true], ["with the page's focus gone", false]])(
    "folds after the highlight has left it at the top, the answer's top moved 0, %s",
    async (_f, focused) => {
      /* So little stays that the whole chat fits then: without a floor the browser would pull the page back. */
      const chat = await writing(`He has many moves.\n\n- ${paragraph("Last")} ${paragraph("More")} ${paragraph("Even more")}`);
      chat.pane.scrollTop = 0;
      chat.walk.put("part 0");
      chat.finish();
      chat.page.setFocused(focused);
      await chat.later(2000);
      chat.pane.scrollTop = 20;
      const top = chat.topOf(chat.answer());
      chat.moves.length = 0;
      await chat.go("onMoveUp");
      expect(chat.ring()).toBe("question");
      await chat.later(500);
      expect(words(chat)).not.toContain(MORE);
      await chat.later(600);
      expect(folded(chat)).toBe(true);
      expect(chat.topOf(chat.answer())).toBe(top);
      expect(chat.moves).toEqual([]);
    },
  );

  it.each([
    ["with the page's focus", true, 0],
    ["with the page's focus gone", false, 0],
    ["the page not at its end", true, 40],
  ])(
    "folds after the highlight has left it at its end, the row under it moved 0, %s",
    async (_f, focused, more) => {
      const chat = await writing(LONG, 900);
      chat.walk.put("part 2");
      chat.finish();
      await chat.later(2000);
      chat.pane.scrollTop = 9999;
      chat.page.setFocused(focused);
      await chat.go("onMoveDown");
      expect(chat.ring()).toBe(HELPFUL);
      chat.pane.scrollTop -= more;
      const at = chat.page.ring()!.getBoundingClientRect().top;
      chat.moves.length = 0;
      await chat.later(1100);
      expect(folded(chat)).toBe(true);
      expect(Math.abs(chat.page.ring()!.getBoundingClientRect().top - at)).toBeLessThanOrEqual(1);
      expect(chat.moves.length).toBeLessThanOrEqual(1);
    },
  );

  it.each([["the card at the chat's end", 0], ["the same, the page not at its end", 30]])("keeps %s still while the highlight is on it", async (_l, more) => {
    const chat = await writing(LONG, 900);
    chat.finish();
    chat.show({ chatEndCards: { heldQuestion: { element: <Button>Not now</Button> } } });
    await chat.later(2000);
    chat.walk.put("Not now");
    chat.pane.scrollTop = 9999;
    chat.pane.scrollTop -= more;
    const at = chat.topOf(chat.page.ring()!);
    expect(at).toBeGreaterThan(PANE_TOP);
    chat.pressY();
    await chat.later(1100);
    expect(folded(chat)).toBe(true);
    expect(Math.abs(chat.topOf(chat.page.ring()!) - at)).toBeLessThanOrEqual(1);
  });

  it("does not fold while a place in it is kept for the way back, or while the page stands in its middle", async () => {
    const chat = await writing();
    chat.walk.put("part 2");
    chat.finish();
    rememberAnswerPartLeft({ via: "menu", answerKey: "live", stop: chat.page.ring()!, index: 2, top: 60, returning: false });
    chat.walk.put("suggestion chips");
    chat.pane.scrollTop = 9999;
    chat.pressY();
    await chat.later(3000);
    expect(words(chat)).not.toContain(MORE);
    forgetAnswerPartLeft();
    chat.pane.scrollTop = 200;
    chat.pressY();
    await chat.later(3000);
    expect(words(chat)).not.toContain(MORE);
    chat.pane.scrollTop = 0;
    chat.pressY();
    await chat.later(1100);
    expect(folded(chat)).toBe(true);
  });

  it("stays as it was when the chat's reload makes it the saved answer, and the next answer starts whole", async () => {
    const chat = await writing();
    chat.walk.put(QUESTION_BOX);
    chat.finish();
    chat.pressY();
    await chat.later(1100);
    chat.walk.put(MORE);
    await chat.pressA();
    chat.show({ askThreadCollapsed: [{ ...turn(id, "how do I beat him"), answer: LONG }], expandedTurnKey: id, askThreadDisplayQuestion: "", ollamaResponse: "" });
    await chat.later(3000);
    expect(words(chat)).toContain(LESS);
    chat.show({ ...LIVE, isAsking: true, isStreamingPreview: true, streamDisplayText: LONG, lastExchange: null });
    expect(words(chat)).toContain("Last:");
    expect(words(chat)).not.toContain(LESS);
  });
});

/* What the answer is, and whether its rest was brought back. */
const WALKS: Array<[string, string, boolean]> = [
  ["folded", LONG, false],
  ["open", LONG, true],
  ["open, with a cover first in the rest", `${START}\n\n${COVER}\n\n${REST}`, true],
];

describe.each(WALKS)("the walk through an answer that is %s", (_label, answer, open) => {
  describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
    it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet every stop once, the button in its place", async (rule) => {
      const chat = await saved(answer, {}, rule);
      if (open) {
        chat.walk.put(MORE);
        await chat.pressA();
      }
      const button = open ? LESS : MORE;
      chat.walk.put("part 0");
      chat.pane.scrollTop = 0;
      chat.page.setFocused(focused);
      const seen = async (key: "onMoveDown" | "onMoveUp", until: string) => {
        const trail = [chat.ring()];
        for (let i = 0; i < 60 && trail[trail.length - 1] !== until; i += 1) {
          await chat.go(key);
          if (chat.ring() === trail[trail.length - 1]) continue; // a part taller than the screen is read by scrolling
          expect(trail, `${chat.ring()} twice: ${trail.join(" > ")}`).not.toContain(chat.ring());
          trail.push(chat.ring());
        }
        return trail;
      };
      const down = await seen("onMoveDown", QUESTION_BOX);
      const up = await seen("onMoveUp", "question");
      expect(down.at(-1), down.join(" > ")).toBe(QUESTION_BOX);
      expect(up.at(-1), up.join(" > ")).toBe("question");
      const parts = chat.walk.stops().map(chat.walk.nameOf).filter((n) => n.startsWith("part"));
      expect(down[down.indexOf(button) + 1], down.join(" > ")).toBe(HELPFUL);
      expect(down[down.indexOf(button) - 1], down.join(" > ")).toBe(parts[parts.length - 1]);
      expect(up[up.indexOf(button) + 1], up.join(" > ")).toBe(parts[parts.length - 1]);
      expect(up[up.indexOf(button) - 1], up.join(" > ")).toBe(HELPFUL);
    });
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("the other ways onto and off the button, %s", (_f, focused) => {
  it("from Copy, the choices, and the row at the bottom when nothing stands between", async () => {
    const chat = await saved(LONG, {
      lastExchange: null,
      transparencySnapshot: null,
      strategyGuideBranches: { question: "Where?", options: [{ id: "a", label: "Gate" }, { id: "b", label: "Boss" }] } as Props["strategyGuideBranches"],
      onStrategyBranchPick: () => {},
    });
    chat.page.setFocused(focused);
    for (const [from, key] of [["Copy reply text", "onMoveLeft"], ["Copy reply text", "onMoveUp"], ["A. Gate", "onMoveUp"]] as const) {
      chat.walk.put(from);
      expect(await chat.walk.press(key), from).toBe("claimed");
      expect(chat.ring(), from).toBe(MORE);
    }
    await chat.walk.press("onMoveRight");
    expect(chat.ring()).toBe("Copy reply text");
    chat.walk.put(MORE);
    await chat.go("onMoveDown");
    expect(chat.ring()).toBe("A. Gate");

    chat.show({ strategyGuideBranches: null, askThreadCollapsed: [{ ...turn(id, "q"), answer: LONG, transparency: null }] });
    chat.walk.put("suggestion chips");
    await chat.go("onMoveUp");
    expect(chat.ring()).toBe(MORE);
  });
});

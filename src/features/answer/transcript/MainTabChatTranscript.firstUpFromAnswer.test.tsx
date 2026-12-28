/**
 * Title: The first Up off the top of a freshly drawn answer lands on the question, never on Retry
 * Purpose: Pin roadmap bug "The first Up from the top of an answer lands on Retry instead of the question",
 *          read 2 of 2 on the Deck with the chat just drawn and right 6 of 6 once the question had been
 *          visited (workshop:test-evidence/plan113-B1-UP-RETRY.json). An A on Retry asks the question again.
 * Used for: answerBubbleNavigation.ts, questionTextStop.ts and buildTurnHeaderElement.tsx together, on the real
 *           transcript in the panel's page (transcriptPanelWalk.tsx).
 * Solves: The shared walk's stand-in for Steam steps to the neighbouring stop, which is the question's text, so
 *         it is green with the bug there. Here `steamPress` plays Steam's own part: a press no handler claims
 *         enters a question's row on the stop that row last held, and on its FIRST control (Retry) when the
 *         row was never visited.
 * Does not: Measure pixels. The long answer's walk runs under Steam's three scroll rules on scaled boxes.
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { MoveKey } from "../../../test-harness/lostFocusPanel";
import { WALK_RULES, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { glideEveryPress, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { handleAnswerBubbleMoveUp } from "../bubble/answerBubbleNavigation";
import { registerQuestionText } from "./questionTextStop";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

const RETRY = "Retry same prompt";
const TEXT = "Your question";
const ROW = ".bonsai-chat-turn-row-header--with-retry";
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-reasoning-fold, .bonsai-chat-summary-note, .bonsai-notes-line, .bonsai-spoiler-reveal-target";
const SHORT = "Start with the shield.\n\nThen learn to parry.";
const LONG = Array.from({ length: 5 }, (_, i) => `Part ${i + 1}. ${"Watch the wind-up and not the weapon. ".repeat(8)}`).join("\n\n");
const COVERED = "```bonsai-spoiler\nThe third lord joins at half health.\n```\n\nRest at the bench after.";
const OLDER = turn("t-old", "where is the first charm");

const newest = (answer: string, extra = {}) => ({ ...turn("t-new", "how do I beat the Mantis Lords"), answer, ...extra });

/** Draw a chat as it stands just after it was drawn (nothing visited yet), with Steam's own Up and Down. */
function drawFresh(turns: ReturnType<typeof newest>[], over: Partial<MainTabChatTranscriptProps> = {}, open = "t-new") {
  const names = (el: HTMLElement) =>
    el.classList.contains("bonsai-answer-stop") ? `answer ${el.textContent!.slice(0, 6)}`
    : el.classList.contains("bonsai-notes-line") ? "notes line"
    : el.classList.contains("bonsai-chat-reasoning-fold") ? "reasoning line"
    : el.classList.contains("bonsai-chat-summary-note") ? "summed-up row"
    : null;
  const walk = panel.draw(<MainTabChatTranscript {...chatProps({ onRetryLastResponse: () => {}, ...over }, turns, open)} />, STAMP, names);
  const page = panel.page();
  const lastIn = new Map<Element, HTMLElement>();
  const note = () => {
    const ring = page.ring();
    const row = ring?.closest(ROW);
    if (ring && row) lastIn.set(row, ring);
  };
  const steamPress = async (key: MoveKey) => {
    let out: "claimed" | "declined" = "declined";
    act(() => {
      out = page.press(key, (from) => {
        if (key !== "onMoveUp" && key !== "onMoveDown") return null;
        const all = walk.stops();
        const next = all[all.indexOf(from) + (key === "onMoveDown" ? 1 : -1)] ?? null;
        const row = next?.closest(ROW) ?? null;
        if (!row || row === from.closest(ROW)) return next;
        return lastIn.get(row) ?? all.find((el) => row.contains(el))!;
      });
    });
    await act(async () => void (await Promise.resolve()));
    note();
    return out;
  };
  return { walk, page, steamPress, at: () => walk.nameOf(page.ring()) };
}

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("Up from the first part of a freshly drawn answer, %s", (_name, focused) => {
  it("lands on the question's text, with Steam's ring and the page's focus together", async () => {
    const { walk, page, steamPress, at } = drawFresh([newest(SHORT)]);
    page.setFocused(focused);
    walk.put("answer Start ");
    await steamPress("onMoveUp");
    expect(at()).toBe(TEXT);
    expect(walk.nameOf(page.active())).toBe(TEXT);
  });

  it("does so from a shut spoiler cover that is the answer's first stop", async () => {
    const { page, steamPress, at } = drawFresh([newest(COVERED)], { strategySpoilerMaskingEnabled: true });
    page.setFocused(focused);
    const cover = page.host.querySelector<HTMLElement>(".bonsai-spoiler-reveal-target")!;
    expect(cover, "the cover is drawn").toBeTruthy();
    act(() => page.steamMove(cover));
    await steamPress("onMoveUp");
    expect(at()).toBe(TEXT);
  });
});

it.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("Right from Retry puts the ring on the question's text, %s", async (_name, focused) => {
  const { walk, page, steamPress, at } = drawFresh([newest(SHORT)]);
  walk.put(RETRY);
  page.setFocused(focused);
  expect(await steamPress("onMoveRight")).toBe("claimed");
  expect(at()).toBe(TEXT);
  expect(walk.nameOf(page.active())).toBe(TEXT);
});

it.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("Left from the question's text puts the ring on Retry, and Right brings it back, three times, %s", async (_name, focused) => {
  const { walk, page, steamPress, at } = drawFresh([newest(SHORT)]);
  walk.put(TEXT);
  page.setFocused(focused);
  for (let round = 1; round <= 3; round++) {
    expect(await steamPress("onMoveLeft"), `round ${round}`).toBe("claimed");
    expect(at(), `round ${round}`).toBe(RETRY);
    expect(walk.nameOf(page.active())).toBe(RETRY);
    await steamPress("onMoveRight");
    expect(at(), `round ${round}`).toBe(TEXT);
  }
});

/* The third Left in a row leaves bonsAI: MainTabChatTranscript.leftWhileWriting.test.tsx. */
it("a greyed Retry holds Left, with the page's focus gone too", async () => {
  const { walk, page, steamPress, at } = drawFresh([newest(SHORT)], { isAsking: true });
  walk.put(TEXT);
  page.setFocused(false);
  expect(await steamPress("onMoveLeft")).toBe("claimed");
  expect(at()).toBe(TEXT);
});

describe("what stays as it was", () => {
  it("Left from the question reaches Retry, Right comes back, and the next Up leaves the row without it", async () => {
    const { walk, steamPress, at } = drawFresh([OLDER, newest(SHORT)]);
    walk.put("answer Start ");
    await steamPress("onMoveUp");
    await steamPress("onMoveLeft");
    expect(at()).toBe(RETRY);
    await steamPress("onMoveRight");
    expect(at()).toBe(TEXT);
    await steamPress("onMoveUp");
    expect(at()).not.toBe(RETRY);
    expect(at()).not.toBe("answer Start ");
  });

  it.each([
    ["the Show reasoning line", { reasoning: { text: "They want a plan.", seconds: 18, tokens: 40 } }, "reasoning line"],
    ["the notes line", { transparency: { ...OLDER.transparency, user_notes_attached: [{ id: "n1" }] } }, "notes line"],
    ["the summed-up row", { chatSummary: "written" }, "summed-up row"],
  ])("a turn with %s: Up lands on that first, then on the question", async (_what, extra, line) => {
    const { walk, steamPress, at } = drawFresh([newest(SHORT, extra)]);
    walk.put("answer Start ");
    await steamPress("onMoveUp");
    expect(at()).toBe(line);
    await steamPress("onMoveUp");
    expect(at()).toBe(TEXT);
  });

  it("a question with no Retry has no text stop of its own: the press is Steam's, onto its one row", async () => {
    const { walk, page, steamPress } = drawFresh([{ ...OLDER, answer: SHORT }, newest(SHORT)], {}, "t-old");
    walk.put("answer Start ");
    expect(await steamPress("onMoveUp")).toBe("declined");
    expect(page.ring()!.getAttribute("data-bonsai-turn-id")).toBe("t-old");
    expect(page.ring()!.matches(".bonsai-chat-turn-row-header")).toBe(true);
  });
});

describe("something is not registered yet", () => {
  it("the question's text: nothing throws and the press is held, never handed to Retry; once it is there, Up lands", async () => {
    const { walk, page, steamPress, at } = drawFresh([newest(SHORT)]);
    const text = page.host.querySelector<HTMLElement>(".bonsai-chat-turn-row-body")!;
    registerQuestionText("t-new", null, text);
    walk.put("answer Start ");
    await steamPress("onMoveUp");
    expect(at()).toBe("answer Start ");
    registerQuestionText("t-new", text, null);
    await steamPress("onMoveUp");
    expect(at()).toBe(TEXT);
  });

  it("the answer: nothing throws and Up still lands on the question's text", () => {
    const { walk, at } = drawFresh([newest(SHORT)]);
    walk.put("answer Start ");
    /* A key no bubble is drawn or registered under, whose question is. */
    const text = panel.page().host.querySelector<HTMLElement>(".bonsai-chat-turn-row-body")!;
    registerQuestionText("t-undrawn", text, null);
    let moved = false;
    act(() => void (moved = handleAnswerBubbleMoveUp(null, { current: 0 }, 0, "t-undrawn")));
    registerQuestionText("t-undrawn", null, text);
    expect(moved).toBe(true);
    expect(at()).toBe(TEXT);
  });
});

it("with an older question folded above, Up goes answer, question, older question, never Retry", async () => {
  const { walk, page, steamPress, at } = drawFresh([OLDER, newest(SHORT)]);
  walk.put("answer Start ");
  await steamPress("onMoveUp");
  expect(at()).toBe(TEXT);
  expect(page.ring()!.getAttribute("data-bonsai-turn-id")).toBe("t-new");
  await steamPress("onMoveUp");
  expect(page.ring()!.getAttribute("data-bonsai-turn-id")).toBe("t-old");
});

const GLIDES = WALK_RULES.filter((rule): rule is SteamScrollRule => rule !== undefined);
describe.each(
  GLIDES.flatMap((rule) =>
    [true, false].map((focused): [string, boolean, SteamScrollRule] => [`${rule}, page focus ${focused ? "present" : "gone"}`, focused, rule]),
  ),
)("a long answer walked Up under Steam's scroll (%s)", (_name, focused, rule) => {
  it("scrolls and walks its parts first, then lands on the question, no stop twice", async () => {
    const { walk, page, steamPress, at } = drawFresh([newest(LONG)]);
    const glide = glideEveryPress(page, rule);
    page.setFocused(focused);
    walk.put("answer Part 5");
    page.host.querySelector<HTMLElement>(".TabContentsScroll")!.scrollTop = 400;
    const trail = [at()];
    for (let i = 0; i < 40 && at() !== TEXT && at() !== RETRY; i++) {
      await steamPress("onMoveUp");
      if (at() === trail[trail.length - 1]) continue; // a press that only scrolled
      expect(trail, `${at()} twice`).not.toContain(at());
      trail.push(at());
      glide.onScreen();
    }
    /* Two paragraphs may share one part; every part drawn is met, last to first. */
    const parts = walk.stops().filter((el) => el.classList.contains("bonsai-answer-stop")).map(walk.nameOf);
    expect(parts.length).toBeGreaterThan(2);
    expect(glide.scrolled(), "the pane never moved").not.toBe(400);
    expect(trail).toEqual([...parts.reverse(), TEXT]);
  });
});

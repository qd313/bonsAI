/**
 * Title: The place for one card at the end of the chat
 *
 * Purpose: Pin that with no card nothing stands there, also with a crash question in the box, that a stand-in card
 * is met once going Down and once going Up, with the panel's page in the browser's focus and out of it, under Steam's
 * scroll three ways, that one card shows at a time in the agreed order, and that the highlight is not lost when a card
 * goes away or gives way to another.
 *
 * Used for: ChatEndSlot.tsx, useChatEndCardNode.ts, MainTabChatTranscript.tsx.
 *
 * Does not: Draw the real cards (plan 117's permission card and "Which step goes wrong?"), or measure real pixels.
 */
import { act } from "@testing-library/react";
import { useState } from "react";
import { Button } from "@decky/ui";
import { describe, expect, it, vi } from "vitest";
import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../../test-harness/transcriptPanelWalk";
import { withPanelNav } from "../../../test-harness/lostFocusPanel";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";
import { takeNavFocus, type NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import type { ChatSumUpState } from "../../chats/sum-up/chatSumUpModel";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import type { ChatEndCard } from "./ChatEndSlot";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-chat-summary-note";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-chat-summary-note")) return "summed up";
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};
const card = (...labels: string[]): ChatEndCard => ({
  element: <div>{labels.map((label) => <Button key={label}>{label}</Button>)}</div>,
});
const HELD = "Stand-in held";
const STEP = "Stand-in step";
const CRASH_TYPED: Partial<MainTabChatTranscriptProps> = { unifiedInput: "why is my game crashing" };

let set: (over: Partial<MainTabChatTranscriptProps>) => void = () => {};
function draw(over: Partial<MainTabChatTranscriptProps>) {
  function Screen() {
    const [now, setNow] = useState(over);
    set = (o) => act(() => setNow((was) => ({ ...was, ...o })));
    return <MainTabChatTranscript {...chatProps({}, [turn("a", "a"), turn("b", "b")], "b")} {...now} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
const slot = () => page().host.querySelector<HTMLElement>(".bonsai-chat-end-card");
const words = () => page().host.textContent ?? "";
const ringName = (s: ReturnType<typeof draw>) => s.nameOf(page().ring());

describe("with no card in it", () => {
  it.each([["a chat with nothing under it", {}], ["a crash question in the box", CRASH_TYPED]])("%s: nothing is drawn", (_l, over) => {
    draw(over);
    const before = page().host.innerHTML;
    set({ chatEndCards: { heldQuestion: null } });
    expect(page().host.innerHTML).toBe(before);
    expect(slot()).toBeNull();
    expect(words()).not.toContain("Troubleshooting");
  });
});

const DONE = {
  summary: { text: "t", covers_through_turn_id: "a", turns_covered: 2 }, canSumUp: true, questionsAfterSummary: 1, summingUp: false,
  summingUpSeconds: null, otherJobRunning: false, startSumUp: () => {}, stopSumUp: () => {}, justSummedUp: true,
} as unknown as ChatSumUpState;
/* The chat's shape, and the last stop of the turns right above the card. */
const SHAPES: Array<[string, Partial<MainTabChatTranscriptProps>, string]> = [
  ["a finished answer", {}, "Show details"],
  ["the summed-up note", { chatSumUp: DONE }, "summed up"],
  ["an older question open", { expandedTurnKey: "a" }, "question b"],
  ["every question closed", { expandedTurnKey: null }, "question b"],
  ["a crash question in the box", CRASH_TYPED, "Show details"],
];

describe.each(SHAPES)("the walk to a card under %s", (_label, over, above) => {
  describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
    it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet it once, as the last stop above the chips", async (rule) => {
      const s = draw({ ...over, chatEndCards: { heldQuestion: card(HELD) } });
      const { onScreen } = glideEveryPress(page(), rule);
      const top = s.nameOf(s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!);
      s.put(top);
      page().setFocused(focused);
      const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
      const up = await walkOnScreen(page(), s, "onMoveUp", top, onScreen);
      expect(down.slice(-4), down.join(" > ")).toEqual([above, HELD, "suggestion chips", BOX]);
      expect(up.slice(0, 4), up.join(" > ")).toEqual([BOX, "suggestion chips", HELD, above]);
      expect(up.at(-1)).toBe(top);
    });
  });
});

describe("one card at a time", () => {
  it("shows the held question before the steps", () => {
    draw({ chatEndCards: { heldQuestion: card(HELD), whichStep: card(STEP) } });
    expect(slot()!.textContent).toBe(HELD);
    set({ chatEndCards: { whichStep: card(STEP) } });
    expect(slot()!.textContent).toBe(STEP);
    set({ chatEndCards: undefined });
    expect(slot()).toBeNull();
  });

  it("leaves the line about no game and the button inside a warning's own bubble alone", () => {
    const warned = { ...turn("w", "w"), answer: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." };
    draw({ askThreadCollapsed: [warned], expandedTurnKey: "w", unifiedInput: "hello" });
    expect(words()).toContain("No game detected");
    expect(words()).toContain("Ask anyway");
    set({ chatEndCards: { heldQuestion: card(HELD) } });
    expect(slot()!.textContent).toBe(HELD);
    expect(words()).toContain("No game detected");
    expect(words()).toContain("Ask anyway");
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("the highlight and the card, %s", (_f, focused) => {
  const after = async (over: Partial<MainTabChatTranscriptProps>) => {
    vi.useFakeTimers();
    try {
      set(over);
      await act(async () => void vi.advanceTimersByTime(300));
    } finally {
      vi.useRealTimers();
    }
  };

  it("goes down to the chips when the card goes away under it", async () => {
    const s = draw({ chatEndCards: { heldQuestion: card(HELD) } });
    s.put(HELD);
    page().setFocused(focused);
    await after({ chatEndCards: undefined });
    expect(ringName(s)).toBe("suggestion chips");
  });

  it("goes onto the card that takes its place", async () => {
    const s = draw({ chatEndCards: { whichStep: card(STEP) } });
    s.put(STEP);
    page().setFocused(focused);
    await after({ chatEndCards: { heldQuestion: card(HELD), whichStep: card(STEP) } });
    expect(ringName(s)).toBe(HELD);
  });

  it("stays where it is when a card comes while it is elsewhere", async () => {
    const s = draw({});
    s.put("suggestion chips");
    page().setFocused(focused);
    await after({ chatEndCards: { heldQuestion: card(HELD) } });
    expect(ringName(s)).toBe("suggestion chips");
  });

  it("enters on the button the card names, not on its first", async () => {
    const entryNav: NavRefHolder = { current: null };
    const Stop = withPanelNav("div");
    const element = (
      <div>
        <Button>Stand-in allow</Button>
        <Stop navRef={entryNav}><Button>{HELD}</Button></Stop>
      </div>
    );
    const s = draw({ chatEndCards: { heldQuestion: { element, entryNav } } });
    s.put("suggestion chips");
    page().setFocused(focused);
    await s.press("onMoveUp");
    expect(ringName(s)).toBe(HELD);
  });

  it("Up from below enters on the button named for it, and Down from above on the first", async () => {
    const [entryNav, entryNavFromBelow]: NavRefHolder[] = [{ current: null }, { current: null }];
    const Stop = withPanelNav("div");
    const element = (
      <div>
        <Stop navRef={entryNav}><Button>{STEP}</Button></Stop>
        <Stop navRef={entryNavFromBelow}><Button>{HELD}</Button></Stop>
      </div>
    );
    const s = draw({ chatEndCards: { whichStep: { element, entryNav, entryNavFromBelow } } });
    s.put("suggestion chips");
    page().setFocused(focused);
    await s.press("onMoveUp");
    expect(ringName(s)).toBe(HELD);
    s.put("Show details");
    await s.press("onMoveDown");
    expect(ringName(s)).toBe(STEP);
  });

  it("holds Left and Right in the card, and lets the third Left out to Steam's menu", async () => {
    resetLeftEdgeForTests();
    const s = draw({ chatEndCards: { heldQuestion: card(HELD) } });
    s.put(HELD);
    page().setFocused(focused);
    expect(await s.press("onMoveRight")).toBe("claimed");
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });
});

it("is no place to go once its card is gone", () => {
  draw({ chatEndCards: { heldQuestion: card(HELD) } });
  let took = false;
  act(() => void (took = takeNavFocus("chat-perm-hint-troubleshoot")));
  expect(took).toBe(true);
  set({ chatEndCards: undefined });
  expect(takeNavFocus("chat-perm-hint-troubleshoot")).toBe(false);
  expect(takeNavFocus("chat-end-card-from-below")).toBe(false);
});

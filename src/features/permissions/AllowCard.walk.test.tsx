/**
 * Title: The card about the game's log, walked with the D-pad
 *
 * Purpose: Pin that the highlight goes to Not now when the card comes, that Left and Right move between the two
 * buttons, that Down from the chat and Up from the chips enter on Not now, that every press on the card moves the
 * highlight or is held on purpose, that B gives the words back, and that the highlight is on the question box after
 * each press. All of it with the panel's page in the browser's focus and out of it, under Steam's scroll three ways. A
 * pressed card stays half a second, so the second press of a quick hand lands on it and does nothing, and the highlight
 * reaches the question box however late Steam marks it.
 *
 * Used for: AllowCard.tsx and useLogQuestionCard.tsx, at the end of the chat (ChatEndSlot.tsx).
 *
 * Does not: Send anything (useLogQuestionCard.test.tsx does), or measure real pixels.
 */
import { act, cleanup } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { leftsAt } from "../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { holdLogQuestion, resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { useLogQuestionCard } from "./useLogQuestionCard";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { setPermissionBridge } from "./savePermission";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
afterEach(() => void vi.useRealTimers());
const page = () => panel.page();
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};

const CRASH = "Why did my game crash?";
const ask = vi.fn();
let box = "";
function draw() {
  function Screen() {
    const [words, setWords] = useState("");
    box = words;
    useQuestionBoxForHeldQuestion({ words, setWords, picture: null, setPicture: vi.fn() }, true, true);
    return <MainTabChatTranscript {...chatProps({ chatEndCards: { heldQuestion: useLogQuestionCard(ask) } }, [turn("a", "a"), turn("b", "b")], "b")} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
type Walk = ReturnType<typeof draw>;
const ring = (s: Walk) => s.nameOf(page().ring());
async function cardComes(s: Walk, focused: boolean) {
  s.put(BOX);
  page().setFocused(focused);
  act(() => holdLogQuestion({ question: CRASH, picture: null }));
  await wait(150);
}

beforeEach(() => {
  resetHeldLogQuestionForTests();
  resetLeftEdgeForTests();
  ask.mockClear();
  setPermissionBridge({
    enabled: false,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES },
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it("comes up with the highlight on Not now; Left is Allow, Right is Not now again and holds", async () => {
    const s = draw();
    await cardComes(s, focused);
    expect(ring(s)).toBe("Not now");
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(ring(s)).toBe("Allow");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Not now");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Not now");
  });

  it("Left on Allow holds twice, and the third goes to Steam's menu", async () => {
    const s = draw();
    await cardComes(s, focused);
    await s.press("onMoveLeft");
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet the card once, on Not now", async (rule) => {
    const s = draw();
    await cardComes(s, focused);
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    const top = s.nameOf(s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!);
    s.put(top);
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", top, onScreen);
    expect(down.slice(-4), down.join(" > ")).toEqual(["Show details", "Not now", "suggestion chips", BOX]);
    expect(up.slice(0, 4), up.join(" > ")).toEqual([BOX, "suggestion chips", "Not now", "Show details"]);
  });

  it("Up and Down leave from Allow too", async () => {
    const s = draw();
    await cardComes(s, focused);
    await s.press("onMoveLeft");
    await s.press("onMoveDown");
    expect(ring(s)).toBe("suggestion chips");
    s.put("Allow");
    await s.press("onMoveUp");
    expect(ring(s)).toBe("Show details");
  });

  it.each([["B", "onCancelButton"], ["A on Not now", "onOKButton"]] as const)("%s: the highlight is on the question box", async (label, press) => {
    const s = draw();
    await cardComes(s, focused);
    expect(await s.button(press)).toBe(true);
    await wait(800);
    expect(ring(s)).toBe(BOX);
    expect(box).toBe(label === "B" ? CRASH : "");
    expect(ask.mock.calls.map((c) => c[0])).toEqual(label === "B" ? [] : [CRASH]);
  });

  it.each(["Allow", "Not now"])("%s twice fast: one question, and the second press does nothing", async (name) => {
    const s = draw();
    await cardComes(s, focused);
    if (name === "Allow") await s.press("onMoveLeft");
    /* A clock of the test's own: the two later presses are exactly 0.1 and 0.4 s after the first. */
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    expect(await s.button("onOKButton")).toBe(true);
    for (const gapMs of [100, 300]) {
      await pass(gapMs);
      expect(ring(s), `still on the card ${gapMs} ms on`).toBe(name);
      await s.button("onOKButton");
    }
    await pass(500);
    expect(ring(s)).toBe(BOX);
    expect(ask.mock.calls.map((c) => c[0])).toEqual([CRASH]);
    expect(page().host.textContent).not.toContain("May bonsAI read");
  });

  it.each(["Allow", "Not now"])("%s on a slow Deck: the highlight ends on the question box, not a suggestion", async (name) => {
    const s = draw();
    await cardComes(s, focused);
    if (name === "Allow") await s.press("onMoveLeft");
    const real = page().transferTo;
    page().transferTo = (el) => void setTimeout(() => real(el), 250);
    await s.button("onOKButton");
    await wait(1600);
    expect(ring(s)).toBe(BOX);
  });

  it("does not pull the highlight back when the tab is drawn again", async () => {
    const s = draw();
    await cardComes(s, focused);
    cleanup();
    page().host.innerHTML = "";
    const again = draw();
    again.put("suggestion chips");
    await wait(150);
    expect(ring(again)).toBe("suggestion chips");
  });
});

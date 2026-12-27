/**
 * Title: A fast second A after a button that sends the highlight to the question box
 *
 * Purpose: The round arrow, "Tell me more", a choice under an answer, "Still stuck", Ask, Stop and "Ask anyway" put the
 * highlight on the question box. The second A of a double press landed there and opened Steam's keyboard. On the real Ask tab: that A does nothing
 * for half a second after the highlight has come, then A opens the keyboard again; a person who walks onto the box is
 * never held up; no other button is. With the panel's page focused and not.
 *
 * Used for: questionBoxFastPress.ts, and the buttons that call it.
 *
 * How it works: one A is `vgp_onbuttondown` and `vgp_onok` on the box in the same millisecond (the Deck, plan118-B0-
 * SWALLOW-A). Steam's own keyboard is a listener on the box for `vgp_onok`: what reaches it opens the keyboard.
 *
 * Does not: Open a real keyboard, or draw the strategy choices (useStrategyBranchActions is called by itself).
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { askingAboutTheBoss, openPanelAfterTheFight } from "../../../test-harness/bossChat";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { Harness } from "../../../test-harness/freshScreenshotMain";
import { stubReducedMotion } from "../../../test-harness/reducedMotion";
import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import type { MainTabProps } from "../../main-tab/MainTab";
import { resetDidItWorkForTests } from "../../strategy/useDidItWork";
import { useStrategyBranchActions } from "../../strategy/useStrategyBranchActions";

vi.mock("@decky/ui", async () => {
  const ui = await (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  return { ...ui, TextField: withPanelNav(ui.TextField as React.ElementType) };
});

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const BOX = "question box";
const names = (el: HTMLElement) =>
  el.matches("[data-decky-ui='TextField']") ? BOX : el.matches(".bonsai-chat-turn-row-body") ? "question" : null;
const [A, DOWN] = [1, 10];
const ask = vi.fn(async (_q?: string, _o?: unknown) => {});

const QUICK: Partial<MainTabProps> = {
  lastExchange: { question: "q", answer: "Hit him from below.", way: { control: "quick", length: "glance" } } as MainTabProps["lastExchange"],
  ollamaResponse: "Hit him from below.",
  askThreadDisplayQuestion: "q",
  expandedTurnKey: "live",
  onAskOllama: ask,
};

let keyboard = 0;
function draw(over: Partial<MainTabProps>) {
  const s = panel.draw(<Harness allowed={false} over={over} />, ".bonsai-chat-turn-row-body, [data-decky-ui='TextField']", names);
  keyboard = 0;
  s.byName(BOX).addEventListener("vgp_onok", () => (keyboard += 1));
  return s;
}
type Drawn = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
/** One press as Steam delivers it to the page, on whatever holds the highlight. */
const hear = (button: number) => {
  const at = page().ring()!;
  const Custom = page().doc.defaultView!.CustomEvent as typeof CustomEvent;
  const say = (type: string) => at.dispatchEvent(new Custom(type, { detail: { button }, bubbles: true, cancelable: true }));
  act(() => {
    say("vgp_onbuttondown");
    if (button === A) say("vgp_onok");
  });
};
const press = (s: Drawn, name: string) => {
  s.put(name);
  hear(A);
  act(() => s.byName(name).click());
};
const onBox = (s: Drawn) => expect(s.nameOf(page().ring())).toBe(BOX);

beforeEach(() => {
  stubReducedMotion(true);
  resetFakeDeckyRpc();
  setRpcHandler("save_chat_slot_how_it_went", () => ({ ok: true }));
  resetDidItWorkForTests();
  ask.mockClear();
  openPanelAfterTheFight();
});

const NO_ROOM = "Not enough free memory to start the AI, and asking anyway may freeze the Deck.";

/** Draws the tab and presses the button; the highlight is on the box after it. */
const BUTTONS: Array<[string, () => Drawn]> = [
  ["the round arrow", () => {
    const s = draw({ ...QUICK, lastExchange: { question: "q", answer: "Hit him from below." }, onRetryLastResponse: () => void ask() });
    press(s, "Retry same prompt");
    return s;
  }],
  ["Tell me more", () => {
    const s = draw(QUICK);
    press(s, "Tell me more");
    return s;
  }],
  ["Still stuck", () => {
    const s = draw({ ...askingAboutTheBoss(), onAskOllama: ask });
    press(s, "Still stuck");
    return s;
  }],
  ["Ask", () => {
    const s = draw({ unifiedInput: "how do I dash", onAskOllama: ask });
    press(s, "Ask");
    return s;
  }],
  ["Stop", () => {
    const s = draw({ isAsking: true, onCancelAsk: () => void ask() });
    press(s, "Stop generation");
    return s;
  }],
  ["Ask anyway", () => {
    const s = draw({ ...QUICK, lastExchange: { question: "q", answer: NO_ROOM }, ollamaResponse: NO_ROOM });
    press(s, "Ask anyway");
    return s;
  }],
  ["a choice under the answer", () => {
    const s = draw({});
    const held = { current: null };
    const { result } = renderHook(() =>
      useStrategyBranchActions({
        lastExchange: null, onAskOllama: ask, setUnifiedInput: () => {}, setStrategyGuideBranches: () => {},
        unifiedInputFieldLayerRef: held, unifiedInputHostRef: held, lastFlushedExchangeQuestionRef: held,
        pendingArchiveTurnRef: held, lastStrategyAskQuestionRef: { current: "" },
      } as unknown as Parameters<typeof useStrategyBranchActions>[0]),
    );
    act(() => void result.current.onStrategyBranchPick({ id: "a", label: "The boss" }));
    return s;
  }],
];

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it.each(BUTTONS)("after %s a fast second A opens no keyboard, and one half a second later does", async (_name, pressIt) => {
    page().setFocused(focused);
    const s = pressIt();
    await wait(150);
    expect(ask).toHaveBeenCalledTimes(1);
    onBox(s);
    hear(A);
    expect(keyboard).toBe(0);
    await wait(450);
    hear(A);
    expect(keyboard).toBe(1);
  });

  it("the half second is counted from the highlight's arrival, not from the press", async () => {
    const s = draw(QUICK);
    page().setFocused(focused);
    /* Steam's mark comes 0.3 s after its yes. */
    const land = page().transferTo;
    page().transferTo = (el) => void setTimeout(() => land(el), 300);
    press(s, "Tell me more");
    await wait(300 + 350);
    onBox(s);
    hear(A);
    expect(keyboard).toBe(0);
    await wait(300);
    hear(A);
    expect(keyboard).toBe(1);
  });

  it("walking onto the box by hand holds nothing up, also right after such a press", async () => {
    const s = draw(QUICK);
    page().setFocused(focused);
    act(() => void takeNavFocus("unified-input"));
    hear(A);
    expect(keyboard).toBe(1);
    press(s, "Tell me more");
    await wait(60);
    hear(DOWN);
    act(() => page().steamMove(s.byName("question")));
    act(() => page().steamMove(s.byName(BOX)));
    hear(A);
    expect(keyboard).toBe(2);
  });

  it("the X that empties the box holds nothing back: people type right after it", async () => {
    const s = draw({ unifiedInput: "how do I dash", showSearchClearButton: true } as Partial<MainTabProps>);
    page().setFocused(focused);
    press(s, "Clear");
    await wait(60);
    onBox(s);
    hear(A);
    expect(keyboard).toBe(1);
  });

  it("holds back no other button, and no A anywhere else", async () => {
    const s = draw(QUICK);
    page().setFocused(focused);
    const heard: string[] = [];
    for (const type of ["vgp_onbuttondown", "vgp_onok"]) page().doc.addEventListener(type, () => heard.push(type));
    press(s, "Tell me more");
    await wait(60);
    heard.length = 0;
    hear(A);
    expect(heard).toEqual(["vgp_onbuttondown"]);
    act(() => page().steamMove(s.byName("question")));
    hear(A);
    expect(heard).toEqual(["vgp_onbuttondown", "vgp_onbuttondown", "vgp_onok"]);
  });
});

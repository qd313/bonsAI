/**
 * Title: A question sent with the keyboard's Enter leaves the ring on the question box, as the Ask button does
 *
 * Purpose: Pin the plan 110 lane BG3 fix for the Deck finding of 2026-12-02 (plan 109 block D, row
 * P109-QB2-ENTER-RING-01, workshop:test-evidence/plan109-P109-QB2-ENTER-RING-01.json): with a question sent by
 * Enter, while the answer was still being written, the first Down left the ring on the question box (it only
 * placed the ring, which was on nothing) and only the second reached "Stop generation". The Enter path blurred
 * the box to close Steam's keyboard and sent, and nothing claimed the ring after; the Ask button's path hands
 * the ring to the box by Steam's own transfer. Now Enter sends through that same hand-off.
 *
 * And that Steam's own keyboard is gone after the send: that same hand-off put the focus back on the box, which
 * calls off the closing the blur had asked for (Deck, 3 of 3: workshop:test-evidence/plan117-B1-ENTER.json).
 *
 * Does not: Prove the Deck's timing or that the real keyboard closes (the Deck's row does). Steam is modelled by the test harness's ring (steamRing.tsx): its transfer moves the
 * `gpfocus` marker and the page's focus together, and a press runs the move handlers Steam would call. One
 * thing is added here, measured on the Deck: a blur of the element Steam's ring is on, with focus going
 * nowhere, leaves the ring on nothing.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";

import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";
import * as navFocusRegistry from "../../../shared/dpad/navFocusRegistry";

/*
 * Steam's on-screen keyboard as its own field runs it: leaving the field asks for a close 100 ms later, focus on the
 * field again calls that off, and the handle the field gives out (`refKeyboardHandle`) closes it at once.
 */
const keyboard = vi.hoisted(() => {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const board = {
    open: false,
    givesHandle: true,
    fieldFocused: () => clearTimeout(timer),
    fieldLeft: () => {
      clearTimeout(timer);
      if (board.open) timer = setTimeout(() => void (board.open = false), 100);
    },
    hide: () => {
      clearTimeout(timer);
      board.open = false;
    },
  };
  return board;
});

/* Focusables are Steam's: a transfer onto one moves the ring. The question box is Decky's TextField, a
   Focusable around a text field, carrying the box's own move handlers and its nav node. */
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  const BoxField = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function BoxField(props, ref) {
    const { value, onChange, onKeyDown, label: _label, style: _style, refKeyboardHandle, ...steam } = props;
    const handle = refKeyboardHandle as { current: unknown } | undefined;
    React.useLayoutEffect(() => {
      if (handle && keyboard.givesHandle) handle.current = { HideVirtualKeyboard: keyboard.hide };
    }, [handle]);
    void _label;
    void _style;
    const nav: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(steam)) if (k === "navRef" || /^onMove/.test(k)) nav[k] = v;
    return (
      <SteamRingFocusable {...nav} ref={ref} className="bonsai-test-box">
        <textarea
          aria-label="Question"
          value={String(value ?? "")}
          onChange={onChange as React.ChangeEventHandler<HTMLTextAreaElement>}
          onKeyDown={onKeyDown as React.KeyboardEventHandler<HTMLTextAreaElement>}
          onFocus={keyboard.fieldFocused}
          onBlur={keyboard.fieldLeft}
        />
      </SteamRingFocusable>
    );
  });
  return { ...stubs, Focusable: SteamRingFocusable, TextField: BoxField };
});

import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";

const QUESTION = "In Hollow Knight, write twelve numbered tips for the whole game.";

const refs = () => ({
  presetCarouselHostRef: { current: null },
  unifiedInputHostRef: { current: null },
  unifiedInputFieldLayerRef: { current: null },
  unifiedInputMeasureRef: { current: null },
  attachActionHostRef: { current: null },
  askBarHostRef: { current: null },
});

function buildProps(fixed: ReturnType<typeof refs>, overrides: Partial<MainTabUnifiedAskBarProps>): MainTabUnifiedAskBarProps {
  return {
    fullBleedRowStyle: {},
    ...fixed,
    unifiedInputSurfacePx: 60,
    unifiedInput: QUESTION,
    usesNativeMultilineField: true,
    setIsUnifiedInputFocused: vi.fn(),
    isUnifiedInputFocused: false,
    setUnifiedInput: vi.fn(),
    isAsking: false,
    ollamaIp: "192.168.1.50",
    onAskOllama: vi.fn(),
    onOpenScreenshotBrowser: vi.fn(),
    onTakeScreenshot: vi.fn(),
    onCancelAsk: vi.fn(),
    onMicInput: vi.fn(),
    selectedAttachment: null,
    setSelectedAttachment: vi.fn(),
    clearUnifiedInput: vi.fn(),
    showSearchClearButton: true,
    mediaError: "",
    answerMenu: { control: "auto", onPick: vi.fn() },
    ...overrides,
  };
}

/** One D-pad press as Steam delivers it: the ringed element's handler, then its containers'. */
function press(key: "onMoveDown" | "onMoveUp"): boolean {
  for (let el = steamRingHolder() as SteamEl | null; el; el = el.parentElement as SteamEl | null) {
    const handler = el.__nav?.[key];
    if (handler) return Boolean(handler());
  }
  return false;
}

/* The Deck's measured blur: the ringed element loses the page's focus to nothing, and Steam's ring goes with it. */
function dropRingOnBlurToNothing(ev: FocusEvent) {
  const el = ev.target as HTMLElement | null;
  if (el?.classList?.contains("gpfocus") && ev.relatedTarget === null) el.classList.remove("gpfocus");
}

/*
 * The send as the real page does it: the bar's Enter, then onAskOllama blurs whatever has the page's focus
 * (useBonsaiAskOrchestration.ts, to close Steam's keyboard) and the answer starts being written.
 */
function sendWithEnter(send: (box: HTMLElement) => void = (box) => void fireEvent.keyDown(box, { key: "Enter" })) {
  const fixed = refs();
  const onAskOllama = vi.fn(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
  });
  const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama })} />);
  const box = view.getByLabelText("Question");
  putSteamRingOn(box);
  send(box);
  view.rerender(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama, isAsking: true })} />);
  return { view, onAskOllama };
}

beforeEach(() => {
  document.addEventListener("focusout", dropRingOnBlurToNothing, true);
  keyboard.hide();
  keyboard.givesHandle = true;
});

afterEach(() => {
  vi.useRealTimers();
  document.removeEventListener("focusout", dropRingOnBlurToNothing, true);
  putSteamRingOn(null);
  (document.activeElement as HTMLElement | null)?.blur?.();
  vi.restoreAllMocks();
  navFocusRegistry.resetNavFocusRegistry();
});

describe("the ring after a question sent with the keyboard's Enter (plan 110 lane BG3, Deck 2026-12-02)", () => {
  it("while the answer is written, the ring is on the question box, and one Down reaches Stop", () => {
    const { view, onAskOllama } = sendWithEnter();
    expect(onAskOllama).toHaveBeenCalledTimes(1);
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
    /* The box's Down while an answer is written is a plain focus() onto Stop, a sibling in the box's own strip
       (useMainTabAskBarFocus.ts focusMicOrStop). The harness never moves its marker on a plain focus(), so the
       page's focus is what is read here; on the Deck, with the page holding the browser's focus, Steam's ring
       follows it (plan 109 block D: the second Down reached Stop). Without the fix there is no ring to press from. */
    expect(press("onMoveDown")).toBe(true);
    expect(document.activeElement).toBe(view.getByLabelText("Stop generation"));
  });

  it("Enter with an empty box sends nothing and moves no ring", () => {
    const fixed = refs();
    const onAskOllama = vi.fn();
    const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama, unifiedInput: "   " })} />);
    const box = view.getByLabelText("Question");
    putSteamRingOn(box);
    const spy = vi.spyOn(navFocusRegistry, "takeNavFocus");
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onAskOllama).not.toHaveBeenCalled();
    expect(spy).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBe(box);
  });

  it("Enter while an answer is already being written sends nothing more", () => {
    const fixed = refs();
    const onAskOllama = vi.fn();
    const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama, isAsking: true })} />);
    const box = view.getByLabelText("Question");
    putSteamRingOn(box);
    fireEvent.keyDown(box, { key: "Enter" });
    expect(onAskOllama).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBe(box);
  });
});

describe("Steam's keyboard after a question is sent from it", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    keyboard.open = true;
  });

  it("Enter: the keyboard is gone within a second, the ring is on the box, and one Down reaches Stop", () => {
    const { view } = sendWithEnter();
    vi.advanceTimersByTime(1000);
    expect(keyboard.open).toBe(false);
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
    expect(press("onMoveDown")).toBe(true);
    expect(document.activeElement).toBe(view.getByLabelText("Stop generation"));
  });

  it("a tap on Ask with the keyboard up closes it too", () => {
    const { view, onAskOllama } = sendWithEnter(() => void fireEvent.click(document.querySelector(".bonsai-ask-primary")!));
    vi.advanceTimersByTime(1000);
    expect(onAskOllama).toHaveBeenCalledTimes(1);
    expect(keyboard.open).toBe(false);
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
  });

  it("Enter on an empty box sends nothing and leaves the keyboard up", () => {
    const view = render(<MainTabUnifiedAskBar {...buildProps(refs(), { unifiedInput: "  " })} />);
    const box = view.getByLabelText("Question");
    putSteamRingOn(box);
    fireEvent.keyDown(box, { key: "Enter" });
    vi.advanceTimersByTime(1000);
    expect(keyboard.open).toBe(true);
  });

  it("a Steam whose field gives out no handle still sends, with the ring on the box", () => {
    keyboard.givesHandle = false;
    const { view, onAskOllama } = sendWithEnter();
    expect(onAskOllama).toHaveBeenCalledTimes(1);
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
  });
});

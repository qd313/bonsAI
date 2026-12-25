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
 * Does not: Prove the Deck's timing or that Steam's keyboard still closes (the maintainer's check
 * P110E-BG3-HAND-01 does). Steam is modelled by the test harness's ring (steamRing.tsx): its transfer moves the
 * `gpfocus` marker and the page's focus together, and a press runs the move handlers Steam would call. One
 * thing is added here, measured on the Deck: a blur of the element Steam's ring is on, with focus going
 * nowhere, leaves the ring on nothing.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";

import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";
import * as navFocusRegistry from "../../../shared/dpad/navFocusRegistry";

/* Focusables are Steam's: a transfer onto one moves the ring. The question box is Decky's TextField, a
   Focusable around a text field, carrying the box's own move handlers and its nav node. */
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  const BoxField = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function BoxField(props, ref) {
    const { value, onChange, onKeyDown, label: _label, style: _style, ...steam } = props;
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
function sendWithEnter() {
  const fixed = refs();
  const onAskOllama = vi.fn(() => {
    (document.activeElement as HTMLElement | null)?.blur?.();
  });
  const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama })} />);
  const box = view.getByLabelText("Question");
  putSteamRingOn(box);
  fireEvent.keyDown(box, { key: "Enter" });
  view.rerender(<MainTabUnifiedAskBar {...buildProps(fixed, { onAskOllama, isAsking: true })} />);
  return { view, onAskOllama };
}

beforeEach(() => {
  document.addEventListener("focusout", dropRingOnBlurToNothing, true);
});

afterEach(() => {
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

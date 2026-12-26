/**
 * Title: When an answer finishes, the ring is on the question box, so the next press acts at once
 *
 * Purpose: Pin the plan 109 lane QB2 fix for the Deck finding of 2026-12-01 (four blocks,
 * workshop:test-evidence/plan109-M-BOX.json and plan109-M-BOX-2.json): after a question was sent with the
 * keyboard's Enter and its answer finished, nothing held Steam's ring. The first Down only placed the ring on
 * the question box, typing was refused until then, and the first RB changed no tab -- every time. Now, when
 * an answer finishes and the ring is on nothing, it goes to the question box by Steam's own transfer, with no
 * press. Anywhere else it stays: on the corner button (Stop turned microphone) a late A still means Stop
 * (stopTurnsMic test), and nothing moves while Quick Access is closed or a pop-up box is open.
 *
 * Does not: Prove the Deck's own timing; that is the Deck row after the fix. Steam is modelled by the test
 * harness's ring (steamRing.tsx): its transfer moves the `gpfocus` marker and the page's focus together, and a
 * press runs the move handlers Steam would call on the ringed element and its containers.
 */
import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";
import * as navFocusRegistry from "../../../shared/dpad/navFocusRegistry";
import {
  clearModalReturnFocus,
  rememberModalReturnFocus,
} from "../../../shared/dpad/modalReturnFocusRegistry";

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
    unifiedInput: "",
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
    showSearchClearButton: false,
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

/** An answer being written; `ringDuringAnswer` puts the ring where the person left it, then the answer ends. */
function answerThatEnds(ringDuringAnswer: (view: ReturnType<typeof render>) => void) {
  const fixed = refs();
  const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { isAsking: true })} />);
  ringDuringAnswer(view);
  view.rerender(<MainTabUnifiedAskBar {...buildProps(fixed, { isAsking: false })} />);
  return view;
}

/** Nothing holds the ring: no marker, and the page's own focus on its body (a send with the keyboard's Enter). */
function ringOnNothing() {
  putSteamRingOn(null);
  (document.activeElement as HTMLElement | null)?.blur?.();
}

afterEach(() => {
  clearModalReturnFocus();
  Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
  putSteamRingOn(null);
  (document.activeElement as HTMLElement | null)?.blur?.();
  vi.restoreAllMocks();
  navFocusRegistry.resetNavFocusRegistry();
});

describe("the ring when an answer finishes (plan 109 lane QB2, Deck 2026-12-01)", () => {
  it("ring on nothing (a send with the keyboard's Enter): the ring is on the question box, with no press", () => {
    const view = answerThatEnds(ringOnNothing);
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
    expect(press("onMoveDown")).toBe(true);
    expect(steamRingHolder()).toBe(view.getByLabelText("Ask"));
  });

  it("ring on Stop: it stays on the corner button, so a late A there still means Stop", () => {
    let corner: HTMLElement | null = null;
    const view = answerThatEnds((v) => {
      corner = v.getByLabelText("Stop generation");
      putSteamRingOn(corner);
    });
    expect(view.getByLabelText("Voice input")).toBe(corner);
    expect(steamRingHolder()).toBe(corner);
  });

  it("Quick Access closed when the answer ends: nothing moves", () => {
    const spy = vi.spyOn(navFocusRegistry, "takeNavFocus");
    answerThatEnds(() => {
      ringOnNothing();
      Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
    });
    expect(spy).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBeNull();
  });

  it("a pop-up box open when the answer ends: nothing moves", () => {
    const spy = vi.spyOn(navFocusRegistry, "takeNavFocus");
    answerThatEnds(() => {
      ringOnNothing();
      rememberModalReturnFocus("plugin-help");
    });
    expect(spy).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBeNull();
  });

  it("ring somewhere the person put it (the mode button): it stays there", () => {
    let mode: HTMLElement | null = null;
    answerThatEnds((v) => {
      mode = v.container.querySelector<HTMLElement>(".bonsai-unified-input-actions-right button");
      expect(mode).toBeTruthy();
      putSteamRingOn(mode);
    });
    expect(steamRingHolder()).toBe(mode);
  });

  it("ring already on the question box: no second transfer", () => {
    const fixed = refs();
    const view = render(<MainTabUnifiedAskBar {...buildProps(fixed, { isAsking: true })} />);
    putSteamRingOn(view.getByLabelText("Question"));
    const spy = vi.spyOn(navFocusRegistry, "takeNavFocus");
    view.rerender(<MainTabUnifiedAskBar {...buildProps(fixed, { isAsking: false })} />);
    expect(spy).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBe(view.getByLabelText("Question"));
  });
});

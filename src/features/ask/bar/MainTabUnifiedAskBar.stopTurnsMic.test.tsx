/**
 * Title: A press meant for Stop never starts a recording
 *
 * Purpose: Pin the plan 109 fix for the Deck finding of block A2 (2026-12-01,
 * workshop:test-evidence/plan109-P107-FL-STOPPED-DOWN-01.json, round a2): the ring sat on "Stop generation",
 * the answer finished between the read and the A press, the same corner button turned into "Voice input" in
 * place, and the A started a recording nobody asked for. For a short moment after Stop turns back into the
 * microphone, a press on it is read as the Stop the person meant (the ring goes to the question box) and no
 * recording starts; after that moment the microphone works as before.
 *
 * Does not: Prove the timing on the device -- that is the Deck row after the fix. Steam's nav props
 * (onOKButton) are stripped by the test harness, so the press is driven through onClick, which runs the same
 * handler.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render } from "@testing-library/react";

import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";
import { STOP_TURNS_MIC_GRACE_MS } from "./useAskBarPressHandlers";
import * as navFocusRegistry from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => import("../../../test-harness/fakeDeckyUi"));

function buildProps(overrides: Partial<MainTabUnifiedAskBarProps> = {}): MainTabUnifiedAskBarProps {
  return {
    fullBleedRowStyle: {},
    presetCarouselHostRef: { current: null },
    unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null },
    askBarHostRef: { current: null },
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
    askMode: "speed",
    onAskModeChange: vi.fn(),
    ...overrides,
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date("2026-12-01T17:50:00Z"));
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  navFocusRegistry.resetNavFocusRegistry();
});

/** Show "Stop generation", then let the answer end so the same button reads "Voice input". */
function renderAnswerThatEnds(onMicInput: () => void) {
  const view = render(<MainTabUnifiedAskBar {...buildProps({ isAsking: true, onMicInput })} />);
  expect(view.getByLabelText("Stop generation")).toBeTruthy();
  view.rerender(<MainTabUnifiedAskBar {...buildProps({ isAsking: false, onMicInput })} />);
  return view;
}

describe("Stop turning into Voice input under the ring (plan 109, Deck block A2)", () => {
  it("an A press just after the answer ends starts no recording and hands the ring to the box", () => {
    const spy = vi.spyOn(navFocusRegistry, "takeNavFocus");
    const onMicInput = vi.fn();
    const { getByLabelText } = renderAnswerThatEnds(onMicInput);
    vi.advanceTimersByTime(200);
    // Something earlier in the render already hands the ring to the box; only the press's own hand-off counts.
    spy.mockClear();
    fireEvent.click(getByLabelText("Voice input"));
    expect(onMicInput).not.toHaveBeenCalled();
    expect(spy).toHaveBeenCalledWith("unified-input");
  });

  it("still starts no recording right at the end of the moment", () => {
    const onMicInput = vi.fn();
    const { getByLabelText } = renderAnswerThatEnds(onMicInput);
    vi.advanceTimersByTime(STOP_TURNS_MIC_GRACE_MS - 1);
    fireEvent.click(getByLabelText("Voice input"));
    expect(onMicInput).not.toHaveBeenCalled();
  });

  it("an A press after the moment starts the recording as before", () => {
    const onMicInput = vi.fn();
    const { getByLabelText } = renderAnswerThatEnds(onMicInput);
    vi.advanceTimersByTime(STOP_TURNS_MIC_GRACE_MS + 1);
    fireEvent.click(getByLabelText("Voice input"));
    expect(onMicInput).toHaveBeenCalledTimes(1);
  });

  it("the moment is short enough for a deliberate press, long enough to cover a press already on its way", () => {
    expect(STOP_TURNS_MIC_GRACE_MS).toBeGreaterThanOrEqual(400);
    expect(STOP_TURNS_MIC_GRACE_MS).toBeLessThanOrEqual(1000);
  });

  it("a microphone press with no answer just ended works at once", () => {
    const onMicInput = vi.fn();
    const { getByLabelText } = render(<MainTabUnifiedAskBar {...buildProps({ onMicInput })} />);
    fireEvent.click(getByLabelText("Voice input"));
    expect(onMicInput).toHaveBeenCalledTimes(1);
  });
});

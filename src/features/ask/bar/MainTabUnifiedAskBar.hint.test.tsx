/**
 * Title: Ask bar -> the grey hint in the empty question box, every choice
 * Purpose: Pin that the empty question box shows the hint of Auto, Quick and Deep, letter for letter as board 22 drew it,
 *          on both drawing paths, and that typing a character removes it.
 * Used for: the placeholder and the drawn overlay in MainTabUnifiedAskBar.tsx.
 * Solves: measured on the Deck 2026-10-13: only Strategy showed a hint; Speed and Expert showed none.
 */
import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";

import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";
import { ANSWER_CONTROL_HINTS } from "./answerControlLook";
import { ANSWER_CONTROL_OPTIONS } from "../../settings/bonsaiSettingsSchema";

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
    answerMenu: { control: "auto", onPick: vi.fn() },
    ...overrides,
  };
}

describe("the grey hint in the empty question box", () => {
  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("the three hints are the drawing's words", () => {
    expect(ANSWER_CONTROL_HINTS).toEqual({
      auto: "Ask anything.",
      quick: "Ask, and get a short answer.",
      deep: "Ask something big. It thinks first.",
    });
  });

  for (const control of ANSWER_CONTROL_OPTIONS) {
    it(`${control}: the real field carries that choice's hint, and typing one letter removes it`, () => {
      const { container, rerender } = render(<MainTabUnifiedAskBar {...buildProps({ answerMenu: { control, onPick: vi.fn() } })} />);
      const hinted = Array.from(container.querySelectorAll("[placeholder]")).map((n) => n.getAttribute("placeholder"));
      expect(hinted).toContain(ANSWER_CONTROL_HINTS[control]);
      expect(ANSWER_CONTROL_HINTS[control].length).toBeGreaterThan(10);
      rerender(<MainTabUnifiedAskBar {...buildProps({ answerMenu: { control, onPick: vi.fn() }, unifiedInput: "a" })} />);
      // Once a letter is typed the field is not empty, so its browser hint is not drawn; the bar must not
      // keep its own copy of the hint on screen either.
      expect(container.textContent).not.toContain(ANSWER_CONTROL_HINTS[control]);
    });

    it(`${control}: the drawn overlay shows that choice's hint when empty, and not once a letter is typed`, () => {
      const { container, rerender } = render(
        <MainTabUnifiedAskBar {...buildProps({ answerMenu: { control, onPick: vi.fn() }, usesNativeMultilineField: false })} />,
      );
      const hint = container.querySelector(".bonsai-unified-input-strategy-placeholder");
      expect(hint?.textContent).toBe(ANSWER_CONTROL_HINTS[control]);
      rerender(
        <MainTabUnifiedAskBar {...buildProps({ answerMenu: { control, onPick: vi.fn() }, usesNativeMultilineField: false, unifiedInput: "a" })} />,
      );
      expect(container.querySelector(".bonsai-unified-input-strategy-placeholder")).toBeNull();
    });
  }
});

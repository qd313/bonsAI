/**
 * The help chip owns the suggestion row until it is dismissed (maintainer, 2026-09-01); only then
 * do the preset chips mount. Before this the help chip sat above the chips as its own row.
 */
import React from "react";
import { render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MainTabPresetRow } from "./MainTabPresetRow";
import type { PresetPrompt } from "./presets";
import { PRESET_VISIBLE_SLOTS, type SuggestionCount } from "./presetRowLayout";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { stubReducedMotion } from "../../test-harness/reducedMotion";

const seed = (text: string): PresetPrompt => ({ text, category: "general" });

function renderRow(showPluginHelpChip: boolean, suggestionCount: SuggestionCount = 2) {
  return render(
    <MainTabPresetRow
      suggestedPrompts={[seed("alpha"), seed("bravo"), seed("charlie")]}
      showPluginHelpChip={showPluginHelpChip}
      onOpenPluginHelp={vi.fn()}
      setUnifiedInput={vi.fn()}
      isAsking={false}
      focusUnifiedTextField={() => false}
      presetCarouselHostRef={React.createRef<HTMLDivElement | null>()}
      suggestionCount={suggestionCount}
    />,
  );
}

describe("MainTabPresetRow", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
  });
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  /* Plan 105: there is no chip-animation setting. The row decodes its chips unless the system asks for less motion. */
  it("draws every chip as a decode chip when nothing asks for less motion", () => {
    const { container } = renderRow(false);
    expect(container.querySelectorAll("button.bonsai-preset-glass--decode")).toHaveLength(PRESET_VISIBLE_SLOTS);
  });

  it("draws plain swapping chips, not decode chips, when the system asks for less motion", () => {
    stubReducedMotion(true);
    const { container } = renderRow(false);
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(PRESET_VISIBLE_SLOTS);
    expect(container.querySelectorAll("button.bonsai-preset-glass--decode")).toHaveLength(0);
  });

  it("the help chip owns the whole row while it shows", () => {
    const { container } = renderRow(true);
    expect(container.querySelector(".bonsai-preset-help-chip")).toBeTruthy();
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(0);
  });

  it("once the help chip is dismissed, the preset chips take the row", () => {
    const { container } = renderRow(false);
    expect(container.querySelector(".bonsai-preset-help-chip")).toBeNull();
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(PRESET_VISIBLE_SLOTS);
  });

  /* "One suggestion chip" setting (roadmap [chips] ★★★): two stays the default; this proves the
     row actually forwards the setting down rather than only accepting the prop and ignoring it. */
  it("passes a count of one through to the chips, dropping the row to one", () => {
    const { container } = renderRow(false, 1);
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(1);
  });
});

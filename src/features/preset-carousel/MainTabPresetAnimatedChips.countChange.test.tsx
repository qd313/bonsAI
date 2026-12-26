/**
 * Title: The suggestion row lives through a change of its count
 * Purpose: The saved count can arrive after the row is drawn, or change in Settings. Going from two suggestions to one
 *          must draw one, and going back must draw two, with the moving look and the still one.
 * Used for: MainTabPresetAnimatedChips.tsx and presetDecodeSlots.tsx.
 */
import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { MainTabPresetAnimatedChips } from "./MainTabPresetAnimatedChips";
import type { PresetPrompt } from "./presets";

const SEEDS: PresetPrompt[] = ["alpha", "bravo", "charlie"].map((text) => ({ text, category: "general" }));
const noop = () => {};
const row = (mode: "decode" | "static", one: boolean) => (
  <MainTabPresetAnimatedChips seeds={SEEDS} setUnifiedInput={noop} animationMode={mode} presetSingleChip={one} />
);

describe.each(["decode", "static"] as const)("the %s row", (mode) => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    vi.useFakeTimers();
  });
  afterEach(() => vi.useRealTimers());

  it.each([
    ["two become one", false, 1],
    ["one becomes two", true, 2],
  ])("%s while it is on screen", (_name, startsWithOne, ends) => {
    const { container, rerender } = render(row(mode, startsWithOne));
    act(() => void vi.advanceTimersByTime(300));
    rerender(row(mode, !startsWithOne));
    act(() => void vi.advanceTimersByTime(300));
    expect(container.querySelectorAll(".bonsai-preset-carousel-slot")).toHaveLength(ends);
  });
});

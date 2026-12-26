import { beforeEach, describe, expect, it, vi } from "vitest";

import {
  registerNavFocus,
  unregisterNavFocus,
  resetNavFocusRegistry,
  takeNavFocus,
  type NavRefHolder,
} from "./navFocusRegistry";

/** Stands in for the object Steam assigns to a `navRef`. */
function steamNavRef(takeFocus: (gamepad?: boolean) => unknown): NavRefHolder {
  return { current: { TakeFocus: takeFocus } };
}

describe("nav focus registry", () => {
  beforeEach(() => {
    resetNavFocusRegistry();
  });

  it("hands focus to a registered target", () => {
    const takeFocus = vi.fn(() => true);
    registerNavFocus("preset-carousel", steamNavRef(takeFocus));

    expect(takeNavFocus("preset-carousel")).toBe(true);
    // `true` marks the move as gamepad-sourced, which is what a D-pad press is.
    expect(takeFocus).toHaveBeenCalledWith(true);
  });

  it("reports false for a target that was never registered", () => {
    expect(takeNavFocus("session-summary-card")).toBe(false);
  });

  /*
   * The case that matters most: Decky's types do not declare `navRef`, so if the prop ever stops
   * being forwarded, `current` stays null. That must read as "cannot move" so the caller falls
   * through to its DOM fallback instead of reporting a move that did not happen — reporting a
   * phantom move is precisely what made three fixes look correct while nothing moved on device.
   */
  it("reports false when Decky never populated the ref", () => {
    registerNavFocus("preset-carousel", { current: null });

    expect(takeNavFocus("preset-carousel")).toBe(false);
  });

  it("reports false when the ref holds something without TakeFocus", () => {
    registerNavFocus("preset-carousel", { current: {} });
    expect(takeNavFocus("preset-carousel")).toBe(false);
  });

  it("treats an explicit false from Steam as a refused move", () => {
    registerNavFocus("preset-carousel", steamNavRef(() => false));
    expect(takeNavFocus("preset-carousel")).toBe(false);
  });

  it("treats a void return as success, since Steam's wrapper does not always return", () => {
    registerNavFocus("preset-carousel", steamNavRef(() => undefined));
    expect(takeNavFocus("preset-carousel")).toBe(true);
  });

  it("survives a target that throws", () => {
    registerNavFocus("preset-carousel", steamNavRef(() => {
      throw new Error("detached nav node");
    }));

    expect(() => takeNavFocus("preset-carousel")).not.toThrow();
    expect(takeNavFocus("preset-carousel")).toBe(false);
  });

  it("forgets a target on unmount", () => {
    const row = steamNavRef(() => true);
    registerNavFocus("tab-bar", row);
    expect(takeNavFocus("tab-bar")).toBe(true);

    // The unmount cleanup names the holder it registered, so it can only drop its own entry.
    unregisterNavFocus("tab-bar", row);

    expect(takeNavFocus("tab-bar")).toBe(false);
  });
});

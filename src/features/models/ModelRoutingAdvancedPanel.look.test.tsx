/**
 * How it works: the "Read model policy (README)…" button in the AI models box, drawn on its own. Steam paints a button
 * with no fill of its own white all the time, so it must carry the plugin's gray fill and the white-frame class.
 * Deck check (P118-32B): AI models, Advanced: the button is gray, and gets the white frame when highlighted.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ModelRoutingAdvancedPanel } from "./ModelRoutingAdvancedPanel";
import { FOCUS_RING_BTN_CLASS, FOCUS_RING_INSET_CLASS, SETTINGS_GLASS_BTN } from "../../styles/settingsGlassButton";

function draw(onReadModelPolicy = vi.fn()) {
  render(
    <ModelRoutingAdvancedPanel
      modelPolicyTier="open_source_only"
      modelAllowHighVramFallbacks={false}
      onModelAllowHighVramFallbacksChange={vi.fn()}
      onUseUnknownModelsChange={vi.fn()}
      onReadModelPolicy={onReadModelPolicy}
    />,
  );
  return screen.getByText("Read model policy (README)…") as HTMLButtonElement;
}

describe("the Read model policy button", () => {
  it("is drawn gray with the white frame class, not as Steam's white button", () => {
    const button = draw();
    const glass = document.createElement("button");
    Object.assign(glass.style, SETTINGS_GLASS_BTN);
    expect(button.style.background).toBe(glass.style.background);
    expect(button.style.border).toBe(glass.style.border);
    expect(button.style.color).toBe(glass.style.color);
    expect(button.style.width).toBe("fit-content");
    expect(button.classList.contains(FOCUS_RING_BTN_CLASS)).toBe(true);
    // The box round it ends at the button's own bottom edge (plan118-T2-GRAY.json): the frame goes inside.
    expect(button.classList.contains(FOCUS_RING_INSET_CLASS)).toBe(true);
  });

  it("still opens the policy on a click", () => {
    const read = vi.fn();
    fireEvent.click(draw(read));
    expect(read).toHaveBeenCalledTimes(1);
  });
});

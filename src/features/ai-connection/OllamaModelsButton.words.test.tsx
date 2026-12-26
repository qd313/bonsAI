/**
 * Title: The AI models button's words fit, and "Recommended" moved to its help line
 * Purpose: Board 24, tab 5: "Open source only (recommended)" was cut with three dots on the Deck, and at Large text
 *          "Also try open-weight models" too. The button now says the short names; "Recommended" is in the help line,
 *          shown while the highlight is on the button, and only for "Open source only".
 * Used for: OllamaModelsButton.tsx and the tier labels in modelPolicy.ts.
 * Does not: Measure pixels; the widths were measured on the drawing, and the Deck look is the check.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => await import("../../test-harness/fakeDeckyUi"));

import { OllamaModelsButton } from "./OllamaModelsButton";
import { HELP_TEXT_ATTR } from "../folded-tabs/useHelpStrip";
import type { ModelPolicyTierId } from "../models/modelPolicy";

afterEach(() => cleanup());

const button = (tier: ModelPolicyTierId) =>
  render(<OllamaModelsButton modelPolicyTier={tier} onOpen={() => {}} onMoveUp={() => false} onMoveDown={() => false} />)
    .container.querySelector("button")!;

describe("the AI models button's words", () => {
  it.each([
    ["open_source_only", "Open source only"],
    ["open_weight", "Also open-weight models"],
    ["non_foss", "Any installed model"],
  ] as const)("%s reads %s", (tier, words) => {
    expect(button(tier).textContent).toBe(`AI models${words}›`);
  });

  it("says Recommended in the help line at Open source only", () => {
    const b = button("open_source_only");
    expect(b.getAttribute("data-bonsai-help-label")).toBe("AI models");
    expect(b.getAttribute(HELP_TEXT_ATTR)).toBe("Recommended. Uses only models with an open-source license.");
  });

  it.each(["open_weight", "non_foss"] as const)("says Recommended nowhere at %s", (tier) => {
    expect(button(tier).getAttribute(HELP_TEXT_ATTR)).toBeNull();
  });
});

/**
 * Title: The starter-set box's line on time is one short sentence pair
 *
 * Purpose: Plan 93 lane B9 (the maintainer, 2026-10-13: every warning should be much shorter) cut the time and power hint under
 * the starter-set and Install Ollama download boxes from 48 words to 22. Plan 107 (board 6 tab 9, the pick "Short: 80 words in
 * place of 238") cut it again: one line, "It can take a while. Keep the Deck awake and online.", with "Keep Ollama running" and
 * "Plug in if you can" left out. This pins that line in the box and that the two left-out sentences stay gone.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { starterSetBoxWords } from "../models/localOllamaStarterSet";

describe("the starter-set box's line on time", () => {
  it("is one short line that says it takes a while and to keep the Deck awake and online, with no plug-in advice", () => {
    for (const asked of [false, true]) {
      const { container } = render(<>{starterSetBoxWords(asked).after}</>);
      const text = container.textContent ?? "";
      expect(text).toContain("It can take a while. Keep the Deck awake and online.");
      expect(text).not.toContain("Plug in");
      expect(text).not.toContain("Keep Ollama running");
      expect(text).not.toMatch(/Tier.?1 batches|powering down/);
    }
  });
});

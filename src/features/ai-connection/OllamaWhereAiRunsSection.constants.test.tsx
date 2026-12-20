/**
 * Title: The starter set's size line and its time line
 *
 * Purpose: Pin the two words that come from one function, no screen drawn for the first: the size line of the starter
 * set ("About 6.9 GB in all:", not called FOSS) and the short line on time under the starter-set box.
 *
 * Used for: starterSetSizeLine and starterSetBoxWords (localOllamaStarterSet).
 *
 * Does not: test the section that shows these words.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { starterSetBoxWords, starterSetSizeLine } from "../models/localOllamaStarterSet";

// From OllamaWhereAiRunsSection.constants.test.tsx (it had no header).
{
  const LOCAL_SETUP_SIZE_TIER1_ESSENTIALS_GIB = starterSetSizeLine(true);

  // Licence labels pass (plan 77): the default picture model's 3B size is under Qwen's own
  // licence on Qwen's card, so the Tier 1 essentials line must not call it "FOSS".
  describe("Tier 1 essentials size line", () => {
    it("does not call the download FOSS", () => {
      expect(LOCAL_SETUP_SIZE_TIER1_ESSENTIALS_GIB).not.toMatch(/FOSS/i);
      // The short box (plan 107): the size alone, with no list of the pieces.
      expect(LOCAL_SETUP_SIZE_TIER1_ESSENTIALS_GIB).toBe("About 6.9 GB in all:");
    });
  });
}

// Title: The starter-set box's line on time is one short sentence pair
//
// Purpose: Plan 93 lane B9 (the maintainer, 2026-10-13: every warning should be much shorter) cut the time and power hint under
// the starter-set and Install Ollama download boxes from 48 words to 22. Plan 107 (board 6 tab 9, the pick "Short: 80 words in
// place of 238") cut it again: one line, "Keep the Deck awake and online. It takes a while.", with "Keep Ollama running" and
// "Plug in if you can" left out. This pins that line in the box and that the two left-out sentences stay gone.
{
  describe("the starter-set box's line on time", () => {
    it("is one short line that says it takes a while and to keep the Deck awake and online, with no plug-in advice", () => {
      for (const asked of [false, true]) {
        const { container } = render(<>{starterSetBoxWords(asked).after}</>);
        const text = container.textContent ?? "";
        expect(text).toContain("Keep the Deck awake and online. It takes a while.");
        expect(text).not.toContain("Plug in");
        expect(text).not.toContain("Keep Ollama running");
        expect(text).not.toMatch(/Tier.?1 batches|powering down/);
      }
    });
  });
}

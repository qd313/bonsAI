/**
 * Title: A sentence beside a second mark is there when a cover is opened
 * Purpose: Pin what a player sees after pressing A on a cover whose words hold a mark of three backticks with a
 *          sentence beside it: the sentence is there, with covers on and with covers off.
 * Used for: MainTabBonsaiAiMarkdownChunk.tsx and keepSentencesBesideMarks.ts.
 * Solves: Markdown read the sentence as a code box's language, which is never shown.
 * Does not: Decide where a cover ends; the back end does that.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { MainTabBonsaiAiMarkdownChunk, resetSpoilerFenceOpenCountForTests } from "./MainTabBonsaiAiMarkdownChunk";

const F = "`".repeat(3);
const cover = (words: string, mark: string = F) => `Go left.\n\n${mark}bonsai-spoiler\n${words}\n${mark}\n`;

function opened(source: string, masking = true): HTMLElement {
  const { container } = render(<MainTabBonsaiAiMarkdownChunk source={source} spoilerMaskingEnabled={masking} />);
  if (masking) {
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement);
  }
  return container;
}

describe("a sentence beside a second mark inside a cover", () => {
  afterEach(() => {
    cleanup();
    resetSpoilerFenceOpenCountForTests();
  });

  for (const line of [
    `${F} Phase two. Watch out.`,
    `${F} then he jumps twice`,
    `${F}Phase two. Watch out.`,
    `${F} Retreat!`,
    `- ${F} Phase two. Watch out.`,
  ]) {
    for (const masking of [true, false]) {
      it(`is shown (${line}, covers ${masking ? "on" : "off"})`, () => {
        const container = opened(cover(`Press A.\n${line}\nThe boss is your father.`), masking);
        const sentence = line.slice(line.indexOf(F) + F.length).trim();
        expect(container.textContent).toContain(sentence);
        expect(container.textContent).toContain("The boss is your father.");
        expect(container.querySelector("pre code")).toBeNull(); // no code box among the words
      });
    }
  }

  it("leaves a real code box inside a cover as it was", () => {
    for (const name of ["", "json", " bash", "c#"]) {
      const container = opened(cover(`Type this.\n${F}${name}\nRun! Then heal.\n${F}`, "`" + F));
      expect(container.querySelector("pre code")!.textContent).toBe("Run! Then heal.\n");
      cleanup();
    }
  });
});

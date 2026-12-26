/**
 * Title: A cover the reader opened does not open the next cover that stands in its place (plan 118, package 3)
 *
 * Purpose: While an answer is written the back end may cover an earlier sentence. React keeps a drawn cover by its
 * place among the covers, so the new one took over the opened one's state and its words could be read at once.
 *
 * Used for: nothing -- these are tests of the cover in MainTabBonsaiAiMarkdownChunk.tsx, on the words on screen.
 *
 * Does not: Cover the whole live answer; buildAnswerSections.livePart.test.tsx does.
 */
import { fireEvent, render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { MainTabBonsaiAiMarkdownChunk } from "./MainTabBonsaiAiMarkdownChunk";

const cover = (words: string) => `\`\`\`bonsai-spoiler\n${words}\n\`\`\``;
const chunk = (source: string) => <MainTabBonsaiAiMarkdownChunk source={source} spoilerMaskingEnabled />;

describe("an opened cover", () => {
  it("stays shut for other words put in its place", () => {
    const { container, rerender } = render(chunk(`Walk on.\n${cover("The Hollow Knight turns.")}`));
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
    expect(container.textContent).toContain("The Hollow Knight turns.");
    rerender(chunk(`${cover("Walk past Hornet.")}\n${cover("The Hollow Knight turns.")}`));
    expect(container.textContent).not.toMatch(/Hornet|Hollow/);
    expect(container.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(2);
  });

  it("stays open while its own words grow, and when the last word is taken back", () => {
    const { container, rerender } = render(chunk(cover("The Hollow Knight tu")));
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
    for (const words of ["The Hollow Knight turns.", "The Hollow Knight", "The Hollow Knight turns. Run."]) {
      rerender(chunk(cover(words)));
      expect(container.textContent).toContain(words);
    }
  });
});

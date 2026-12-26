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

  it("stays open while its own sentence grows, and when the last word is taken back", () => {
    const { container, rerender } = render(chunk(cover("The Hollow Knight tu")));
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
    for (const words of ["The Hollow Knight turns", "The Hollow Knight", "The Hollow Knight turns on you."]) {
      rerender(chunk(cover(words)));
      expect(container.textContent).toContain(words);
    }
  });

  /* Each list is one place on the page, drawing after drawing; the cover is opened on the first. */
  it.each([
    ["another sentence that began with the same word", ["The Radiance is the true boss", "The", "The Hollow Knight dies"]],
    ["another sentence, one drawing later", ["The Radiance is the true boss", "The Hollow Knight dies"]],
    ["another sentence with a few letters in common", ["The Ho", "The Hornet returns"]],
    ["the rest after more than one word was taken back", ["The Radiance is the true boss", "The Radiance is the"]],
    ["the next sentence, in a cover of two", ["The Soul Master teleports.", "The Soul Master teleports. The Traitor"]],
    ["the next line, in a cover of two", ["The Soul Master teleports", "The Soul Master teleports\nThe Traitor"]],
  ])("is shut again for %s", (_name, drawings) => {
    const { container, rerender } = render(chunk(cover(drawings[0]!)));
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
    for (const words of drawings.slice(1)) rerender(chunk(cover(words)));
    expect(container.querySelector(".bonsai-spoiler-expanded")).toBeNull();
    expect(container.textContent).not.toContain(drawings[drawings.length - 1]!);
  });

  it("keeps the highlight when it shuts by itself, and leaves it alone when it is elsewhere", () => {
    for (const inside of [true, false]) {
      const { container, rerender, unmount } = render(chunk(cover("The Soul Master teleports.")));
      fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button")!);
      const hide = container.querySelector<HTMLElement>(".bonsai-spoiler-collapse-target")!;
      if (inside) hide.classList.add("gpfocus"); // where Steam says its ring is
      const taken: Element[] = [];
      const focus = HTMLElement.prototype.focus;
      HTMLElement.prototype.focus = function (this: HTMLElement) {
        taken.push(this);
      };
      rerender(chunk(cover("The Traitor Lord waits in the garden.")));
      HTMLElement.prototype.focus = focus;
      expect(taken).toEqual(inside ? [container.querySelector(".bonsai-spoiler-reveal-target")] : []);
      unmount();
    }
  });
});

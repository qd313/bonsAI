/**
 * Title: Caveman's picture
 * Purpose: Caveman draws a club of its own on its disc, not the question-mark crate an unknown character gets.
 * Used for: Guarding CharacterPropGlyph.tsx.
 * Does not: Judge how the club looks.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CharacterRoleplayEmoticon } from "./CharacterRoleplayEmoticon";

const art = (presetId: string): string => {
  const { container } = render(<CharacterRoleplayEmoticon presetId={presetId} size={26} />);
  return [...container.querySelectorAll("path, rect")].map((n) => n.getAttribute("d") ?? n.outerHTML).join("|");
};

describe("the Caveman avatar", () => {
  it("draws the club", () => {
    expect(art("caveman")).toContain("M5 21l6-9");
    expect(art("caveman")).not.toBe(art("not_a_character"));
  });
});

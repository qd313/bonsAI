/**
 * Title: "Install the AI on this Deck?" fits the Deck's own screen, at Normal and at Large text
 *
 * Purpose: The box has a stop above its buttons, so Up and Down move the ring and its words cannot scroll: all of it has
 * to show at once. Steam leaves 351.5 points for what a box draws on the Deck's own screen (deckPopupFit.ts). This adds up
 * the drawn box from its own styles (fonts, line heights, paddings, margins), counting a line for every run of letters the
 * box's width holds, for every choice of pieces left out at first setup.
 *
 * Does not: Lay out in Steam's font. A letter is taken as a little over half its size, wider than it is on average, so a
 * box that fits here does not come out taller on the Deck. Drawn in a real browser with Arial the box came to 289 points
 * on Normal and 317 on Large (mock-up board 28 says 291 and 317); the Deck check does the rest.
 */
import { describe, expect, it } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

import { DECK_POPUP_FRAME_PX, DECK_POPUP_ROOM } from "../../test-harness/deckPopupFit";
import { InstallAiBox } from "./InstallAiBox";
import type { StarterLeftOut } from "./starterSetLeftOut";

/** The width the words have inside a Steam box on the Deck (measured for the first-time box). */
const WIDTH = 574;
/** A letter's width as a share of its size, taken high. */
const LETTER = 0.53;

type Font = { px: number; line: number };

const num = (value: string) => (value ? Number(/(-?[\d.]+)px/.exec(value)?.[1] ?? 0) : 0);

/** The height of one element at Text size `scale`: its own words and its blocks, plus its padding, border and margin. */
function heightOf(el: HTMLElement, scale: number, inherited: Font, width: number): number {
  const style = el.style;
  const size = /calc\(([\d.]+)px/.exec(style.fontSize)?.[1];
  const font: Font = { px: size ? Number(size) * scale : inherited.px, line: Number(style.lineHeight) || inherited.line };
  const [top, , bottom = top] = (style.padding || "0").split(" ").map((v) => Number.parseFloat(v));
  const around = top! + bottom! + num(style.borderBottom) + num(style.marginBottom) + num(style.marginTop);
  if (el.tagName === "svg") return 22;
  const children = Array.from(el.children) as HTMLElement[];
  if (style.display === "grid") {
    // A row: the tick, the words, and on the first row the site tag, side by side.
    const textWidth = width - 40 - (children.length > 2 ? 270 : 0);
    return Math.max(...children.map((c) => heightOf(c, scale, font, textWidth))) + around;
  }
  if (style.display === "flex" && style.justifyContent === "space-between") {
    return Math.max(...children.map((c) => heightOf(c, scale, font, width))) + around;
  }
  const own = Array.from(el.childNodes)
    .filter((n) => n.nodeType === Node.TEXT_NODE)
    .map((n) => n.textContent ?? "")
    .join("");
  const lines = own.trim() ? Math.max(1, Math.ceil((own.length * font.px * LETTER) / width)) : 0;
  return lines * font.px * font.line + children.reduce((sum, c) => sum + heightOf(c, scale, font, width), 0) + around;
}

/** Everything the box draws, title to buttons. */
function drawnHeight(page: HTMLElement, scale: number): number {
  const root = page.querySelector<HTMLElement>(".bonsai-prose")!;
  const [title, words, buttons] = Array.from(root.children) as HTMLElement[];
  const base: Font = { px: 12 * scale, line: 1.45 };
  expect(words!.style.maxHeight).toBe("");
  const buttonsHigh = Math.max(...Array.from(buttons!.querySelectorAll("button")).map((b) => num(b.style.height)));
  return (
    heightOf(title!, scale, base, WIDTH) +
    heightOf(words!.firstElementChild as HTMLElement, scale, base, WIDTH) +
    num(words!.style.marginBottom) +
    buttonsHigh
  );
}

const ROOM = DECK_POPUP_ROOM - 2 * DECK_POPUP_FRAME_PX;
const CASES: ReadonlyArray<[string, StarterLeftOut[]]> = [
  ["nothing left out", []],
  ["the note-search model left out", ["note_search"]],
  ["voice left out", ["voice"]],
  ["both left out", ["note_search", "voice"]],
];

describe.each(CASES)("the install box, %s", (_name, leftOut) => {
  it.each([
    ["Normal", 1],
    ["Large", 1.15],
  ])("fits at %s text, ticked and unticked", (_size, scale) => {
    const view = render(<InstallAiBox leftOut={leftOut} onCancel={() => {}} onInstall={() => {}} />);
    expect(ROOM).toBe(351.5);
    const ticked = drawnHeight(view.container, scale);
    expect(ticked).toBeLessThanOrEqual(ROOM);
    expect(ticked).toBeGreaterThan(200);
    fireEvent.click(view.getByRole("switch", { name: "Starter models" }));
    expect(drawnHeight(view.container, scale)).toBeLessThanOrEqual(ticked);
    cleanup();
  });
});

/**
 * Title: The ring round a note in "Your notes" is whole at all four edges of the list
 *
 * Purpose: The ring is drawn outside a button and the list of notes scrolls, so it cuts off whatever sticks out of
 * it: on the Deck the first note's ring lost its top and left side (plan114-B46-NOTES-LIST-sheet.png). This draws the
 * sheet with the popup's own stylesheet, puts Steam's ring marker on a note and reads how far the drawn ring reaches.
 * The list must give that much room inside its own edge on every side, and give it back with a margin as wide, so no
 * line of the box moves and nothing starts to scroll that did not before.
 *
 * Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
 */
import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const Root = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return { ...stubs, Focusable: SteamRingFocusable, ModalRoot: Root };
});

import { UserNotesSheet } from "./UserNotesSheet";
import type { UserNote } from "../search-tab/searchTypes";
import { putSteamRingOn } from "../../test-harness/steamRing";

const note = (id: string): UserNote => ({
  id, text: `Note ${id}.`, app_id: "1", game_title: "Portal 2", on: true, created_at: "2026-12-23T03:15:00Z", source_turn_id: "",
});

const SIDES = ["Top", "Right", "Bottom", "Left"] as const;
const px = (value: string) => parseFloat(value) || 0;

async function mountList() {
  const out = render(<UserNotesSheet onClose={() => {}} load={async () => [note("a"), note("b")]} />);
  await act(async () => {
    await Promise.resolve();
  });
  const first = out.container.querySelector<HTMLElement>("[data-bonsai-user-note] [aria-pressed]")!;
  return { first, list: first.closest<HTMLElement>("[data-bonsai-user-note]")!.parentElement! };
}

/** How far outside its button the ring is drawn: the outline's offset and width, read off the popup's stylesheet. */
function ringReach(button: HTMLElement): number {
  putSteamRingOn(button);
  const drawn = getComputedStyle(button);
  const width = px(drawn.outlineWidth) || px(/(\d+(?:\.\d+)?)px/.exec(drawn.outline)?.[1] ?? "");
  return width + px(drawn.outlineOffset);
}

afterEach(() => cleanup());

describe("room for the ring in the notes list", () => {
  it("leaves the whole ring at the top, the right, the bottom and the left of the list", async () => {
    const { first, list } = await mountList();
    const reach = ringReach(first);
    expect(reach, "the ring the popup draws").toBeGreaterThanOrEqual(4);
    const drawn = getComputedStyle(list);
    for (const side of SIDES) expect(px(drawn[`padding${side}`]), side).toBeGreaterThanOrEqual(reach);
    /* A browser scrolling a note into view keeps the same room, so the ring stays whole in a long list too. */
    expect(px(list.style.scrollPadding), "scroll-padding").toBeGreaterThanOrEqual(reach);
  });

  it("moves no line of the box and caps the list's height as before", async () => {
    const { list } = await mountList();
    const drawn = getComputedStyle(list);
    for (const side of SIDES) expect(px(drawn[`margin${side}`]) + px(drawn[`padding${side}`]), side).toBe(0);
    /* The cap still measures the notes alone, so a list that fitted does not start to scroll. */
    expect(list.style.maxHeight).toBe("46vh");
    expect(list.style.boxSizing).toBe("content-box");
  });
});

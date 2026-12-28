/**
 * Title: A tip on a note card is called by its proper name
 *
 * Purpose: A shared tip's name in the library is its topic word ("desktop_mode"). Draws the "From the notes" block and
 * the credit list in Show details and reads the names off the screen.
 * Used for: `npx vitest run`.
 * Solves: "Desktop_mode" and "Steam_input" printed with their underscores.
 * Does not: Change the stored name: "mark as wrong" goes on matching it, which the last test holds.
 */
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";
import { buildKbNotesBlockElement, kbNoteDisplayName } from "./buildKbNotesBlockElement";
import { creditCardLabel, CREDITS_SHOWN } from "../answer/details/contextChipsFromSnapshot";
import type { KbAttachedNote } from "../../types/inputTransparency";


afterEach(cleanup);

function tip(name: string): KbAttachedNote {
  return {
    name,
    domain: "compat",
    kind: "tip",
    card: "Some words.",
    game_title: "",
    source_host: "",
    spoiler_protected: false,
  } as unknown as KbAttachedNote;
}

function drawnNames(names: string[]): string {
  const { container } = render(
    buildKbNotesBlockElement({
      turnKey: "turn-1",
      notes: names.map(tip),
      open: true,
      onToggle: () => {},
      onMoveUp: () => false,
      onMoveDown: () => false,
      headerRef: () => {},
    })!,
  );
  return container.textContent ?? "";
}

describe("a tip's name on the note card", () => {
  it.each([
    ["desktop_mode", "Desktop mode"],
    ["steam_input", "Steam Input"],
    ["gaming_mode", "Gaming mode"],
    ["steam_frame", "Steam Frame"],
    ["steam_machine", "Steam Machine"],
    ["windows_steam", "Steam on Windows"],
    ["bpm", "Big Picture mode"],
    ["steamvr", "SteamVR"],
    ["proton", "Proton"],
  ])("%s reads %s", (raw, proper) => {
    const text = drawnNames([raw, raw]);
    expect(text).toContain(`${proper} · From the shared Deck tips`);
    expect(text).not.toContain("_");
  });

  it("writes a topic nobody has listed yet without its underscore", () => {
    expect(drawnNames(["frame_limit"])).toContain("Frame limit");
  });

  it("is written the same way in the credit list, under a game and under the shared tips", () => {
    expect(creditCardLabel("Shared troubleshooting — desktop_mode", CREDITS_SHOWN)).toBe("Shared troubleshooting — Desktop mode");
    expect(creditCardLabel("Hades — steam_input", CREDITS_SHOWN)).toBe("Hades — Steam Input");
    expect(creditCardLabel("Hades — Weapons", CREDITS_SHOWN)).toBe("Hades — Weapons");
  });

  it("is only drawn that way: the note keeps the name it is marked wrong by", () => {
    const note = tip("desktop_mode");
    expect(kbNoteDisplayName(note)).toBe("Desktop mode");
    expect(note.name).toBe("desktop_mode");
  });
});

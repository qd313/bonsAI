/**
 * Title: No grey frame is left where "Change it" stood
 *
 * Purpose: A on "Change it" under an answer changes the text's size, so everything on the page moves, and the button that
 * held the highlight ("Change it", now "Undo") goes elsewhere. The buttons of this line draw the white ring themselves,
 * and Steam's frame is off on them.
 *
 * Used for: AskSettingLine.tsx.
 *
 * Solves: seen on the Deck, 5 of 5: Steam places its frame once, when a control takes the highlight, on a layer above the
 * panel. An empty grey frame stayed where the button had been, over the answer's words.
 *
 * Does not: See Steam's frame. The Deck check does.
 */
import { render } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => await import("../../test-harness/fakeDeckyUi"));

import { buildUserNotesSection } from "../user-notes/userNotes";
import { AskSettingLine } from "./AskSettingLine";

describe("the buttons of the line about a setting", () => {
  it("turn Steam's frame off and wear the plugin's own ring", () => {
    const { container } = render(
      <AskSettingLine buttons={[{ label: "Change it", onPress: () => {} }, { label: "No", onPress: () => {} }]}>
        Change Text size to Large?
      </AskSettingLine>,
    );
    const buttons = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-note-card__btn"));
    expect(buttons).toHaveLength(2);
    for (const button of buttons) expect(button.getAttribute("data-no-focus-ring"), button.textContent ?? "").toBe("true");
    /* Drawn while Steam marks the button, with or without the page's focus. */
    expect(buildUserNotesSection()).toMatch(/\.bonsai-note-card__btn\.gpfocus,[\s\S]{0,300}?outline:\s*2px solid/);
  });
});

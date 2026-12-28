/**
 * Title: The chosen Speech model is the same gray as every other chosen button on Settings
 * Purpose: Board 24, tab 4: "Faster" and "More accurate" were blue-green when chosen, alone on the Settings tab.
 *          They now wear exactly what SettingsTabChoiceRow's buttons wear, chosen and not.
 * Used for: VoiceInputSettingsSection.tsx and choiceButtonStyle.ts.
 * Does not: Look at pixels, or press anything on a Deck.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => await import("../../test-harness/fakeDeckyUi"));

import { VoiceInputSettingsSection } from "./VoiceInputSettingsSection";
import { SettingsTabChoiceRow } from "../settings/SettingsTabChoiceRow";

afterEach(() => cleanup());

const PAINT = ["background", "border", "color", "boxShadow", "fontWeight"] as const;
const paint = (b: HTMLElement) => PAINT.map((k) => `${k}: ${b.style[k]}`);

describe("the Speech model buttons", () => {
  it("are painted like the other choice rows' buttons, the chosen one and the other one", () => {
    const voice = render(<VoiceInputSettingsSection voiceSttModel="base.en" setVoiceSttModel={() => {}} microphoneAccessEnabled />);
    const row = render(
      <SettingsTabChoiceRow
        label="Picture quality"
        options={[{ id: "a", label: "A" }, { id: "b", label: "B" }]}
        value="b"
        onPick={() => {}}
      />,
    );
    const pick = (root: HTMLElement, pressed: boolean) => root.querySelector<HTMLElement>(`button[aria-pressed="${pressed}"]`)!;
    expect(paint(pick(voice.container, true))).toEqual(paint(pick(row.container, true)));
    expect(paint(pick(voice.container, false))).toEqual(paint(pick(row.container, false)));
  });
});

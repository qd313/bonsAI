/**
 * Title: The white frame on a slider's knob, with the panel's page in and out of the browser's focus
 * Purpose: Steam's own frame is switched off on a knob and the knob drew its own on the page's focus event alone, which
 *          never comes once the page has lost its focus: the highlight vanished on every slider. Steam still tells the
 *          knob itself, and the frame must follow that, on and off.
 * Used for: DeckFocusSlider.tsx and SettingsTabConnectionTimeoutSlider.tsx, which shares its knob.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { Focusable } from "@decky/ui";
import { DeckFocusSlider } from "./DeckFocusSlider";
import { SettingsTabConnectionTimeoutSlider } from "./SettingsTabConnectionTimeoutSlider";

let page: PanelPage;
let stops: HTMLElement[];

beforeEach(() => {
  page = mountPanelPage({ steamCalls: true });
  render(
    <>
      <Focusable>before</Focusable>
      <DeckFocusSlider
        header="Unload delay"
        thumbPct={40}
        editToggle
        onSelectClientX={() => {}}
        onStepLeft={() => {}}
        onStepRight={() => {}}
        getThumbDotStyle={({ editing }) => ({ color: editing ? "green" : "white" })}
      />
      <SettingsTabConnectionTimeoutSlider warningSec={30} timeoutSec={120} onChange={() => {}} />
    </>,
    { container: page.host },
  );
  stops = Array.from(page.host.querySelectorAll<HTMLElement>('[data-decky-ui="Focusable"]'));
  /* Decky stamps tabindex on what Steam navigates; the stubs do not. */
  stops.forEach((el) => el.setAttribute("tabindex", "0"));
});
afterEach(() => {
  cleanup();
  page.remove();
});

const moveTo = (i: number) => act(() => page.steamMove(stops[i]!));
const dot = (i: number) => stops[i]!.firstElementChild as HTMLElement;
/** Which of the stops draws the knob's white frame. */
const framed = () => [1, 2, 3].filter((i) => dot(i).style.outline !== "");

describe.each([{ focus: "present", focused: true }, { focus: "lost", focused: false }])("the page's focus $focus", ({ focused }) => {
  beforeEach(() => page.setFocused(focused));

  it("each knob draws its frame while the highlight is on it, and only that one", () => {
    for (const i of [1, 2, 3, 2, 1, 0]) {
      moveTo(i);
      expect(framed()).toEqual(i === 0 ? [] : [i]);
    }
  });

  it("the highlight leaving a knob that is being moved ends the moving", () => {
    moveTo(1);
    act(() => void (stops[1] as PanelNavEl).__nav!.onActivate!());
    expect(dot(1).style.color).toBe("green");
    moveTo(0);
    expect(dot(1).style.color).toBe("white");
  });

  it("one press Right goes from the first wait knob to the second, one press Left comes back", () => {
    moveTo(2);
    act(() => void page.press("onMoveRight"));
    expect(framed()).toEqual([3]);
    expect(stops.indexOf(page.ring()!)).toBe(3);
    act(() => void page.press("onMoveLeft"));
    expect(framed()).toEqual([2]);
    expect(stops.indexOf(page.ring()!)).toBe(2);
    expect(stops.indexOf(page.active()!)).toBe(2);
  });
});

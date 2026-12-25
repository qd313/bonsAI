/**
 * Title: Where the highlight is in the mode menu, from the press that opens it to the press that closes it
 * Purpose: Open the menu on the real question box and read Steam's ring after every press: it starts on the choice that
 *          is chosen now, Up and Down meet each row once, Down holds on the last, and Up from the first, B and A give
 *          the ring back to the mode button. Also with the menu's height known late, when a ring asked for too early
 *          used to be lost.
 * Used for: MainTabAskModeMenuPopover.tsx, and the mode button in MainTabUnifiedAskBar.tsx.
 * Solves: The page is lostFocusPanel.tsx's: a plain focus() moves the ring only while the page has the browser's focus,
 *         and every walk is made with that focus present and gone. A Decky Button here keeps no Up or Down, as on the
 *         Deck, and nothing under `visibility: hidden` takes the focus, as in a browser.
 * Does not: Measure where the menu stands or whether its rows fit at every Text size: that is a Deck look.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const NavButton = withPanelNav(stubs.Button);
  const DeckButton = React.forwardRef<HTMLElement, Record<string, unknown>>(function DeckButton(props, ref) {
    const { onMoveUp: _up, onMoveDown: _down, ...rest } = props;
    return <NavButton {...rest} ref={ref} />;
  });
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), TextField: withPanelNav(stubs.TextField), Button: DeckButton };
});

import { MainTabUnifiedAskBar } from "./MainTabUnifiedAskBar";

const ROWS = ["auto", "speed", "strategy", "expert"];
const FIRST = ROWS[0]!;
const LAST = ROWS[ROWS.length - 1]!;
const MODE_BUTTON = "the mode button";

let page: PanelPage;
/** How many times the menu's height still reads 0. */
let emptyMeasures = 0;
const onPick = vi.fn();

function mount(chosen: string) {
  const props = {
    fullBleedRowStyle: {}, presetCarouselHostRef: { current: null }, unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null }, unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null }, askBarHostRef: { current: null }, unifiedInputSurfacePx: 60,
    unifiedInput: "", usesNativeMultilineField: true, setIsUnifiedInputFocused: () => {}, isUnifiedInputFocused: false,
    setUnifiedInput: () => {}, isAsking: false, ollamaIp: "192.168.1.50", onAskOllama: () => {},
    onOpenScreenshotBrowser: () => {}, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    selectedAttachment: null, setSelectedAttachment: () => {}, clearUnifiedInput: () => {}, showSearchClearButton: false,
    mediaError: "", askMode: chosen, onAskModeChange: onPick,
  } as unknown as React.ComponentProps<typeof MainTabUnifiedAskBar>;
  const host = { current: null as HTMLDivElement | null };
  render(<MainTabUnifiedAskBar {...props} unifiedInputHostRef={host} />, { container: page.host });
  act(() => page.steamMove(modeButton()));
}

const modeButton = () => page.host.querySelector<HTMLElement>(".bonsai-ask-mode-trigger")!;
const menuRows = () => Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-ask-mode-menu-item"));
const nextFrame = () => act(async () => void (await new Promise((r) => setTimeout(r, 40))));

/** What the ring is on: a row by its first word, the mode button, or anything else by its class. */
function ringOn(): string {
  const el = page.ring();
  if (el === modeButton()) return MODE_BUTTON;
  const at = menuRows().indexOf(el as HTMLElement);
  return at >= 0 ? ROWS[at]! : (el?.className ?? "nothing");
}
function press(key: MoveKey): string {
  act(() => void page.press(key));
  return ringOn();
}
/** A or B on whatever holds the ring. */
function pressButton(key: "onOKButton" | "onCancelButton") {
  act(() => void (page.ring() as PanelNavEl).__nav?.[key]?.({ stopPropagation: () => {} }));
}
async function openMenu(frames = 3) {
  pressButton("onOKButton");
  for (let i = 0; i < frames; i++) await nextFrame();
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  onPick.mockReset();
  emptyMeasures = 0;
  page = mountPanelPage();
  const El = (page.doc.defaultView as unknown as { HTMLElement: typeof HTMLElement }).HTMLElement;
  Object.defineProperty(El.prototype, "offsetHeight", {
    configurable: true,
    get(this: HTMLElement) {
      return this.className.includes("menu-surface") && emptyMeasures-- <= 0 ? 150 : 0;
    },
  });
  /* A browser ignores focus() on anything under visibility: hidden. jsdom does not, so the rule is added here. */
  const focus = El.prototype.focus;
  El.prototype.focus = function (this: HTMLElement, options?: FocusOptions) {
    if (page.doc.defaultView!.getComputedStyle(this).visibility !== "hidden") focus.call(this, options);
  };
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

describe.each([
  ["present", true],
  ["gone", false],
])("the mode menu with the page's focus %s", (_name, focused) => {
  it.each(ROWS)("opens with the ring on the chosen row: %s", async (chosen) => {
    mount(chosen);
    page.setFocused(focused);
    await openMenu();
    expect(ringOn()).toBe(chosen);
  });

  it.each([1, 3])("its height reads 0 the first %i times: placed later, and the ring still ends on the chosen row", async (times) => {
    mount(LAST);
    page.setFocused(focused);
    emptyMeasures = times;
    await openMenu(times + 3);
    expect(page.host.querySelector<HTMLElement>(".bonsai-ask-mode-menu-floater")!.style.visibility).toBe("visible");
    expect(ringOn()).toBe(LAST);
  });

  it("Down meets each row once and holds on the last, Up walks back, and Up from the first gives the ring to the mode button", async () => {
    mount(FIRST);
    page.setFocused(focused);
    await openMenu();
    const down = [ringOn(), ...ROWS.slice(1).map(() => press("onMoveDown"))];
    expect(down).toEqual(ROWS);
    expect(press("onMoveDown")).toBe(LAST);
    expect(press("onMoveLeft")).toBe(LAST);
    expect(press("onMoveRight")).toBe(LAST);
    const up = [ringOn(), ...ROWS.slice(1).map(() => press("onMoveUp"))];
    expect(up).toEqual([...ROWS].reverse());
    expect(press("onMoveUp")).toBe(MODE_BUTTON);
    expect(menuRows()).toEqual([]);
  });

  it("B closes it and picks nothing, A picks the row, and both give the ring to the mode button", async () => {
    mount(FIRST);
    page.setFocused(focused);
    await openMenu();
    pressButton("onCancelButton");
    expect(ringOn()).toBe(MODE_BUTTON);
    expect(menuRows()).toEqual([]);
    expect(onPick).not.toHaveBeenCalled();

    await openMenu();
    press("onMoveDown");
    pressButton("onOKButton");
    expect(onPick.mock.calls).toEqual([[ROWS[1]]]);
    expect(ringOn()).toBe(MODE_BUTTON);
    expect(menuRows()).toEqual([]);
  });
});

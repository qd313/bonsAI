/**
 * Title: Where the highlight is in the question box's two menus, from the press that opens one to the press that closes it
 * Purpose: Open the mode menu and the paperclip's menu on the real question box and read Steam's ring after every press: it
 *          starts on the choice that is set (the paperclip's menu: on the first row that can be used), Up and Down meet
 *          each row once, Down holds on the last, and Up from the first and B give the ring back to the button. Also with
 *          the menu's height known late, when a ring asked for too early used to be lost.
 * Used for: MainTabAskModeMenuPopover.tsx, MainTabAttachMenuPopover.tsx, their shared useMenuUnderButton.ts, and the two
 *           buttons in MainTabUnifiedAskBar.tsx.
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

const onPick = vi.fn();
const BUTTON = "the button";

type MenuCase = {
  menu: string;
  button: string;
  row: string;
  floater: string;
  rows: [first: string, last: string];
  /** What makes the menu open on each row. */
  opensOn: Record<string, object>;
  /** What a pick on the last row calls, and where the ring is then. The paperclip's picks hand it on themselves. */
  pick: unknown[];
  afterPick: string | null;
};
const MENUS: MenuCase[] = [
  {
    menu: "the mode menu",
    button: ".bonsai-ask-mode-trigger",
    row: ".bonsai-ask-mode-menu-item",
    floater: ".bonsai-ask-mode-menu-floater",
    rows: ["auto", "quick"],
    opensOn: { auto: { answerMenu: { control: "auto", onPick } }, quick: { answerMenu: { control: "quick", onPick } } },
    pick: ["quick"],
    afterPick: BUTTON,
  },
  {
    menu: "the paperclip's menu",
    button: "button.bonsai-unified-input-corner-left",
    row: ".bonsai-attach-menu-item",
    floater: ".bonsai-attach-menu-floater",
    rows: ["take a screenshot", "attach a recent one"],
    opensOn: { "take a screenshot": {}, "attach a recent one": { isCapturingScreenshot: true } },
    pick: ["recent"],
    afterPick: null,
  },
];
let on = MENUS[0]!;

let page: PanelPage;
/** How many times the menu's height still reads 0. */
let emptyMeasures = 0;
/** Draws the question box so that the menu opens on `start`, with the ring on its button. */
function mount(start: string) {
  const props = {
    fullBleedRowStyle: {}, presetCarouselHostRef: { current: null }, unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null }, unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null }, askBarHostRef: { current: null }, unifiedInputSurfacePx: 60,
    unifiedInput: "", usesNativeMultilineField: true, setIsUnifiedInputFocused: () => {}, isUnifiedInputFocused: false,
    setUnifiedInput: () => {}, isAsking: false, ollamaIp: "192.168.1.50", onAskOllama: () => {},
    onOpenScreenshotBrowser: () => onPick("recent"), mediaLibraryEnabled: true, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    selectedAttachment: null, setSelectedAttachment: () => {}, clearUnifiedInput: () => {}, showSearchClearButton: false,
    mediaError: "", answerMenu: { control: "auto", onPick }, ...on.opensOn[start],
  } as unknown as React.ComponentProps<typeof MainTabUnifiedAskBar>;
  const host = { current: null as HTMLDivElement | null };
  render(<MainTabUnifiedAskBar {...props} unifiedInputHostRef={host} />, { container: page.host });
  act(() => page.steamMove(button()));
}

const button = () => page.host.querySelector<HTMLElement>(on.button)!;
const menuRows = () => Array.from(page.host.querySelectorAll<HTMLElement>(on.row));
const nextFrame = () => act(async () => void (await new Promise((r) => setTimeout(r, 40))));

/** What the ring is on: a row by its name, the menu's button, or anything else by its class. */
function ringOn(): string {
  const el = page.ring();
  if (el === button()) return BUTTON;
  const at = menuRows().indexOf(el as HTMLElement);
  return at >= 0 ? on.rows[at]! : (el?.className ?? "nothing");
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

const CASES = MENUS.flatMap((menu) => [true, false].map((focused) => ({ ...menu, focused, focus: focused ? "present" : "gone" })));

describe.each(CASES)("$menu with the page's focus $focus", (c) => {
  const [first, last] = c.rows;
  const open = async (start: string, frames?: number) => {
    on = c;
    mount(start);
    page.setFocused(c.focused);
    await openMenu(frames);
  };

  it.each(c.rows)("opens with the ring on: %s", async (start) => {
    await open(start);
    expect(ringOn()).toBe(start);
  });

  it.each([1, 3])("its height reads 0 the first %i times: placed later, and the ring still ends on its row", async (times) => {
    emptyMeasures = times;
    await open(last, times + 3);
    expect(page.host.querySelector<HTMLElement>(c.floater)!.style.visibility).toBe("visible");
    expect(ringOn()).toBe(last);
  });

  it("Down meets each row once and holds on the last, Up walks back, and Up from the first gives the ring to the button", async () => {
    await open(first);
    expect([ringOn(), press("onMoveDown"), press("onMoveDown")]).toEqual([first, last, last]);
    expect([press("onMoveLeft"), press("onMoveRight")]).toEqual([last, last]);
    expect([press("onMoveUp"), press("onMoveUp")]).toEqual([first, BUTTON]);
    expect(menuRows()).toEqual([]);
  });

  it("B closes it, picks nothing and gives the ring to the button; A picks the row and closes it", async () => {
    await open(first);
    pressButton("onCancelButton");
    expect(ringOn()).toBe(BUTTON);
    expect(menuRows()).toEqual([]);
    expect(onPick).not.toHaveBeenCalled();

    await openMenu();
    press("onMoveDown");
    pressButton("onOKButton");
    expect(onPick.mock.calls).toEqual([c.pick]);
    expect(menuRows()).toEqual([]);
    if (c.afterPick) expect(ringOn()).toBe(c.afterPick);
  });

  it("open with the ring still on its button: Down goes into it", async () => {
    await open(last);
    act(() => page.steamMove(button()));
    expect(press("onMoveDown")).toBe(last);
  });
});

/**
 * Title: Steam's on-screen keyboard no longer covers the bottom of bonsAI's panel
 * Purpose: Steam's keyboard shortens the Quick Access page (454 to 254 on the Deck's own screen, 766 to 566 on
 *          a monitor). The question box sits at the bottom of bonsAI's box, so the box must end where the page
 *          now ends, and go back exactly when the keyboard closes. Decky's real-shaped page
 *          (test-harness/deckyQuickAccessLayout.tsx) with bonsAI's real title view and its real height lock.
 * Used for: the Verify row on the question box under Steam's keyboard.
 * Does not: Lay out the inside of a tab. A real browser and the Deck do that.
 */
import { useCallback, useRef, useState } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  return { ...stubs, Focusable: SteamRingFocusable, TextField: SteamRingFocusable };
});

import { TabIndicatorBar } from "../../plugin-shell/TabIndicatorBar";
import type { BonsaiTabId } from "../../plugin-shell/tabTitles";
import { useQamPanelHeightGuard } from "../../plugin-shell/useQamPanelHeightGuard";
import { DeckyQuickAccessPage, installQuickAccessLayout, setQuickAccessHeight } from "../../../test-harness/deckyQuickAccessLayout";
import { putSteamRingOn, type SteamEl } from "../../../test-harness/steamRing";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import { ChatTitleView } from "./ChatTitleView";
import { resetChatNameNav } from "./chatNameNav";
import { resetChatTitleStore } from "./chatTitleStore";
import { resetDeckyHeaderShape } from "./deckyHeaderShape";
import { resetDeckyTitleParts } from "./deckyTitleParts";
import { tabBarExitDownFor, useTopStripTabBar } from "./useTopStripTabBar";

const TABS: BonsaiTabId[] = ["main", "ollama"];
const DECK = 454;
const MONITOR = 766;
/** What Steam's keyboard takes off the page's height (measured on both screens). */
const KEYBOARD = 200;

function BonsaiRoot() {
  const [tab, setTab] = useState("main");
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const exitDown = useCallback(() => tabBarExitDownFor(tab), [tab]);
  const barInStrip = useTopStripTabBar({ tab, tabIds: TABS, selectTab: setTab, exitDown });
  useQamPanelHeightGuard(scopeRef);
  return (
    <div className="bonsai-scope" ref={scopeRef}>
      {barInStrip ? null : <TabIndicatorBar tabIds={TABS} currentTab={tab} selectTab={setTab} exitDown={exitDown} />}
      <div className="bonsai-decky-tabs-root" />
    </div>
  );
}

function Page({ open = true }: { open?: boolean }) {
  return (
    <DeckyQuickAccessPage title={open ? <ChatTitleView /> : <span>Decky</span>}>
      {open ? <BonsaiRoot /> : null}
    </DeckyQuickAccessPage>
  );
}

const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
const scope = () => q(".bonsai-scope");
const page = () => q('[data-decky="plugin-box"]').parentElement!;
const setPageHeight = (px: number) => act(() => setQuickAccessHeight(px));
const settle = () => act(() => vi.advanceTimersByTime(100));
const boxes = () =>
  [page(), q('[data-decky="plugin-box"]'), scope()].map((el) => {
    const r = el.getBoundingClientRect();
    return [r.top, r.bottom];
  });

let uninstallLayout: () => void = () => {};

beforeEach(() => {
  vi.useFakeTimers();
  resetChatTitleStore();
  resetChatNameNav();
  resetDeckyTitleParts();
  resetDeckyHeaderShape();
  resetNavFocusRegistry();
  resetUiDocument();
  uninstallLayout = installQuickAccessLayout();
});
afterEach(() => {
  cleanup();
  uninstallLayout();
  vi.useRealTimers();
});

/** The bar, where the tab is changed from. */
const bar = () => document.querySelector<SteamEl>(".bonsai-tab-bar--strip")!;
const bottoms = () => boxes().map(([, bottom]) => bottom);

describe.each([
  ["the Deck's own screen", DECK],
  ["a monitor", MONITOR],
])("bonsAI's panel and Steam's on-screen keyboard, on %s", (_name, full) => {
  const underKeyboard = full - KEYBOARD;
  const open = () => {
    setPageHeight(full);
    const view = render(<Page />);
    settle();
    expect(bottoms()).toEqual([full, full, full]);
    return view;
  };

  it("ends above the keyboard while it is open, and is exactly as before when it closes", () => {
    open();
    const before = boxes();
    setPageHeight(underKeyboard);
    for (const bottom of bottoms()) expect(Math.abs(bottom - underKeyboard)).toBeLessThanOrEqual(1);
    expect(scope().getBoundingClientRect().top).toBe(52);
    setPageHeight(full);
    expect(boxes()).toEqual(before);
  });

  it("a touch on the panel under the keyboard leaves no short height behind", () => {
    open();
    const before = boxes();
    const locked = scope().getAttribute("style");
    setPageHeight(underKeyboard);
    fireEvent.pointerMove(scope());
    settle();
    expect(scope().getAttribute("style")).toBe(locked);
    setPageHeight(full);
    expect(boxes()).toEqual(before);
  });

  it("a tab change under the keyboard leaves no short height behind", () => {
    open();
    const before = boxes();
    act(() => putSteamRingOn(bar()));
    setPageHeight(underKeyboard);
    act(() => void bar().__nav!.onMoveRight!());
    settle();
    /* Read before the page grows again, so nothing that listens for that can put it right. */
    expect(scope().style.getPropertyValue("--bonsai-qam-lock-height")).toBe(`${full - 24}px`);
    setPageHeight(full);
    expect(scope().getBoundingClientRect().top).toBe(24);
    expect(bottoms()).toEqual([full, full, full]);
    act(() => void bar().__nav!.onMoveLeft!());
    expect(boxes()).toEqual(before);
  });

  it("Quick Access closed under the keyboard and opened again: the panel is as before", () => {
    open();
    const before = boxes();
    setPageHeight(underKeyboard);
    setPageHeight(1); /* Steam's page while the menu is closed (measured) */
    expect(boxes()).toEqual(before);
    fireEvent.pointerMove(scope());
    settle();
    setPageHeight(full);
    expect(boxes()).toEqual(before);
  });

  it("bonsAI first drawn with the keyboard open fills the page once it closes", () => {
    setPageHeight(underKeyboard);
    render(<Page />);
    settle();
    setPageHeight(full);
    expect(bottoms()).toEqual([full, full, full]);
  });

  it("leaving bonsAI with the keyboard open leaves nothing on Decky's page", () => {
    const view = open();
    setPageHeight(underKeyboard);
    view.rerender(<Page open={false} />);
    expect(page().getAttribute("style")).toBeNull();
  });
});

describe("bonsAI's panel when the picture changes screen", () => {
  it.each([
    [MONITOR, DECK],
    [DECK, MONITOR],
  ])("opened at %i, then %i and back: it ends at the page's bottom each time", (first, second) => {
    setPageHeight(first);
    render(<Page />);
    settle();
    for (const height of [second, first, second]) {
      setPageHeight(height);
      for (const bottom of bottoms()) expect(Math.abs(bottom - height)).toBeLessThanOrEqual(1);
    }
  });

  it("on the Deck's own screen after the monitor, the keyboard still fits", () => {
    setPageHeight(MONITOR);
    render(<Page />);
    settle();
    setPageHeight(DECK);
    fireEvent.pointerMove(scope());
    settle();
    setPageHeight(DECK - KEYBOARD);
    for (const bottom of bottoms()) expect(Math.abs(bottom - (DECK - KEYBOARD))).toBeLessThanOrEqual(1);
  });
});

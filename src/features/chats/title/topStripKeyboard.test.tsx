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
import { DeckyQuickAccessPage, installQuickAccessLayout } from "../../../test-harness/deckyQuickAccessLayout";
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
const PAGE = 454;
const PAGE_UNDER_KEYBOARD = 254;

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
const setPageHeight = (px: number) => {
  Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: px });
};
const settle = () => act(() => vi.advanceTimersByTime(100));
const boxes = () =>
  [page(), q('[data-decky="plugin-box"]'), scope()].map((el) => {
    const r = el.getBoundingClientRect();
    return [r.top, r.bottom];
  });

const windowHeight = window.innerHeight;
let uninstallLayout: () => void = () => {};

beforeEach(() => {
  vi.useFakeTimers();
  resetChatTitleStore();
  resetChatNameNav();
  resetDeckyTitleParts();
  resetDeckyHeaderShape();
  resetNavFocusRegistry();
  resetUiDocument();
  setPageHeight(PAGE);
  uninstallLayout = installQuickAccessLayout();
});
afterEach(() => {
  cleanup();
  uninstallLayout();
  setPageHeight(windowHeight);
  vi.useRealTimers();
});

describe("bonsAI's panel and Steam's on-screen keyboard", () => {
  it("ends above the keyboard while it is open, and is exactly as before when it closes", () => {
    render(<Page />);
    settle();
    const before = boxes();
    expect(before.map(([, bottom]) => bottom)).toEqual([PAGE, PAGE, PAGE]);

    setPageHeight(PAGE_UNDER_KEYBOARD);
    for (const [, bottom] of boxes()) expect(Math.abs(bottom - PAGE_UNDER_KEYBOARD)).toBeLessThanOrEqual(1);
    expect(scope().getBoundingClientRect().top).toBe(52);

    setPageHeight(PAGE);
    expect(boxes()).toEqual(before);
  });

  it("a touch on the panel or a tab change under the keyboard leaves no short height behind", () => {
    render(<Page />);
    settle();
    const before = boxes();
    act(() => putSteamRingOn(document.querySelector<SteamEl>(".bonsai-tab-bar--strip")));

    setPageHeight(PAGE_UNDER_KEYBOARD);
    fireEvent.pointerMove(scope());
    settle();
    act(() => {
      document.querySelector<SteamEl>(".bonsai-tab-bar--strip")!.__nav!.onMoveRight!();
    });
    settle();

    setPageHeight(PAGE);
    expect(scope().getBoundingClientRect().top).toBe(24);
    expect(scope().getBoundingClientRect().bottom).toBe(PAGE);
    act(() => {
      document.querySelector<SteamEl>(".bonsai-tab-bar--strip")!.__nav!.onMoveLeft!();
    });
    expect(boxes()).toEqual(before);
  });

  it("closing Quick Access, whose page is then 1 point high, does not squash the panel", () => {
    render(<Page />);
    settle();
    const before = boxes();
    setPageHeight(1);
    expect(boxes()).toEqual(before);
  });

  it("leaving bonsAI with the keyboard open leaves nothing on Decky's page", () => {
    const view = render(<Page />);
    settle();
    setPageHeight(PAGE_UNDER_KEYBOARD);
    view.rerender(<Page open={false} />);
    expect(page().getAttribute("style")).toBeNull();
  });
});

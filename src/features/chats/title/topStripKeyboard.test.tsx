/**
 * Title: Steam's on-screen keyboard no longer covers the bottom of bonsAI's panel
 * Purpose: Steam's keyboard shortens the Quick Access page (454 to 254 on the Deck's own screen, 766 to 566 on
 *          a monitor). The question box sits at the bottom of bonsAI's box, so the box must end where the page
 *          now ends, and go back exactly when the keyboard closes. Decky's real-shaped page
 *          (test-harness/deckyQuickAccessLayout.tsx) with bonsAI's real title view and its real height lock.
 *          Also a game started or closed: Steam's bar comes and goes above the panel, and its top moves by 40.
 *          And Steam putting the menu away in the middle of any of it, when every box reads 0.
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
import {
  DeckyQuickAccessPage,
  installPanelSizeObserver,
  installQuickAccessLayout,
  setQuickAccessHeight,
  setQuickAccessHidden,
  setSteamBars,
} from "../../../test-harness/deckyQuickAccessLayout";
import { putSteamRingOn, type SteamEl } from "../../../test-harness/steamRing";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { resetUiDocument } from "../../../shared/dpad/uiDocument";
import { upToPageBottom } from "../../../shared/pageFit";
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
      <div className="bonsai-decky-tabs-root">
        <div className="Tabs_TabContentsScroll" />
      </div>
    </div>
  );
}

/** `showing` false is Quick Access closed: Decky takes bonsAI's box away and keeps its title bar as it is. */
function Page({ open = true, showing = true }: { open?: boolean; showing?: boolean }) {
  return (
    <DeckyQuickAccessPage title={open ? <ChatTitleView /> : <span>Decky</span>}>
      {open && showing ? <BonsaiRoot /> : null}
    </DeckyQuickAccessPage>
  );
}

const q = (sel: string) => document.querySelector<HTMLElement>(sel)!;
const scope = () => q(".bonsai-scope");
const page = () => q('[data-decky="plugin-box"]').parentElement!;
const setPageHeight = (px: number) => act(() => setQuickAccessHeight(px));
let panelSizes: ReturnType<typeof installPanelSizeObserver>;
/** Whole frames: the timers of one, then the panel page's size observer, as the browser does it. */
const frames = (n: number) => {
  for (let i = 0; i < n; i++) {
    act(() => {
      vi.advanceTimersByTime(16);
      panelSizes.report();
    });
  }
};
const settle = () => frames(6);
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
  panelSizes = installPanelSizeObserver();
});
afterEach(() => {
  cleanup();
  panelSizes.stop();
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

/**
 * Steam's bar above the panel, and the one below it, beside a game (measured: 454 becomes 534, 766 becomes 845).
 * The keyboard takes one bar's height more off the page then, and the lower bar stands above it (534 becomes 296).
 */
const BAR = 40;

describe.each([
  ["the Deck's own screen", DECK],
  ["a monitor", MONITOR],
])("bonsAI's panel when a game starts or closes, on %s", (_name, full) => {
  type View = ReturnType<typeof render>;
  type Change = (view: View, bar: number) => void;
  const windowBeside = (bar: number) => full + 2 * bar;
  const begin = (bar: number) => {
    setSteamBars(bar);
    setPageHeight(windowBeside(bar));
    const view = render(<Page />);
    settle();
    expectWhole(bar);
    return view;
  };
  /** Every box ends at the panel's bottom, and every limit was made from where its own box is now. */
  const expectWhole = (bar: number) => {
    expect(bottoms()).toEqual([bar + full, bar + full, bar + full]);
    expect(page().getBoundingClientRect().top).toBe(bar);
    expect(page().style.getPropertyValue("--bonsai-page-fit")).toBe(upToPageBottom(full, 2 * bar));
    expect(scope().style.getPropertyValue("--bonsai-qam-lock-fit")).toBe(upToPageBottom(full - 52, 2 * bar + 52));
    expect(scope().style.getPropertyValue("--bonsai-tab-body-fit")).toBe(upToPageBottom(full - 52, 2 * bar + 52));
  };
  const reopen = (view: View) => {
    view.rerender(<Page />);
    settle();
  };

  const changes: [string, Change][] = [
    ["while Quick Access is closed", (view, bar) => {
      view.rerender(<Page showing={false} />);
      setSteamBars(bar);
      setPageHeight(windowBeside(bar));
      reopen(view);
    }],
    ["and the page changes just after Quick Access opens", (view, bar) => {
      view.rerender(<Page showing={false} />);
      reopen(view);
      setSteamBars(bar);
      setPageHeight(windowBeside(bar));
    }],
    ["and the closed page is one point high in between", (view, bar) => {
      view.rerender(<Page showing={false} />);
      setPageHeight(1);
      setSteamBars(bar);
      view.rerender(<Page />);
      setPageHeight(windowBeside(bar));
      settle();
    }],
    ["with bonsAI showing all the time", (_view, bar) => {
      setSteamBars(bar);
      setPageHeight(windowBeside(bar));
    }],
  ];

  it.each(changes)("a game closes %s: the panel reaches the bottom", (_when, change) => {
    const view = begin(BAR);
    change(view, 0);
    expectWhole(0);
  });

  it.each(changes)("a game starts %s: the panel ends above Steam's lower bar", (_when, change) => {
    const view = begin(0);
    change(view, BAR);
    expectWhole(BAR);
  });

  it.each([
    ["goes", BAR, 0],
    ["comes", 0, BAR],
  ])("Steam's bar %s a moment after the page has its new height: the panel still fits", (_what, was, is) => {
    begin(was);
    setPageHeight(windowBeside(is));
    setSteamBars(is);
    settle();
    /* Within the 1 point the limit leaves: the height was read before the bars came. */
    for (const bottom of bottoms()) expect(Math.abs(bottom - is - full)).toBeLessThanOrEqual(1);
  });

  it.each([
    ["closed", BAR, 0],
    ["started", 0, BAR],
  ])("the keyboard after a game has %s: the panel ends above it, and is whole again when it closes", (_what, was, is) => {
    const view = begin(was);
    changes[0][1](view, is);
    const underKeyboard = windowBeside(is) - KEYBOARD - is;
    const cut = underKeyboard - is;
    for (let times = 0; times < 2; times++) {
      setPageHeight(underKeyboard);
      for (const bottom of bottoms()) expect(Math.abs(bottom - cut)).toBeLessThanOrEqual(1);
      fireEvent.pointerMove(scope());
      settle();
      setPageHeight(windowBeside(is));
      settle();
      expectWhole(is);
    }
  });

  it("a game closes with the keyboard open: whole again once the keyboard is gone", () => {
    begin(BAR);
    setPageHeight(windowBeside(BAR) - KEYBOARD - BAR);
    setSteamBars(0);
    setPageHeight(full - KEYBOARD);
    settle();
    setPageHeight(full);
    expectWhole(0);
  });

  it("writes the page's limit once for a move, and not again while nothing moves", () => {
    const view = begin(BAR);
    view.rerender(<Page showing={false} />);
    setSteamBars(0);
    setPageHeight(full);
    const write = vi.spyOn(page().style, "setProperty");
    reopen(view);
    for (let i = 0; i < 3; i++) {
      fireEvent.pointerMove(scope());
      settle();
    }
    expect(write).toHaveBeenCalledTimes(1);
  });
});

describe("bonsAI's panel when Steam puts the menu away", () => {
  /** Within the 1 point the limit leaves. */
  const wholeAt = (top: number, full: number, story?: string) => {
    expect(page().getBoundingClientRect().top, story).toBe(top);
    const paneBottom = q(".Tabs_TabContentsScroll").getBoundingClientRect().bottom;
    for (const bottom of [...bottoms(), paneBottom])
      expect(Math.abs(bottom - top - full), `${bottom} for ${top + full}, ${story}`).toBeLessThanOrEqual(1);
  };

  it.each([
    ["454 points high", DECK],
    ["one point high", 1],
  ])("a game ends while bonsAI is open, and the hidden page is %s: opened again, the panel is whole", (_name, hiddenAt) => {
    /* Frame by frame as the Deck did it: the bars go, then the page's height, then the whole menu. */
    setSteamBars(BAR);
    setPageHeight(DECK + 2 * BAR);
    const view = render(<Page />);
    settle();
    wholeAt(BAR, DECK);
    setSteamBars(0);
    frames(5);
    setPageHeight(DECK);
    setQuickAccessHidden(true);
    if (hiddenAt !== DECK) setPageHeight(hiddenAt);
    frames(4);
    /* Never a shorter one. Taller is right: bonsAI had just been opened, so it was still following Steam's moves
       and saw the high window without bars. The limit cuts that to the page. */
    expect(parseFloat(page().style.height)).toBeGreaterThanOrEqual(DECK);
    view.rerender(<Page showing={false} />);
    frames(40);
    setQuickAccessHidden(false);
    setPageHeight(DECK);
    view.rerender(<Page />);
    settle();
    wholeAt(0, DECK);
  });

  it("the page changes its height after Steam has put the menu away: opened again, the panel is whole", () => {
    setSteamBars(BAR);
    setPageHeight(DECK + 2 * BAR);
    const view = render(<Page />);
    settle();
    setQuickAccessHidden(true);
    setSteamBars(0);
    setPageHeight(DECK);
    frames(4);
    expect(page().style.height).toBe(`${DECK}px`);
    view.rerender(<Page showing={false} />);
    setQuickAccessHidden(false);
    view.rerender(<Page />);
    settle();
    wholeAt(0, DECK);
  });

  it("a page left at a height that makes no sense is measured again at the next opening", () => {
    const view = render(<Page />);
    settle();
    for (const nonsense of [14, 900]) {
      view.rerender(<Page showing={false} />);
      page().style.height = `${nonsense}px`;
      page().style.setProperty("--bonsai-page-fit", upToPageBottom(nonsense, 0));
      view.rerender(<Page />);
      settle();
      wholeAt(0, DECK);
      setSteamBars(BAR);
      setPageHeight(DECK + 2 * BAR);
      settle();
      wholeAt(BAR, DECK);
      setSteamBars(0);
      setPageHeight(DECK);
      settle();
    }
  });

  it("a page whose height somebody else took off gets it back at the next opening", () => {
    const view = render(<Page />);
    settle();
    view.rerender(<Page showing={false} />);
    for (const name of ["height", "min-height", "max-height", "--bonsai-page-fit"]) page().style.removeProperty(name);
    view.rerender(<Page />);
    settle();
    wholeAt(0, DECK);
  });

  describe.each([
    ["with no game", 0],
    ["beside a game", BAR],
  ])("another Quick Access page is in front, %s", (_name, bar) => {
    const LONGER_THAN_ALL_LOOKS = 1300; /* frames: the 20 seconds it was watched on the Deck */
    const steam = () => {
      setSteamBars(bar);
      setPageHeight(DECK + 2 * bar);
    };
    const locked = () => scope().classList.contains("bonsai-qam-height-locked");

    it("bonsAI drawn while hidden is whole as soon as its page comes to the front", () => {
      /* Decky keeps its title bar from an earlier opening. bonsAI's box is new. */
      const view = render(<Page />);
      settle();
      view.rerender(<Page showing={false} />);
      setQuickAccessHidden(true);
      steam();
      view.rerender(<Page />);
      frames(LONGER_THAN_ALL_LOOKS);
      expect(locked()).toBe(false);
      setQuickAccessHidden(false);
      frames(3);
      expect(locked()).toBe(true);
      expect(scope().style.getPropertyValue("--bonsai-tab-body-height")).toBe(`${DECK - 52}px`);
      frames(40);
      wholeAt(bar, DECK);
    });

    it("the very first time bonsAI is drawn it is hidden: the bar is in Steam's strip and the panel is whole", () => {
      setQuickAccessHidden(true);
      steam();
      render(<Page />);
      frames(LONGER_THAN_ALL_LOOKS);
      setQuickAccessHidden(false);
      frames(40);
      expect(document.querySelector(".bonsai-tab-bar--strip")).not.toBeNull();
      wholeAt(bar, DECK);
    });

    it("drawn as the menu opens and hidden before one frame was drawn: whole when its page comes to the front", () => {
      setPageHeight(1); /* the menu's window while it is still put away */
      render(<Page />);
      setQuickAccessHidden(true);
      steam();
      frames(80);
      expect(locked()).toBe(false);
      setQuickAccessHidden(false);
      frames(40);
      expect(locked()).toBe(true);
      wholeAt(bar, DECK);
    });

    it("writes in the frame after the report, and is quiet from then on", () => {
      setQuickAccessHidden(true);
      steam();
      render(<Page />);
      frames(LONGER_THAN_ALL_LOOKS);
      setQuickAccessHidden(false);
      act(() => void panelSizes.report());
      expect(locked()).toBe(false);
      frames(60);
      expect(locked()).toBe(true);
      const write = vi.spyOn(scope().style, "setProperty");
      const asked = vi.spyOn(globalThis, "requestAnimationFrame");
      expect(panelSizes.report()).toBe(0);
      frames(200);
      expect(write).not.toHaveBeenCalled();
      expect(asked).not.toHaveBeenCalled();
    });

    it("five times back and forth: the same height each time, also when a game came or went meanwhile", () => {
      steam();
      render(<Page />);
      settle();
      for (let i = 0; i < 5; i++) {
        setQuickAccessHidden(true);
        frames(80);
        setQuickAccessHidden(false);
        frames(40);
        wholeAt(bar, DECK);
      }
      setQuickAccessHidden(true);
      setSteamBars(BAR - bar);
      setPageHeight(DECK + 2 * (BAR - bar));
      frames(80);
      setQuickAccessHidden(false);
      frames(40);
      wholeAt(BAR - bar, DECK);
    });
  });

  /**
   * Everything Steam and a person can do to the panel, in random order and at random moments, one long life of the
   * page for many rounds (PANEL_ROUNDS and PANEL_SEED play more of them). Each round ends with the menu open and no keyboard, and the panel must be whole.
   */
  it("every order of a game, the keyboard, a monitor, a tab and the menu ends with a whole panel", () => {
    let seed = Number(process.env.PANEL_SEED ?? 117);
    const roll = (n: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * n);
    };
    const rounds = Number(process.env.PANEL_ROUNDS ?? 20);
    let view = render(<Page />);
    let [full, game, keyboard, open] = [DECK, false, false, true];
    /** Another Quick Access page is in front of bonsAI's. */
    let covered = false;
    const inView = () => open && !covered;
    const hide = () => setQuickAccessHidden(!inView());
    let told: string[] = [];
    const show = (showing: boolean) => view.rerender(<Page showing={showing} />);

    /** Steam's bars and the page's height go to what they should be now, in either order, some frames apart. */
    const steamMoves = () => {
      const bar = game ? BAR : 0;
      const height = full + 2 * bar - (keyboard ? 198 + bar : 0);
      const steps = [() => setSteamBars(bar), () => setPageHeight(height)];
      if (roll(2)) steps.reverse();
      steps[0]();
      frames(roll(10));
      steps[1]();
    };
    const events: Record<string, () => void> = {
      game: () => ((game = !game), steamMoves()),
      keyboard: () => ((keyboard = inView() && !keyboard), steamMoves()),
      screen: () => {
        full = full === DECK ? MONITOR : DECK;
        steamMoves();
      },
      tab: () => {
        const strip = document.querySelector<SteamEl>(".bonsai-tab-bar--strip");
        if (inView() && strip) act(() => void (roll(2) ? strip.__nav!.onMoveRight!() : strip.__nav!.onMoveLeft!()));
      },
      touch: () => inView() && void fireEvent.pointerMove(scope()),
      close: () => {
        if (!open) return;
        open = false;
        setQuickAccessHidden(true);
        /* Decky takes bonsAI's box away a little later, and Steam may still be changing the page. */
        if (roll(3) === 0) events.game();
        frames(roll(6));
        if (roll(3) === 0) setPageHeight(1);
        if (roll(3) === 0) keyboard = false;
        show(false);
        steamMoves();
      },
      open: () => {
        if (open) return;
        open = true;
        /* Sometimes the menu opens on another page, and bonsAI is drawn behind it. */
        covered = roll(3) === 0;
        const steps = [hide, () => show(true)];
        if (roll(2)) steps.reverse();
        steps[0]();
        frames(roll(6));
        if (roll(4) === 0) events.game();
        steps[1]();
      },
      "another page": () => {
        if (!inView()) return;
        covered = true;
        hide();
        if (keyboard) events.keyboard();
      },
      "back to bonsAI": () => {
        covered = false;
        hide();
      },
    };
    const names = Object.keys(events);
    const play = (name: string) => {
      told.push(`${name}${open ? (covered ? " (covered)" : "") : " (closed)"}`);
      events[name]();
    };

    for (let round = 0; round < rounds; round++) {
      if (round % 25 === 0) {
        view.unmount();
        open = true;
        covered = roll(2) === 0;
        told = [covered ? "drawn covered" : "drawn"];
        hide();
        view = render(<Page />);
      }
      for (let i = 2 + roll(8); i > 0; i--) {
        play(names[roll(names.length)]);
        frames(roll(4) ? roll(8) : 60);
        if (inView() && roll(4) === 0) {
          /* At rest, with the keyboard or without: the panel ends where Steam's own box round it ends. */
          frames(60);
          const end = page().parentElement!.getBoundingClientRect().bottom;
          for (const bottom of bottoms()) expect(Math.abs(bottom - end), `${bottom} for ${end}, ${told.slice(-12).join(", ")}`).toBeLessThanOrEqual(1);
        }
      }
      if (keyboard) {
        keyboard = false;
        steamMoves();
      }
      play("open");
      play("back to bonsAI");
      frames(60);
      wholeAt(game ? BAR : 0, full, `round ${round}: ${told.slice(-25).join(", ")}`);
    }
  });
});

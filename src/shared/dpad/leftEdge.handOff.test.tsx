/**
 * Title: The third Left goes to Steam's menu, and the plugin does nothing else with it
 * Purpose: Pin our half of "Left three times reaches Steam's menu, Right comes back to the same control": the
 *          hand-off is a declined press. It moves no ring and no page focus, asks Steam for no transfer, calls
 *          no focus() or blur(), and changes nothing on screen -- at the press and in the seconds after,
 *          while the ring is away. Held on four real dead ends: the paperclip, the question box while an answer
 *          is written, the "N earlier" line about two games (whose first two Lefts flip the list), and an
 *          answer's section. With the page's focus present and gone.
 * Used for: leftEdge.ts, MainTabUnifiedAskBar.tsx, useMainTabAskBarFocus.ts, chatTranscriptNavHelpers.ts,
 *           buildAnswerBubbleElement.tsx.
 * Solves: The Right that comes back is Steam's own move and no test can hold it (docs/focus-graph.md 4.6). What
 *         could break it from our side is the hand-off doing something on the way out.
 * Does not: Press Right from the menu or say where it lands -- that is a Deck check. The count itself is
 *           leftEdge.test.ts's.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { DIR_LEFT, hearPress } from "../../test-harness/steamLeftPress";
import { resetNavFocusRegistry } from "./navFocusRegistry";
import { resetAnswerStopRegistry } from "./answerStopRegistry";
import { NOW, LINE, chatProps, seconds, turn } from "../../test-harness/earlierListTestKit";
import { resetEarlierGrouping } from "../../features/answer/transcript/useEarlierTurnsPill";
import { MainTabChatTranscript } from "../../features/answer/transcript/MainTabChatTranscript";
import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "../../features/ask/bar/MainTabUnifiedAskBar";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return {
    ...stubs,
    Focusable: withPanelNav(stubs.Focusable),
    TextField: withPanelNav(stubs.TextField),
    Button: withPanelNav(stubs.Button),
  };
});

function askBarProps(isAsking: boolean): MainTabUnifiedAskBarProps {
  return {
    fullBleedRowStyle: {},
    presetCarouselHostRef: { current: null },
    unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null },
    unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null },
    askBarHostRef: { current: null },
    unifiedInputSurfacePx: 60,
    unifiedInput: "a half typed question",
    usesNativeMultilineField: true,
    setIsUnifiedInputFocused: vi.fn(),
    isUnifiedInputFocused: false,
    setUnifiedInput: vi.fn(),
    isAsking,
    ollamaIp: "192.168.1.50",
    onAskOllama: vi.fn(),
    onOpenScreenshotBrowser: vi.fn(),
    onTakeScreenshot: vi.fn(),
    onCancelAsk: vi.fn(),
    onMicInput: vi.fn(),
    selectedAttachment: null,
    setSelectedAttachment: vi.fn(),
    clearUnifiedInput: vi.fn(),
    showSearchClearButton: true,
    mediaError: "",
    askMode: "strategy",
    onAskModeChange: vi.fn(),
  };
}

let page: PanelPage;

/* Decky stamps tabindex="0" on what Steam navigates; the stubs do not. */
function stamp() {
  page.host
    .querySelectorAll<HTMLElement>('[data-decky-ui="Focusable"], [data-decky-ui="TextField"]')
    .forEach((el) => el.setAttribute("tabindex", "0"));
}

function find(selector: string): HTMLElement {
  const el = page.host.querySelector<HTMLElement>(selector);
  expect(el, `nothing matches ${selector}`).toBeTruthy();
  return el!;
}

const about = (game: string, id: string, at: number) => ({ ...turn(id, `${game} question ${id}`, at), appName: game });
/** Yesterday mixes two games, so "N earlier" flips between by day and by game. */
const TWO_GAMES = [
  about("Hades", "m1", seconds(9, 1, 8)),
  about("Hollow Knight", "m2", seconds(9, 1, 9)),
  about("Hades", "m3", seconds(9, 1, 10)),
  about("Hades", "n1", seconds(9, 2, 11)),
];

function chat(open: string | null) {
  render(<MainTabChatTranscript {...chatProps({}, TWO_GAMES, open)} />, { container: page.host });
}

const DEAD_ENDS: Array<[string, () => HTMLElement]> = [
  [
    "the paperclip",
    () => {
      render(<MainTabUnifiedAskBar {...askBarProps(false)} />, { container: page.host });
      return find('button[aria-label="Attach screenshot to Ask"]');
    },
  ],
  [
    "the question box while an answer is written",
    () => {
      render(<MainTabUnifiedAskBar {...askBarProps(true)} />, { container: page.host });
      stamp();
      return find('[data-decky-ui="TextField"]');
    },
  ],
  [
    'the "N earlier" line about two games',
    () => {
      chat(null);
      return find(LINE);
    },
  ],
  [
    "an answer's section",
    () => {
      chat("n1");
      return find(".bonsai-answer-stop");
    },
  ],
];

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
  resetNavFocusRegistry();
  resetAnswerStopRegistry();
  resetEarlierGrouping();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
  document.body.innerHTML = "";
});

/** One Left as Steam delivers it: heard at the panel's page, then the ringed control's handlers and its containers'. */
function left(): "claimed" | "declined" {
  let out: "claimed" | "declined" = "declined";
  act(() => {
    hearPress(page.ring()!, DIR_LEFT);
    out = page.press("onMoveLeft");
  });
  return out;
}

/* What is drawn, without Steam's own ring marker, which is Steam's to move. */
const screen = () => page.host.innerHTML.replace(/ ?\bgpfocus\b/g, "").replace(/ class=""/g, "");

/** Every focus() and blur() in the panel's page from here on. */
function watchFocusCalls() {
  const proto = (page.doc.defaultView as unknown as { HTMLElement: { prototype: HTMLElement } }).HTMLElement.prototype;
  const focus = vi.spyOn(proto, "focus");
  const blur = vi.spyOn(proto, "blur");
  /* By name, so a failure says which control was touched. */
  return () =>
    ([...focus.mock.contexts, ...blur.mock.contexts] as HTMLElement[]).map(
      (el) => el.getAttribute("aria-label") ?? el.className,
    );
}

describe.each([
  ["the page's focus present", true],
  ["the page's focus gone", false],
])("the hand-off to Steam's menu, %s", (_label, focused) => {
  it.each(DEAD_ENDS)("on %s is a declined press that moves nothing and forgets nothing", (_name, draw) => {
    const stop = draw();
    stamp();
    act(() => page.steamMove(stop));
    act(() => {
      vi.advanceTimersByTime(1000);
    });
    page.setFocused(focused);
    expect(page.ring() === stop, "the ring did not start on the dead end").toBe(true);

    expect([left(), left()]).toEqual(["claimed", "claimed"]);
    stamp();
    const before = { active: page.active(), transfers: page.transfers.length, screen: screen() };
    const focusCalls = watchFocusCalls();

    expect(left()).toBe("declined");

    expect(page.ring() === stop, "the ring moved").toBe(true);
    expect(page.active() === before.active, "the page's focus moved").toBe(true);
    expect(page.transfers.length).toBe(before.transfers);
    expect(focusCalls()).toEqual([]);
    expect(screen()).toBe(before.screen);
    vi.restoreAllMocks();

    /* Now Steam's own Left takes the ring to its menu, outside the plugin, and it rests there. */
    const menu = page.doc.body.appendChild(page.doc.createElement("div"));
    menu.tabIndex = 0;
    act(() => page.steamMove(menu));
    const away = watchFocusCalls();
    act(() => {
      vi.advanceTimersByTime(5000);
    });

    expect(page.ring() === menu, "the plugin took the ring back from the menu").toBe(true);
    expect(away()).toEqual([]);
    expect(page.transfers.length).toBe(before.transfers);
    expect(stop.isConnected).toBe(true);
    expect(screen()).toBe(before.screen);
  });
});

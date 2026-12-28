/**
 * Title: The answer keeps its place while the ring walks the bottom dock (plan 114, row P111-DOCK-LEFT-RIGHT-SCROLLS)
 * Purpose: Pin what the Deck check reads: the pane's scrollTop after each press in the dock. On the Deck, with the
 *          ring on the question box's strip, every Left or Right moved the answer 72 points and every arrival on
 *          the mic 393 (workshop:test-evidence/plan114-B1-DOCK.json).
 * Used for: the pane's bottom scroll padding while the focus is in the dock (section-6.ts), and the strip's own
 *           hops (AskStripSendButtons.tsx, useMainTabAskBarFocus.ts, plainDockHop in lostFocusHop.ts).
 * Solves: jsdom has no layout, so the page's two scrolls are worked out here from the Deck's measured numbers:
 *         Steam's scrollIntoView (nearest) after every landing, and the browser's own centring on a focus()
 *         without preventScroll. The padding and margin are not assumed: they are read from the real stylesheet,
 *         for the pane and the control as they stand after each landing. The sum keeps the Deck browser's own
 *         floor (a negative margin never shrinks a control below one point), without which it said 0 for a rule
 *         that still slid the answer 53 (workshop:test-evidence/plan114-B1-DOCK-MARGIN.json).
 * Does not: Prove that the browser reads the padding anew between the focus and the scroll. That was shown in a
 *           real browser page (the commit message has the numbers) and is the Deck's row.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  return {
    ...stubs,
    Focusable: withPanelNav(stubs.Focusable),
    TextField: withPanelNav(stubs.TextField),
    Button: withPanelNav(stubs.Button),
  };
});

import { MainTabScreenshotBrowser } from "../../media/MainTabScreenshotBrowser";
import { FreshScreenshotChip } from "../../preset-carousel/FreshScreenshotChip";
import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";

/* The Deck's numbers, 2026-12-23. */
const PANE = { top: 52, bottom: 765, padTop: 116, padBottom: 80 };
const STRIP_BUTTON = { top: 737.2, bottom: 757.2 };
const ASK_BUTTON = { top: 736.2, bottom: 758.2 };

/** Every rule in the plugin's stylesheet that sets `property`, as [selector, points]. */
function rulesFor(property: string): (readonly [string, number])[] {
  const css = buildBonsaiScopeStylesheet().replace(/\/\*[\s\S]*?\*\//g, "");
  const value = new RegExp(`(?:^|[;\\s])${property}:\\s*(-?\\d+)`);
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)]
    .map((m) => [m[1]!.trim(), m[2]!.match(value)?.[1]] as const)
    .filter(([, px]) => px !== undefined)
    .map(([selector, px]) => [selector, Number(px)] as const);
}
const PADDING_RULES = rulesFor("scroll-padding-bottom");
const MARGIN_RULES = rulesFor("scroll-margin-bottom");

/**
 * Does a rule of the shape `pane:has(part:focus-within)` match the pane? jsdom never matches :focus-within, so it
 * is read from the page's own focus, which is what a browser goes by, window focused or not. `:focus` alone would
 * go quiet with the window, so a rule written with it fails here.
 */
function matchesByFocusWithin(pane: Element, selector: string): boolean {
  const shape = selector.match(/^(.*):has\((.*):focus-within\)$/);
  if (!shape) return false;
  const focused = pane.ownerDocument.activeElement;
  return pane.matches(shape[1]!) && [...pane.querySelectorAll(shape[2]!)].some((part) => part.contains(focused));
}

/** The pane's scroll-padding-bottom as things stand: the plugin's rule while it matches, else Steam's 80. */
function padBottomNow(): number {
  const pane = page.host.querySelector(".TabContentsScroll")!;
  return PADDING_RULES.filter(([selector]) => matchesByFocusWithin(pane, selector)).at(-1)?.[1] ?? PANE.padBottom;
}
function marginOf(el: Element): number {
  return MARGIN_RULES.filter(([selector]) => el.matches(selector)).at(-1)?.[1] ?? 0;
}

type Edges = { top: number; bottom: number };

/**
 * What scrollIntoView (nearest) asks the pane for: nothing when the control's box, margin and all, is in the band.
 * The box is never less than one point tall, however negative the margin: the Deck's browser (2026-12-23).
 */
function nearestScroll({ top, bottom }: Edges, padBottom: number, margin = 0): number {
  const tooLow = Math.max(bottom + margin, top + 1) - (PANE.bottom - padBottom);
  if (tooLow > 0) return tooLow;
  return Math.min(0, top - (PANE.top + PANE.padTop));
}

/** What a focus() without preventScroll asks for: the control's middle on the band's middle, unless it is in it. */
function centringScroll(box: Edges, padBottom: number): number {
  if (nearestScroll(box, padBottom) === 0) return 0;
  const middle = (PANE.top + PANE.padTop + PANE.bottom - padBottom) / 2;
  return (box.top + box.bottom) / 2 - middle;
}

const edgesOf = (el: Element): Edges => (el.getAttribute("aria-label") === "Ask" ? ASK_BUTTON : STRIP_BUTTON);

let page: PanelPage;
let scrollTop = 0;

function mount(over: Partial<MainTabUnifiedAskBarProps> = {}, picker: React.ReactNode = null) {
  const props = {
    fullBleedRowStyle: {}, presetCarouselHostRef: { current: null }, unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null }, unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null }, askBarHostRef: { current: null }, unifiedInputSurfacePx: 60,
    unifiedInput: "", usesNativeMultilineField: true, isUnifiedInputFocused: false, isAsking: false,
    ollamaIp: "192.168.1.50", selectedAttachment: null, showSearchClearButton: false, mediaError: "",
    setIsUnifiedInputFocused: vi.fn(), setUnifiedInput: vi.fn(), onAskOllama: vi.fn(),
    onOpenScreenshotBrowser: vi.fn(), onTakeScreenshot: vi.fn(), onCancelAsk: vi.fn(), onMicInput: vi.fn(),
    setSelectedAttachment: vi.fn(), clearUnifiedInput: vi.fn(), answerMenu: { control: "auto", onPick: vi.fn() },
    ...over,
  } as unknown as MainTabUnifiedAskBarProps;
  render(
    <div className="bonsai-scope">
      <div className="bonsai-decky-tabs-root">
      <div className="TabContentsScroll">
      <button className="outside">an earlier answer</button>
      <div className="bonsai-main-tab-dock">
        <div className="bonsai-chats-menu">
          <button className="in-chats-menu">a chat</button>
        </div>
        <div className="bonsai-preset-row-host">
          <button className="bonsai-preset-glass">a suggestion</button>
          {/* With a picture of its own at its start, like the picker's pictures, but it sits in the stuck row. */}
          <FreshScreenshotChip
            offer={{ name: "new.png", path: "/tmp/new.png", preview_data_uri: "data:image/png;base64,", size_bytes: 1 } as never}
            rootRef={{ current: null }} leaveDown={() => true} focusQuestionBox={() => true} onAttach={vi.fn()}
            overChips={false}
          />
        </div>
        <MainTabUnifiedAskBar {...props} />
        {picker}
      </div>
      </div>
      </div>
    </div>,
    { container: page.host },
  );
  /* Decky stamps tabindex on what Steam navigates; the stub does not, so give the box its own. */
  box().setAttribute("tabindex", "0");
}

function box(): HTMLElement {
  return page.host.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!;
}
function strip(label: string): HTMLElement {
  return page.host.querySelector<HTMLElement>(`.bonsai-unified-input-actions-row button[aria-label="${label}"]`)!;
}

/** One press: the plugin's own hop with the page's scroll, then Steam's scroll onto whatever has the ring. */
function press(key: MoveKey): { on: string; moved: number } {
  const before = scrollTop;
  act(() => void page.press(key));
  const on = page.ring()!;
  scrollTop += nearestScroll(edgesOf(on), padBottomNow(), marginOf(on));
  return { on: on.getAttribute("aria-label") ?? "?", moved: scrollTop - before };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  scrollTop = 2000;
  page = mountPanelPage();
  const proto = (page.doc.defaultView as unknown as { HTMLElement: typeof HTMLElement }).HTMLElement.prototype;
  const focus = proto.focus;
  /* Steam's own transfer never centres (measured: only the plugin's plain hop onto the mic did). */
  let steamIsMoving = false;
  const steamMove = page.steamMove;
  page.steamMove = (el) => {
    steamIsMoving = true;
    steamMove(el);
    steamIsMoving = false;
  };
  proto.focus = function (this: HTMLElement, options?: FocusOptions) {
    focus.call(this, options);
    if (!steamIsMoving && !options?.preventScroll) scrollTop += centringScroll(edgesOf(this), padBottomNow());
  };
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

const MODE = "Inference mode: Auto. Open to change.";
const CLIP = "Attach screenshot to Ask";

describe("the answer behind the bottom dock keeps its place", () => {
  it("on Down from the question box to Ask and twelve presses along the strip", () => {
    mount();
    act(() => page.steamMove(box()));
    const [L, R]: MoveKey[] = ["onMoveLeft", "onMoveRight"];
    const walked = (["onMoveDown", L, L, L, R, R, R, L, L, L, R, R, R] as MoveKey[]).map(press);

    expect(walked.map((w) => w.on)).toEqual([
      "Ask", "Voice input", MODE, CLIP, MODE, "Voice input", "Ask", "Voice input", MODE, CLIP, MODE, "Voice input", "Ask",
    ]);
    expect(walked.map((w) => w.moved)).toEqual(Array(13).fill(0));
  });

  it("also while the page has lost the browser's focus", () => {
    mount();
    act(() => page.steamMove(strip("Ask")));
    page.setFocused(false);
    act(() => page.steamMove(strip(MODE)));
    expect(padBottomNow()).toBe(0);
  });

  it("the sum this is judged by gives the Deck's own readings, with no rule and with a margin of -80", () => {
    /* No rule: 71.9 and 73.4 read; the mic's extra 321. */
    expect(nearestScroll(STRIP_BUTTON, 80)).toBeCloseTo(72.2);
    expect(nearestScroll(ASK_BUTTON, 80)).toBeCloseTo(73.2);
    expect(centringScroll(STRIP_BUTTON, 80)).toBeCloseTo(320.7);
    /* The margin alone: 53.1 and 52.3 read. */
    expect(nearestScroll(STRIP_BUTTON, 80, -80)).toBeCloseTo(53.2);
    expect(nearestScroll(ASK_BUTTON, 80, -80)).toBeCloseTo(52.2);
  });
});

describe("the strip's own plain hops", () => {
  /** With no nav node registered every hop is the plain one: the frames before Steam fills the nodes. */
  function focusCallsOf(from: string | null, key: MoveKey, to: string): unknown[][] {
    act(() => page.steamMove(from ? strip(from) : box()));
    resetNavFocusRegistry();
    const focus = vi.spyOn(strip(to), "focus");
    act(() => void page.press(key));
    expect(page.ring()).toBe(strip(to));
    return focus.mock.calls;
  }
  const NO_SCROLL = [[{ preventScroll: true }]];

  it.each([
    ["box, Down", null, "onMoveDown", "Ask"],
    ["box, Left", null, "onMoveLeft", CLIP],
    ["box, Right", null, "onMoveRight", MODE],
    ["mode, Right", MODE, "onMoveRight", "Voice input"],
    ["mic, Right, with words", "Voice input", "onMoveRight", "Clear"],
    ["Clear, Left", "Clear", "onMoveLeft", "Voice input"],
  ] as const)("ask the page for no scroll: %s", (_name, from, key, to) => {
    mount({ unifiedInput: "how do I parry", showSearchClearButton: true });
    expect(focusCallsOf(from, key, to)).toEqual(NO_SCROLL);
  });
});

describe("the pane's bottom padding", () => {
  const SHOT = { name: "shot.png", path: "/tmp/shot.png", preview_data_uri: "", size_bytes: 1000 };

  it("is off for every control drawn in the dock, and back to Steam's 80 on the answer", () => {
    mount({ unifiedInput: "how do I parry", showSearchClearButton: true, selectedAttachment: SHOT as never });
    act(() => strip(CLIP).click());
    const dock = page.host.querySelector(".bonsai-main-tab-dock")!;
    /* What is drawn, by what a person can land on: Decky's own buttons and field, a menu's rows, and the plain stand-ins. */
    const drawn = [...dock.querySelectorAll<HTMLElement>("*")].filter(
      (el) => el === box() || el.tagName === "BUTTON" || el.getAttribute("role") === "menuitem",
    );
    const names = drawn.map((el) => el.getAttribute("aria-label") ?? el.textContent ?? "");
    expect(names).toEqual(
      expect.arrayContaining(["a suggestion", "Attach the screenshot you just took", CLIP, MODE, "Voice input", "Clear", "Ask", "Remove attachment"]),
    );
    expect(drawn.some((el) => el.classList.contains("bonsai-attach-menu-item"))).toBe(true);
    /* Decky's own tabindex on a menu's row, which the stand-in leaves out. */
    drawn.filter((el) => el.getAttribute("role") === "menuitem").forEach((el) => el.setAttribute("tabindex", "0"));
    for (const el of drawn) {
      act(() => page.steamMove(page.host.querySelector<HTMLElement>(".outside")!));
      expect(padBottomNow(), "on the answer").toBe(80);
      act(() => page.steamMove(el));
      expect(padBottomNow(), el.outerHTML.slice(0, 120)).toBe(0);
    }
  });

  it("comes back as a margin on the screenshot picker's pictures only, so a picture's ring is never cut off", () => {
    mount(
      { selectedAttachment: SHOT as never },
      <MainTabScreenshotBrowser
        {...({
          fullBleedRowStyle: {}, presetButtonSurface: {}, screenshotBrowserHostRef: { current: null },
          onCloseScreenshotBrowser: vi.fn(), loadRecentScreenshots: vi.fn(), mediaError: "", mediaLibraryEnabled: true,
          recentScreenshots: [{ ...SHOT, name: "newest.png", mtime: 1 }], isLoadingRecentScreenshots: false,
          onSelectRecentScreenshot: vi.fn(), setUnifiedInput: vi.fn(),
        } as unknown as React.ComponentProps<typeof MainTabScreenshotBrowser>)}
      />,
    );
    expect(page.host.querySelector(".bonsai-main-tab-dock .bonsai-fresh-shot-chip > img:first-child")).toBeTruthy();
    const withMargin = [...page.host.querySelectorAll("button")].filter((el) => marginOf(el) !== 0);
    expect(withMargin.map((el) => el.querySelector("img")?.alt)).toEqual(["newest.png"]);
    expect(marginOf(withMargin[0]!)).toBe(80);
  });
});

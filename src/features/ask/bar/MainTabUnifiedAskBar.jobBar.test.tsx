/**
 * Title: On Main, Down from the question box's strip reaches the download bar's Cancel (plan 107, lane M3)
 * Purpose: Pin board 6 tab 6's pick B at the level the Deck check looks at: where Steam's ring is after each press.
 *          While a long job runs out of sight, a bar with Cancel shows at the very bottom of the panel, under the
 *          question box. Before this, the D-pad could not reach that Cancel on Main (Deck, 2026-11-19: Down from the
 *          box landed on Ask, Down from the mode button did not move). Now Down from any stop of the strip (the
 *          paperclip, the mode button, the mic or Stop, the X, Ask) lands on Cancel by Steam's transfer, and Up (or
 *          B) goes back to the stop it came from; if that stop is gone or resting, to the question box. With no bar
 *          every move is as before. The real ask bar and the real bar are drawn side by side the way index.tsx
 *          draws them: the ask bar's dock inside Steam's scroll pane, the bar after the pane in the tabs box.
 * Used for: AskStripSendButtons.tsx (`StripNavStop`'s Down), MainTabUnifiedAskBar.tsx (the mic's own stop, and
 *           when the strip's Down may go to the bar), JobBar.tsx (`takeJobBar` and the way back).
 * Solves: The page is lostFocusPanel.tsx's: Steam's ring is the `gpfocus` marker, a transfer moves it, a plain
 *         focus() moves it only while the page has the browser's focus. A press runs the ringed element's move
 *         handler, then its containers', as Steam does; a Decky Button here keeps only Left, Right and A, because
 *         on the Deck a Decky Button does not forward Up or Down (docs/focus-graph.md, "The ask box's strip"), so
 *         a Down that only works on the button itself fails here as it would on the Deck. A press nobody claims
 *         is Steam's own step, and Steam's own Down never finds the bar: it is outside Steam's pane (the Deck
 *         never put the ring on it in 20 presses). After every landing Steam's own scroll-into-view runs
 *         (`steamGlide` of deckAnswerWalk.ts, under each of its rules), and every landing must be wholly on screen
 *         in the Deck's own numbers (panel 454 high; the bar 398 to 454, its Cancel 404.7 to 430.7; the question
 *         box 56 higher while the bar shows).
 * Does not: Prove Steam's own ring moves on the device: that is the Deck measurement M-BAR.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { steamGlide, WALK_RULES, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { registerNavFocus, resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const NavButton = withPanelNav(stubs.Button);
  /* A Decky Button does not forward Up or Down on the Deck: only its Focusable containers hear them. */
  const DeckButton = React.forwardRef<HTMLElement, Record<string, unknown>>(function DeckButton(props, ref) {
    const { onMoveUp: _up, onMoveDown: _down, ...rest } = props;
    return <NavButton {...rest} ref={ref} />;
  });
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), TextField: withPanelNav(stubs.TextField), Button: DeckButton };
});

import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";
import { JobBar } from "../../downloads/JobBar";
import { JobCard } from "../../downloads/JobCard";
import { endJob, noteJobCardSeen, publishJob, resetRunningJobsForTests, runningJob } from "../../downloads/runningJobs";

const PAPERCLIP = "Attach screenshot to Ask";
const MODE = "Inference mode: Strategy. Open to change.";
const MIC = "Voice input";
const STOP = "Stop generation";
const CLEAR = "Clear";
const ASK = "Ask";
const CANCEL = "Cancel: Updating AI & models";
const BOX = "question box";
const EARLIER = "An earlier answer";

/* ---------- the Deck's own screen, in points (measured 2026-11-19, the bar up) ---------- */
const PANE_TOP = 88;
const SCREEN_BOTTOM = 454;
const BAR: [number, number] = [398, 454];
const BAR_CANCEL: [number, number] = [404.7, 430.7];

const cancelJob = vi.fn(() => Promise.resolve({}));
let page: PanelPage;
let pane: HTMLElement;
let glideRule: SteamScrollRule | undefined;

function barShows(): boolean {
  return Boolean(page.doc.querySelector(".bonsai-job-bar"));
}
/** The pane's bottom: the bar takes its 56 points off Steam's pane while it shows, in the same frame. */
function paneBottom(): number {
  return barShows() ? BAR[0] : SCREEN_BOTTOM;
}
/** The box the Deck gives `el`: the bar under the pane, the dock fixed at the pane's foot, the chat scrolling. */
function screenBox(el: Element): [number, number] {
  if (el.closest(".bonsai-job-bar")) return el.closest(".bonsai-job-bar__host") ? BAR_CANCEL : BAR;
  const bottom = paneBottom();
  if (el === pane) return [PANE_TOP, bottom];
  /* An attached screenshot's row sits under the box, at the dock's foot; the box and its strip move up over it. */
  const shot = page.doc.querySelector(".bonsai-attachment-preview-target") ? 44 : 0;
  if (el.closest(".bonsai-attachment-preview-target, .bonsai-attachment-remove-target")) return [bottom - 40, bottom - 4];
  if (el.closest(".bonsai-unified-input-actions-row")) return [bottom - shot - 27, bottom - shot - 5];
  if (el.closest(".bonsai-main-tab-dock")) return [bottom - shot - 73, bottom - shot - 29];
  if (el.closest("[data-other-tab]")) return [PANE_TOP + 10, PANE_TOP + 30];
  return [PANE_TOP + 40 - pane.scrollTop, PANE_TOP + 80 - pane.scrollTop];
}

function buildProps(over: Partial<MainTabUnifiedAskBarProps> = {}): MainTabUnifiedAskBarProps {
  return {
    fullBleedRowStyle: {}, presetCarouselHostRef: { current: null }, unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null }, unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null }, askBarHostRef: { current: null }, unifiedInputSurfacePx: 60,
    unifiedInput: "", usesNativeMultilineField: true, setIsUnifiedInputFocused: vi.fn(), isUnifiedInputFocused: false,
    setUnifiedInput: vi.fn(), isAsking: false, ollamaIp: "192.168.1.50", onAskOllama: vi.fn(),
    onOpenScreenshotBrowser: vi.fn(), onTakeScreenshot: vi.fn(), onCancelAsk: vi.fn(), onMicInput: vi.fn(),
    selectedAttachment: null, setSelectedAttachment: vi.fn(), clearUnifiedInput: vi.fn(), showSearchClearButton: false,
    mediaError: "", askMode: "strategy", onAskModeChange: vi.fn(),
    ...over,
  };
}
/** Words in the box: the X shows beside Ask. */
const WITH_WORDS: Partial<MainTabUnifiedAskBarProps> = { unifiedInput: "how do I parry", showSearchClearButton: true };

/** The tabs box on Main, as index.tsx draws it: Steam's pane (the chat, then the dock), then the bar. */
function Tabs({ over, tab = "main", oldTab }: { over: Partial<MainTabUnifiedAskBarProps>; tab?: string; oldTab?: React.ReactNode }) {
  return (
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
      {/* Another tab's first stop. Main stays drawn (hidden) under it: the worst case for a way back across tabs. */}
      <div data-other-tab hidden={tab === "main"}>
        <button type="button" aria-label="Settings tab's first stop">
          first stop
        </button>
      </div>
      {oldTab ? <div data-bonsai-tab-panel="ollama">{oldTab}</div> : null}
      <div className="TabContentsScroll">
        <button type="button" aria-label="An earlier answer">
          earlier answer
        </button>
        <div className="bonsai-main-tab-dock">
          <MainTabUnifiedAskBar {...buildProps(over)} />
        </div>
      </div>
      <JobBar activeTab={tab} />
    </div>
  );
}

function mount(over: Partial<MainTabUnifiedAskBarProps> = {}) {
  const view = render(<Tabs over={over} />, { container: page.host });
  pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  page.host.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!.setAttribute("tabindex", "0");
  return {
    rerender: (next: Partial<MainTabUnifiedAskBarProps>, tab = "main") => view.rerender(<Tabs over={next} tab={tab} />),
  };
}
const SHOT = "Attached screenshot shot.png";
const WITH_SHOT: Partial<MainTabUnifiedAskBarProps> = {
  selectedAttachment: { name: "shot.png", path: "/tmp/shot.png", preview_data_uri: "", size_bytes: 1000 } as never,
};

function startDownload() {
  act(() => publishJob("ollama-setup", { title: "Updating AI & models", stoppingTitle: "Stopping the update", line1: "Downloading model 1 of 2", line2: "", sites: "From ollama.com", fraction: 0.43 }, cancelJob, Date.now() - 2000));
}

function box(): HTMLElement {
  return page.host.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!;
}
function byLabel(label: string): HTMLElement {
  const el = page.host.querySelector<HTMLElement>(`button[aria-label="${label}"]`);
  expect(el, `no "${label}" on the panel`).toBeTruthy();
  return el!;
}
function nameOf(el: Element | null): string {
  if (!el) return "nothing";
  if (el === box()) return BOX;
  return el.getAttribute("aria-label") ?? el.className;
}
function ringName(): string {
  return nameOf(page.ring());
}
/** Is what holds the ring wholly on the Deck's screen: the bar, the fixed dock, or the reading band? */
function ringOnScreen(): boolean {
  const el = page.ring();
  if (!el) return false;
  const [top, bottom] = screenBox(el);
  return top >= PANE_TOP && bottom <= SCREEN_BOTTOM && (el.closest(".bonsai-job-bar") ? top >= BAR[0] : bottom <= paneBottom());
}
/**
 * Steam's own step when no handler claims the press. Left and Right: the stop beside the ring along the strip's
 * row, none past an end. Up and Down: the nearest stop that way inside Steam's pane; the bar is outside the pane,
 * so Steam's own Down never reaches it.
 */
function steamStep(key: MoveKey) {
  return (from: HTMLElement): HTMLElement | null => {
    if (key === "onMoveUp" || key === "onMoveDown") {
      const [fromTop, fromBottom] = screenBox(from);
      const up = key === "onMoveUp";
      const near = Array.from(pane.querySelectorAll<HTMLElement>("button:not([disabled]), [tabindex]"))
        .filter((el) => el !== from && !el.contains(from) && !from.contains(el))
        .map((el) => ({ el, b: screenBox(el) }))
        .filter(({ b }) => (up ? b[1] <= fromTop : b[0] >= fromBottom))
        .sort((x, y) => (up ? y.b[1] - x.b[1] : x.b[0] - y.b[0]));
      return near[0]?.el ?? null;
    }
    const stops = Array.from(page.host.querySelectorAll<HTMLElement>('.bonsai-unified-input-actions-row button:not([aria-disabled="true"])'));
    const at = stops.indexOf(from);
    if (at < 0) return null;
    return stops[key === "onMoveLeft" ? at - 1 : at + 1] ?? null;
  };
}
/** One press as Steam delivers it, then Steam's own scroll-into-view for a landing inside its pane. */
function press(key: MoveKey): "claimed" | "declined" {
  let out: "claimed" | "declined" = "declined";
  act(() => {
    out = page.press(key, steamStep(key));
  });
  const el = page.ring();
  if (el && pane.contains(el) && !el.closest(".bonsai-main-tab-dock")) {
    steamGlide(el, pane, glideRule, { paneTop: PANE_TOP, dockTop: paneBottom() - 73 });
  }
  return out;
}
/** B, as Steam delivers it: the ringed element's B handler, then its containers'. */
function pressB(): boolean {
  let el = page.ring() as PanelNavEl | null;
  let claimed = false;
  act(() => {
    while (el && !claimed) {
      const h = el.__nav?.onCancelButton;
      if (h) {
        h({ preventDefault: () => {}, stopPropagation: () => {} });
        claimed = true;
      }
      el = el.parentElement as PanelNavEl | null;
    }
  });
  return claimed;
}
/** A bounded walk: press until the ring stops; no stop twice, every landing on screen, the chat never scrolled. */
function walk(key: MoveKey, limit = 8): string[] {
  const seen = [ringName()];
  for (let i = 0; i < limit; i++) {
    const before = page.ring();
    press(key);
    expect(ringOnScreen(), `after ${key} the ring is on "${ringName()}", off the screen`).toBe(true);
    expect(pane.scrollTop).toBe(0);
    if (page.ring() === before) return seen;
    expect(seen, `"${ringName()}" visited twice walking ${key}`).not.toContain(ringName());
    seen.push(ringName());
  }
  throw new Error(`walk ${key} did not stop within ${limit} presses: ${seen.join(" -> ")}`);
}
const flush = (ms = 200) => act(async () => new Promise<void>((r) => setTimeout(r, ms)));

beforeEach(() => {
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  resetRunningJobsForTests();
  cancelJob.mockClear();
  glideRule = "top";
  page = mountPanelPage();
  const win = page.doc.defaultView as Window & typeof globalThis;
  win.Element.prototype.getBoundingClientRect = function (this: Element) {
    const [top, bottom] = page.host.contains(this) ? screenBox(this) : [0, 0];
    return { top, bottom, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
  };
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

describe("M-BAR: with the bar up, Down from every stop of the strip lands on the bar's Cancel, and Up goes back", () => {
  for (const rule of WALK_RULES) {
    it(`from the paperclip, the mode button, the mic, the X and Ask (Steam's scroll: ${rule ?? "none"})`, () => {
      glideRule = rule;
      mount(WITH_WORDS);
      startDownload();
      for (const stop of [PAPERCLIP, MODE, MIC, CLEAR, ASK]) {
        act(() => page.steamMove(byLabel(stop)));
        page.transfers.length = 0;
        expect(walk("onMoveDown"), `Down from ${stop}`).toEqual([stop, CANCEL]);
        expect(page.transfers.map(nameOf), `Down from ${stop} is Steam's transfer`).toEqual([CANCEL]);
        expect(walk("onMoveUp"), `Up from Cancel, come from ${stop}`).toEqual([CANCEL, stop, BOX, EARLIER]);
      }
    });
  }

  it("while an answer is being written: from the mode button, Stop and the X, and back to each", () => {
    mount({ ...WITH_WORDS, isAsking: true });
    startDownload();
    for (const stop of [MODE, STOP, CLEAR]) {
      act(() => page.steamMove(byLabel(stop)));
      expect(walk("onMoveDown"), `Down from ${stop}`).toEqual([stop, CANCEL]);
      press("onMoveUp");
      expect(ringName(), `Up from Cancel, come from ${stop}`).toBe(stop);
    }
  });

  it("B on the bar's Cancel goes back to the stop the ring came from, as Up does", () => {
    mount();
    startDownload();
    act(() => page.steamMove(byLabel(MIC)));
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
    expect(pressB()).toBe(true);
    expect(ringName()).toBe(MIC);
  });

  it("Down, Left and Right on the bar's Cancel hold: the ring stays on Cancel", () => {
    mount();
    startDownload();
    act(() => page.steamMove(byLabel(ASK)));
    press("onMoveDown");
    for (const key of ["onMoveDown", "onMoveRight", "onMoveLeft"] as MoveKey[]) {
      expect(press(key), key).toBe("claimed");
      expect(ringName(), key).toBe(CANCEL);
    }
  });

  it("A on the bar's Cancel cancels the download, as a tap does", async () => {
    mount();
    startDownload();
    await flush(520);
    act(() => page.steamMove(byLabel(MODE)));
    press("onMoveDown");
    act(() => {
      fireEvent.click(page.ring()!);
    });
    expect(cancelJob).toHaveBeenCalledTimes(1);
  });
});

describe("arriving on Main from the Ollama tab during a download (plan 111)", () => {
  it("Down from Ask reaches Cancel while the old tab's card is still sliding away, and after it has gone", () => {
    startDownload();
    const card = <JobCard job={runningJob("ollama-setup")!} cancelLabel="Cancel local Ollama setup" cancelNavRef={{ current: null }} onMoveUp={() => true} onMoveDown={() => true} />;
    const view = render(<Tabs over={{}} tab="ollama" oldTab={card} />, { container: page.host });
    pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
    box().setAttribute("tabindex", "0");
    expect(barShows()).toBe(false);
    view.rerender(<Tabs over={{}} tab="main" oldTab={card} />);
    expect(page.host.querySelector("[data-bonsai-job-card]")).toBeTruthy();
    for (const oldCard of ["still on the page", "gone"]) {
      if (oldCard === "gone") view.rerender(<Tabs over={{}} tab="main" />);
      act(() => page.steamMove(box()));
      page.transfers.length = 0;
      expect(walk("onMoveDown"), `the old card ${oldCard}`).toEqual([BOX, ASK, CANCEL]);
      expect(page.transfers.map(nameOf).at(-1)).toBe(CANCEL);
      press("onMoveUp");
      expect(ringName()).toBe(ASK);
    }
  });
});

describe("the way back when the stop the ring came from is gone or resting", () => {
  it("came from Ask, then an answer started (Ask rests): Up lands on the question box, not on the resting Ask", () => {
    const view = mount(WITH_WORDS);
    startDownload();
    act(() => page.steamMove(byLabel(ASK)));
    press("onMoveDown");
    view.rerender({ ...WITH_WORDS, isAsking: true });
    press("onMoveUp");
    expect(ringName()).toBe(BOX);
  });

  it("came from the X, then the box was emptied (the X is gone): Up lands on the question box", () => {
    const view = mount(WITH_WORDS);
    startDownload();
    act(() => page.steamMove(byLabel(CLEAR)));
    press("onMoveDown");
    view.rerender({});
    press("onMoveUp");
    expect(ringName()).toBe(BOX);
  });
});

describe("the bar comes and goes while the ring may be anywhere", () => {
  it("the bar appears with the ring on the strip: Down that held now lands on Cancel", () => {
    mount();
    act(() => page.steamMove(byLabel(MIC)));
    expect(press("onMoveDown")).toBe("declined");
    expect(ringName()).toBe(MIC);
    startDownload();
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
  });

  it("a bar that is not drawn (keyboardRoom.ts on a short page) never takes the ring, and does again once drawn", () => {
    mount();
    startDownload();
    const bar = page.doc.querySelector<HTMLElement>(".bonsai-job-bar")!;
    act(() => page.steamMove(byLabel(ASK)));
    page.transfers.length = 0;
    bar.style.display = "none";
    press("onMoveDown");
    expect(ringName()).toBe(ASK);
    expect(page.transfers).toEqual([]);
    bar.style.display = "";
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
  });

  it("the download ends with the ring on Cancel: the ring goes back to the stop it came from, never nowhere", async () => {
    mount();
    startDownload();
    act(() => page.steamMove(byLabel(MODE)));
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
    act(() => endJob("ollama-setup"));
    await flush();
    expect(ringName()).toBe(MODE);
  });

  it("the download's card comes into sight with the ring on Cancel: the bar goes and the ring goes back too", async () => {
    mount();
    startDownload();
    act(() => page.steamMove(byLabel(ASK)));
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
    act(() => noteJobCardSeen("ollama-setup", true));
    await flush();
    expect(barShows()).toBe(false);
    expect(ringName()).toBe(ASK);
  });

  it("after the bar has gone, Down from the strip is Steam's own again and the ring stays", async () => {
    mount();
    startDownload();
    act(() => noteJobCardSeen("ollama-setup", true));
    await flush();
    act(() => page.steamMove(byLabel(MIC)));
    expect(press("onMoveDown")).toBe("declined");
    expect(ringName()).toBe(MIC);
  });
});

describe("the strip's other moves are the same with and without the bar", () => {
  for (const withBar of [false, true]) {
    it(`Left and Right walk the strip and Up goes to the box (${withBar ? "bar up" : "no bar"})`, () => {
      mount(WITH_WORDS);
      if (withBar) startDownload();
      act(() => page.steamMove(byLabel(ASK)));
      expect(walk("onMoveLeft")).toEqual([ASK, CLEAR, MIC, MODE, PAPERCLIP]);
      expect(walk("onMoveRight")).toEqual([PAPERCLIP, MODE, MIC, CLEAR, ASK]);
      for (const stop of [PAPERCLIP, MODE, MIC, CLEAR, ASK]) {
        act(() => page.steamMove(byLabel(stop)));
        press("onMoveUp");
        expect(ringName(), `Up from ${stop}`).toBe(BOX);
      }
      act(() => page.steamMove(box()));
      press("onMoveDown");
      expect(ringName(), "Down from the box").toBe(ASK);
    });
  }

  it("with no bar, Down from every stop of the strip is left to Steam, which finds nothing below", () => {
    mount(WITH_WORDS);
    for (const stop of [PAPERCLIP, MODE, MIC, CLEAR, ASK]) {
      act(() => page.steamMove(byLabel(stop)));
      expect(press("onMoveDown"), `Down from ${stop}`).toBe("declined");
      expect(ringName()).toBe(stop);
    }
  });

});

describe("with a screenshot attached, its row sits between the strip and the bar, and is a stop on the way down", () => {
  for (const stop of [PAPERCLIP, MODE, MIC, ASK]) {
    it(`Down from ${stop} lands on the screenshot's row as before, Down again on Cancel, Up back on the row`, () => {
      mount(WITH_SHOT);
      startDownload();
      act(() => page.steamMove(byLabel(stop)));
      expect(walk("onMoveDown")).toEqual([stop, SHOT, CANCEL]);
      press("onMoveUp");
      expect(ringName()).toBe(SHOT);
    });
  }

  it("from the row's Remove button too: Down lands on Cancel, and Up comes back to the row", () => {
    mount(WITH_SHOT);
    startDownload();
    act(() => page.steamMove(byLabel("Remove attachment")));
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
    expect(pressB()).toBe(true);
    expect(ringName()).toBe(SHOT);
  });

  it("with no bar, Down from the row is Steam's own and the ring stays, as before", () => {
    mount(WITH_SHOT);
    for (const label of [SHOT, "Remove attachment"]) {
      act(() => page.steamMove(byLabel(label)));
      expect(press("onMoveDown"), label).toBe("declined");
      expect(ringName()).toBe(label);
    }
  });

  it("the screenshot is removed while the ring is on Cancel: Up lands on the question box", () => {
    const view = mount(WITH_SHOT);
    startDownload();
    act(() => page.steamMove(byLabel(SHOT)));
    press("onMoveDown");
    view.rerender({});
    press("onMoveUp");
    expect(ringName()).toBe(BOX);
  });
});

describe("the way back never crosses tabs", () => {
  const OTHER = "Settings tab's first stop";
  /* The Settings tab's body, as TabBodyFocusRoot registers it: Steam's transfer lands on its first stop. */
  function registerSettingsBody() {
    registerNavFocus("tab-body:settings", { current: { TakeFocus: () => (page.transferTo(byLabel(OTHER)), true) } });
  }

  it("Main, Down to Cancel from Ask, RB to another tab, Up: a stop of that tab, never the hidden Ask", () => {
    const view = mount();
    registerSettingsBody();
    startDownload();
    act(() => page.steamMove(byLabel(ASK)));
    press("onMoveDown");
    expect(ringName()).toBe(CANCEL);
    view.rerender({}, "settings");
    press("onMoveUp");
    expect(ringName()).toBe(OTHER);
  });

  it("B on Cancel after the tab changed goes to that tab's stop too", () => {
    const view = mount();
    registerSettingsBody();
    startDownload();
    act(() => page.steamMove(byLabel(MODE)));
    press("onMoveDown");
    view.rerender({}, "settings");
    pressB();
    expect(ringName()).toBe(OTHER);
  });

  it("back on Main afterwards, Down from the strip still reaches Cancel and Up returns to the same stop", () => {
    const view = mount();
    registerSettingsBody();
    startDownload();
    act(() => page.steamMove(byLabel(ASK)));
    press("onMoveDown");
    view.rerender({}, "settings");
    press("onMoveUp");
    view.rerender({}, "main");
    act(() => page.steamMove(byLabel(MIC)));
    expect(walk("onMoveDown")).toEqual([MIC, CANCEL]);
    press("onMoveUp");
    expect(ringName()).toBe(MIC);
  });
});

describe("the panel's page without the browser's focus (plan 97's lost-focus state)", () => {
  it("Down from each stop still lands on Cancel and Up comes back, both by Steam's transfer", () => {
    mount(WITH_WORDS);
    startDownload();
    for (const stop of [PAPERCLIP, MODE, MIC, CLEAR, ASK]) {
      act(() => page.steamMove(byLabel(stop)));
      page.setFocused(false);
      press("onMoveDown");
      expect(ringName(), `Down from ${stop}`).toBe(CANCEL);
      expect(page.active(), "the page's focus agrees with the ring").toBe(page.ring());
      press("onMoveUp");
      expect(ringName(), `Up back to ${stop}`).toBe(stop);
      expect(page.active()).toBe(page.ring());
      page.setFocused(true);
    }
  });
});

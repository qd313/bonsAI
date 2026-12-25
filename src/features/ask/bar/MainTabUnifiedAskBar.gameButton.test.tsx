/**
 * Title: The game's name in the question box's strip as a button (plan 117, lane 7b)
 * Purpose: Pin the button behind the running game's name at the level the Deck check looks at: where Steam's ring is
 *          after each press, and what a press opens. The name is a button only while the running game has an
 *          achievement still missing. Then Left and Right along the strip meet it once each way, between the
 *          paperclip and the mode button; Up goes to the question box; Down goes to the download bar's Cancel while
 *          that shows, and comes back. Without a missing achievement it is the plain words it always was, and no stop.
 * Used for: AskStripGameTag.tsx (the button), MainTabUnifiedAskBar.tsx (Left and Right past it, its Up and Down),
 *           useMainTabAskBarFocus.ts (`focusGameNameOr`). The walks without achievements stay pinned by
 *           MainTab.askStrip.deck.test.tsx and MainTabUnifiedAskBar.lostFocus.test.tsx, unchanged.
 * Solves: The page is lostFocusPanel.tsx's: a plain focus() moves the ring only while the page has the browser's
 *         focus, and every walk here is made with that focus present and gone, under each of Steam's scroll rules
 *         (deckAnswerWalk.ts). A Decky Button here keeps only Left, Right and A, because on the Deck it does not
 *         forward Up or Down, so an Up written on the button itself fails here as it would there.
 * Does not: Measure widths: that a long name is cut with "..." and pushes nothing out of the strip is a Deck look.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { steamGlide, WALK_RULES, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { pressLeft } from "../../../test-harness/steamLeftPress";
import { isGreyedDeckyButton } from "../../../test-harness/fakeDeckyUi";
import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry, takeNavFocus, type NavFocusId } from "../../../shared/dpad/navFocusRegistry";
import type { OllamaContextUi } from "../../../types/bonsaiUi";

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
import { JobBar } from "../../downloads/JobBar";
import { publishJob, resetRunningJobsForTests } from "../../downloads/runningJobs";

const HOLLOW_KNIGHT: OllamaContextUi = { app_id: "367520", app_context: "active", app_name: "Hollow Knight" };
const NO_GAME: OllamaContextUi = { app_id: "", app_context: "none" };

const PAPERCLIP = "Attach screenshot to Ask";
const GAME = "Hollow Knight: 22 achievements missing. Open the list.";
const MODE = "Inference mode: Strategy. Open to change.";
const MIC = "Voice input";
const STOP = "Stop generation";
const CLEAR = "Clear";
const ASK = "Ask";
const CANCEL = "Cancel: Updating AI & models";
const BOX = "question box";

/* The Deck's own screen, in points: the pane from 88 to 454 (398 with the download bar), the dock at its foot. */
const PANE_TOP = 88;
const SCREEN_BOTTOM = 454;
const BAR_TOP = 398;

const onOpen = vi.fn();
let page: PanelPage;
let pane: HTMLElement;
let glideRule: SteamScrollRule | undefined;

function paneBottom(): number {
  return page.doc.querySelector(".bonsai-job-bar") ? BAR_TOP : SCREEN_BOTTOM;
}
function screenBox(el: Element): [number, number] {
  if (el.closest(".bonsai-job-bar")) return [BAR_TOP + 7, BAR_TOP + 33];
  const bottom = paneBottom();
  if (el === pane) return [PANE_TOP, bottom];
  if (el.closest(".bonsai-unified-input-actions-row")) return [bottom - 27, bottom - 5];
  if (el.closest(".bonsai-main-tab-dock")) return [bottom - 73, bottom - 29];
  return [PANE_TOP + 40 - pane.scrollTop, PANE_TOP + 80 - pane.scrollTop];
}

type Over = Record<string, unknown>;
const MISSING: Over = { ollamaContext: HOLLOW_KNIGHT, gameButton: { missing: 22, onOpen } };
const WORDS: Over = { unifiedInput: "how do I parry", showSearchClearButton: true };

function Panel({ over }: { over: Over }) {
  const props = {
    fullBleedRowStyle: {}, presetCarouselHostRef: { current: null }, unifiedInputHostRef: { current: null },
    unifiedInputFieldLayerRef: { current: null }, unifiedInputMeasureRef: { current: null },
    attachActionHostRef: { current: null }, askBarHostRef: { current: null }, unifiedInputSurfacePx: 60,
    unifiedInput: "", usesNativeMultilineField: true, setIsUnifiedInputFocused: () => {}, isUnifiedInputFocused: false,
    setUnifiedInput: () => {}, isAsking: false, ollamaIp: "192.168.1.50", onAskOllama: () => {},
    onOpenScreenshotBrowser: () => {}, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    selectedAttachment: null, setSelectedAttachment: () => {}, clearUnifiedInput: () => {}, showSearchClearButton: false,
    mediaError: "", askMode: "strategy", onAskModeChange: () => {},
    ...over,
  } as unknown as React.ComponentProps<typeof MainTabUnifiedAskBar>;
  return (
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab="main">
      <div className="TabContentsScroll">
        <button type="button" aria-label="An earlier answer">earlier answer</button>
        <div className="bonsai-main-tab-dock">
          <MainTabUnifiedAskBar {...props} />
        </div>
      </div>
      <JobBar activeTab="main" />
    </div>
  );
}

function mount(over: Over) {
  const view = render(<Panel over={over} />, { container: page.host });
  pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  box().setAttribute("tabindex", "0");
  return (next: Over) => view.rerender(<Panel over={next} />);
}
function box(): HTMLElement {
  return page.host.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!;
}
function stripStops(): HTMLElement[] {
  return Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-unified-input-actions-row button"));
}
function nameOf(el: Element | null): string {
  if (!el) return "nothing";
  return el === box() ? BOX : (el.getAttribute("aria-label") ?? el.className);
}
function ringName(): string {
  return nameOf(page.ring());
}
function ringTo(label: string) {
  const el = Array.from(page.host.querySelectorAll<HTMLElement>("button")).find((b) => b.getAttribute("aria-label") === label);
  expect(el, `no "${label}" on the panel`).toBeTruthy();
  act(() => page.steamMove(el!));
}
function gameName(): HTMLElement {
  return page.host.querySelector<HTMLElement>(".bonsai-ask-strip-game")!;
}

/** Steam's own step for a press nobody claims: along the strip's row (greyed buttons too), or the stop above or below. */
function steamStep(key: MoveKey) {
  return (from: HTMLElement): HTMLElement | null => {
    if (key === "onMoveLeft" || key === "onMoveRight") {
      const stops = stripStops();
      const at = stops.indexOf(from);
      return at < 0 ? null : (stops[key === "onMoveLeft" ? at - 1 : at + 1] ?? null);
    }
    const [top, bottom] = screenBox(from);
    const up = key === "onMoveUp";
    const near = Array.from(pane.querySelectorAll<HTMLElement>("button, [tabindex]"))
      .map((el) => ({ el, b: screenBox(el) }))
      .filter(({ el, b }) => el !== from && (up ? b[1] <= top : b[0] >= bottom))
      .sort((x, y) => (up ? y.b[1] - x.b[1] : x.b[0] - y.b[0]));
    return near[0]?.el ?? null;
  };
}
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
/** A bounded walk: no stop twice, every landing on screen, nothing scrolled, the ring and the page's focus together. */
function walk(key: MoveKey, limit = 8): string[] {
  const seen = [ringName()];
  for (let i = 0; i < limit; i++) {
    const before = page.ring();
    press(key);
    const [top, bottom] = screenBox(page.ring()!);
    expect(top >= PANE_TOP && bottom <= SCREEN_BOTTOM, `"${ringName()}" is off the screen`).toBe(true);
    expect(pane.scrollTop).toBe(0);
    expect(nameOf(page.active()), `the page's focus left the ring on "${ringName()}"`).toBe(ringName());
    if (page.ring() === before) return seen;
    expect(seen, `"${ringName()}" visited twice walking ${key}`).not.toContain(ringName());
    seen.push(ringName());
  }
  throw new Error(`walk ${key} did not stop within ${limit} presses: ${seen.join(" -> ")}`);
}
function pressA() {
  act(() => {
    (page.ring() as PanelNavEl).__nav?.onOKButton?.({ stopPropagation: () => {} });
  });
}
const flush = () => act(async () => new Promise<void>((r) => setTimeout(r, 200)));

beforeEach(() => {
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  resetRunningJobsForTests();
  onOpen.mockClear();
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

describe("the name is a button only while the running game has a missing achievement", () => {
  it("shows the game's name alone, in the strip's second place, and is a stop", () => {
    mount(MISSING);
    expect(gameName().tagName).toBe("BUTTON");
    expect(gameName().textContent).toBe("Hollow Knight");
    expect(stripStops().map(nameOf)).toEqual([PAPERCLIP, GAME, MODE, MIC, ASK]);
  });

  it("keeps the class the Deck's read-back script finds the name by", () => {
    mount(MISSING);
    expect(page.host.querySelector(".bonsai-ask-strip-game__name")?.textContent).toBe("Hollow Knight");
  });

  it.each<[string, Over]>([
    ["nothing is missing", { ollamaContext: HOLLOW_KNIGHT, gameButton: { missing: 0, onOpen } }],
    ["Steam has not answered", { ollamaContext: HOLLOW_KNIGHT }],
    ["no game runs", { ollamaContext: NO_GAME, gameButton: { missing: 22, onOpen } }],
  ])("stays plain words and no stop while %s", (_why, over) => {
    mount(over);
    expect(gameName().tagName).toBe("SPAN");
    expect(stripStops().map(nameOf)).toEqual([PAPERCLIP, MODE, MIC, ASK]);
    ringTo(ASK);
    expect(walk("onMoveLeft")).toEqual([ASK, MIC, MODE, PAPERCLIP]);
    expect(walk("onMoveRight")).toEqual([PAPERCLIP, MODE, MIC, ASK]);
  });

  it("A opens the list once, and so does a tap", () => {
    mount(MISSING);
    ringTo(GAME);
    pressA();
    expect(onOpen).toHaveBeenCalledTimes(1);
    act(() => void fireEvent.click(gameName()));
    expect(onOpen).toHaveBeenCalledTimes(2);
  });

  it("says one missing achievement in the singular", () => {
    mount({ ...MISSING, gameButton: { missing: 1, onOpen } });
    expect(nameOf(gameName())).toBe("Hollow Knight: 1 achievement missing. Open the list.");
  });
});

for (const focused of [true, false]) {
  describe(`the D-pad with the page's focus ${focused ? "present" : "gone"}`, () => {
    for (const rule of WALK_RULES) {
      it(`Left and Right meet the name once each way (Steam's scroll: ${rule ?? "none"})`, () => {
        glideRule = rule;
        mount({ ...MISSING, ...WORDS });
        act(() => page.steamMove(box()));
        page.setFocused(focused);
        expect(walk("onMoveDown")).toEqual([BOX, ASK]);
        expect(walk("onMoveLeft")).toEqual([ASK, CLEAR, MIC, MODE, GAME, PAPERCLIP]);
        expect(walk("onMoveRight")).toEqual([PAPERCLIP, GAME, MODE, MIC, CLEAR, ASK]);
      });
    }

    it("every hop onto and off the name is the plugin's own, none left to Steam", () => {
      mount(MISSING);
      ringTo(MODE);
      page.setFocused(focused);
      for (const [key, lands] of [["onMoveLeft", GAME], ["onMoveLeft", PAPERCLIP], ["onMoveRight", GAME], ["onMoveRight", MODE]] as const) {
        expect(press(key), `${key} to ${lands}`).toBe("claimed");
        expect(ringName()).toBe(lands);
      }
    });

    it("Up from the name lands on the question box; Down stays Steam's own with no download bar", () => {
      mount(MISSING);
      ringTo(GAME);
      page.setFocused(focused);
      expect(press("onMoveDown")).toBe("declined");
      expect(ringName()).toBe(GAME);
      page.transfers.length = 0;
      expect(press("onMoveUp")).toBe("claimed");
      expect(ringName()).toBe(BOX);
      expect(page.transfers.map(nameOf)).toEqual([BOX]);
    });

    it("with the download bar up, Down from the name lands on Cancel and Up comes back to the name", () => {
      mount(MISSING);
      act(() => publishJob("ollama-setup", { title: "Updating AI & models", stoppingTitle: "Stopping the update", line1: "Downloading model 1 of 2", line2: "", sites: "From ollama.com", fraction: 0.43 }, () => Promise.resolve({}), Date.now() - 2000));
      ringTo(GAME);
      page.setFocused(focused);
      expect(walk("onMoveDown")).toEqual([GAME, CANCEL]);
      press("onMoveUp");
      expect(ringName()).toBe(GAME);
    });
  });
}

describe("while an answer is written the name rests, like the paperclip", () => {
  it("is greyed: neither A nor a tap opens the list, and no walk lands on it", () => {
    mount({ ...MISSING, isAsking: true });
    expect(isGreyedDeckyButton(gameName())).toBe(true);
    act(() => page.steamMove(box()));
    press("onMoveDown");
    expect(ringName()).toBe(STOP);
    expect(walk("onMoveLeft")).toEqual([STOP, MODE]);
    act(() => page.steamMove(gameName()));
    pressA();
    act(() => void fireEvent.click(gameName()));
    expect(onOpen).not.toHaveBeenCalled();
  });

  it("Left on the mode button holds twice, then Steam's own steps over the resting two reach its menu", () => {
    mount({ ...MISSING, isAsking: true });
    ringTo(MODE);
    const seen: string[] = [];
    for (let i = 0; i < 5; i++) act(() => void seen.push(`${pressLeft({ ring: page.ring, move: page.steamMove }, false).result} ${ringName()}`));
    expect(seen).toEqual([`held ${MODE}`, `held ${MODE}`, `moved ${GAME}`, `moved ${PAPERCLIP}`, "out Steam's menu"]);
  });

  it("Right from a resting name or paperclip goes on to the mode button, never onto a resting one", () => {
    mount({ ...MISSING, isAsking: true });
    for (const from of [GAME, PAPERCLIP]) {
      ringTo(from);
      press("onMoveRight");
      expect(ringName(), `Right from ${from}`).toBe(MODE);
    }
  });

  it("once the answer is written, Left from the mode button reaches the name again", () => {
    const rerender = mount({ ...MISSING, isAsking: true });
    rerender(MISSING);
    ringTo(MODE);
    press("onMoveLeft");
    expect(ringName()).toBe(GAME);
  });
});

describe("the name as a place to come back to", () => {
  it("takes the ring by Steam's transfer under its own id, for the list's way back", () => {
    mount(MISSING);
    act(() => page.steamMove(box()));
    expect(takeNavFocus("ask-game" as NavFocusId)).toBe(true);
    expect(ringName()).toBe(GAME);
  });

  it("when the last missing achievement is won with the ring on the name, the ring goes to the question box", async () => {
    const rerender = mount(MISSING);
    ringTo(GAME);
    rerender({ ollamaContext: HOLLOW_KNIGHT, gameButton: { missing: 0, onOpen } });
    await flush();
    expect(gameName().tagName).toBe("SPAN");
    expect(ringName()).toBe(BOX);
  });
});

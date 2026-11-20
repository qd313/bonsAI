/**
 * Title: A tab's last stop and the download bar under the pane, walked with Steam's ring
 * Purpose: Test helper for plan 107 lane X2: Search, Permissions and About reach the download bar's Cancel. A test
 *          renders a real tab inside the real tab-body root, in a scroll pane, with the real bar after the pane as
 *          index.tsx draws it, on lostFocusPanel.tsx's page: Steam's ring is the `gpfocus` marker, a transfer
 *          moves it, a plain focus() moves it only while the page has the browser's focus. Every stop gets a box
 *          in the Deck's own numbers (the screen 454 points high, the pane from 52; the bar 398 to 454 takes its
 *          56 points off the pane while it shows), laid out row under row as the test names the rows, so a tab
 *          is taller than the pane and must scroll to its end. A press runs the ringed element's move handlers,
 *          then its containers', as Steam does; a press nobody claims is Steam's own step, onto the nearest stop
 *          that way inside the pane, and never onto the bar, which is outside Steam's pane (the Deck never put
 *          the ring on it by its own step). After every landing in the pane Steam's own scroll-into-view runs
 *          (`steamGlide` of deckAnswerWalk.ts, under the rule the test names).
 * Used for: tabEndBarSuite.tsx, and through it SearchTab.jobBar.test.tsx, PermissionsTab.jobBar.test.tsx and
 *           AboutTab.jobBar.test.tsx.
 * Does not: Know the tabs' real heights (rows are laid out at the heights the test gives), Steam's exact scroll
 *           rule (a test runs all three), or Steam's tree of flows (no tab here leaves a move to a container's
 *           flow that geometry would walk differently).
 */
import React from "react";
import { act, render } from "@testing-library/react";
import { expect } from "vitest";

import { mountPanelPage, withPanelNav, type MoveKey, type PanelNavEl, type PanelPage } from "./lostFocusPanel";
import { steamGlide, type SteamScrollRule } from "./deckAnswerWalk";

/* ---------- the Deck's own screen, in points ---------- */
export const PANE_TOP = 52;
export const SCREEN_BOTTOM = 454;
export const BAR: [number, number] = [398, 454];
const BAR_CANCEL: [number, number] = [404.7, 430.7];
/** The tab body's clear space above its first heading (TabBodyFocusRoot), then the tab's own title. */
const FIRST_ROW_Y = 24 + 40;
const ROW_GAP = 10;
const WIDTH = 300;

/** Steam's own move props, which a plain element must not be handed. */
const NAV_PROP = /^on(Move|OK|Cancel|Button|Activate|Gamepad|Secondary|Options|Show)/;
function domProps(props: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(props)) {
    if (!NAV_PROP.test(k) && k !== "focusable" && k !== "noFocusRing" && k !== "label" && k !== "description") out[k] = v;
  }
  return out;
}

/**
 * What `vi.mock("@decky/ui", ...)` returns for these tests: Steam's nodes on the panel's page (withPanelNav), a
 * Focusable marked `focusable` a stop of its own, a Decky Button that does not forward Up or Down (as on the Deck:
 * only its Focusable containers hear them), and a text field, a switch and a dropdown that are stops.
 */
export async function deckyUiForTabEnds(): Promise<Record<string, unknown>> {
  const stubs = await import("./fakeDeckyUi");
  const wordsOf = stubs.wordsOf;
  const Base = stubs.Focusable as unknown as React.ElementType;
  const FocusableStop = React.forwardRef<HTMLElement, Record<string, unknown>>(function FocusableStop(props, ref) {
    const { focusable, noFocusRing: _n, ...rest } = props;
    return <Base {...rest} {...(focusable === true ? { tabIndex: 0 } : {})} ref={ref} />;
  });
  const ButtonBase = stubs.Button as unknown as React.ElementType;
  const DeckButton = React.forwardRef<HTMLElement, Record<string, unknown>>(function DeckButton(props, ref) {
    const { onMoveUp: _up, onMoveDown: _down, focusable: _f, ...rest } = props;
    return <ButtonBase {...rest} ref={ref} />;
  });
  const Field = React.forwardRef<HTMLInputElement, Record<string, unknown>>(function Field(props, ref) {
    return <input {...domProps(props)} ref={ref} data-decky-ui="TextField" tabIndex={0} />;
  });
  const Switch = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Switch(props, ref) {
    return <div {...domProps(props)} ref={ref} data-decky-ui="ToggleField" tabIndex={0} aria-label={wordsOf(props.label)} />;
  });
  const Choice = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Choice(props, ref) {
    return <div ref={ref} data-decky-ui="Dropdown" tabIndex={0} aria-label={`Dropdown: ${String(props.strDefaultLabel ?? "")}`} />;
  });
  return {
    ...stubs,
    Focusable: withPanelNav(FocusableStop),
    Button: withPanelNav(DeckButton),
    TextField: withPanelNav(Field),
    ToggleField: withPanelNav(Switch),
    Dropdown: withPanelNav(Choice),
  };
}

/** One row of stops, left to right, and its height on the screen. */
export type TabRow = { els: HTMLElement[]; height: number };

export interface TabEndWalk {
  page: PanelPage;
  /** The name of what holds the ring: its aria-label, else its words; "nothing" when no one holds it. */
  ringName(): string;
  /** Put Steam's ring on the stop named `name` by Steam's own move, as if the walk had reached it. */
  putRingOn(name: string): void;
  /** The stop named `name` (aria-label, else words). */
  stop(name: string): HTMLElement;
  /** One press as Steam delivers it, then Steam's own scroll for a landing in the pane. */
  press(key: MoveKey): "claimed" | "declined";
  /** B, as Steam delivers it: the ringed element's B handler, then its containers'. True when one claimed it. */
  pressB(): boolean;
  /** A bounded walk: press until the ring stops; no stop twice, every landing wholly on the screen. */
  walk(key: MoveKey, limit?: number): string[];
  barShows(): boolean;
  rerender(tree: React.ReactElement): void;
  remove(): void;
}

/**
 * Draw `tree` (the tabs box: the pane, then the bar) on a fresh panel page. `rows` names the tab's stops row by row,
 * read again at every measure, so stops that come and go are laid out as they stand. `rule` is Steam's scroll.
 */
export function mountTabEnd(tree: React.ReactElement, rows: (host: HTMLElement) => TabRow[], rule: SteamScrollRule): TabEndWalk {
  const page = mountPanelPage();
  const view = render(tree, { container: page.host });
  const pane = (): HTMLElement => page.host.querySelector<HTMLElement>('[class*="TabContentsScroll"]')!;
  const barShows = () => Boolean(page.doc.querySelector(".bonsai-job-bar"));
  const paneBottom = () => (barShows() ? BAR[0] : SCREEN_BOTTOM);

  /** Every stop's box in the page's own coordinates (top, bottom, left, right), and the page's height. */
  const layout = () => {
    const boxes = new Map<HTMLElement, [number, number, number, number]>();
    let y = FIRST_ROW_Y;
    for (const row of rows(page.host)) {
      const w = WIDTH / Math.max(1, row.els.length);
      row.els.forEach((el, k) => boxes.set(el, [y, y + row.height, k * w, (k + 1) * w]));
      y += row.height + ROW_GAP;
    }
    return { boxes, height: y + 20 };
  };
  let scrollTop = 0;
  const maxScroll = () => Math.max(0, layout().height - (paneBottom() - PANE_TOP));
  const el = pane();
  Object.defineProperty(el, "scrollTop", {
    configurable: true,
    get: () => Math.min(scrollTop, maxScroll()),
    set: (v: number) => {
      scrollTop = Math.max(0, Math.min(maxScroll(), v));
    },
  });
  Object.defineProperty(el, "scrollHeight", { configurable: true, get: () => layout().height });
  Object.defineProperty(el, "clientHeight", { configurable: true, get: () => paneBottom() - PANE_TOP });

  /** The box the Deck gives `node` on the screen: the bar's own, the pane's, or a stop's (one around a stop: its stop's). */
  const screenBox = (node: Element): [number, number, number, number] => {
    if (node.closest(".bonsai-job-bar")) {
      const [t, b] = node.closest(".bonsai-job-bar__host") ? BAR_CANCEL : BAR;
      return [t, b, 0, WIDTH];
    }
    if (node === pane()) return [PANE_TOP, paneBottom(), 0, WIDTH];
    const { boxes } = layout();
    const shift = (b: [number, number, number, number]): [number, number, number, number] => [PANE_TOP + b[0] - pane().scrollTop, PANE_TOP + b[1] - pane().scrollTop, b[2], b[3]];
    const own = boxes.get(node as HTMLElement);
    if (own) return shift(own);
    for (const [stopEl, b] of boxes) if (node.contains(stopEl) || stopEl.contains(node)) return shift(b);
    return [PANE_TOP, PANE_TOP, 0, 0];
  };
  const win = page.doc.defaultView as Window & typeof globalThis;
  win.Element.prototype.getBoundingClientRect = function (this: Element) {
    const [top, bottom, left, right] = page.host.contains(this) ? screenBox(this) : [0, 0, 0, 0];
    return { top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) } as DOMRect;
  };

  const nameOf = (node: Element | null): string => {
    if (!node) return "nothing";
    return node.getAttribute("aria-label") ?? (node.textContent ?? "").trim();
  };
  const stops = (): HTMLElement[] => Array.from(layout().boxes.keys());
  const stop = (name: string): HTMLElement => {
    const found = stops().find((s) => nameOf(s) === name) ?? page.host.querySelector<HTMLElement>(`[aria-label="${name}"]`);
    expect(found, `no "${name}" on the panel`).toBeTruthy();
    return found!;
  };

  /** Steam's own step when no handler claims the press: the nearest stop that way inside the pane, or none. */
  const steamStep = (key: MoveKey) => (from: HTMLElement): HTMLElement | null => {
    if (!pane().contains(from)) return null;
    const [ft, fb, fl, fr] = screenBox(from);
    const fx = (fl + fr) / 2;
    const near = stops()
      .filter((s) => s !== from && !s.contains(from) && !from.contains(s))
      .map((s) => ({ s, b: screenBox(s) }))
      .filter(({ b }) => {
        if (key === "onMoveDown") return b[0] >= fb - 0.5;
        if (key === "onMoveUp") return b[1] <= ft + 0.5;
        const sameLine = b[0] === ft;
        return sameLine && (key === "onMoveRight" ? b[2] >= fr - 0.5 : b[3] <= fl + 0.5);
      })
      .sort((x, y) => {
        const dy = key === "onMoveUp" ? y.b[1] - x.b[1] : key === "onMoveDown" ? x.b[0] - y.b[0] : 0;
        return dy !== 0 ? dy : Math.abs((x.b[2] + x.b[3]) / 2 - fx) - Math.abs((y.b[2] + y.b[3]) / 2 - fx);
      });
    return near[0]?.s ?? null;
  };

  const press = (key: MoveKey): "claimed" | "declined" => {
    let out: "claimed" | "declined" = "declined";
    act(() => {
      out = page.press(key, steamStep(key));
    });
    const ringed = page.ring();
    if (ringed && pane().contains(ringed)) steamGlide(ringed, pane(), rule, { paneTop: PANE_TOP, dockTop: paneBottom() });
    return out;
  };

  const onScreen = (): boolean => {
    const ringed = page.ring();
    if (!ringed) return false;
    const [top, bottom] = screenBox(ringed);
    if (ringed.closest(".bonsai-job-bar")) return top >= BAR[0] && bottom <= SCREEN_BOTTOM;
    return top >= PANE_TOP - 0.5 && bottom <= paneBottom() + 0.5;
  };

  return {
    page,
    ringName: () => nameOf(page.ring()),
    putRingOn: (name) => {
      const target = stop(name);
      act(() => page.steamMove(target));
      steamGlide(target, pane(), rule, { paneTop: PANE_TOP, dockTop: paneBottom() });
    },
    stop,
    press,
    pressB: () => {
      let node = page.ring() as PanelNavEl | null;
      let claimed = false;
      act(() => {
        while (node && !claimed) {
          const h = node.__nav?.onCancelButton;
          if (h) {
            h({ preventDefault: () => {}, stopPropagation: () => {} });
            claimed = true;
          }
          node = node.parentElement as PanelNavEl | null;
        }
      });
      return claimed;
    },
    walk: (key, limit = 40) => {
      const seen = [nameOf(page.ring())];
      for (let i = 0; i < limit; i++) {
        const before = page.ring();
        press(key);
        expect(onScreen(), `after ${key} the ring is on "${nameOf(page.ring())}", not wholly on the screen`).toBe(true);
        if (page.ring() === before) return seen;
        expect(seen, `"${nameOf(page.ring())}" visited twice walking ${key}`).not.toContain(nameOf(page.ring()));
        seen.push(nameOf(page.ring()));
      }
      throw new Error(`walk ${key} did not stop within ${limit} presses: ${seen.join(" -> ")}`);
    },
    barShows,
    rerender: (next) => view.rerender(next),
    remove: () => {
      view.unmount();
      page.remove();
    },
  };
}

/** The tabs box as index.tsx draws it for tab `tab`: Steam's pane with the tab-body root inside, then the bar. */
export function tabsBox(tab: string, pane: React.ReactNode, bar: React.ReactNode): React.ReactElement {
  return (
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
      <div className="Tabs_TabContentsScroll">{pane}</div>
      {bar}
    </div>
  );
}

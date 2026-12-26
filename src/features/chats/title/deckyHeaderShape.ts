/**
 * Title: Reshaping Decky's bar so bonsAI's tab bar sits in Steam's empty strip
 *
 * Purpose: While bonsAI is open, this moves Decky's own Quick Access page up into the
 * 14-point strip Steam leaves empty at the top, grows Decky's title padding by the same 14 so the chat's
 * name stays exactly where it was, shrinks Decky's 16-point gap under its bar to bonsAI's 4, and gives the
 * page the 14 points back at its bottom (its height grows by 14), so the panel still reaches the bottom of
 * the screen (without this it falls 14 short). bonsAI's
 * title view then draws the tab bar in that padding, at the very top (TitleTabStrip.tsx). Off the Main
 * tab, Decky's back arrow is hidden as well, and the title view draws no name, so Decky's bar is the strip
 * alone. The numbers are deckyHeaderLayout.ts's.
 *
 * Used for: ChatTitleView.tsx (applies on mount, follows the tab, undoes on unmount), useTopStripTabBar.ts
 * (bonsAI's box mounting is a second chance to apply), and anything that must know whether the bar is in
 * the strip (`topStripActive`) or hear the header change shape (`subscribeDeckyHeader`): the height lock
 * (useQamPanelHeightGuard.ts, which measures to Decky's page while it is moved), the body offset, the stop
 * above the chat.
 *
 * Solves: Four rules learned on the Deck:
 *   - Steam's shared 14-point padding belongs to every Quick Access page, and bonsAI stays loaded when the
 *     menu switches page: zeroing it moves Steam's own Performance page up 14. Only Decky's
 *     own page is moved; Steam's container is never written to.
 *   - Every reach outside bonsAI's box checks what it finds first (deckyHeaderParts, and Decky's own two
 *     paddings) and changes nothing when the shape is not the expected one. The fallback is today's
 *     layout, with the bar in bonsAI's box, never a half-moved one.
 *   - Everything is undone exactly: each inline value written is the one saved before, put back when
 *     bonsAI's view goes away (bonsAI closes, or another plugin replaces it).
 *   - A hidden back arrow stays in Steam's D-pad path: on the Deck the ring landed on the invisible arrow
 *     every time it came in from Steam's column of tab icons. bonsAI's own moves never lead there
 *     (the tab bar claims Left, Right and Up), and while the arrow is hidden a landing on it is caught and
 *     handed to the tab bar, the way the hidden-header trap catches Steam's hidden tab buttons.
 *
 * Does not: Draw the bar or the name (the title view does), route the D-pad (the bar and the name do), or
 * size bonsAI's own box (the height lock's job).
 */
import { useSyncExternalStore } from "react";

import { bonsaiDebugLog } from "../../developer/bonsaiDebugIngest";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { forgetPageFit, pageFitIsStale, panelIsShown, pinHeightInPage } from "../../../shared/pageFit";

import { deckyHeaderParts, type DeckyHeaderParts } from "./deckyTitleParts";
import {
  DECKY_GAP_PX,
  DECKY_TITLE_PAD_TOP_PX,
  GAP_WITH_STRIP_PX,
  STEAM_STRIP_PX,
  TITLE_PAD_WITH_STRIP_PX,
} from "./deckyHeaderLayout";

/** Every inline value written, as it was before. */
type Saved = {
  titlePaddingTop: string;
  titlePosition: string;
  gapPaddingTop: string;
  pagePosition: string;
  pageTop: string;
  pageHeight: string;
  pageMinHeight: string;
  pageMaxHeight: string;
  arrowDisplay: string;
  /** The parts that had no inline style at all: they are left with none, not with an empty one. */
  bare: HTMLElement[];
};

type Applied = {
  parts: DeckyHeaderParts;
  saved: Saved;
  /** What the page's limit took off the window's height when it was written: its top and Steam's lower bar. */
  fitFor: number;
  arrowHidden: boolean;
  /** Watches the hidden arrow for Steam's ring marker while it is hidden. */
  arrowTrap: MutationObserver | null;
};

/** Steam's bars are 40 points. Anything taller below the panel is not a bar. */
const TALLEST_BAR_PX = 100;

let applied: Applied | null = null;
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

/** Hear every change of the header's shape (applied, undone, a tab's shape); returns the stop. */
export function subscribeDeckyHeader(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** The tab bar is in Steam's strip (the reshape is applied). */
export function topStripActive(): boolean {
  return applied !== null;
}

/** For a React reader: redraws when the bar moves into the strip or back. */
export function useTopStripActive(): boolean {
  return useSyncExternalStore(subscribeDeckyHeader, topStripActive, topStripActive);
}

/**
 * Decky's own page while it is moved up and given its 14 back: its bottom is the bottom of the screen, so
 * the height lock measures to it. Null while nothing is reshaped.
 */
export function deckyPageWhileReshaped(): HTMLElement | null {
  return applied?.parts.page ?? null;
}

/** Tell the listeners the header may have changed size (bonsAI's tabs mounted). */
export function notifyDeckyHeaderChanged(): void {
  if (applied) notify();
}

function px(value: number): string {
  return `${value}px`;
}

/** An element's computed `position`, read as "static" when the engine leaves it unset. */
function positionOf(win: Window, el: HTMLElement): string {
  return win.getComputedStyle(el).position || "static";
}

/**
 * Decky's own two paddings are the ones the arithmetic starts from, and Decky's page is laid out and not
 * placed in a way a `top` would act on differently. Anything else: leave it all alone.
 */
function shapeAsExpected(parts: DeckyHeaderParts): boolean {
  const win = parts.page.ownerDocument.defaultView;
  if (!win || typeof win.getComputedStyle !== "function") return false;
  if (win.getComputedStyle(parts.title).paddingTop !== px(DECKY_TITLE_PAD_TOP_PX)) return false;
  if (win.getComputedStyle(parts.gap).paddingTop !== px(DECKY_GAP_PX)) return false;
  const position = positionOf(win, parts.page);
  if (position !== "static" && position !== "relative") return false;
  if (parts.page.style.top !== "") return false;
  return panelIsShown(parts.page) && parts.page.getBoundingClientRect().height > 0;
}

function apply(parts: DeckyHeaderParts): void {
  const { title, gap, page, arrow } = parts;
  const win = page.ownerDocument.defaultView!;
  const saved: Saved = {
    titlePaddingTop: title.style.paddingTop,
    titlePosition: title.style.position,
    gapPaddingTop: gap.style.paddingTop,
    pagePosition: page.style.position,
    pageTop: page.style.top,
    pageHeight: page.style.height,
    pageMinHeight: page.style.minHeight,
    pageMaxHeight: page.style.maxHeight,
    arrowDisplay: arrow?.style.display ?? "",
    bare: [title, gap, page, arrow].filter((el): el is HTMLElement => !!el && !el.hasAttribute("style")),
  };
  /* Read before anything is written. */
  const pageRect = page.getBoundingClientRect();
  const pageHeight = Math.round(pageRect.height);
  const below = barBelow(page);
  const titleStatic = positionOf(win, title) === "static";
  const pageStatic = positionOf(win, page) === "static";

  title.style.paddingTop = px(TITLE_PAD_WITH_STRIP_PX);
  /* The bar is placed against Decky's bar, which must be its containing block. */
  if (titleStatic) title.style.position = "relative";
  gap.style.paddingTop = px(GAP_WITH_STRIP_PX);
  if (pageStatic) page.style.position = "relative";
  /* Up by the whole of Steam's strip: Decky's own page only (deckyHeaderLayout.ts). */
  page.style.top = px(-STEAM_STRIP_PX);
  /* The 14 points the move leaves empty at the bottom, given back: pinned, so a flex parent cannot shrink it.
     Steam's keyboard still can: it shortens the whole page, and this stays inside that. */
  const fitFor = pageRect.top - STEAM_STRIP_PX + below;
  pinHeightInPage(page, pageHeight + STEAM_STRIP_PX, fitFor);
  applied = { parts, saved, fitFor, arrowHidden: false, arrowTrap: null };
}

function undo(): void {
  if (!applied) return;
  const { parts, saved } = applied;
  applied.arrowTrap?.disconnect();
  applied = null;
  parts.title.style.paddingTop = saved.titlePaddingTop;
  parts.title.style.position = saved.titlePosition;
  parts.gap.style.paddingTop = saved.gapPaddingTop;
  parts.page.style.position = saved.pagePosition;
  parts.page.style.top = saved.pageTop;
  forgetPageFit(parts.page);
  parts.page.style.height = saved.pageHeight;
  parts.page.style.minHeight = saved.pageMinHeight;
  parts.page.style.maxHeight = saved.pageMaxHeight;
  if (parts.arrow) parts.arrow.style.display = saved.arrowDisplay;
  for (const el of saved.bare) if (el.getAttribute("style") === "") el.removeAttribute("style");
}

/**
 * Steam's bar below the panel: 40 points beside a game, 0 without one. Steam's own box round the page ends above
 * it, and is not bonsAI's to size: it follows the screen, the bars and the keyboard by itself.
 */
function barBelow(page: HTMLElement): number {
  const around = page.parentElement;
  const win = page.ownerDocument.defaultView;
  if (!around || !win || !panelIsShown(page)) return 0;
  const below = win.innerHeight - around.getBoundingClientRect().bottom;
  return below > 0 && below < TALLEST_BAR_PX ? below : 0;
}

/** The same, for every box the height guard limits; 0 while nothing is reshaped. */
export function barBelowPanel(): number {
  return applied ? barBelow(applied.parts.page) : 0;
}

/** True when the page ends above its place, by more than the 1 point its limit and two fractions can make. */
export function deckyPageIsShort(): boolean {
  const page = applied?.parts.page;
  if (!page?.parentElement || !panelIsShown(page)) return false;
  return page.parentElement.getBoundingClientRect().bottom - page.getBoundingClientRect().bottom > 2;
}

/**
 * The page's window is taller than the page as pinned: bonsAI was first drawn with Steam's keyboard open, or
 * the picture went from the Deck's own screen to a monitor. Let the page take its own height for one reading,
 * and pin that. The keyboard closing never gets here: the pinned height was the full one. Never a shorter
 * height than before, and nothing at all while Steam has the menu put away: it does that by itself when a game
 * ends, and a height of 0 read then left bonsAI 14 points high until the plugin was reloaded.
 */
export function regrowDeckyPage(): void {
  if (!applied || !panelIsShown(applied.parts.page)) return;
  const { parts, saved } = applied;
  const { page } = parts;
  const pinned = parseFloat(page.style.height) || 0; /* 0: somebody else took the height off */
  forgetPageFit(page);
  page.style.height = saved.pageHeight;
  page.style.minHeight = saved.pageMinHeight;
  page.style.maxHeight = saved.pageMaxHeight;
  const rect = page.getBoundingClientRect();
  applied.fitFor = rect.top + barBelow(page);
  pinHeightInPage(page, Math.max(pinned, Math.round(rect.height) + STEAM_STRIP_PX), applied.fitFor);
}

/**
 * A game started or closed: Steam's bars came or went, and the page's top with them. Decky keeps its title bar,
 * and so this page's limit, while Quick Access is closed, so nothing else writes the limit again. The pinned
 * height stays: it is the same beside a game. Only a page that still ends too high has its height read again,
 * so a height that came out wrong lasts until the next look, not until a reload.
 */
export function refitDeckyPage(): void {
  if (!applied) return;
  const { page } = applied.parts;
  const below = barBelow(page);
  if (pageFitIsStale(page, below, applied.fitFor)) {
    applied.fitFor = page.getBoundingClientRect().top + below;
    pinHeightInPage(page, parseFloat(page.style.height), applied.fitFor);
  }
  if (deckyPageIsShort()) regrowDeckyPage();
}

/** The hidden arrow holds Steam's ring: hand it to the tab bar. */
function catchRingOnHiddenArrow(arrow: HTMLElement): void {
  if (!arrow.classList.contains("gpfocus")) return;
  const bounced = takeNavFocus("tab-bar");
  bonsaiDebugLog("tabBar:arrowTrap", "ring on Decky's hidden back arrow", "H3", { bounced });
}

/**
 * Off the Main tab, Decky's back arrow is hidden and watched (a landing on it goes to the tab bar); on it,
 * it is as Decky drew it and left alone. True when that changed.
 */
function shapeForTab(tab: string | null): boolean {
  const arrow = applied?.parts.arrow;
  if (!applied || !arrow) return false;
  const hide = tab !== null && tab !== "main";
  if (hide === applied.arrowHidden) return false;
  applied.arrowHidden = hide;
  arrow.style.display = hide ? "none" : applied.saved.arrowDisplay;
  applied.arrowTrap?.disconnect();
  applied.arrowTrap = null;
  if (hide) {
    /* A ring already on it as it hides (a tab chosen by touch) leaves no change for the watcher to see. */
    catchRingOnHiddenArrow(arrow);
    if (typeof MutationObserver !== "undefined") {
      applied.arrowTrap = new MutationObserver(() => catchRingOnHiddenArrow(arrow));
      applied.arrowTrap.observe(arrow, { attributes: true, attributeFilter: ["class"] });
    }
  }
  return true;
}

function sameParts(a: DeckyHeaderParts, b: DeckyHeaderParts): boolean {
  return a.title === b.title && a.arrow === b.arrow && a.box === b.box && a.gap === b.gap && a.page === b.page;
}

/**
 * Bring Decky's bar to the shape it should have now, for the tab showing: apply when bonsAI's view and box
 * are both drawn in the expected shape, follow the tab, and undo when the parts it changed are not the
 * parts it finds any more. Safe to call any number of times; does nothing when nothing needs to change.
 */
export function syncDeckyHeaderShape(tab: string | null): void {
  const parts = deckyHeaderParts();
  let changed = false;
  if (applied && (!parts || !sameParts(applied.parts, parts))) {
    undo();
    changed = true;
  }
  if (applied && parts) {
    applied.parts = parts; /* bonsAI's own box may have been drawn again; Decky's parts are the same */
  } else if (parts && shapeAsExpected(parts)) {
    apply(parts);
    changed = true;
  }
  if (shapeForTab(tab)) changed = true;
  if (changed) notify();
}

/** bonsAI's view is going away (bonsAI closes, or is replaced): put everything back. */
export function releaseDeckyHeaderShape(): void {
  if (!applied) return;
  undo();
  notify();
}

/** Test-only reset: forgets without writing anything. */
export function resetDeckyHeaderShape(): void {
  applied?.arrowTrap?.disconnect();
  applied = null;
  listeners.clear();
}

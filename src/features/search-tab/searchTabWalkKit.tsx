/**
 * Title: The Search tab in a scrolling pane, for walking it with the D-pad
 *
 * Purpose: Mounts the real tab inside the real tab body root, lays it out in a column at the drawing's sizes,
 * and presses the D-pad the way Steam calls the move handlers, running Steam's own scroll-into-view after
 * every landing (modelled three ways, since the Deck's exact rule is not known). The page can be laid out again
 * after what is on it changes.
 *
 * Used for: SearchTab.walk.test.tsx, SearchTab.typing.test.tsx and SearchTab.failedWalk.test.tsx.
 *
 * Solves: Keeps one copy of the stand-in page, so both walk the same tab under the same rules.
 *
 * Does not: Run any test or mock anything (each test file mocks the back end and Decky's parts itself), or know
 * the Deck's real positions.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { expect, vi } from "vitest";

import { TabBodyFocusRoot, tabBodyNavFocusId } from "../plugin-shell/TabBodyFocusRoot";
import { SearchTab } from "./SearchTab";
import { pressOn, ringStop } from "./searchTabTestKit";
import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import type { SteamEl } from "../../test-harness/steamRing";

export type SteamRule = "nearest" | "centerIfHidden" | "center";
export const RULES: SteamRule[] = ["nearest", "centerIfHidden", "center"];

const PANE_TOP = 24;
const STEAM_PAD_TOP = 116;
const STEAM_PAD_BOTTOM = 80;
const WIDTH = 300;

function rect(top: number, left: number, width: number, height: number): DOMRect {
  return { top, bottom: top + height, left, right: left + width, width, height, x: left, y: top, toJSON: () => ({}) } as DOMRect;
}

export type Mounted = {
  press: (key: "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight") => { moved: boolean; scrolled: number; label: string };
  label: () => string;
  scrollTop: () => number;
  visible: () => boolean;
  stopCount: () => number;
  /** Lay the page out again, as it is drawn now: call after anything that changed what is on it. */
  relayout: () => void;
  /** The drawn tab's root. */
  tab: () => HTMLElement;
  unmount: () => void;
};

/**
 * The tab in a scrolling pane, laid out in a column at the drawing's sizes, with Steam's scroll after every landing.
 * `ready` says when the tab has drawn what is to be walked, for a test whose reads fail (no games, no matches).
 */
export async function mountWalk(viewport: number, steam: SteamRule, word: string, ready?: () => Promise<unknown>): Promise<Mounted> {
  const view = render(
    <div className="Tabs_TabContentsScroll" data-pane="">
      <TabBodyFocusRoot id="search">
        <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} />
      </TabBodyFocusRoot>
    </div>,
  );
  if (!ready) await screen.findByLabelText("Hollow Knight");
  if (word) {
    const box = screen.getByLabelText("Search for a word") as HTMLInputElement;
    fireEvent.change(box, { target: { value: word } });
    if (!ready) await waitFor(() => expect(view.container.querySelector('[data-bonsai-search-group="game"]')).not.toBeNull());
  }
  await ready?.();
  const pane = view.container.querySelector<HTMLElement>("[data-pane]")!;
  const root = pane.querySelector<HTMLElement>(".bonsai-search")!;
  const inset = parseFloat(pane.querySelector<HTMLElement>("[data-bonsai-tab-body-inset]")!.style.height) || 0;

  /* The boxes, in the pane's own coordinates, top to bottom, at the drawing's sizes. */
  const boxes = new Map<HTMLElement, [number, number, number, number]>();
  let contentHeight = 0;
  let scrollTop = 0;
  const layOut = () => {
    boxes.clear();
    let y = inset;
    const stack = (el: HTMLElement | null, h: number, gap = 5) => {
      if (el) boxes.set(el, [y, 0, WIDTH, h]);
      y += h + gap;
    };
    const kids = Array.from(root.children) as HTMLElement[];
    for (const kid of kids) {
      if (kid.tagName === "STYLE") continue;
      if (kid.classList.contains("bonsai-search__title")) stack(null, 20);
      else if (kid.classList.contains("bonsai-search__games")) {
        Array.from(kid.children).forEach((g, k) => boxes.set(g as HTMLElement, [y, 6 + k * 74, 70, 22]));
        y += 27;
      } else if (kid.classList.contains("bonsai-search__find")) {
        stack(kid.querySelector("input"), 30);
        for (const row of Array.from(kid.querySelectorAll(".bonsai-search__words"))) {
          Array.from(row.children).forEach((w, k) => boxes.set(w as HTMLElement, [y, 6 + k * 71, 66, 24]));
          y += 29;
        }
      } else if (kid.classList.contains("bonsai-search__hint")) y += 36;
      else if (kid.classList.contains("bonsai-search__bad")) y += 24;
      else if (kid.classList.contains("bonsai-real-error")) y += 30;
      else if (kid.classList.contains("bonsai-search__again")) stack(kid, 28);
      else if (kid.classList.contains("bonsai-search__notes") || kid.classList.contains("bonsai-search__results")) {
        for (const part of Array.from(kid.children) as HTMLElement[]) {
          if (part.classList.contains("bonsai-search__count")) {
            const clear = part.querySelector<HTMLElement>(".bonsai-search__clear")!;
            boxes.set(clear, [y, 230, 60, 20]);
            y += 25;
          } else if (part.classList.contains("bonsai-real-error")) y += 30;
          else if (part.classList.contains("bonsai-search__again")) stack(part, 28);
          else if (part.classList.contains("bonsai-search__group")) y += 22;
          else if (part.classList.contains("bonsai-search__hint")) y += 30;
          else stack(part, part.classList.contains("bonsai-search__note") ? 44 : 40, 4);
        }
      }
    }
    contentHeight = y + 8;
    for (const [el, [top, left, width, height]] of boxes) {
      el.getBoundingClientRect = () => rect(PANE_TOP + top - scrollTop, left, width, height);
    }
    scrollTop = Math.max(0, Math.min(Math.max(0, contentHeight - viewport), scrollTop));
  };

  Object.defineProperty(pane, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (v: number) => {
      scrollTop = Math.max(0, Math.min(Math.max(0, contentHeight - viewport), v));
    },
  });
  Object.defineProperty(pane, "scrollHeight", { configurable: true, get: () => contentHeight });
  Object.defineProperty(pane, "clientHeight", { configurable: true, value: viewport });
  pane.getBoundingClientRect = () => rect(PANE_TOP, 0, WIDTH, viewport);
  layOut();

  const steamScrolls = (el: HTMLElement) => {
    const bandTop = PANE_TOP + STEAM_PAD_TOP;
    const bandBottom = PANE_TOP + viewport - STEAM_PAD_BOTTOM;
    const r = el.getBoundingClientRect();
    if (r.top >= bandTop - 0.5 && r.bottom <= bandBottom + 0.5) return;
    const overlaps = r.bottom > bandTop && r.top < bandBottom;
    if (steam === "nearest" || (steam === "centerIfHidden" && overlaps)) scrollTop += r.top < bandTop ? r.top - bandTop : r.bottom - bandBottom;
    else scrollTop += r.top + r.height / 2 - (PANE_TOP + viewport / 2);
    scrollTop = Math.max(0, Math.min(Math.max(0, contentHeight - viewport), scrollTop));
  };

  act(() => {
    takeNavFocus(tabBodyNavFocusId("search"));
  });
  steamScrolls(ringStop()!);

  const label = () => ringStop()?.getAttribute("aria-label") ?? "";
  const visible = () => {
    const r = ringStop()!.getBoundingClientRect();
    return r.top >= PANE_TOP - 0.5 && r.bottom <= PANE_TOP + viewport + 0.5;
  };
  return {
    press: (key) => {
      const before = ringStop()!;
      const scrollBefore = scrollTop;
      act(() => {
        pressOn(before as SteamEl, key);
      });
      const after = ringStop()!;
      if (after !== before) steamScrolls(after);
      return { moved: after !== before, scrolled: Math.abs(scrollTop - scrollBefore), label: after.getAttribute("aria-label") ?? "" };
    },
    label,
    scrollTop: () => scrollTop,
    visible,
    stopCount: () => boxes.size,
    relayout: layOut,
    tab: () => root,
    unmount: () => view.unmount(),
  };
}

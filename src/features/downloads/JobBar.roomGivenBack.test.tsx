/**
 * Title: When the download bar goes, everything that stood above it comes back down
 *
 * Purpose: Pin the Deck check P111-DOCK-STAYS-RAISED. On the Deck's own screen (2026-12-16, two of two) the bar (top
 * 398, 56 tall) left when its job ended, and "Open all" under the page stayed at 354 instead of going back to 410:
 * 56 points of nothing under it until a tab was pressed. Read once a frame, as the Deck's recorder does: the place of
 * the "Open all" band on each folded tab, and of the question box on Main, with the bar and after it, when the job
 * finishes, is cancelled, hands over to another job, or ends while Quick Access is closed.
 *
 * Used for: TabHelpStrip.tsx, useMainTabColumnFill.ts, sizeObserverOf.ts, with the real JobBar.tsx.
 *
 * Solves: Modelling the Deck's two pages. The plugin's code runs in one page and the panel is drawn in another (here
 * an iframe). Only an observer made in the panel's page reports, in the frame a size changed and before it is drawn;
 * one made in the plugin's page never does (the test setup's stand-in), which is what went wrong on the Deck. While
 * Quick Access is closed there are no frames and every box is 0 by 0.
 *
 * Does not: Know real layout. The boxes below follow the stylesheet's rules with the Deck's own numbers: the pane ends
 * at the bar's top, the band sits its measured gap above the panel's bottom, and the question box is at the end of
 * Main's column, held inside the pane (sticky).
 */
import { useRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { TabHelpStrip } from "../folded-tabs/TabHelpStrip";
import { useMainTabColumnFill } from "../main-tab/useMainTabColumnFill";
import { JobBar } from "./JobBar";
import { cancelBarJob, endJob, publishJob, resetRunningJobsForTests, type JobFace } from "./runningJobs";

const PANEL_TOP = 24;
const PANEL_BOTTOM = 454;
const BAR_HEIGHT = 56;
const BAND_HEIGHT = 44;
const QUESTION_BOX_HEIGHT = 120;

const face = (title: string): JobFace => ({ title, stoppingTitle: `Stopping ${title}`, line1: "", line2: "", sites: "", fraction: 0.5 });

/** The panel's own page, and its frames. */
class PanelPage {
  readonly doc: Document;
  open = true;
  private readonly frameEl = document.createElement("iframe");
  private readonly watchers = new Set<{ seen: Map<HTMLElement, number>; tell: () => void }>();

  constructor() {
    document.body.appendChild(this.frameEl);
    const win = this.frameEl.contentWindow as Window & typeof globalThis;
    this.doc = win.document;
    const page = this;
    win.ResizeObserver = class {
      private readonly mine: { seen: Map<HTMLElement, number>; tell: () => void };
      constructor(tell: ResizeObserverCallback) {
        this.mine = { seen: new Map(), tell: () => tell([], this as unknown as ResizeObserver) };
        page.watchers.add(this.mine);
      }
      observe(el: HTMLElement) {
        this.mine.seen.set(el, -1);
      }
      unobserve(el: HTMLElement) {
        this.mine.seen.delete(el);
      }
      disconnect() {
        this.mine.seen.clear();
      }
    } as unknown as typeof ResizeObserver;
    win.HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      const [top, bottom] = page.box(this);
      return { top, bottom, height: bottom - top, left: 0, right: 300, width: 300, x: 0, y: top, toJSON: () => ({}) } as DOMRect;
    };
    Object.defineProperty(win.HTMLElement.prototype, "clientHeight", {
      configurable: true,
      get(this: HTMLElement) {
        const [top, bottom] = page.box(this);
        return bottom - top;
      },
    });
  }

  box(el: HTMLElement): [number, number] {
    if (!this.open || !el.isConnected) return [0, 0];
    const paneBottom = PANEL_BOTTOM - (this.doc.querySelector(".bonsai-job-bar") ? BAR_HEIGHT : 0);
    if (el.matches(".bonsai-decky-tabs-root")) return [PANEL_TOP, PANEL_BOTTOM];
    if (el.matches(".Tabs_TabContentsScroll")) return [PANEL_TOP, paneBottom];
    if (el.matches(".bonsai-fold-dock")) {
      const bottom = PANEL_BOTTOM - (parseFloat(el.style.getPropertyValue("--bonsai-fold-dock-bottom")) || 0);
      return [bottom - BAND_HEIGHT, bottom];
    }
    const column = this.doc.querySelector<HTMLElement>("[data-main-column]");
    const columnHeight = Math.max(QUESTION_BOX_HEIGHT, parseFloat(column?.style.getPropertyValue("--bonsai-main-column-min-height") ?? "") || 0);
    if (el === column) return [PANEL_TOP, PANEL_TOP + columnHeight];
    if (el.matches("[data-question-box]")) {
      const bottom = Math.min(PANEL_TOP + columnHeight, paneBottom);
      return [bottom - QUESTION_BOX_HEIGHT, bottom];
    }
    return [0, 0];
  }

  /** One frame: the page's own observers hear every size that changed, before the frame is drawn. */
  frame(): void {
    if (!this.open) return;
    act(() => {
      for (const w of this.watchers) {
        let changed = false;
        for (const [el, was] of w.seen) {
          const now = el.getBoundingClientRect().height;
          if (now !== was) changed = true;
          w.seen.set(el, now);
        }
        if (changed) w.tell();
      }
    });
  }

  /** Where `selector`'s top is in the next frame drawn. */
  topOf(selector: string): number {
    this.frame();
    return this.doc.querySelector<HTMLElement>(selector)!.getBoundingClientRect().top;
  }

  barShows(): boolean {
    return this.doc.querySelector(".bonsai-job-bar") !== null;
  }

  remove(): void {
    this.frameEl.remove();
  }
}

/** Main's column on a short chat: the question box at its end. */
function MainColumn() {
  const ref = useRef<HTMLDivElement | null>(null);
  useMainTabColumnFill(ref);
  return (
    <div ref={ref} data-main-column="">
      <div data-question-box="" />
    </div>
  );
}

let page: PanelPage;

/** The tab drawn by a tab press while a download runs somewhere else: the bar is there from its first moment. */
function arriveOn(tab: string): void {
  render(
    <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={tab}>
      <div className="Tabs_TabContentsScroll">
        {tab === "main" ? (
          <MainColumn />
        ) : (
          <TabHelpStrip tab={tab}>
            <button>Open all</button>
          </TabHelpStrip>
        )}
      </div>
      <JobBar activeTab={tab} />
    </div>,
    { container: page.doc.body.appendChild(page.doc.createElement("div")) },
  );
}

/* What stands above the bar on each tab: its selector, its top with the bar, and its top without. */
const BAND = [".bonsai-fold-dock", 354, 410] as const;
const PLACES: [string, string, number, number][] = [
  ["settings", ...BAND],
  ["ollama", ...BAND],
  ["developer", ...BAND],
  ["main", "[data-question-box]", 398 - QUESTION_BOX_HEIGHT, 454 - QUESTION_BOX_HEIGHT],
];

beforeEach(() => {
  resetRunningJobsForTests();
  page = new PanelPage();
  publishJob("pull", face("Downloading qwen2.5:1.5b"), async () => ({}), Date.now() - 5000);
});
afterEach(() => {
  cleanup();
  page.remove();
});

describe.each(PLACES)("on %s, what stands above the download bar", (tab, what, withBar, without) => {
  it("comes back down in the frame the bar goes: the job finished", () => {
    arriveOn(tab);
    expect(page.topOf(what)).toBe(withBar);
    act(() => endJob("pull"));
    expect(page.barShows()).toBe(false);
    expect(page.topOf(what)).toBe(without);
  });

  it("comes back down after a cancel", async () => {
    arriveOn(tab);
    expect(page.topOf(what)).toBe(withBar);
    act(() => void cancelBarJob("pull"));
    expect(page.topOf(what)).toBe(withBar);
    act(() => endJob("pull"));
    expect(page.topOf(what)).toBe(without);
  });

  it("stays up while a second job takes the bar, comes down after it, and goes up for a later one", () => {
    publishJob("voice", face("Voice engine install"), async () => ({}), Date.now() - 2000);
    arriveOn(tab);
    act(() => endJob("voice"));
    expect(page.topOf(what)).toBe(withBar);
    act(() => endJob("pull"));
    expect(page.topOf(what)).toBe(without);
    act(() => publishJob("library", face("Updating the knowledge base"), async () => ({})));
    expect(page.topOf(what)).toBe(withBar);
    act(() => endJob("library"));
    expect(page.topOf(what)).toBe(without);
  });

  it("is in its place when Quick Access opens again, the bar gone meanwhile", () => {
    arriveOn(tab);
    expect(page.topOf(what)).toBe(withBar);
    page.open = false;
    act(() => endJob("pull"));
    page.open = true;
    expect(page.topOf(what)).toBe(without);
  });
});

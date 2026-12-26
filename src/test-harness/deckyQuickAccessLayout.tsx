/**
 * Title: Decky's Quick Access page on the Deck's own screen, drawn and laid out for tests
 * Purpose: Test helper for plan 84 step 6. jsdom lays nothing out, and the step's whole point is where
 *          things land on a 300 by 454 screen, so this draws Decky's real-shaped page (Steam's container
 *          with its 14-point padding, Decky's page with Steam's id, Decky's plugin box holding Decky's title
 *          bar and its 16-point gap, bonsAI's view and box inside them) and lays it out from the elements'
 *          own styles, the way the browser would: Decky's paddings come from a stylesheet (as Decky's class
 *          rules do), so whatever the plugin writes inline wins and whatever it puts back shows. Each part's
 *          box is read back through `getBoundingClientRect` and `clientHeight`, as the plugin and the Deck
 *          probe read them.
 * Used for: the step 6 tests (topStrip*.test.tsx); `SteamTabsPanel` (Steam's own tab panel with its tab
 *           row, plan 97 L15) for the Steam tab row guard's tests.
 * Does not: Lay out anything inside bonsAI's tabs: the tabs root starts under the bar (or at the box's top)
 *           plus its reserve, and that is where the tab's content starts. Does not scroll.
 */
import React from "react";

/**
 * The Deck's own screen, in points (plan 84 § 1). The page is as high as its window, as Steam's is, and the
 * window starts at this height: a test opens Steam's keyboard, or plugs in a monitor, with `setQuickAccessHeight`.
 */
const SCREEN_W = 300;
const SCREEN_H = 454;

/**
 * Beside a game Steam keeps a bar above the panel and one below it (40 each on the Deck), and none without. The
 * lower one stays, above the keyboard, while that is open.
 */
let steamBar = 0;

/** Draws or takes away Steam's two bars. The page hears nothing of it: the window's height is a change of its own. */
export function setSteamBars(px: number): void {
  steamBar = px;
}

/**
 * Steam does not draw Decky's page (`display: none`): the menu is put away, or another Quick Access page is in
 * front. Every box in it reads 0.
 */
let menuHidden = false;

export function setQuickAccessHidden(hidden: boolean): void {
  menuHidden = hidden;
}

/** Gives the page's window another height and tells it so, as the browser does. */
export function setQuickAccessHeight(px: number): void {
  Object.defineProperty(window, "innerHeight", { configurable: true, writable: true, value: px });
  window.dispatchEvent(new Event("resize"));
}
/** Decky's own rules, as Decky's class names give them (measured 2026-10-08); a test can change the title's. */
function deckyStyles(titlePadTop = 6): string {
  return `
[data-testid="steam-tabs"] { padding-top: 14px; }
[data-decky="title"] { padding-top: ${titlePadTop}px; padding-left: 16px; padding-right: 16px; }
[data-decky="gap"] { padding-top: 16px; }
`;
}

type Rect = { top: number; height: number; left: number; width: number };

const px = (value: string | undefined | null): number | null => {
  const m = /^(-?[\d.]+)px$/.exec((value ?? "").trim());
  return m ? Number(m[1]) : null;
};

/**
 * The page-bottom limit the plugin writes (src/shared/pageFit.ts), worked out for the window's height now, as
 * the browser does on every layout.
 */
function fit(el: HTMLElement | null, prop: string): number {
  const css = el?.style.getPropertyValue(prop);
  if (!css) return Infinity;
  const js = css
    .replace(/100vh/g, String(el!.ownerDocument.defaultView!.innerHeight))
    .replace(/px/g, "")
    .replace(/\b(min|max)\(/g, "Math.$1(");
  return Math.max(0, Number(new Function(`return ${js}`)()));
}

function computed(el: Element, prop: string): string {
  return el.ownerDocument.defaultView!.getComputedStyle(el).getPropertyValue(prop);
}

function shown(el: Element | null): el is HTMLElement {
  return !!el && (el as HTMLElement).style.display !== "none";
}

function byAttr(doc: Document, sel: string): HTMLElement {
  return doc.querySelector<HTMLElement>(sel)!;
}

/** Where every part sits, computed from scratch on every read. */
function layout(el: Element): Rect | null {
  const doc = el.ownerDocument;
  const steam = byAttr(doc, '[data-testid="steam-tabs"]');
  const page = byAttr(doc, '[data-decky="plugin-box"]')?.parentElement as HTMLElement;
  const title = byAttr(doc, '[data-decky="title"]');
  const gap = byAttr(doc, '[data-decky="gap"]');
  if (!steam || !page || !title || !gap) return null;
  if (menuHidden) return { top: 0, height: 0, left: 0, width: 0 };
  const steamPad = px(computed(steam, "padding-top")) ?? 0;
  const pageShift = computed(page, "position") === "relative" ? (px(page.style.top) ?? 0) : 0;
  const pageTop = steamBar + steamPad + pageShift;
  const screenH = doc.defaultView!.innerHeight;
  const pageH = Math.min(px(page.style.height) ?? Math.max(0, screenH - steamPad - 2 * steamBar), fit(page, "--bonsai-page-fit"));
  const titlePad = px(computed(title, "padding-top")) ?? 0;
  const arrow = title.firstElementChild?.tagName === "BUTTON" ? (title.firstElementChild as HTMLElement) : null;
  const rowShown =
    shown(arrow) || !!title.querySelector(".bonsai-chat-title__row, .bonsai-chat-title__wordmark");
  const rowTop = pageTop + titlePad;
  const titleH = titlePad + (rowShown ? 28 : 0);
  const gapTop = pageTop + titleH;
  const scopeTop = gapTop + (px(computed(gap, "padding-top")) ?? 0);
  const scope = gap.firstElementChild as HTMLElement | null;
  const lock = px(scope?.style.getPropertyValue("--bonsai-qam-lock-height"));
  const scopeH = Math.min(lock ?? pageTop + pageH - scopeTop, fit(scope, "--bonsai-qam-lock-fit"));
  const full = (top: number, height: number): Rect => ({ top, height, left: 0, width: SCREEN_W });

  if (el === steam) return full(steamBar, screenH - 2 * steamBar);
  if (el === page) return full(pageTop, pageH);
  if (el === page.firstElementChild || el === title.parentElement) return full(pageTop, Math.min(px((el as HTMLElement).style.height) ?? pageH, fit(el as HTMLElement, "--bonsai-page-fit")));
  if (el === title) return full(pageTop, titleH);
  if (el === arrow) return shown(arrow) ? { top: rowTop, height: 28, left: 16, width: 40 } : { top: 0, height: 0, left: 0, width: 0 };
  if (el === gap) return full(gapTop, pageTop + pageH - gapTop);
  if (el === scope) return full(scopeTop, scopeH);
  const cls = (el as HTMLElement).classList;
  if (cls.contains("bonsai-tab-bar")) {
    if (cls.contains("bonsai-tab-bar--strip")) return full(pageTop, 20);
    return full(scopeTop, 20);
  }
  if (cls.contains("bonsai-chat-title__row") || cls.contains("bonsai-chat-title__name")) {
    return { top: rowTop, height: 28, left: 66, width: 218 };
  }
  if (cls.contains("bonsai-chat-title")) return { top: rowTop, height: rowShown ? 28 : 0, left: 66, width: 218 };
  const pane = cls.contains("Tabs_TabContentsScroll");
  if (pane || cls.contains("bonsai-decky-tabs-root")) {
    const barInBox = !!scope?.querySelector(":scope > .bonsai-tab-bar");
    const top = scopeTop + (barInBox ? 20 : 0);
    const room = scopeTop + scopeH - top;
    /* A tab's scrolling part has the height the plugin wrote for it (section-3.ts), once it has. */
    const written = pane ? px(scope?.style.getPropertyValue("--bonsai-tab-body-height")) : null;
    return full(top, written === null ? room : Math.min(written, fit(scope, "--bonsai-tab-body-fit")));
  }
  return null;
}

/**
 * The panel page's own size observer, the only one that reports on the Deck. A test has one window for both pages,
 * so the document hands out a second face of it that differs in the observer alone. The plugin page's stays
 * setup.ts's stub, which never reports. `report` is what the browser does once in every frame: tells each watcher whose element has
 * another size than it was last told, starting from 0 by 0. It returns how many watchers it told.
 */
export function installPanelSizeObserver(): { report: () => number; stop: () => void } {
  const watchers = new Set<{ seen: Map<Element, string>; tell: () => void }>();
  const PanelObserver = class implements ResizeObserver {
    private readonly mine: { seen: Map<Element, string>; tell: () => void };
    constructor(tell: ResizeObserverCallback) {
      this.mine = { seen: new Map(), tell: () => tell([], this) };
      watchers.add(this.mine);
    }
    observe(el: Element) {
      this.mine.seen.set(el, "0x0");
    }
    unobserve(el: Element) {
      this.mine.seen.delete(el);
    }
    disconnect() {
      watchers.delete(this.mine);
    }
  };
  const win = document.defaultView!;
  const panelWindow = new Proxy(win, {
    get: (target, name) => {
      if (name === "ResizeObserver") return PanelObserver;
      const value = Reflect.get(target, name) as unknown;
      /* The window's own methods work on the window only. A class is left as it is. */
      return typeof value === "function" && /^[a-z]/.test(String(name)) ? value.bind(target) : value;
    },
  });
  Object.defineProperty(document, "defaultView", { configurable: true, get: () => panelWindow });
  return {
    report: () => {
      let told = 0;
      for (const { seen, tell } of [...watchers]) {
        let changed = false;
        for (const [el, was] of seen) {
          const { width, height } = el.getBoundingClientRect();
          if (`${width}x${height}` === was) continue;
          seen.set(el, `${width}x${height}`);
          changed = true;
        }
        if (changed) tell();
        if (changed) told += 1;
      }
      return told;
    },
    stop: () => {
      Object.defineProperty(document, "defaultView", { configurable: true, get: () => win });
    },
  };
}

/** Where the tab's own content starts: the tabs root's top plus its reserve under the bar. */
export function bodyTop(doc: Document = document): number {
  const root = doc.querySelector<HTMLElement>(".bonsai-decky-tabs-root")!;
  const reserve = px(root.style.getPropertyValue("--bonsai-tab-strip-reserve")) ?? (doc.querySelector(".bonsai-scope > .bonsai-tab-bar") ? 4 : 0);
  return root.getBoundingClientRect().top + reserve;
}

/** Lays the page out until the returned function is called. */
export function installQuickAccessLayout(): () => void {
  const windowHeight = window.innerHeight;
  setSteamBars(0);
  setQuickAccessHidden(false);
  setQuickAccessHeight(SCREEN_H);
  const proto = HTMLElement.prototype;
  const originalRect = proto.getBoundingClientRect;
  const originalClient = Object.getOwnPropertyDescriptor(Element.prototype, "clientHeight");
  proto.getBoundingClientRect = function (this: HTMLElement) {
    const r = layout(this);
    if (!r) return originalRect.call(this);
    return {
      top: r.top,
      bottom: r.top + r.height,
      left: r.left,
      right: r.left + r.width,
      width: r.width,
      height: r.height,
      x: r.left,
      y: r.top,
      toJSON: () => ({}),
    } as DOMRect;
  };
  Object.defineProperty(proto, "clientHeight", {
    configurable: true,
    get(this: HTMLElement) {
      const r = layout(this);
      return r ? r.height : 0;
    },
  });
  return () => {
    setQuickAccessHeight(windowHeight);
    proto.getBoundingClientRect = originalRect;
    delete (proto as unknown as Record<string, unknown>).clientHeight;
    if (originalClient) Object.defineProperty(Element.prototype, "clientHeight", originalClient);
  };
}

/**
 * Decky's Quick Access page, as Decky Loader's PluginView and TitleView draw it, with `title` in bonsAI's spot
 * in Decky's title bar and `children` in Decky's gap (bonsAI's own box goes there). `arrow: false` draws the
 * bar of a pinned Quick Tab, which has no back arrow.
 */
export function DeckyQuickAccessPage({
  title,
  children,
  arrow = true,
  pageId = "quickaccess_content_999",
  titlePadTop = 6,
}: {
  title: React.ReactNode;
  children: React.ReactNode;
  arrow?: boolean;
  pageId?: string;
  titlePadTop?: number;
}): React.ReactElement {
  return (
    <div data-testid="steam-tabs">
      <style>{deckyStyles(titlePadTop)}</style>
      <div id={pageId}>
        <div data-decky="plugin-box">
          <div data-decky="title">
            {arrow ? (
              <button className="DialogButton" aria-label="Back">
                &larr;
              </button>
            ) : null}
            {title}
          </div>
          <div data-decky="gap">{children}</div>
        </div>
      </div>
    </div>
  );
}

/** The tab icons Steam's row carries, as the plugin hands them over (tabTitles.tsx's leaf class). */
const STAND_IN_TABS = ["Search", "Main", "Ollama", "Settings"];

/**
 * What Steam's `Tabs` draws inside bonsAI's tabs root, in the shape the plan 30 probe read on the Deck
 * (workshop:archive/30-collapsing-tab-bar.md § 8): the Tabs panel with two children, the 300-point
 * header wrapper and the body; inside the wrapper the 252-point row of three (LB badge, the icon
 * carousel, RB badge); the tab buttons hold the plugin's title leaves two wrappers down. Steam's own
 * classes are hashed, so only the parts the plugin's rule and guard read are named. `badges`: "images"
 * is the measured shape (labelled glyph images); "text" is the shape the scoping note suspects after a
 * rebuild. `body: false` is Steam mid-rebuild, the row there and the body not yet.
 */
export function SteamTabsPanel({
  badges = "images",
  body = true,
  children,
}: {
  badges?: "images" | "text";
  body?: boolean;
  children?: React.ReactNode;
}): React.ReactElement {
  const badge = (side: "Left" | "Right") =>
    badges === "images" ? (
      <img aria-label={`${side} Shoulder`} src="data:," alt="" />
    ) : (
      <span>{side === "Left" ? "L1" : "R1"}</span>
    );
  return (
    <div className="Panel Focusable">
      <div className="TabHeaderRowWrapper_x1" data-steam="tab-row">
        <div className="TabHeaderRow_x2" data-steam="tab-row-inner">
          <div className="Glyph_x3">{badge("Left")}</div>
          <div className="TabRowTabs_x4">
            <div>
              <div>
                {STAND_IN_TABS.map((name) => (
                  <div key={name} className="Panel Focusable Tab_x5">
                    <div className="bonsai-tab-title-leaf" aria-label={name} />
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="Glyph_x3">{badge("Right")}</div>
        </div>
      </div>
      {body ? (
        <div className="TabContentsScroll_x6" data-steam="tab-body">
          {children}
        </div>
      ) : null}
    </div>
  );
}

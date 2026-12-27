/**
 * Title: Tab body focus scroll
 * Purpose: When the ring lands on a control in one of the plain tabs, leave the pane still if the control is
 *          comfortably in view, and otherwise turn the page by one step first, so Steam's own scroll-into-view
 *          finds nothing to do.
 * Used for: TabBodyFocusRoot, around the Search, AI, Settings and Developer tabs.
 * Solves: A D-pad step that scrolled the tab half a screen: Steam moves a control that lies
 *         wholly outside its padded band to the middle of the pane. Also the page moving at nearly every press,
 *         Left and Right on one line included, and jumping to its end at the last control: the plan
 *         (tabBodyScrollPlan.ts) moves only when the control is out of the band.
 * Does not: Move the ring, scroll Main (its answer sections and dock have their own placement), or react to a
 *           tap or the mouse (Steam's own scroll handles those). Does not scroll smoothly: the page still moves
 *           in one write. Steam looks at the control the moment focus lands and scrolls it in itself if it is
 *           outside its band (to the middle, if it is wholly outside); a real smooth scroll would still have it
 *           outside at that look. The Deck shows Steam acting on that moment: where the plan left a row a few px
 *           outside Steam's band, Steam glided it in itself (4 to 8 px over 3 or 4 frames).
 *           What a person sees instead is a drawing of the turn (tabTurnMotion.ts): the page has already
 *           moved, and the tab body is painted where it was, or only as far back as keeps the ringed row inside the
 *           band, then slides to its true place. Steam leaves that drawing alone: on the Deck's own screen, in a
 *           run of 72 drawn page turns each ended exactly where the plain page ends, and the only later moves
 *           (about 7 to 8 points, at Developer's 5th and 8th Down page turn, Steam's own glide-in) came the same
 *           with nothing drawn.
 *
 * How it works: two entry points, both ending in the same plan. A `focusin` listener in the capture phase on
 * the tab body, so it runs before Steam's own scroll (which comes after the focus event, and glides); and
 * `focusInTabBody(el)`, which the tabs call instead of `el.focus()` for the controls they focus by hand,
 * because the browser scrolls for those BEFORE the focus event. It reads the boxes of the focused control and of the
 * other controls under the body (the elements Steam navigates: `.Focusable` or `tabindex="0"` with none of
 * the same inside), asks `planTabBodyScroll` for the pane's place, and writes `scrollTop` once. The band the
 * plan keeps the control in is the pane's own `scroll-padding` (Steam's 116 px at the top and 80 at the
 * bottom), read off the pane, so what the plan leaves is what Steam's scroll leaves alone.
 *
 * While the panel's page has lost the browser's focus no focus event comes, though Steam's ring walks on. There the
 * ring's own arrival (ringArrival.ts) tells the landing watcher, and nothing else: the page is left to Steam, whose glide
 * has begun before its mark comes and writes over a place planned then, so the page jumped there, back, and glided
 * (workshop:test-evidence/plan114-B7G-HS-JUMP.json). A hop through `focusInTabBody` still places the page before the ring
 * moves, but does not tell the watcher: Steam may refuse the hop. `holdTabBodyStop` holds nothing.
 *
 * Landing watchers (the folded tabs' help strip): a tab can register one watcher, run first at
 * every landing in its body, on the same event, before the plan. The watcher hands back how much of
 * the pane's bottom it now covers (the strip, sized for the ringed row's text), and the plan's bottom
 * margin grows by that much, so the ringed row is placed clear of it. A ring leaving the body tells the
 * watcher with null, and a landing a tap brought says so.
 *
 * Held stops ("Open sections as you walk"): when a landing makes the folded tab open or close a section
 * above the ringed control, `holdTabBodyStop` keeps that control where it is on screen across the redraw.
 *
 * Drawn page turns: the tab body may hand in a motion (TabBodyFocusRoot passes tabTurnMotion.ts's). Its
 * `settle` is the first thing `placeFor` and `holdTabBodyStop` do, so no box and no range is ever measured while a
 * drawing is on; after its write, `placeFor` hands a real page turn to the motion's `turned` with the ringed row's box
 * and the band it was planned in, in screen y, unless a row is being held in place, which is never drawn sliding.
 */
import { useEffect, type RefObject } from "react";
import { findTabContentsScroll, panelScrollMax } from "./chatPanelScroll";
import { onRingArrivalWithoutFocus } from "./ringArrival";
import { planTabBodyScroll, type PlanBox } from "./tabBodyScrollPlan";
import { uiWindowMissingFocus } from "./uiDocument";

/**
 * Steam's own margins on the pane (docs/lessons-learned.md), used when the pane's style cannot be read.
 * They are kept, not shrunk: a band of our own that lay inside Steam's would put controls where Steam still
 * moves them, and nothing here can see which of the two the Deck's Steam really goes by.
 */
const STEAM_PAD_TOP_PX = 116;
const STEAM_PAD_BOTTOM_PX = 80;

/** Slack inside the band, so a control placed on its edge is not measured as just outside it. */
const EDGE_SLACK_PX = 2;

/** A tap or click this recent means focus came from a pointer: Steam's own scroll looks after it. */
const POINTER_QUIET_MS = 600;

/** A popup menu's own box carries this. Its rows never turn the page by a step: a menu would be thrown across the screen. */
export const POPUP_MENU_ATTR = "data-bonsai-popup-menu";

function px(value: string | null | undefined, fallback: number): number {
  const n = parseFloat(value ?? "");
  return Number.isFinite(n) ? n : fallback;
}

/** An element's box in the pane's own coordinates. */
function contentBox(el: HTMLElement, pane: HTMLElement): PlanBox {
  const r = el.getBoundingClientRect();
  const top = r.top - pane.getBoundingClientRect().top + pane.scrollTop;
  return { top, bottom: top + r.height };
}

/** What Steam navigates: a `.Focusable`, or an element Decky stamped `tabindex="0"`. */
function isStop(el: Element): boolean {
  return el.classList.contains("Focusable") || el.getAttribute("tabindex") === "0";
}

/** True when a stop sits somewhere inside `el`. */
function holdsStop(el: Element): boolean {
  for (const child of Array.from(el.children)) if (isStop(child) || holdsStop(child)) return true;
  return false;
}

/**
 * The elements Steam can put the ring on under `el`: the innermost stops that are shown. A walk down the
 * tree, not a page search: nothing here finds an element to move focus to, it only reads where they are.
 */
function stopsUnder(el: Element, out: HTMLElement[] = []): HTMLElement[] {
  for (const child of Array.from(el.children) as HTMLElement[]) {
    if (child.getAttribute("aria-hidden") === "true" || child.hasAttribute("hidden")) continue;
    if (isStop(child) && !holdsStop(child)) {
      if (!child.hasAttribute("disabled") && child.getBoundingClientRect().height > 0) out.push(child);
    } else {
      stopsUnder(child, out);
    }
  }
  return out;
}

/**
 * How far a stop's box may reach beyond the control itself, above and below. A toggle's row reaches about
 * 20 px above the switch and up to about 100 below it (measured on the Deck: toggles come to rest 65 to
 * 120 px above the band's bottom edge; where the plan left a switch 12 px
 * below the band's top, Steam glided it another 4 to 8 px, to rest 20 px below). A section that holds one control
 * can reach much further (its heading and description), and keeping all of it in the band would move the
 * pane for text nobody is on. A limit, not a measurement of any one section.
 */
const BOX_ABOVE_MAX_PX = 22;
const BOX_BELOW_MAX_PX = 110;

/**
 * The box the plan keeps in the band for a stop: the control, grown to the row Steam scrolls into view when the
 * nearest `.Focusable` ancestor holds this stop and no other, by no more than the limits above. A button, whose
 * nearest `.Focusable` ancestor holds the whole tab, is its own box.
 */
function stopBox(stop: HTMLElement, root: HTMLElement, pane: HTMLElement, stops: HTMLElement[]): PlanBox {
  const own = contentBox(stop, pane);
  let up = stop.parentElement;
  while (up && up !== root && up !== pane && !up.classList.contains("Focusable")) up = up.parentElement;
  if (!up || up === root || up === pane) return own;
  const holder = up;
  if (stops.filter((s) => holder.contains(s)).length !== 1) return own;
  const row = contentBox(holder, pane);
  return {
    top: Math.min(own.top, Math.max(row.top, own.top - BOX_ABOVE_MAX_PX)),
    bottom: Math.max(own.bottom, Math.min(row.bottom, own.bottom + BOX_BELOW_MAX_PX)),
  };
}

/**
 * The pane's place for focus having landed on `target`, or null to leave it (not a plain stop, no pane, no
 * range to scroll). `lastTop` is where the ring was before, which says which way it is travelling: down, up, or
 * along one line (Left and Right), which has no next control. Null (the ring has not been in this body yet) is
 * down, the way in from the tab bar. Besides the place, it hands back what the page turn's drawing needs: the
 * ringed row's box the plan kept in the band (`top`, `bottom`, in the pane's own coordinates), the pane's top on
 * the screen, and that band on the screen, its bottom raised by whatever covers the pane's bottom (the help strip).
 */
function scrollPlaceFor(
  root: HTMLElement,
  target: HTMLElement,
  lastTop: number | null,
  coveredBelow: number,
  watch: LandingWatch | undefined,
  least: boolean,
): { scrollTop: number; top: number; bottom: number; paneTop: number; bandTop: number; bandBottom: number } | null {
  const pane = findTabContentsScroll(root);
  if (!pane || pane === target) return null;
  const viewport = pane.clientHeight;
  const maxScroll = panelScrollMax(pane);
  if (viewport <= 0 || maxScroll <= 0) return null;

  const style = getComputedStyle(pane);
  const padTop = px(style.scrollPaddingTop, STEAM_PAD_TOP_PX) + EDGE_SLACK_PX;
  /* Anything drawn over the pane's bottom (a folded tab's help strip) widens the margin by its height. */
  const steamPadBottom = px(style.scrollPaddingBottom, STEAM_PAD_BOTTOM_PX) + EDGE_SLACK_PX;
  const padBottom = steamPadBottom + coveredBelow;

  const stops = stopsUnder(root);
  /*
   * The stop the ring is on: the target itself, the stop around it (a text field inside its wrapper), or the one
   * stop inside it. Steam puts the ring on the Focusable wrapper around a button (the voice model rows, Reinstall
   * voice engine): skipping those left Settings' 326 px Up press unfixed. A target holding several stops is a section or the body, not a control: left alone.
   */
  const inside = holdsStop(target) ? stops.filter((s) => target.contains(s)) : [];
  if (holdsStop(target) && inside.length !== 1) return null;
  const here = inside[0] ?? stops.find((s) => s === target || s.contains(target)) ?? target;
  const current = stopBox(here, root, pane, stops);
  /* A control beside this one on the same line is neither above nor below it. */
  const others = stops.filter((s) => s !== here).map((el) => ({ el, box: stopBox(el, root, pane, stops) }));
  const above = others.filter((o) => o.box.top < current.top - 1).sort((a, b) => b.box.top - a.box.top);
  const below = others.filter((o) => o.box.top > current.top + 1).sort((a, b) => a.box.top - b.box.top);
  const way = lastTop === null || current.top > lastTop + 1 ? below : current.top < lastTop - 1 ? above : [];
  const next = way[0];
  const paneTop = pane.getBoundingClientRect().top;

  return {
    top: current.top,
    bottom: current.bottom,
    paneTop,
    bandTop: paneTop + padTop,
    bandBottom: paneTop + viewport - padBottom,
    scrollTop: planTabBodyScroll({
      current,
      next: least ? undefined : next?.box,
      atStart: !least && above.length === 0,
      scrollTop: pane.scrollTop,
      viewport,
      maxScroll,
      padTop,
      padBottom,
      /* The strip the next control would bring, when the tab draws one (the folded tabs' help strip). */
      nextPadBottom: next && watch?.coverOf ? steamPadBottom + Math.max(0, watch.coverOf(next.el)) : undefined,
      stepFraction: least ? 0 : watch?.stepFraction,
    }),
  };
}

/**
 * Told of every landing in one tab's body (null: the ring left it) before the plan runs; returns how many
 * px at the pane's bottom it covers now, which the plan keeps the ringed control clear of. `landing.pointer` is
 * true when a tap or click just before brought focus there (the plan leaves those to Steam's own scroll).
 */
export type TabBodyLandingWatcher = (target: HTMLElement | null, landing?: { pointer: boolean }) => number;

interface LandingWatch {
  watcher: TabBodyLandingWatcher;
  /** The page-turn step this tab wants (tabBodyScrollPlan's `stepFraction`), when not the default. */
  stepFraction?: number;
  /** What the watcher would cover if the ring landed on `el` (the look-ahead's margin for the next control). */
  coverOf?: (el: HTMLElement) => number;
}

const landingWatchers = new Map<string, LandingWatch>();

/** Register the one landing watcher for tab `tabId`; returns its removal (which leaves a newer one alone). */
export function watchTabBodyLandings(
  tabId: string,
  watcher: TabBodyLandingWatcher,
  opts?: { stepFraction?: number; coverOf?: (el: HTMLElement) => number },
): () => void {
  const entry: LandingWatch = { watcher, stepFraction: opts?.stepFraction, coverOf: opts?.coverOf };
  landingWatchers.set(tabId, entry);
  return () => {
    if (landingWatchers.get(tabId) === entry) landingWatchers.delete(tabId);
  };
}

/** The ringed row's top and bottom and the band the plan kept it in, in screen y once the pane has moved. */
export interface TabBodyTurnRow {
  top: number;
  bottom: number;
  bandTop: number;
  bandBottom: number;
}

/**
 * How a tab body draws its page turns (tabTurnMotion.ts makes the one TabBodyFocusRoot passes in). `turned` is told
 * of a page turn just written; `settle` stops any drawing at once, so the boxes read after it are the true ones.
 */
export interface TabBodyTurnMotion {
  settle(): void;
  turned(pane: HTMLElement, movedBy: number, row: TabBodyTurnRow): void;
}

/** What one tab body remembers between landings. */
interface BodyState {
  root: HTMLElement;
  /** The tab's id, for its landing watcher; null for a body with none. */
  tabId: string | null;
  /** Where the ring was before, in the pane's coordinates: says which way it is travelling. */
  lastTop: number | null;
  lastPointerAt: number;
  /** The element `focusInTabBody` has just planned for, so its focus event does not plan a second step. */
  planned: HTMLElement | null;
  /** The element `nudgeTabBodyTo` has just made room for, so its landing turns the page no further. */
  nudged: HTMLElement | null;
  /** Counts the landings, so a late look-back (holdTabBodyStop) knows the ring has moved on since. */
  landings: number;
  /** The control holdTabBodyStop is keeping in place, and its top on the screen as the plan left it. */
  held: { el: HTMLElement; top: number } | null;
  /** How this body draws a page turn (TabBodyFocusRoot's tabTurnMotion.ts), when it does. */
  motion: TabBodyTurnMotion | undefined;
}

const bodies = new Set<BodyState>();

/**
 * Plan and write the pane's place for focus landing on `target`; false when nothing was planned. Any drawing of the
 * last page turn is stopped first, before the landing watcher is asked or anything is measured: a box read while it
 * runs is the drawn box, and a body drawn lower makes the pane's range longer. A page turn this plan writes is then
 * handed to the motion to draw, unless a row is being held in place. `again` places a control the ring has not just
 * landed on: no landing is counted and the watcher is not told of one, only asked what it covers for that control.
 * `least` turns the page by no more than it takes to bring the control in, not by a step, and after a tap too.
 */
function placeFor(body: BodyState, target: HTMLElement, again = false, least = false): boolean {
  body.motion?.settle();
  if (!again) body.landings += 1;
  const watch = body.tabId === null ? undefined : landingWatchers.get(body.tabId);
  const pointer = performance.now() - body.lastPointerAt < POINTER_QUIET_MS;
  const covered = Math.max(0, (again ? watch?.coverOf?.(target) : watch?.watcher(target, { pointer })) ?? 0);
  if (pointer && !least) return false;
  /*
   * A row of a popup menu takes the least turn however the ring came to it. Asking first (nudgeTabBodyTo) is not
   * enough: a row lit before that ask was planned as a step, and on the Deck the page went to its top
   * (plan118-T2-ACCENT, 137 to 0).
   */
  // focus-patterns-allow: asks which box the landed row sits in, to plan the page; no stop is searched for.
  const inMenu = target.closest(`[${POPUP_MENU_ATTR}]`) !== null;
  const place = scrollPlaceFor(body.root, target, body.lastTop, covered, watch, least || inMenu);
  if (!place) return false;
  body.lastTop = place.top;
  const pane = findTabContentsScroll(body.root);
  const from = pane?.scrollTop ?? 0;
  if (pane && Math.abs(place.scrollTop - pane.scrollTop) >= 1) pane.scrollTop = place.scrollTop;
  /* A control held across a redraw still to come is kept where this plan has just put it. */
  if (body.held?.el === target) body.held.top = target.getBoundingClientRect().top;
  /* The page turn is drawn (the row and the band in screen y now the pane has moved); never while a row is held. */
  const movedBy = pane ? pane.scrollTop - from : 0;
  if (pane && movedBy !== 0 && body.held === null) {
    const shift = place.paneTop - pane.scrollTop;
    const row = { top: place.top + shift, bottom: place.bottom + shift, bandTop: place.bandTop, bandBottom: place.bandBottom };
    body.motion?.turned(pane, movedBy, row);
  }
  return true;
}

/** Steam's ring has arrived on `target` while the page has no focus: a landing for the watcher, the page left alone. */
function heardRing(body: BodyState, target: HTMLElement): void {
  body.motion?.settle();
  body.landings += 1;
  /* The place of an earlier landing would tell the first press with the focus back the wrong way: Down read as Up. */
  body.lastTop = null;
  if (body.tabId === null) return;
  landingWatchers.get(body.tabId)?.watcher(target, { pointer: performance.now() - body.lastPointerAt < POINTER_QUIET_MS });
}

/**
 * `el.focus()` for a control of a tab body, for the tabs' own hops between controls: plan the pane's place
 * first, then focus without the browser's own scroll. The Ollama and Settings tabs hop with plain `focus()`
 * calls (the Reply style slider's Up and Down, the knowledge base toggle, the first and last controls), and the
 * browser scrolls for such a call BEFORE it fires the focus event: a control wholly outside the band is put in
 * the middle of the pane, and only then does the focus listener run. That was the 310 to 372 px Up jump left
 * on Ollama, Settings and Developer, which a focus
 * listener alone cannot stop. An element outside any tab body, or one the plan leaves alone (no range to
 * scroll, a tap just before), is focused with a plain `focus()`. It is a call the tabs make, not a change to
 * `HTMLElement.prototype.focus`: that belongs to Steam's whole page.
 */
export function focusInTabBody(el: HTMLElement): void {
  for (const body of bodies) {
    if (body.root === el || !body.root.contains(el)) continue;
    /* Without the browser's focus this is no landing yet: the watcher hears of it when Steam's ring arrives. */
    if (!placeFor(body, el, uiWindowMissingFocus() !== null)) continue;
    /* Its focus event fires inside this call and finds the flag; one that does not fire (already focused) must not leave it set. */
    body.planned = el;
    try {
      el.focus({ preventScroll: true });
    } finally {
      body.planned = null;
    }
    return;
  }
  el.focus();
}

/**
 * Place the pane again for `el`, a control of a tab body that already holds the ring. The plan runs on a focus event,
 * and there is none when the page moves under a ring that stays put (a jump from the Search tab landing while the tab
 * is still settling, bonsaiSettingJump.ts). The same plan as a D-pad landing, so nothing moves when `el` is in the
 * band already. It is not a landing: "Open sections as you walk" neither folds anything nor lets go of a row it holds.
 * Returns false, and does nothing, when `el` is in no tab body or the person has touched the tab since
 * `since` (a `performance.now()` time): the page is theirs then.
 */
export function keepTabBodyStopInView(el: HTMLElement, since: number): boolean {
  const body = Array.from(bodies).find((b) => b.root !== el && b.root.contains(el));
  if (!body || body.lastPointerAt > since) return false;
  placeFor(body, el, true);
  return true;
}

/**
 * Bring `el` into the band with the smallest turn of the page that does it, before the ring goes there: for a menu's rows
 * and the button they stand over, where a page step would throw the menu a person has just opened across the screen. The
 * ring's own landing then finds the control in view, and so does Steam's scroll, so neither moves the page again.
 * Nothing happens to an element outside every tab body, or already in the band.
 */
export function nudgeTabBodyTo(el: HTMLElement): void {
  for (const body of bodies) {
    if (body.root === el || !body.root.contains(el)) continue;
    placeFor(body, el, true, true);
    body.nudged = el;
  }
}

/**
 * How long after a held stop was put back the late look runs: Steam's own glide takes 3 or 4 frames
 * so by about ten frames it has ended.
 */
const LATE_LOOK_MS = 160;

/**
 * How long after a held stop was put back a layout change above it still puts it back: long enough for a section that
 * has just opened to draw its own late lines (Where AI runs' status, on the Deck about 4 frames after it opened),
 * short of anything a person would call a new moment.
 */
const LATE_GROWTH_MS = 1500;

/**
 * After a held stop was put back at screen top `want.top`, keep it there for a moment more, until the next landing or
 * tap. A MutationObserver on the tab body hears a later change of the page (a section's late lines when the back end
 * answers) in the microtask right after React writes it, before any frame is drawn, and turns the pane by however far
 * that change moved the row in the page, less what the browser already pulled the pane back at the page's end (a change
 * shortening the page there), so the row never moves on screen; a scroll in between (Steam's own) is left as it is.
 * Not a ResizeObserver: one made in the plugin's window is not driven by the panel page's frames
 * (useAskBarInitialRingClaim.ts), and on the Deck it never put the row back before the late look did.
 * A MutationObserver's call comes from the event loop both pages share, as
 * the help strip's. A look about ten frames later catches Steam's own glide, which changes nothing on the page, only
 * when the row's place was inside Steam's band.
 */
function keepHeldStop(body: BodyState, pane: HTMLElement, el: HTMLElement, want: DOMRect): void {
  const landings = body.landings;
  const heldAt = performance.now();
  const stillHeld = () => el.isConnected && body.landings === landings && body.lastPointerAt <= heldAt;
  let inPage = contentBox(el, pane).top;
  let scrolled = pane.scrollTop;
  const watch = new MutationObserver(() => {
    if (!stillHeld()) return watch.disconnect();
    const now = contentBox(el, pane).top;
    const at = pane.scrollTop;
    const pulled = at < scrolled && at >= panelScrollMax(pane) - 0.5 ? at - scrolled : 0;
    const turn = now - inPage - pulled;
    inPage = now;
    if (Math.abs(turn) >= 1) pane.scrollTop = at + turn;
    scrolled = pane.scrollTop;
  });
  watch.observe(body.root, { childList: true, subtree: true, characterData: true, attributes: true });
  setTimeout(() => watch.disconnect(), LATE_GROWTH_MS);
  setTimeout(() => {
    if (!stillHeld()) return;
    const d = el.getBoundingClientRect().top - want.top;
    if (Math.abs(d) < 2) return;
    const style = getComputedStyle(pane);
    const top = pane.getBoundingClientRect().top;
    const bandTop = top + px(style.scrollPaddingTop, STEAM_PAD_TOP_PX) - EDGE_SLACK_PX;
    const bandBottom = top + pane.clientHeight - px(style.scrollPaddingBottom, STEAM_PAD_BOTTOM_PX) + EDGE_SLACK_PX;
    if (want.top < bandTop || want.bottom > bandBottom) return;
    pane.scrollTop = pane.scrollTop + d;
  }, LATE_LOOK_MS);
}

/**
 * Before a change of a tab body's layout around the control the ring is on (a folded section opening or closing
 * above it while the ring stays put, folded-tabs/autoFold.ts), note where the control sits on the screen, and, if
 * the landing's own plan then turns the pane, where the plan puts it (placeFor updates the note). The function
 * returned, called once the change is drawn, turns the pane by however far the control has moved on the screen, so
 * it stays where it was and only the rows above the change slide. The screen, not the page: when a section above
 * closes near the end of the page, the browser pulls the pane back to the page's new end before anything here runs,
 * and only the screen place counts that pull. It moves the plan's remembered last place by however far the control
 * moved in the page, or the next press would read the jump as a move the other way. Nothing happens when the control
 * did not move (a change below it), or it is gone. When the change was above it, it keeps the control there a moment
 * more (keepHeldStop): a later growth of the page is put back before it is drawn, and Steam's glide about ten
 * frames later. The browser's own scroll anchoring is off while the switch that makes these changes is on
 * (foldedTabs.ts), so it never adds a correction of its own.
 *
 * `release` is for a hold that will never be put back (the redraw it waited for did not come, or a newer hold took
 * its place): it only lets go of the note, so the next page turn is drawn again (placeFor draws none while a row is
 * held). It leaves the pane and the plan's remembered place alone.
 */
export function holdTabBodyStop(el: HTMLElement): { putBack: () => void; release: () => void } {
  const body = Array.from(bodies).find((b) => b.root !== el && b.root.contains(el));
  const pane = body ? findTabContentsScroll(body.root) : null;
  /* Without the browser's focus the page is Steam's: its glide would write over the row put back (see the header). */
  if (!body || !pane || uiWindowMissingFocus()) return { putBack: () => {}, release: () => {} };
  /* A page turn still being drawn is stopped first, so the boxes noted below are the true ones. */
  body.motion?.settle();
  const before = contentBox(el, pane).top;
  const held = { el, top: el.getBoundingClientRect().top };
  body.held = held;
  const release = () => {
    if (body.held === held) body.held = null;
  };
  const putBack = () => {
    release();
    if (!el.isConnected) return;
    const moved = contentBox(el, pane).top - before;
    const drifted = el.getBoundingClientRect().top - held.top;
    if (body.lastTop !== null) body.lastTop += moved;
    /* A change below the control moved nothing of it: nothing to put back, nothing to keep. */
    if (Math.abs(drifted) < 0.5 && Math.abs(moved) < 0.5) return;
    if (Math.abs(drifted) >= 0.5) pane.scrollTop = pane.scrollTop + drifted;
    keepHeldStop(body, pane, el, el.getBoundingClientRect());
  };
  return { putBack, release };
}

/**
 * Plan the pane's place at every landing in the tab body `rootRef` holds. `tabId` names its landing watcher, if it has
 * one; `motion` draws its page turns (TabBodyFocusRoot passes one; without it every turn is instant).
 */
export function useTabBodyFocusScroll(rootRef: RefObject<HTMLElement | null>, tabId?: string, motion?: TabBodyTurnMotion): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const body: BodyState = { root, tabId: tabId ?? null, lastTop: null, lastPointerAt: -Infinity, planned: null, nudged: null, landings: 0, held: null, motion };
    bodies.add(body);

    const onPointer = () => {
      body.lastPointerAt = performance.now();
    };
    const onFocusIn = (event: FocusEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target || target === root || !root.contains(target)) return;
      if (body.planned === target) {
        body.planned = null;
        return;
      }
      const least = body.nudged !== null && target.contains(body.nudged);
      body.nudged = null;
      placeFor(body, target, false, least);
    };
    /* The ring left the body (the tab bar, a floating button outside it): the watcher hides what it showed. */
    const left = () => {
      if (body.tabId !== null) landingWatchers.get(body.tabId)?.watcher(null);
    };
    const onFocusOut = (event: FocusEvent) => {
      const next = event.relatedTarget as Node | null;
      if (!next || !root.contains(next)) left();
    };
    /* Told by Steam's ring, while the page sends no focus events. */
    const stopHearingRing = onRingArrivalWithoutFocus(root.ownerDocument, (el) => {
      if (!root.contains(el)) left();
      else if (el !== root) heardRing(body, el);
    });

    root.addEventListener("focusin", onFocusIn, true);
    root.addEventListener("focusout", onFocusOut, true);
    root.addEventListener("pointerdown", onPointer, true);
    return () => {
      stopHearingRing();
      root.removeEventListener("focusin", onFocusIn, true);
      root.removeEventListener("focusout", onFocusOut, true);
      root.removeEventListener("pointerdown", onPointer, true);
      bodies.delete(body);
    };
  }, [rootRef, tabId, motion]);
}

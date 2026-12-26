/**
 * Title: Catching the ring when it lands on an invisible tab button
 *
 * Purpose: When Steam's own highlight ring lands on one of the tab bar's
 * hidden header buttons — buttons that still exist on the page but are not
 * shown — this hands the ring straight to the plugin's own tab bar instead,
 * so the invisible button is never where the ring comes to rest.
 *
 * Used for: The plugin's own tab bar. Drawn as `HiddenTabHeaderTrap` next to the tabs root it watches
 * (index.tsx), not inside the bar: the bar can be drawn in Decky's title bar, outside bonsAI's box, and
 * the trap must still come and go with the tabs root (if that root is ever rebuilt, an observer on the
 * old one would watch nothing).
 *
 * Solves: Steam's own tab-header component keeps its buttons reachable by
 * the ring even while they are hidden from view, under both ways of hiding them: pressing Down twice
 * from a fresh open lands the ring on the invisible Main tab button, and so does
 * pressing Up from the top of a tab. No setting on the component removes
 * them from being reachable. The already-known ways this can happen (Down
 * from the bar, Up from the top of a tab body, B routed through the cancel
 * handler) are each handled directly at their own spot; this file exists
 * to catch every way we do not already know about — a missed focus return
 * after a popup closes, or some future change on Steam's side.
 *
 * Two more ways land on a hidden button without a change of class on a node that is already there:
 * - Closing the *Clear cache* confirmation rebuilds the whole plugin from
 *   scratch (see the onBeforeDeckyModal comment in index.tsx). The freshly
 *   built header can arrive already holding the ring, before this file's
 *   own watcher has even attached.
 * - The tab bar and its container share one identity that only changes
 *   when the tabs are rebuilt on purpose (nothing does that now, as far as
 *   index.tsx shows; not measured directly on a device), so
 *   closing and reopening the Quick Access Menu does not rebuild either
 *   one, and this file's watcher stays attached the whole time. The
 *   likely cause, not confirmed on a device, is that Steam's own
 *   tab-header component still rebuilds its buttons on a visibility
 *   change: a button born already holding the ring shows up to the
 *   watcher as "a new node appeared," never as "a property changed".
 * So the watcher checks, the instant it turns on, whether
 * something already holds the ring, and watches for new nodes
 * appearing as well as for class changes on nodes already there — this
 * covers the idea above and any other way a hidden button could arrive
 * already holding the ring, without needing that idea to be the confirmed
 * explanation.
 *
 * Does not: Decide where the ring should go. It only sends a landing on an
 * invisible button back to the bar, and only once the bar has registered
 * itself as ready to receive it. Nothing in this file calls the browser's
 * own `focus()` directly.
 *
 * Gotchas: after the Deck slept and woke, rebuilding the plugin, pressing Right moved
 * the ring from one hidden button to another and a check that used
 * `instanceof Element` missed it. That check only works for an element built in the same
 * realm (the same running copy of the page's scripting engine) as the
 * check itself. Every element this watcher is handed is built in the
 * Quick Access popup's own realm, while this file runs in a different one,
 * so that check is false for every element, and the watcher would silently do nothing.
 * So `isElementLike` checks the shape of the thing instead of what built
 * it: whether it has the one property and the two methods this file
 * actually uses.
 */
import { useEffect } from "react";

import { bonsaiDebugLog } from "../developer/bonsaiDebugIngest";
import { takeNavFocus } from "../../shared/dpad/navFocusRegistry";
import { getUiDocument } from "../../shared/dpad/uiDocument";

/**
 * Stands in for `instanceof Element`, which is false for a node from a different realm than this
 * module's own (see the Gotchas in this file's header). Checks the exact shape this file reads — an element
 * node with `classList` and `querySelector` — rather than a constructor identity that a cross-realm
 * node can never satisfy. Exported so its own test can hand it a node from a genuinely separate
 * document.
 */
export function isElementLike(value: unknown): value is Element {
  if (!value || typeof value !== "object") return false;
  const candidate = value as { nodeType?: unknown; classList?: unknown; querySelector?: unknown };
  return (
    candidate.nodeType === 1 &&
    typeof candidate.querySelector === "function" &&
    !!candidate.classList &&
    typeof (candidate.classList as { contains?: unknown }).contains === "function"
  );
}

/**
 * Steam's tab button is the only element that can carry `gpfocus` AND contain one of our title
 * leaves: the leaf is what the plugin hands `Tabs` as each tab's title (tabTitles.tsx).
 */
function isHiddenTabButton(el: Element): boolean {
  return el.classList.contains("gpfocus") && !!el.querySelector(".bonsai-tab-title-leaf");
}

/** `el` itself, or whichever descendant currently holds the ring, if either is a hidden tab button. */
function findHiddenTabButton(el: Element): Element | null {
  if (isHiddenTabButton(el)) return el;
  const nested = el.querySelector(".gpfocus");
  return nested && isElementLike(nested) && isHiddenTabButton(nested) ? nested : null;
}

export function useHiddenTabHeaderTrap(onBounce?: (bounced: boolean) => void): void {
  useEffect(() => {
    if (typeof MutationObserver === "undefined") return;
    const doc = getUiDocument();
    const root = doc.querySelector(".bonsai-decky-tabs-root");
    if (!root) return;

    const bounce = () => {
      const bounced = takeNavFocus("tab-bar");
      bonsaiDebugLog("tabBar:trap", "ring on hidden tab button", "H3", { bounced });
      onBounce?.(bounced);
    };

    /*
      A landing that happens before this effect attaches leaves no mutation for the observer below
      to see: a node born already carrying `gpfocus` never fires an `attributes` record for it. Check
      what is already true the instant the trap turns on, not only what changes afterward.
    */
    if (findHiddenTabButton(root)) bounce();

    const observer = new MutationObserver((records) => {
      for (const record of records) {
        if (record.type === "childList") {
          for (const node of record.addedNodes) {
            if (isElementLike(node) && findHiddenTabButton(node)) {
              bounce();
              return;
            }
          }
          continue;
        }
        const target = record.target;
        if (isElementLike(target) && isHiddenTabButton(target)) {
          bounce();
          return;
        }
      }
    });
    observer.observe(root, {
      attributes: true,
      attributeFilter: ["class"],
      childList: true,
      subtree: true,
    });
    return () => observer.disconnect();
  }, [onBounce]);
}

/**
 * The trap as a component that draws nothing, for index.tsx to place beside the tabs root, inside the
 * same fragment as the tabs root, so it mounts and unmounts with it.
 */
export function HiddenTabHeaderTrap(): null {
  useHiddenTabHeaderTrap();
  return null;
}

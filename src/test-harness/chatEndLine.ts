/**
 * Title: The plain line at the end of the chat, placed against the dock
 *
 * Purpose: Scroll the drawn pane (glideEveryPress must have run) so the line under the last turn starts a chosen way
 * above or below the dock's top, then read where it ended up.
 *
 * Used for: the tests of EndLine.tsx on the real screens: "Well done." and "Looking in Steam's list…".
 *
 * Does not: Model real pixels, or decide whether the page should move.
 */
import type { PanelPage } from "./lostFocusPanel";

/** In: how far under the dock's top the line should start (minus: that far above it). Out: the pane and the line. */
export function placeEndLine(page: PanelPage, underDock: number) {
  const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  const line = () => page.host.querySelector<HTMLElement>(".bonsai-log-line")!.getBoundingClientRect();
  const dockTop = () => page.host.querySelector<HTMLElement>(".bonsai-main-tab-dock")!.getBoundingClientRect().top;
  pane.scrollTop += line().top - dockTop() - underDock;
  return { scrolled: () => pane.scrollTop, bottomPastDock: () => line().bottom - dockTop() };
}

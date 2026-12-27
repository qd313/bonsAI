/**
 * Title: A cover's twin whose Steam handle is filled a moment after it is drawn
 * Purpose: Pin coverRing.ts: with the panel's focus lost the highlight still gets there, and a button the person presses
 *          meanwhile ends the asking.
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { ringOnTwin } from "./coverRing";
import { registerRowNav } from "./focusPerTurnRow";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";

let page: PanelPage;
beforeEach(() => {
  vi.useFakeTimers();
  page = mountPanelPage();
  page.setFocused(false);
});
afterEach(() => {
  page.remove();
  vi.useRealTimers();
});

function drawTwin() {
  const twin = page.doc.createElement("div");
  page.host.appendChild(twin);
  const nav: { current: { TakeFocus: () => boolean } | null } = { current: null };
  registerRowNav(twin, nav);
  ringOnTwin(twin);
  expect(page.ring()).toBeNull();
  nav.current = { TakeFocus: () => (page.transferTo(twin), true) };
  return twin;
}

it("lands once the handle is there", () => {
  const twin = drawTwin();
  vi.advanceTimersByTime(200);
  expect(page.ring()).toBe(twin);
  vi.advanceTimersByTime(3000);
  expect(page.transfers).toEqual([twin]);
});

it("leaves the highlight alone after a button press", () => {
  drawTwin();
  page.doc.dispatchEvent(new page.doc.defaultView!.Event("vgp_onbuttondown"));
  vi.advanceTimersByTime(3000);
  expect(page.transfers).toEqual([]);
});

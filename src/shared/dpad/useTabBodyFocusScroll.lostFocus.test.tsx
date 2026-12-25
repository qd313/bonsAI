/**
 * Title: The first press after the panel's page has its browser's focus back reads the right way (plan 114)
 * Purpose: The tab's page plan remembers where the highlight last stood, to tell Down from Up. While the page is without
 *          the browser's focus the highlight walks on and the page is left to Steam, so that place goes stale: a Down
 *          then read as an Up, and the plan made no room for the far row below. The press must do what it does when the
 *          focus never went.
 * Used for: useTabBodyFocusScroll.ts (`heardRing`).
 */
import { afterEach, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage } from "../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => await import("../../test-harness/fakeDeckyUi"));

import { TabBodyFocusRoot } from "../../features/plugin-shell/TabBodyFocusRoot";

afterEach(cleanup);

/** Three rows, the last one far down; the page's place after Down from the first row onto the second. */
async function downOntoSecond(loseFocusInBetween: boolean): Promise<number> {
  const page = mountPanelPage();
  const TOPS = { first: 0, second: 200, far: 700 };
  render(
    <div className="TabContentsScroll" style={{ scrollPaddingTop: "116px", scrollPaddingBottom: "80px" }}>
      <TabBodyFocusRoot id="settings">
        {Object.keys(TOPS).map((k) => <button key={k} className="Focusable" tabIndex={0} data-row={k} />)}
      </TabBodyFocusRoot>
    </div>,
    { container: page.host },
  );
  const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
  const box = (top: number, height: number) => ({ top, bottom: top + height, height }) as DOMRect;
  Object.defineProperty(pane, "clientHeight", { value: 430 });
  Object.defineProperty(pane, "scrollHeight", { value: 1200 });
  pane.getBoundingClientRect = () => box(24, 430);
  const row = (k: keyof typeof TOPS) => page.host.querySelector<HTMLElement>(`[data-row="${k}"]`)!;
  for (const k of Object.keys(TOPS) as (keyof typeof TOPS)[]) row(k).getBoundingClientRect = () => box(24 + TOPS[k] - pane.scrollTop, 40);
  const land = (k: keyof typeof TOPS) =>
    act(async () => {
      page.steamMove(row(k));
    });
  await land("far");
  if (loseFocusInBetween) page.setFocused(false);
  await land("first");
  pane.scrollTop = 0;
  page.setFocused(true);
  await land("second");
  const at = pane.scrollTop;
  cleanup();
  page.remove();
  return at;
}

it("Down onto a row makes the same room for the far row below it, whether or not the focus was gone before", async () => {
  const never = await downOntoSecond(false);
  expect(never).toBeGreaterThan(0);
  expect(await downOntoSecond(true)).toBe(never);
});

/**
 * Title: The bottom row's own watchers while the panel's page has lost the browser's focus
 * Purpose: Three things in the row above the question box change when the ring moves: suggestion chips held still
 *          under the ring are let go, a screenshot offer that waited for the ring to leave shows, and the Show details
 *          line remembers the walk it belongs to. Each listened for the page's focus events, which never come once
 *          the page has lost its focus. Each must do the same with the focus gone as with it present.
 * Used for: ringArrival.ts, through useChipsHeldUnderRing.ts, FreshScreenshotChip.tsx and DetailsSlot.tsx.
 * Does not: Draw the whole Main tab; each part's own tests do, with the focus present.
 */
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import type { ScreenshotItem } from "../../types/bonsaiUi";
import { registerNavFocus, resetNavFocusRegistry } from "./navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), Button: withPanelNav(stubs.Button) };
});

import { useChipsHeldUnderRing } from "../../features/preset-carousel/useChipsHeldUnderRing";
import { useFreshShotHeldForRing } from "../../features/preset-carousel/FreshScreenshotChip";
import { DetailsSlot } from "../../features/answer/details/DetailsSlot";
import { resetDetailsSlotStore, syncDetailsLine, takeChipSlotFocus } from "../../features/answer/details/detailsSlotStore";

let page: PanelPage;

beforeEach(() => {
  vi.useFakeTimers();
  resetNavFocusRegistry();
  resetDetailsSlotStore();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
});

const named = (label: string) => page.host.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
/** Steam's own move, then time for what comes of it. */
async function steamMove(el: HTMLElement, ms = 50): Promise<void> {
  await act(async () => {
    page.steamMove(el);
    await vi.advanceTimersByTimeAsync(ms);
  });
}

const FOCUS = [{ focus: "present", focused: true }, { focus: "gone", focused: false }];

describe.each(FOCUS)("the page's focus $focus", ({ focused }) => {
  it("new suggestion chips held back under the ring show as soon as it leaves the row", async () => {
    function Row({ newest }: { newest: string }) {
      const host = useRef<HTMLDivElement | null>(null);
      const words = useChipsHeldUnderRing(host, newest);
      return (
        <>
          <div ref={host}><button aria-label="chip">{words}</button></div>
          <button aria-label="question box" />
        </>
      );
    }
    const view = render(<Row newest="old words" />, { container: page.host });
    page.setFocused(focused);
    await steamMove(named("chip"));
    view.rerender(<Row newest="new words" />);
    expect(named("chip").textContent).toBe("old words");

    await steamMove(named("question box"));
    expect(named("chip").textContent).toBe("new words");
  });

  it("a screenshot offer that waited for the ring to leave the row shows as soon as it does", async () => {
    const shot = { path: "/a.jpg", name: "a.jpg", mtime: 1, source: "steam_recent", app_id: "1", size_bytes: 1 } as ScreenshotItem;
    const toBox = () => false;
    function Row({ newest }: { newest: ScreenshotItem | null }) {
      const row = useRef<HTMLDivElement | null>(null);
      const chip = useRef<HTMLDivElement | null>(null);
      const { offer } = useFreshShotHeldForRing(row, chip, newest, toBox, false);
      return (
        <>
          <div ref={row}><button aria-label="chip">{offer ? "the offer" : "chips"}</button></div>
          <button aria-label="question box" />
        </>
      );
    }
    const view = render(<Row newest={null} />, { container: page.host });
    page.setFocused(focused);
    await steamMove(named("chip"));
    view.rerender(<Row newest={shot} />);
    expect(named("chip").textContent).toBe("chips");

    await steamMove(named("question box"));
    expect(named("chip").textContent).toBe("the offer");
  });

  /* Up from the box: the slot's line, then the answer's own line, which Steam scrolls on screen. Down must meet the slot's line again. */
  it("Down from the answer's Show details line goes back to the slot's line that Up met, not to a chip", async () => {
    let scrolled = 0;
    const at = (el: HTMLElement, top: number, bottom: number, fixed = false) => {
      el.getBoundingClientRect = () => {
        const by = fixed ? 0 : scrolled;
        return { top: top - by, bottom: bottom - by, left: 0, right: 300, width: 300, height: bottom - top, x: 0, y: top - by } as DOMRect;
      };
    };
    const view = render(
      <div className="TabContentsScroll">
        <div className="bonsai-chat-turn-slot"><button aria-label="answer's line" /></div>
        <div className="bonsai-main-tab-dock">
          <DetailsSlot focusUnifiedTextField={() => true}><button aria-label="chip" /></DetailsSlot>
          <button aria-label="question box" />
        </div>
      </div>,
      { container: page.host },
    );
    const pane = page.host.querySelector<HTMLElement>(".TabContentsScroll")!;
    Object.defineProperty(pane, "scrollHeight", { value: 3000 });
    Object.defineProperty(pane, "clientHeight", { value: 278 });
    at(pane, 88, 366, true);
    at(page.host.querySelector<HTMLElement>(".bonsai-main-tab-dock")!, 290, 366, true);
    at(page.host.querySelector<HTMLElement>(".bonsai-chat-turn-slot")!, 100, 800);
    at(named("answer's line"), 744, 759);
    registerNavFocus("preset-carousel", { current: { TakeFocus: () => (page.transferTo(named("chip")), true) } });
    act(() => syncDetailsLine(null, named("answer's line"), { open: false, disabled: false, toggle: () => {} }));
    page.setFocused(focused);

    await steamMove(named("question box"), 2000);
    await steamMove(page.host.querySelector<HTMLElement>(".bonsai-details-slot__line")!, 2000);
    await act(async () => {
      page.steamMove(named("answer's line"));
      await vi.advanceTimersByTimeAsync(5); // the press is over; Steam's scroll comes with the next frames
      scrolled = 500;
      pane.dispatchEvent(new Event("scroll"));
      await vi.advanceTimersByTimeAsync(2000);
    });
    act(() => void takeChipSlotFocus());
    expect(page.ring()?.getAttribute("aria-label")).toBe("Show details");
    view.unmount();
  });
});

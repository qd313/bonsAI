/**
 * Title: Tests for bonsAI's notice after a Steam screenshot (plan 110d, lane NB)
 * Purpose: Pin when the notice shows and what its tap does: shown only with Steam's Kids lock read off
 *          (not on, not "not known yet"), never while bonsAI's panel shows (a fresh look is asked
 *          instead, call d4-A), with the picked words (call d1-B); a second message replaces only
 *          bonsAI's own earlier notice; the tap holds the newest picture for bonsAI's next open and
 *          opens Quick Access (call d3-B); stop removes the listener and no notice shows after.
 * Used for: `npx vitest run src/features/media/screenshotNoticeWatch.test.ts`.
 * Does not: open the panel (useFreshScreenshotOffer.test.ts and src/index.screenshotNotice.test.tsx do).
 */
import { addEventListener, removeEventListener, toaster } from "@decky/api";
import { Navigation } from "@decky/ui";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { renderHook } from "@testing-library/react";

import {
  consumePendingFocusMainTab,
  resetReplySurfaceState,
  setReplySurfaceVisible,
  useBonsaiPanelVisibility,
} from "../answer/notices/bonsaiReplySurface";
import { BonsaiSvgIcon } from "../../shared/icons/icons";
import { resetFreshScreenshotForTests, subscribeFreshScreenshotRecheck, takeAttachNextOffer } from "./freshScreenshot";
import {
  NEW_SCREENSHOT_EVENT,
  SCREENSHOT_NOTICE_BODY,
  SCREENSHOT_NOTICE_TITLE,
  startScreenshotNoticeWatch,
} from "./screenshotNoticeWatch";

const lock = vi.hoisted(() => ({ read: false as boolean | undefined }));
vi.mock("../permissions/kidsLockAtLoad", () => ({ kidsLockReadAtLoad: () => lock.read }));

const toast = vi.mocked(toaster.toast);
type ToastArg = { title?: string; body?: string; duration?: number; logo?: unknown; onClick?: () => void };

/** The listener the watch handed `addEventListener`, as Decky would call it. */
function deliver(payload: unknown = { seq: 1, mtime: Date.now() / 1000 }) {
  const calls = vi.mocked(addEventListener).mock.calls.filter((c) => c[0] === NEW_SCREENSHOT_EVENT);
  const listener = calls[calls.length - 1]?.[1] as ((p: unknown) => void) | undefined;
  listener?.(payload);
}
function lastToast(): ToastArg {
  return toast.mock.calls[toast.mock.calls.length - 1][0] as ToastArg;
}

let stop: () => void = () => {};
beforeEach(() => {
  stop();
  lock.read = false;
  resetReplySurfaceState();
  resetFreshScreenshotForTests();
  toast.mockClear();
  vi.mocked(addEventListener).mockClear();
  vi.mocked(removeEventListener).mockClear();
  vi.mocked(Navigation.OpenQuickAccessMenu).mockClear();
  vi.restoreAllMocks();
});

describe("the notice after a Steam screenshot", () => {
  it("shows bonsAI's notice with the picked words when the lock reads off and the panel is closed", () => {
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(toast).toHaveBeenCalledTimes(1);
    const shown = lastToast();
    expect(shown.title).toBe(SCREENSHOT_NOTICE_TITLE);
    expect(shown.body).toBe(SCREENSHOT_NOTICE_BODY);
    expect(SCREENSHOT_NOTICE_BODY).toBe("Ask about this screenshot");
    expect(shown.duration).toBe(5000);
    expect(typeof shown.onClick).toBe("function");
    // Decky draws a logo only when one is passed; the drawing shows bonsAI's.
    expect((shown.logo as { type?: unknown } | undefined)?.type).toBe(BonsaiSvgIcon);
  });

  it("shows nothing while the Kids lock reads on", () => {
    lock.read = true;
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(toast).not.toHaveBeenCalled();
  });

  it("shows nothing while Steam has not said whether the lock is on", () => {
    lock.read = undefined;
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(toast).not.toHaveBeenCalled();
  });

  it("ignores a message without the agreed fields", () => {
    stop = startScreenshotNoticeWatch();
    deliver({ path: "/somewhere/a.jpg" });
    deliver(null);
    expect(toast).not.toHaveBeenCalled();
  });

  it("with bonsAI's panel showing: no notice, and the offer is looked for again instead", () => {
    const panel = renderHook(({ visible }) => useBonsaiPanelVisibility(visible), { initialProps: { visible: true } });
    const rechecks = vi.fn();
    const unsub = subscribeFreshScreenshotRecheck(rechecks);
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(toast).not.toHaveBeenCalled();
    expect(rechecks).toHaveBeenCalledTimes(1);
    panel.rerender({ visible: false });
    deliver({ seq: 2, mtime: Date.now() / 1000 });
    expect(toast).toHaveBeenCalledTimes(1);
    expect(rechecks).toHaveBeenCalledTimes(1);
    unsub();
    panel.unmount();
  });

  it("the reply surface flag alone (Main tab showing) is not what hides it: the whole-panel flag is", () => {
    setReplySurfaceVisible(true);
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("a second message replaces bonsAI's own earlier notice and leaves another bonsAI notice alone", () => {
    const other = toaster.toast({ title: "Reply ready", body: "Tap to open" });
    stop = startScreenshotNoticeWatch();
    deliver();
    const first = toast.mock.results[toast.mock.results.length - 1].value as { dismiss: ReturnType<typeof vi.fn> };
    deliver({ seq: 2, mtime: Date.now() / 1000 });
    expect(first.dismiss).toHaveBeenCalledTimes(1);
    expect((other as unknown as { dismiss: ReturnType<typeof vi.fn> }).dismiss).not.toHaveBeenCalled();
    expect(toast).toHaveBeenCalledTimes(3);
  });

  it("the tap holds the newest picture for bonsAI's next open, asks for a fresh look and opens Quick Access", () => {
    const rechecks = vi.fn();
    const unsub = subscribeFreshScreenshotRecheck(rechecks);
    stop = startScreenshotNoticeWatch();
    deliver();
    lastToast().onClick?.();
    expect(Navigation.OpenQuickAccessMenu).toHaveBeenCalledTimes(1);
    expect(consumePendingFocusMainTab()).toBe(true);
    expect(rechecks).toHaveBeenCalledTimes(1);
    expect(takeAttachNextOffer()).toBe(true);
    unsub();
  });

  it("without a tap nothing is held for the next open", () => {
    stop = startScreenshotNoticeWatch();
    deliver();
    expect(takeAttachNextOffer()).toBe(false);
    expect(Navigation.OpenQuickAccessMenu).not.toHaveBeenCalled();
  });

  it("stop removes the listener, closes its own notice, and no notice shows after", () => {
    stop = startScreenshotNoticeWatch();
    const registered = vi.mocked(addEventListener).mock.results[0].value;
    deliver();
    const shown = toast.mock.results[0].value as { dismiss: ReturnType<typeof vi.fn> };
    stop();
    expect(removeEventListener).toHaveBeenCalledWith(NEW_SCREENSHOT_EVENT, registered);
    expect(shown.dismiss).toHaveBeenCalledTimes(1);
    deliver({ seq: 2, mtime: Date.now() / 1000 });
    expect(toast).toHaveBeenCalledTimes(1);
    stop();
    expect(removeEventListener).toHaveBeenCalledTimes(1);
  });
});

/**
 * Title: The screenshot notice switch's published value, as the settings hook publishes it
 * Purpose: Pin the one publish line in usePluginSettings (plan 110d, lane NC): the Settings switch "Offer to ask
 *          about new screenshots" reads the saved `screenshot_notice_enabled` and the saved "Read game & screenshot
 *          context" permission from screenshotNoticeSignal.ts, and changes the setting through the function published
 *          with them. Both directions: on and off, the permission on and off, and a change saves like any setting.
 *          Plus the lock the plugin entry publishes beside them (plan 111): off while locked, the saved value kept.
 * Used for: screenshotNoticeSignal.ts and its publish line in usePluginSettings.ts.
 * Does not: Draw the switch (SettingsTabScreenshotNoticeRow.test.tsx) or start the folder watch (the back end).
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

import { usePluginSettings } from "./usePluginSettings";
import { defaultSettingsFixture } from "../../test-harness/rpcFixtures";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import {
  publishScreenshotNotice,
  publishScreenshotNoticeLock,
  resetScreenshotNoticeForTests,
  useScreenshotNotice,
} from "./screenshotNoticeSignal";

beforeEach(() => {
  resetFakeDeckyRpc();
  resetScreenshotNoticeForTests();
  vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) => dispatchFakeRpc(method, args) as ReturnType<typeof call>);
});

describe("the screenshot notice switch's published value", () => {
  it("is off, with the permission off, and changes nothing before the settings hook has published", () => {
    const { result } = renderHook(() => useScreenshotNotice());
    expect(result.current[0]).toEqual({ on: false, permission: false, locked: false });
    act(() => result.current[1](true));
    expect(result.current[0].on).toBe(false);
  });

  it("follows the saved switch and the saved permission, each in both directions", async () => {
    const custom = defaultSettingsFixture();
    custom.screenshot_notice_enabled = true;
    custom.capabilities = { ...custom.capabilities, media_library_access: true };
    setRpcHandler("load_settings", () => custom);
    const notice = renderHook(() => useScreenshotNotice());
    const { result } = renderHook(() => usePluginSettings());

    await waitFor(() => expect(notice.result.current[0]).toEqual({ on: true, permission: true, locked: false }));
    act(() => result.current.setCapabilities({ ...result.current.capabilities, media_library_access: false }));
    expect(notice.result.current[0]).toEqual({ on: true, permission: false, locked: false });
    act(() => result.current.setScreenshotNoticeEnabled(false));
    expect(notice.result.current[0]).toEqual({ on: false, permission: false, locked: false });
  });

  it("turns the setting on through the published function, which saves it like any setting", async () => {
    const notice = renderHook(() => useScreenshotNotice());
    const { result } = renderHook(() => usePluginSettings());
    await waitFor(() => expect(result.current.settingsLoaded).toBe(true));
    expect(notice.result.current[0].on).toBe(false);

    act(() => notice.result.current[1](true));
    expect(result.current.screenshotNoticeEnabled).toBe(true);
    expect(notice.result.current[0].on).toBe(true);
    await waitFor(() => expect(getRpcCallLog().some((c) => c.method === "save_settings")).toBe(true), { timeout: 4000 });
  });

  it("re-renders a reader only when a value changes, not on every publish", () => {
    const setter = vi.fn();
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useScreenshotNotice();
    });
    const before = renders;
    act(() => publishScreenshotNotice(false, false, setter));
    expect(renders).toBe(before);
    act(() => publishScreenshotNotice(false, true, setter));
    expect(renders).toBe(before + 1);
  });
});

describe("the Kids lock, published by the plugin entry (plan 111)", () => {
  it("shows the switch off while the lock is on, keeps the saved value, and gives it back when the lock ends", () => {
    const { result } = renderHook(() => useScreenshotNotice());
    act(() => publishScreenshotNotice(true, true, vi.fn()));
    expect(result.current[0]).toEqual({ on: true, permission: true, locked: false });
    act(() => publishScreenshotNoticeLock(true));
    expect(result.current[0]).toEqual({ on: false, permission: true, locked: true });
    /* The saved value changing under the lock changes nothing on screen, and is still there afterwards. */
    act(() => publishScreenshotNotice(true, true, vi.fn()));
    expect(result.current[0].on).toBe(false);
    act(() => publishScreenshotNoticeLock(false));
    expect(result.current[0]).toEqual({ on: true, permission: true, locked: false });
  });

  it("a change under the lock reaches nothing: the settings hook's setter is not called", () => {
    const setter = vi.fn();
    const { result } = renderHook(() => useScreenshotNotice());
    act(() => publishScreenshotNotice(false, true, setter));
    act(() => publishScreenshotNoticeLock(true));
    act(() => result.current[1](true));
    expect(setter).not.toHaveBeenCalled();
    act(() => publishScreenshotNoticeLock(false));
    act(() => result.current[1](true));
    expect(setter).toHaveBeenCalledWith(true);
  });

  it("re-renders a reader only when the lock really changes", () => {
    let renders = 0;
    renderHook(() => {
      renders += 1;
      return useScreenshotNotice();
    });
    const before = renders;
    act(() => publishScreenshotNoticeLock(false));
    expect(renders).toBe(before);
    act(() => publishScreenshotNoticeLock(true));
    expect(renders).toBe(before + 1);
  });
});

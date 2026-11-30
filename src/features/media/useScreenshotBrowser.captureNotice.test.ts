/**
 * Title: After bonsAI's own screenshot: the notice and the offer (plan 108f, lane A)
 *
 * Purpose: "Close menu & take screenshot" ends with a notice. With the Media library permission on, it
 * now tells the player the picture will be offered by the question box when they open bonsAI again, and
 * the new picture is handed to the offer store (call f3, answered "offer"). With only the file-saving
 * permission on, the picture is saved as before, the old notice stays, and nothing is offered, because
 * attaching a picture needs the Media library permission.
 * Used for: Guarding the capture branch of `useScreenshotBrowser.ts`.
 * Solves: The old notice sent people to a five-press path, and nothing told the offer store about the
 * new picture.
 * Does not: Check the picker's own list or the attach notice (the picker has its own tests).
 */
import { act, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { getFreshScreenshotOffer, resetFreshScreenshotForTests } from "./freshScreenshot";
import { useScreenshotBrowser } from "./useScreenshotBrowser";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  return { ...stubs, Navigation: { ...stubs.Navigation, CloseSideMenus: vi.fn() } };
});

function capture(permissions: { mediaLibraryAccess: boolean; filesystemWrite: boolean }) {
  return renderHook(() => useScreenshotBrowser({ getIsAsking: () => false, ...permissions }));
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetFreshScreenshotForTests();
  vi.mocked(toaster.toast).mockClear();
  setRpcHandler("take_steam_screenshot", () => ({
    success: true,
    item: {
      path: "/captures/bonsai-game-1.png",
      name: "bonsai-game-1.png",
      mtime: Date.now() / 1000,
      source: "capture",
      app_id: "570",
      size_bytes: 2048,
    },
  }));
});

describe("the notice after bonsAI's own capture", () => {
  it("says the question box will offer it, and offers it, when the Media library permission is on", async () => {
    const { result } = capture({ mediaLibraryAccess: true, filesystemWrite: false });
    await act(async () => {
      await result.current.onTakeScreenshot();
    });
    expect(toaster.toast).toHaveBeenCalledWith({
      title: "Screenshot saved",
      body: "Open bonsAI again: it is offered by the question box.",
      duration: 3200,
    });
    expect(getFreshScreenshotOffer()?.path).toBe("/captures/bonsai-game-1.png");
  });

  it("keeps today's line and offers nothing when only the file-saving permission is on", async () => {
    const { result } = capture({ mediaLibraryAccess: false, filesystemWrite: true });
    await act(async () => {
      await result.current.onTakeScreenshot();
    });
    expect(toaster.toast).toHaveBeenCalledWith({
      title: "Screenshot saved",
      body: "Find it under Attach → Attach recent screenshot.",
      duration: 3200,
    });
    expect(getFreshScreenshotOffer()).toBeNull();
  });

  it("offers nothing and says nothing new when the capture fails", async () => {
    setRpcHandler("take_steam_screenshot", () => ({ success: false, error: "No game is running." }));
    const { result } = capture({ mediaLibraryAccess: true, filesystemWrite: false });
    await act(async () => {
      await result.current.onTakeScreenshot();
    });
    expect(toaster.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Screenshot not saved" }));
    expect(getFreshScreenshotOffer()).toBeNull();
  });
});

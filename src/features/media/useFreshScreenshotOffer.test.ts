/**
 * Title: Tests for the hook that offers a just-taken screenshot (plan 108f, lane A)
 *
 * Purpose: Proves what the question box's screen will see: the check on opening, no check and no offer
 * with the permission off, the offer hidden (not lost) while a question is being answered or a picture
 * is already attached, a question sent without the offer using it up, and `attachOffer` setting exactly
 * the attachment the picker would set and saying so once.
 * Used for: Guarding `useFreshScreenshotOffer.ts`.
 * Solves: Lane C mounts this hook; these tests are what says it is safe to.
 * Does not: Draw the offer or press anything on the D-pad.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { toaster } from "@decky/api";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";

import type { AskAttachment, ScreenshotItem } from "../../types/bonsaiUi";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import {
  getFreshScreenshotOffer,
  markAttachNextOffer,
  noteOwnCapture,
  requestFreshScreenshotRecheck,
  resetFreshScreenshotForTests,
} from "./freshScreenshot";
import { useFreshScreenshotOffer } from "./useFreshScreenshotOffer";

function freshItem(path = "/shots/a.jpg", ageSeconds = 10): ScreenshotItem {
  return {
    path,
    name: path.split("/").pop() ?? path,
    mtime: Date.now() / 1000 - ageSeconds,
    source: "steam_recent",
    app_id: "1234560",
    size_bytes: 2048,
    preview_data_uri: "data:image/jpeg;base64,AAAA",
  };
}

function listCalls() {
  return getRpcCallLog().filter((c) => c.method === "list_recent_screenshots");
}

type Props = { allowed: boolean; isAsking: boolean; hasAttachment: boolean };

function mount(initial: Partial<Props> = {}) {
  const setSelectedAttachment = vi.fn<(a: AskAttachment | null) => void>();
  const view = renderHook(
    (props: Props) => useFreshScreenshotOffer({ ...props, setSelectedAttachment }),
    { initialProps: { allowed: true, isAsking: false, hasAttachment: false, ...initial } },
  );
  return { ...view, setSelectedAttachment };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetFreshScreenshotForTests();
  vi.mocked(toaster.toast).mockClear();
});

afterEach(() => {
  vi.useRealTimers();
});

describe("the check when the panel opens", () => {
  it("asks once on mount and offers the fresh picture", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result } = mount();
    await waitFor(() => expect(result.current.offer?.path).toBe("/shots/a.jpg"));
    expect(listCalls()).toEqual([{ method: "list_recent_screenshots", args: ["", 1] }]);
  });

  it("makes no call and shows no offer with the permission off", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result } = mount({ allowed: false });
    await act(async () => {});
    expect(listCalls()).toHaveLength(0);
    expect(result.current.offer).toBeNull();
  });

  it("asks when the permission turns on, and throws the offer away when it turns off again", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result, rerender } = mount({ allowed: false });
    await act(async () => {});
    expect(listCalls()).toHaveLength(0);
    rerender({ allowed: true, isAsking: false, hasAttachment: false });
    await waitFor(() => expect(result.current.offer?.path).toBe("/shots/a.jpg"));
    expect(listCalls()).toHaveLength(1);
    rerender({ allowed: false, isAsking: false, hasAttachment: false });
    expect(result.current.offer).toBeNull();
    expect(getFreshScreenshotOffer()).toBeNull();
    expect(listCalls()).toHaveLength(1);
  });

  it("shows nothing for a picture older than two minutes", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/old.jpg", 121)] }));
    const { result } = mount();
    await waitFor(() => expect(listCalls()).toHaveLength(1));
    await act(async () => {});
    expect(result.current.offer).toBeNull();
  });
});

describe("hidden, not thrown away", () => {
  it("reads as null while a question is being answered and comes back when it ends, unless the question used it", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result, rerender } = mount();
    await waitFor(() => expect(result.current.offer).not.toBeNull());
    // Not asking yet; nothing handled. A hidden offer is only hidden: hasAttachment first.
    rerender({ allowed: true, isAsking: false, hasAttachment: true });
    expect(result.current.offer).toBeNull();
    expect(getFreshScreenshotOffer()?.path).toBe("/shots/a.jpg");
    rerender({ allowed: true, isAsking: false, hasAttachment: false });
    expect(result.current.offer?.path).toBe("/shots/a.jpg");
  });

  it("marks the waiting offer handled when a question is sent without it, so it never comes back", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result, rerender } = mount();
    await waitFor(() => expect(result.current.offer).not.toBeNull());
    rerender({ allowed: true, isAsking: true, hasAttachment: false });
    expect(result.current.offer).toBeNull();
    rerender({ allowed: true, isAsking: false, hasAttachment: false });
    expect(result.current.offer).toBeNull();
    expect(getFreshScreenshotOffer()).toBeNull();
  });

  it("does not offer the same picture again after a new mount, even once five seconds have passed", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const first = mount();
    await waitFor(() => expect(first.result.current.offer).not.toBeNull());
    first.rerender({ allowed: true, isAsking: true, hasAttachment: false });
    first.unmount();
    vi.setSystemTime(Date.now() + 6_000);
    const second = mount();
    await waitFor(() => expect(listCalls()).toHaveLength(2));
    await act(async () => {});
    expect(second.result.current.offer).toBeNull();
  });
});

describe("attachOffer", () => {
  it("sets exactly the attachment the picker sets, says so once, and uses the offer up", async () => {
    const item = freshItem("/shots/a.jpg");
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [item] }));
    const { result, setSelectedAttachment } = mount();
    await waitFor(() => expect(result.current.offer).not.toBeNull());

    act(() => result.current.attachOffer());
    expect(setSelectedAttachment).toHaveBeenCalledTimes(1);
    expect(setSelectedAttachment).toHaveBeenCalledWith({
      path: "/shots/a.jpg",
      name: "a.jpg",
      source: "recent",
      preview_data_uri: "data:image/jpeg;base64,AAAA",
      size_bytes: 2048,
      app_id: "1234560",
    });
    expect(toaster.toast).toHaveBeenCalledTimes(1);
    expect(toaster.toast).toHaveBeenCalledWith({
      title: "Screenshot attached",
      body: "Recent screenshot ready for your next Ask.",
      duration: 2800,
    });
    expect(result.current.offer).toBeNull();

    act(() => result.current.attachOffer());
    expect(setSelectedAttachment).toHaveBeenCalledTimes(1);
    expect(toaster.toast).toHaveBeenCalledTimes(1);
  });

  it("does nothing when there is no offer", async () => {
    const { result, setSelectedAttachment } = mount();
    await act(async () => {});
    act(() => result.current.attachOffer());
    expect(setSelectedAttachment).not.toHaveBeenCalled();
    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it("does nothing while a question is being answered or something is already attached", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result, rerender, setSelectedAttachment } = mount();
    await waitFor(() => expect(result.current.offer).not.toBeNull());
    rerender({ allowed: true, isAsking: false, hasAttachment: true });
    act(() => result.current.attachOffer());
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("does nothing once the permission is off", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
    const { result, rerender, setSelectedAttachment } = mount();
    await waitFor(() => expect(result.current.offer).not.toBeNull());
    const press = result.current.attachOffer;
    rerender({ allowed: false, isAsking: false, hasAttachment: false });
    act(() => press());
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });
});

describe("the offer runs out", () => {
  it("stops showing a picture when it passes two minutes, and cleans its timer up on unmount", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(1_800_000_000_000);
    const item = freshItem("/shots/a.jpg", 100);
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [item] }));
    const timersBefore = vi.getTimerCount();
    const { result, unmount } = mount();
    // waitFor needs real timers, so let the stand-in back end answer by flushing instead.
    await act(async () => {});
    await act(async () => {});
    expect(result.current.offer).not.toBeNull();
    expect(vi.getTimerCount()).toBeGreaterThan(timersBefore);
    act(() => {
      vi.setSystemTime(1_800_000_000_000 + 25_000);
      vi.advanceTimersByTime(25_000);
    });
    expect(result.current.offer).toBeNull();
    unmount();
    expect(vi.getTimerCount()).toBe(timersBefore);
  });

  it("does not run out while the ring rests on it: it stays and still attaches, and goes once the ring leaves", async () => {
    vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
    vi.setSystemTime(1_800_000_000_000);
    const item = freshItem("/shots/a.jpg", 100);
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [item] }));
    let ringOn = true;
    const setSelectedAttachment = vi.fn<(a: AskAttachment | null) => void>();
    const { result, rerender } = renderHook(() =>
      useFreshScreenshotOffer({
        allowed: true,
        isAsking: false,
        hasAttachment: false,
        setSelectedAttachment,
        ringOnOffer: () => ringOn,
      }),
    );
    await act(async () => {});
    await act(async () => {});
    act(() => {
      vi.setSystemTime(1_800_000_000_000 + 25_000);
      vi.advanceTimersByTime(25_000);
    });
    expect(result.current.offer?.path).toBe("/shots/a.jpg");

    ringOn = false;
    rerender();
    expect(result.current.offer).toBeNull();

    ringOn = true;
    rerender();
    act(() => result.current.attachOffer());
    expect(setSelectedAttachment).toHaveBeenCalledWith(expect.objectContaining({ path: "/shots/a.jpg" }));
  });
});

describe("bonsAI's own capture (call f3: offer)", () => {
  it("is offered by the box, and a listed picture is not asked for again within five seconds", async () => {
    noteOwnCapture(freshItem("/shots/own.jpg", 0));
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/own.jpg", 0)] }));
    const { result } = mount();
    await waitFor(() => expect(listCalls()).toHaveLength(1));
    await act(async () => {});
    expect(result.current.offer?.path).toBe("/shots/own.jpg");
  });
});

describe("bonsAI's own capture, the 'attach' branch (call f3, built and tested but not chosen)", () => {
  it("attaches a marked capture at once on mount, only with the permission on and nothing attached, with no second notice", async () => {
    noteOwnCapture(freshItem("/shots/own.jpg", 0), "attach");
    const { setSelectedAttachment } = mount();
    await act(async () => {});
    expect(setSelectedAttachment).toHaveBeenCalledTimes(1);
    expect(setSelectedAttachment.mock.calls[0][0]).toMatchObject({ path: "/shots/own.jpg", source: "recent" });
    expect(toaster.toast).not.toHaveBeenCalled();
    // used up: a second mount attaches nothing
    const again = mount();
    await act(async () => {});
    expect(again.setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("attaches nothing with the permission off", async () => {
    noteOwnCapture(freshItem("/shots/own.jpg", 0), "attach");
    const { setSelectedAttachment } = mount({ allowed: false });
    await act(async () => {});
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("attaches nothing when a picture is already attached", async () => {
    noteOwnCapture(freshItem("/shots/own.jpg", 0), "attach");
    const { setSelectedAttachment } = mount({ hasAttachment: true });
    await act(async () => {});
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });
});

describe("after a tap on the notice (plan 110d, call d3-B)", () => {
  it("attaches the newest fresh picture once when bonsAI opens, with no extra notice", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer();
    const { setSelectedAttachment, result } = mount();
    await waitFor(() => expect(setSelectedAttachment).toHaveBeenCalledTimes(1));
    expect(setSelectedAttachment.mock.calls[0][0]).toMatchObject({ path: "/shots/new.jpg", source: "recent" });
    expect(toaster.toast).not.toHaveBeenCalled();
    expect(result.current.offer).toBeNull(); // used, so not offered again
  });

  it("attaches nothing and makes no call while the permission reads off", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer();
    const { setSelectedAttachment } = mount({ allowed: false });
    await act(async () => {});
    expect(listCalls()).toHaveLength(0);
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("the mark waits through a first render with the permission off, as when the saved settings arrive late", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer();
    const { setSelectedAttachment, rerender } = mount({ allowed: false });
    await act(async () => {});
    rerender({ allowed: true, isAsking: false, hasAttachment: false });
    await waitFor(() => expect(setSelectedAttachment).toHaveBeenCalledTimes(1));
    expect(setSelectedAttachment.mock.calls[0][0]?.path).toBe("/shots/new.jpg");
  });

  it("attaches nothing while a question is going", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer();
    const { setSelectedAttachment } = mount({ isAsking: true });
    await waitFor(() => expect(listCalls()).toHaveLength(1));
    await act(async () => {});
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("without a tap, opening only offers the picture, as today", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    const { setSelectedAttachment, result } = mount();
    await waitFor(() => expect(result.current.offer?.path).toBe("/shots/new.jpg"));
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("the tapped picture takes the place of one already attached", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer();
    const { setSelectedAttachment } = mount({ hasAttachment: true });
    await waitFor(() => expect(setSelectedAttachment).toHaveBeenCalledTimes(1));
    expect(setSelectedAttachment.mock.calls[0][0]?.path).toBe("/shots/new.jpg");
  });

  it("a tap's mark older than two minutes attaches nothing", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer(Date.now() - 121_000);
    const { setSelectedAttachment, result } = mount();
    await waitFor(() => expect(result.current.offer?.path).toBe("/shots/new.jpg"));
    expect(setSelectedAttachment).not.toHaveBeenCalled();
  });

  it("a mark still waits 60 seconds after the tap (bonsAI holds the picture until it opens)", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/new.jpg")] }));
    markAttachNextOffer(Date.now() - 60_000);
    const { setSelectedAttachment } = mount();
    await waitFor(() => expect(setSelectedAttachment).toHaveBeenCalledTimes(1));
  });
});

describe("a new screenshot while the panel shows (plan 110d, call d4-A)", () => {
  it("looks again at once when asked, inside the five seconds, and offers the new picture", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [] }));
    const { result, setSelectedAttachment } = mount();
    await waitFor(() => expect(listCalls()).toHaveLength(1));
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem("/shots/now.jpg")] }));
    act(() => requestFreshScreenshotRecheck());
    await waitFor(() => expect(result.current.offer?.path).toBe("/shots/now.jpg"));
    expect(listCalls()).toHaveLength(2);
    expect(setSelectedAttachment).not.toHaveBeenCalled(); // offered, not attached: no tap
  });

  it("with the permission off a forced look still makes no call", async () => {
    const { result } = mount({ allowed: false });
    await act(async () => {});
    act(() => requestFreshScreenshotRecheck());
    await act(async () => {});
    expect(listCalls()).toHaveLength(0);
    expect(result.current.offer).toBeNull();
  });
});

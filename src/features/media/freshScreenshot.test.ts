/**
 * Title: Tests for the "a screenshot was just taken" store (plan 108f, lane A)
 *
 * Purpose: Proves the store decides when a picture counts as fresh, and above all that it asks the
 * back end nothing when the Media library permission is off or the Kids lock is on (the screen passes
 * that as `allowed: false`).
 * Used for: Guarding `freshScreenshot.ts`.
 * Solves: Lane C will show an offer built on this store; if the store made a listing call with the
 * permission off, a player who turned the permission off would still have their screenshot folder read.
 * Does not: Render anything; the hook that wraps the store has its own file.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { ScreenshotItem } from "../../types/bonsaiUi";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import {
  FRESH_SCREENSHOT_RECHECK_MS,
  FRESH_SCREENSHOT_WINDOW_MS,
  OWN_CAPTURE_BEHAVIOUR,
  getFreshScreenshotOffer,
  markAttachNextOffer,
  markFreshScreenshotHandled,
  noteOwnCapture,
  ownCaptureNoticeBody,
  refreshFreshScreenshot,
  resetFreshScreenshotForTests,
  requestFreshScreenshotRecheck,
  subscribeFreshScreenshot,
  subscribeFreshScreenshotRecheck,
  takeAttachNextOffer,
  takePendingOwnCapture,
} from "./freshScreenshot";

const NOW_MS = 1_800_000_000_000;

function item(path: string, ageSeconds: number): ScreenshotItem {
  return {
    path,
    name: path.split("/").pop() ?? path,
    mtime: NOW_MS / 1000 - ageSeconds,
    source: "steam_recent",
    app_id: "1234560",
    size_bytes: 2048,
    preview_data_uri: "data:image/jpeg;base64,AAAA",
  };
}

function listCalls() {
  return getRpcCallLog().filter((c) => c.method === "list_recent_screenshots");
}

function answerWith(items: ScreenshotItem[]) {
  setRpcHandler("list_recent_screenshots", () => ({ success: true, items }));
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetFreshScreenshotForTests();
});

describe("the numbers the maintainer answered", () => {
  it("uses a two minute window, a five second recheck, and offers bonsAI's own capture (call f3)", () => {
    expect(FRESH_SCREENSHOT_WINDOW_MS).toBe(120_000);
    expect(FRESH_SCREENSHOT_RECHECK_MS).toBe(5_000);
    expect(OWN_CAPTURE_BEHAVIOUR).toBe("offer");
  });
});

describe("the permission guard", () => {
  it("makes no listing call and offers nothing when the permission is off", async () => {
    answerWith([item("/shots/a.jpg", 10)]);
    await refreshFreshScreenshot({ allowed: false, now: NOW_MS });
    expect(listCalls()).toHaveLength(0);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("makes exactly one listing call (newest of any game, one item) and offers it when the permission is on", async () => {
    answerWith([item("/shots/a.jpg", 10)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(listCalls()).toEqual([{ method: "list_recent_screenshots", args: ["", 1] }]);
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/a.jpg");
  });

  it("clears an offer that is waiting the moment the permission goes off, without a call", async () => {
    answerWith([item("/shots/a.jpg", 10)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    await refreshFreshScreenshot({ allowed: false, now: NOW_MS + 1000 });
    expect(listCalls()).toHaveLength(1);
    expect(getFreshScreenshotOffer(NOW_MS + 1000)).toBeNull();
  });

  it("drops an answer that arrives after the permission went off", async () => {
    let release: (v: unknown) => void = () => {};
    setRpcHandler("list_recent_screenshots", () => new Promise((res) => (release = res)));
    const pending = refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    await refreshFreshScreenshot({ allowed: false, now: NOW_MS });
    release({ success: true, items: [item("/shots/a.jpg", 10)] });
    await pending;
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });
});

describe("what counts as fresh", () => {
  it("offers a picture 119 seconds old and not one 121 seconds old", async () => {
    answerWith([item("/shots/old.jpg", 121)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();

    resetFreshScreenshotForTests();
    answerWith([item("/shots/new.jpg", 119)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/new.jpg");
  });

  it("allows five seconds of clock rounding into the future, and no more", async () => {
    answerWith([item("/shots/a.jpg", -4)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/a.jpg");

    resetFreshScreenshotForTests();
    answerWith([item("/shots/b.jpg", -6)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("stops offering a picture once it grows past the window, without another call", async () => {
    answerWith([item("/shots/a.jpg", 100)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS + 19_000)?.path).toBe("/shots/a.jpg");
    expect(getFreshScreenshotOffer(NOW_MS + 21_000)).toBeNull();
  });
});

describe("a picture is never offered twice", () => {
  it("does not offer a handled path again, but does offer a newer one", async () => {
    answerWith([item("/shots/a.jpg", 10)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    markFreshScreenshotHandled("/shots/a.jpg");
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();

    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + FRESH_SCREENSHOT_RECHECK_MS });
    expect(getFreshScreenshotOffer(NOW_MS + FRESH_SCREENSHOT_RECHECK_MS)).toBeNull();

    answerWith([item("/shots/b.jpg", 1)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + 2 * FRESH_SCREENSHOT_RECHECK_MS });
    expect(getFreshScreenshotOffer(NOW_MS + 2 * FRESH_SCREENSHOT_RECHECK_MS)?.path).toBe("/shots/b.jpg");
  });

  it("remembers only the last 20 handled paths", () => {
    for (let i = 0; i < 21; i++) markFreshScreenshotHandled(`/shots/${i}.jpg`);
    noteOwnCapture(item("/shots/0.jpg", 1), "offer", NOW_MS);
    // path 0 fell off the list of 20, so it can be offered again; path 20 is still remembered.
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/0.jpg");
    markFreshScreenshotHandled("/shots/0.jpg");
    noteOwnCapture(item("/shots/20.jpg", 1), "offer", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("ignores a handled path that is not the offer's without touching the offer", async () => {
    answerWith([item("/shots/a.jpg", 10)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    markFreshScreenshotHandled("/shots/other.jpg");
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/a.jpg");
  });
});

describe("a failed look is never an error", () => {
  it("gives no offer and does not throw when the call fails", async () => {
    setRpcHandler("list_recent_screenshots", () => {
      throw new Error("backend gone");
    });
    await expect(refreshFreshScreenshot({ allowed: true, now: NOW_MS })).resolves.toBeUndefined();
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("gives no offer when the back end refuses", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: false, items: [], error: "Media library access is disabled." }));
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("gives no offer for an empty list", async () => {
    answerWith([]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("gives no offer for a list that is not a list or an item without a path", async () => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: "nope" }));
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();

    resetFreshScreenshotForTests();
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [{ name: "x.jpg", mtime: NOW_MS / 1000 }] }));
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("takes the list's first item only, even if the back end sent more", async () => {
    answerWith([item("/shots/a.jpg", 10), item("/shots/b.jpg", 20)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/a.jpg");
  });
});

describe("how often the back end is asked", () => {
  it("makes one call for two refreshes inside five seconds, and a second after five", async () => {
    answerWith([item("/shots/a.jpg", 1)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + 4_999 });
    expect(listCalls()).toHaveLength(1);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + FRESH_SCREENSHOT_RECHECK_MS });
    expect(listCalls()).toHaveLength(2);
  });

  it("makes one call for two refreshes that overlap", async () => {
    answerWith([item("/shots/a.jpg", 1)]);
    await Promise.all([
      refreshFreshScreenshot({ allowed: true, now: NOW_MS }),
      refreshFreshScreenshot({ allowed: true, now: NOW_MS + 10 }),
    ]);
    expect(listCalls()).toHaveLength(1);
  });

  it("asks at once when the permission comes back on, even inside the five seconds", async () => {
    answerWith([item("/shots/a.jpg", 1)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    await refreshFreshScreenshot({ allowed: false, now: NOW_MS + 1000 });
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + 2000 });
    expect(listCalls()).toHaveLength(2);
  });
});

describe("bonsAI's own capture (call f3)", () => {
  it("'offer' makes the picture the offer at once, with no listing call", () => {
    noteOwnCapture(item("/shots/own.jpg", 0), "offer", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)?.path).toBe("/shots/own.jpg");
    expect(takePendingOwnCapture(NOW_MS)).toBeNull();
    expect(listCalls()).toHaveLength(0);
  });

  it("the default behaviour is the constant, which is 'offer'", () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(NOW_MS);
      noteOwnCapture(item("/shots/own.jpg", 0));
      expect(getFreshScreenshotOffer()?.path).toBe("/shots/own.jpg");
    } finally {
      vi.useRealTimers();
    }
  });

  it("'attach' marks the picture for the next mount and offers nothing itself", () => {
    noteOwnCapture(item("/shots/own.jpg", 0), "attach", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
    expect(takePendingOwnCapture(NOW_MS)?.path).toBe("/shots/own.jpg");
    // the mark is used up by being taken
    expect(takePendingOwnCapture(NOW_MS)).toBeNull();
  });

  it("'attach' lets the mark go stale: past the window it is not handed out", () => {
    noteOwnCapture(item("/shots/own.jpg", 0), "attach", NOW_MS);
    expect(takePendingOwnCapture(NOW_MS + FRESH_SCREENSHOT_WINDOW_MS + 1000)).toBeNull();
  });

  it("'today' ignores the capture", () => {
    noteOwnCapture(item("/shots/own.jpg", 0), "today", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
    expect(takePendingOwnCapture(NOW_MS)).toBeNull();
  });

  it("does not offer an own capture that is already handled, or one with no path", () => {
    markFreshScreenshotHandled("/shots/own.jpg");
    noteOwnCapture(item("/shots/own.jpg", 0), "offer", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
    noteOwnCapture({ ...item("", 0), path: "" }, "offer", NOW_MS);
    expect(getFreshScreenshotOffer(NOW_MS)).toBeNull();
  });

  it("handling the picture also uses up a pending 'attach' mark", () => {
    noteOwnCapture(item("/shots/own.jpg", 0), "attach", NOW_MS);
    markFreshScreenshotHandled("/shots/own.jpg");
    expect(takePendingOwnCapture(NOW_MS)).toBeNull();
  });
});

describe("listeners", () => {
  it("tells a listener when the offer appears and when it is handled, and stops after unsubscribe", async () => {
    const listener = vi.fn();
    const stop = subscribeFreshScreenshot(listener);
    answerWith([item("/shots/a.jpg", 1)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    expect(listener).toHaveBeenCalledTimes(1);
    markFreshScreenshotHandled("/shots/a.jpg");
    expect(listener).toHaveBeenCalledTimes(2);
    stop();
    noteOwnCapture(item("/shots/b.jpg", 0), "offer", NOW_MS);
    expect(listener).toHaveBeenCalledTimes(2);
  });
});

describe("the notice line after bonsAI's own capture", () => {
  it("says what happens next in each behaviour, and the default is the 'offer' line", () => {
    expect(ownCaptureNoticeBody("offer")).toBe("Open bonsAI again: it is offered by the question box.");
    expect(ownCaptureNoticeBody("attach")).toBe("It is attached to your next question.");
    expect(ownCaptureNoticeBody("today")).toBe("Find it under Attach → Attach recent screenshot.");
    expect(ownCaptureNoticeBody()).toBe(ownCaptureNoticeBody("offer"));
  });
});

describe("the notice after a Steam screenshot (plan 110d)", () => {
  it("a forced look makes one call inside the five seconds, where an unforced one makes none", async () => {
    answerWith([item("/shots/a.jpg", 1)]);
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS });
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + 1000 });
    expect(listCalls()).toHaveLength(1);
    requestFreshScreenshotRecheck();
    await refreshFreshScreenshot({ allowed: true, now: NOW_MS + 2000 });
    expect(listCalls()).toHaveLength(2);
  });

  it("a forced look asks nothing of the back end by itself and tells the open panel's hook", () => {
    const heard = vi.fn();
    const unsub = subscribeFreshScreenshotRecheck(heard);
    requestFreshScreenshotRecheck();
    expect(heard).toHaveBeenCalledTimes(1);
    expect(listCalls()).toHaveLength(0);
    unsub();
    requestFreshScreenshotRecheck();
    expect(heard).toHaveBeenCalledTimes(1);
  });

  it("the tap's mark is taken once", () => {
    expect(takeAttachNextOffer(NOW_MS)).toBe(false);
    markAttachNextOffer(NOW_MS);
    expect(takeAttachNextOffer(NOW_MS + 30_000)).toBe(true);
    expect(takeAttachNextOffer(NOW_MS + 30_001)).toBe(false);
  });

  it("the mark is held past 30 seconds, up to the two-minute window, and not after", () => {
    markAttachNextOffer(NOW_MS);
    expect(takeAttachNextOffer(NOW_MS + FRESH_SCREENSHOT_WINDOW_MS)).toBe(true);
    markAttachNextOffer(NOW_MS);
    expect(takeAttachNextOffer(NOW_MS + FRESH_SCREENSHOT_WINDOW_MS + 1)).toBe(false);
  });
});

/**
 * Title: The screenshot offer on the reopening right after bonsAI's own capture (plan 111)
 * Purpose: Pin the one exception to "the row never changes under the ring" (board 10, tab 7, card B): after
 *          "Close menu & take screenshot", with nothing pressed since the panel reopened, the offer takes the
 *          chips' place at once and Steam's transfer carries the ring onto it, once, so one A attaches. Every
 *          other case (an ordinary reopening, Steam's own picture, a press first, a second reopening, a failed
 *          capture, the ring outside bonsAI) moves nothing.
 * Used for: FreshScreenshotChip.tsx (header, point 5) and media/ownCaptureReopening.ts. The rule is in
 *           docs/focus-graph.md, "The screenshot offer in the chips' place (plan 108f)".
 * Does not: Prove the pad on a real screen: Steam's transfer is the stand-in's, recorded (row P110D-OWN-01).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent } from "@testing-library/react";

import type { ScreenshotItem } from "../../types/bonsaiUi";
import { setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { ownShotMayTakeRing } from "../media/ownCaptureReopening";
import { refreshFreshScreenshot } from "../media/freshScreenshot";
import {
  answerLater,
  attached,
  closeMain,
  freshItem,
  nameOf,
  offerChip,
  openMain,
  press,
  resetMain,
  ring,
  settle,
  suggestionChips,
  takeOwnScreenshot,
  type Knobs
} from "../../test-harness/freshScreenshotMain";
import { steam } from "../../test-harness/ringDeckyUi";

vi.mock("@decky/ui", async () => (await import("../../test-harness/ringDeckyUi")).deckyUiWithRing());

beforeEach(resetMain);
afterEach(closeMain);

describe("the one exception: the reopening right after bonsAI's own capture (plan 111, board 10, tab 7, card B)", () => {
  function closePanel() {
    cleanup();
    document.body.innerHTML = "";
  }
  /** Any button, where every gamepad press arrives: the panel's own page. */
  function gamepadButton(button: number) {
    act(() => void (ring() ?? document.body).dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button }, bubbles: true })));
  }
  function setPage(state: "visible" | "hidden") {
    vi.spyOn(document, "visibilityState", "get").mockReturnValue(state);
    act(() => void document.dispatchEvent(new Event("visibilitychange")));
  }
  async function capture() {
    await act(async () => {
      await takeOwnScreenshot();
    });
  }
  /**
   * bonsAI's own capture, the panel gone, then opened again as the Deck does it: the saved permission arrives
   * a moment after the first drawing, Steam puts the ring on the first suggestion chip, and the picture is
   * still being looked for. The answer is what `arrive` hands over.
   */
  async function ownCaptureThenReopen(): Promise<(items?: ScreenshotItem[]) => Promise<void>> {
    await openMain();
    await capture();
    closePanel();
    return reopen();
  }
  async function reopen(knobs: Knobs = {}) {
    await act(async () => {
      await refreshFreshScreenshot({ allowed: false });
    });
    const arrive = answerLater();
    await openMain(knobs);
    act(() => suggestionChips()?.querySelector<HTMLElement>("button")!.focus());
    if (!knobs.helpChip) expect(nameOf(ring())).toBe("suggestion chips");
    steam.transfers = [];
    return (items = [freshItem()]) => arrive(items);
  }
  /** In short steps: the screen catches up only at the end of each one, as it does all the time on the Deck. */
  async function wait(ms: number) {
    for (let gone = 0; gone < ms; gone += 25) {
      await act(async () => void (await new Promise((r) => setTimeout(r, 25))));
    }
  }

  beforeEach(() => {
    setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [] }));
    setRpcHandler("take_steam_screenshot", () => ({ success: true, item: freshItem() }));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("nothing pressed: the offer replaces the chips at once, Steam's transfer puts the ring on it, and one A attaches", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(offerChip(), "the offer still waits for a press").not.toBeNull();
    expect(suggestionChips()).toBeNull();
    expect(steam.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(nameOf(ring())).toBe("screenshot offer");

    gamepadButton(1);
    act(() => void fireEvent.click(offerChip()!));
    await settle();
    expect(attached.map((a) => a?.path)).toEqual([freshItem().path]);
    expect(nameOf(ring())).toBe("question box");
    expect(suggestionChips()).not.toBeNull();
  });

  it("the same when the plugin's screen was never rebuilt and only its page was hidden and shown", async () => {
    await openMain();
    setPage("hidden");
    act(() => suggestionChips()!.querySelector<HTMLElement>("button")!.focus());
    steam.transfers = [];
    await capture();
    await settle();
    expect(offerChip(), "changed while the panel was closed").toBeNull();
    setPage("visible");
    await settle();
    expect(steam.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(suggestionChips()).toBeNull();
  });

  it("the chip under the ring is still there when the ring leaves it, so the ring is never on nothing", async () => {
    const arrive = await ownCaptureThenReopen();
    steam.offerDeclines = 2;
    const chipUnderRing = ring();
    await arrive();
    expect(offerChip()).not.toBeNull();
    expect(ring()).toBe(chipUnderRing);
    expect(chipUnderRing!.isConnected).toBe(true);
    await wait(200);
    expect(steam.transfers.map(nameOf)).toEqual(["screenshot offer"]);
    expect(suggestionChips()).toBeNull();
  });

  it("Steam refuses the offer to the end: the offer shows and the ring is on the question box", async () => {
    const arrive = await ownCaptureThenReopen();
    steam.offerDeclines = 1000;
    await arrive();
    await wait(700);
    expect(offerChip()).not.toBeNull();
    expect(suggestionChips()).toBeNull();
    expect(steam.transfers.map(nameOf)).toEqual(["question box"]);
    expect(nameOf(ring())).toBe("question box");
  });

  it("the question box refused as well: the ring is handed on once the chips are gone", async () => {
    const arrive = await ownCaptureThenReopen();
    steam.offerDeclines = 1000;
    steam.boxDeclines = 1;
    await arrive();
    await wait(700);
    expect(offerChip()).not.toBeNull();
    expect(nameOf(ring())).toBe("question box");
  });

  it("an ordinary reopening, no capture of bonsAI's: the offer waits and the ring stays", async () => {
    const arrive = await reopen();
    await arrive();
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
    expect(nameOf(ring())).toBe("suggestion chips");
  });

  it("a newer picture taken with Steam's own button waits too", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive([freshItem({ path: "/shots/20261129154530_1.jpg", name: "20261129154530_1.jpg" })]);
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
  });

  it.each([["a D-pad press", () => gamepadButton(12)], ["a touch", () => fireEvent.pointerDown(document.body)]])(
    "%s before the picture arrives: the offer waits until the ring leaves the row",
    async (_what, pressSomething) => {
      const arrive = await ownCaptureThenReopen();
      pressSomething();
      await arrive();
      expect(offerChip()).toBeNull();
      expect(steam.transfers).toEqual([]);
      expect(nameOf(ring())).toBe("suggestion chips");
      press("onMoveDown");
      await settle();
      expect(offerChip()).not.toBeNull();
      expect(nameOf(ring())).toBe("question box");
    },
  );

  it("a press between two tries stops the move at once, before the screen has caught up", async () => {
    const arrive = await ownCaptureThenReopen();
    steam.offerDeclines = 1;
    const chipUnderRing = ring();
    /* The test's own clock: on the real one a busy PC ran the second try before the press was made. */
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    let delivered = false;
    const arrived = arrive().then(() => (delivered = true));
    /* The picture's delivery only, a millisecond at a time: the next try is 50 ms after the first. */
    for (let ms = 0; !delivered && ms < 40; ms += 1) await vi.advanceTimersByTimeAsync(1);
    expect(delivered, "the picture never arrived").toBe(true);
    await arrived;
    expect(steam.offerDeclines, "the first try has not been made").toBe(0);
    /* One step: the screen is only redrawn at its end, so the next try comes before the redraw. */
    act(() => {
      chipUnderRing!.dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button: 12 }, bubbles: true }));
      vi.advanceTimersByTime(120);
    });
    expect(steam.transfers).toEqual([]);
    expect(ring()).toBe(chipUnderRing);
    expect(offerChip()).toBeNull();
  });

  it("the ring on a control outside bonsAI: the offer is drawn, the ring stays there, and the note is over", async () => {
    const arrive = await ownCaptureThenReopen();
    const steamControl = document.createElement("button");
    document.body.appendChild(steamControl);
    act(() => steamControl.focus());
    await arrive();
    await wait(700);
    expect(offerChip()).not.toBeNull();
    expect(steam.transfers).toEqual([]);
    expect(ring()).toBe(steamControl);
    expect(ownShotMayTakeRing(freshItem().name)).toBe(false);
  });

  it("the ring on the chat's name, bonsAI's own part of Steam's title bar, is moved like any other of its own", async () => {
    const arrive = await ownCaptureThenReopen();
    const title = document.createElement("div");
    title.className = "bonsai-chat-title";
    const name = title.appendChild(document.createElement("button"));
    document.body.appendChild(title);
    act(() => name.focus());
    await arrive();
    expect(steam.transfers.map(nameOf)).toEqual(["screenshot offer"]);
  });

  it("a press while Steam is still refusing gives the chips back and moves nothing", async () => {
    const arrive = await ownCaptureThenReopen();
    steam.offerDeclines = 1000;
    const chipUnderRing = ring();
    await arrive();
    gamepadButton(12);
    await wait(700);
    expect(offerChip()).toBeNull();
    expect(ring()).toBe(chipUnderRing);
    expect(steam.transfers).toEqual([]);
  });

  it("a thumb resting on the stick, or the Quick Access button that opened the panel, is not a press", async () => {
    const arrive = await ownCaptureThenReopen();
    gamepadButton(17);
    gamepadButton(28);
    await arrive();
    expect(steam.transfers.map(nameOf)).toEqual(["screenshot offer"]);
  });

  it("once: the reopening after that waits as today", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(nameOf(ring())).toBe("screenshot offer");
    closePanel();
    const arriveAgain = await reopen();
    await arriveAgain();
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
  });

  it("once: closed again before the picture arrived, the next reopening waits as today", async () => {
    await ownCaptureThenReopen();
    closePanel();
    const arriveAgain = await reopen();
    await arriveAgain();
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
  });

  it("the capture failed: nothing changes, even with another fresh picture found", async () => {
    setRpcHandler("take_steam_screenshot", () => ({ success: false, error: "No game is running." }));
    const arrive = await ownCaptureThenReopen();
    await arrive();
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
  });

  it("no picture found: the chips and the ring stay", async () => {
    const arrive = await ownCaptureThenReopen();
    await arrive([]);
    expect(offerChip()).toBeNull();
    expect(suggestionChips()).not.toBeNull();
    expect(nameOf(ring())).toBe("suggestion chips");
    expect(steam.transfers).toEqual([]);
  });

  it("the help chip owns the row: the offer is not drawn and the ring is left alone", async () => {
    await openMain();
    await capture();
    closePanel();
    const arrive = await reopen({ helpChip: true });
    await arrive();
    await wait(700);
    expect(offerChip()).toBeNull();
    expect(steam.transfers).toEqual([]);
  });
});

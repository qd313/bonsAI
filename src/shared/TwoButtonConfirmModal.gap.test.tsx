/**
 * Title: The confirm box's acting button does nothing in the first half second (plan 111, P111-CONFIRM-GAP)
 * Purpose: Steam first puts the ring on the box's first button, the one that acts (wipe, remove, clear), and the box
 *          moves it to Cancel a moment later. An A in that gap confirmed the wipe. Checked on the drawn box with fake
 *          time: A, OK, Enter and a tap on the acting button are swallowed for the first half second after the box
 *          is on screen (the box stays, nothing greyed or reworded), a press that began inside it does not count
 *          when it ends later, the half second runs from the box being drawn and not from when it was asked for,
 *          Cancel and B work from the first moment, and a box that starts on its action keeps the ring there but
 *          still holds the press.
 * Used for: TwoButtonConfirmModal.tsx, useConfirmGap.ts.
 * Does not: Open a real Steam box or model Steam's first focus; the device row P111-CONFIRM-GAP does.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";

type Handlers = Record<string, unknown>;
let modalRootCancel: (() => void) | undefined;

vi.mock("@decky/ui", async () => {
  const fake = await import("../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../test-harness/steamRing");
  const ModalRoot = React.forwardRef<HTMLDivElement, Handlers & { children?: React.ReactNode }>(function CapturingModalRoot(props, ref) {
    modalRootCancel = props.onCancel as (() => void) | undefined;
    return <fake.ModalRoot {...props} ref={ref} />;
  });
  return { ...fake, ModalRoot, Focusable: SteamRingFocusable };
});

import { TwoButtonConfirmModal } from "./TwoButtonConfirmModal";
import { CONFIRM_GAP_MS, confirmGap } from "./useConfirmGap";
import { steamRingHolder, type SteamEl } from "../test-harness/steamRing";

beforeEach(() => {
  modalRootCancel = undefined;
  confirmGap.ms = CONFIRM_GAP_MS;
  vi.useFakeTimers();
});
afterEach(() => {
  confirmGap.ms = 0;
  vi.useRealTimers();
});

/** A, the way Steam delivers it: the nearest Focusable's onOKButton. */
function pressA(button: HTMLElement, press?: unknown): void {
  let el: SteamEl | null = button as SteamEl;
  while (el) {
    const handler = el.__nav?.onOKButton as ((evt?: unknown) => void) | undefined;
    if (handler) return void handler(press);
    el = el.parentElement as SteamEl | null;
  }
}

const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

function drawBox(over: Partial<React.ComponentProps<typeof TwoButtonConfirmModal>> = {}) {
  const onCancel = vi.fn();
  const onAction = vi.fn();
  const view = render(
    <TwoButtonConfirmModal title="Clear all plugin data?" body="Words." actionLabel="Clear all data" actionBusyLabel="Clearing…" onCancel={onCancel} onAction={onAction} {...over} />,
  );
  const buttons = Array.from(view.container.querySelectorAll("button"));
  const action = buttons.find((b) => b.textContent === "Clear all data")!;
  const cancel = buttons.find((b) => b.textContent === "Cancel")!;
  return { view, action, cancel, onCancel, onAction };
}

/** Nothing about the box changed to the eye: same words, same buttons, nothing greyed. */
function looksUntouched(view: ReturnType<typeof render>) {
  expect(Array.from(view.container.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Clear all data", "Cancel"]);
  expect(view.container.querySelector('[aria-disabled="true"]')).toBeNull();
  expect((view.container.querySelector("button") as HTMLElement).style.opacity).toBe("");
}

describe("the acting button in the first half second", () => {
  it.each([
    ["A", (b: HTMLElement) => pressA(b)],
    ["a tap", (b: HTMLElement) => { fireEvent.pointerDown(b); fireEvent.mouseDown(b); fireEvent.click(b); }],
    ["a click with no press before it", (b: HTMLElement) => fireEvent.click(b)],
    ["Enter", (b: HTMLElement) => { fireEvent.keyDown(b, { key: "Enter" }); fireEvent.click(b); }],
  ])("swallows %s, leaves the box as it was, and works once the half second is over", (_n, press) => {
    const { view, action, onAction } = drawBox();
    wait(CONFIRM_GAP_MS - 50);
    act(() => press(action));
    expect(onAction).not.toHaveBeenCalled();
    looksUntouched(view);
    wait(100);
    act(() => press(action));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("counts from the box being drawn, not from the moment it was asked for", () => {
    /* Time passes before the box mounts (the box was asked for, Steam was slow to draw it). */
    vi.setSystemTime(Date.now() + 5000);
    const { action, onAction } = drawBox();
    act(() => pressA(action));
    expect(onAction).not.toHaveBeenCalled();
    wait(CONFIRM_GAP_MS + 40);
    act(() => pressA(action));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("does not count a press that began inside the half second and ended after it", () => {
    const { action, onAction } = drawBox();
    wait(100);
    act(() => { fireEvent.pointerDown(action); });
    wait(CONFIRM_GAP_MS + 200);
    act(() => { fireEvent.click(action); });
    expect(onAction).not.toHaveBeenCalled();
    /* A fresh press afterwards is fine. */
    act(() => { fireEvent.pointerDown(action); fireEvent.click(action); });
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("does not count A held through the gap either: Steam calls onOKButton as it goes down, the click ends it", () => {
    const { action, onAction } = drawBox();
    wait(100);
    act(() => pressA(action));
    wait(CONFIRM_GAP_MS + 10);
    act(() => { fireEvent.click(action); });
    expect(onAction).not.toHaveBeenCalled();
  });

  it("holds Cancel and B back never: both work from the first moment", () => {
    const first = drawBox();
    act(() => { fireEvent.click(first.cancel); });
    expect(first.onCancel).toHaveBeenCalledTimes(1);
    first.view.unmount();
    const second = drawBox();
    act(() => modalRootCancel?.());
    expect(second.onCancel).toHaveBeenCalledTimes(1);
    expect(second.onAction).not.toHaveBeenCalled();
  });

  it("keeps the ring where it is: a box that opens on its action still holds the ring there and still holds the press", () => {
    const { action, onAction } = drawBox({ ringStartsOn: "action" });
    wait(60);
    expect(steamRingHolder()).toBe(action);
    act(() => pressA(action));
    expect(onAction).not.toHaveBeenCalled();
    expect(steamRingHolder()).toBe(action);
  });

  it("never takes a press Steam marks as a repeat, even after the half second: an A held down from before the box", () => {
    const { action, onAction } = drawBox();
    wait(CONFIRM_GAP_MS + 200);
    act(() => pressA(action, { detail: { button: 1, is_repeat: true } }));
    expect(onAction).not.toHaveBeenCalled();
    /* The next fresh A is a real one. */
    act(() => pressA(action, { detail: { button: 1, is_repeat: false } }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("never takes a key held down (keydown with repeat), whose click follows", () => {
    const { action, onAction } = drawBox();
    wait(CONFIRM_GAP_MS + 200);
    act(() => { fireEvent.keyDown(action, { key: "Enter", repeat: true }); fireEvent.click(action); });
    expect(onAction).not.toHaveBeenCalled();
    act(() => { fireEvent.keyDown(action, { key: "Enter" }); fireEvent.click(action); });
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("starts at 500 ms when the module is loaded fresh, without the test setup's switch", async () => {
    vi.useRealTimers();
    vi.resetModules();
    const fresh = await import("./useConfirmGap");
    expect(fresh.confirmGap.ms).toBe(500);
    expect(fresh.CONFIRM_GAP_MS).toBe(500);
  });

  it("starts the clock even when no animation frame ever runs", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 0);
    const { action, onAction } = drawBox();
    wait(1100 + CONFIRM_GAP_MS);
    act(() => pressA(action));
    expect(onAction).toHaveBeenCalledTimes(1);
    vi.restoreAllMocks();
  });
});

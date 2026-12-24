/**
 * Title: Ask bar ring claim -- how often it tries, when it stops, and a field that is never ready
 * Purpose: Pin the claim on open while Steam has not filled the question box's nav node: 20 tries, 50 ms
 *          apart, the first 50 ms after the mount; no try after anything holds the ring, ever again; none
 *          after the bar is gone. And on a fresh build (the first open after a deploy), where the ten
 *          second ring watch carries on once the claim's second is over.
 * Used for: useAskBarInitialRingClaim, and askBarRingWatch's part of a fresh build.
 * Solves: The count and the spacing were written down (docs/focus-graph.md section 3) and held by nothing.
 * Does not: Prove when Decky fills the node on the Deck, or where Steam puts the ring by itself -- only a
 *          device run can.
 */
import { act, cleanup, renderHook } from "@testing-library/react";
import { markLate } from "../../../test-harness/steamMark";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useAskBarInitialRingClaim } from "./useAskBarInitialRingClaim";
import { registerNavFocus, resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { rememberUiDocument, resetUiDocument } from "../../../shared/dpad/uiDocument";

/** Quick Access: the pane holding Decky's header and the plugin's scope with one other control and the box. */
function mountPanel() {
  /* A real frame, as the panel's page is its own page: a plain focus() in it moves its activeElement. */
  const frame = document.createElement("iframe");
  document.body.appendChild(frame);
  const doc = frame.contentDocument!;
  const pane = doc.createElement("div");
  pane.id = "quickaccess_content_999";
  const scope = doc.createElement("div");
  scope.className = "bonsai-scope";
  const retry = doc.createElement("button");
  const box = doc.createElement("input");
  scope.append(retry, box);
  pane.append(scope);
  doc.body.append(pane);
  Object.defineProperty(doc, "visibilityState", { get: () => "visible", configurable: true });
  doc.hasFocus = vi.fn(() => true);
  rememberUiDocument(doc.body);

  const putRingOn = (el: HTMLElement | null) => {
    doc.querySelectorAll(".gpfocus").forEach((e) => e.classList.remove("gpfocus"));
    el?.classList.add("gpfocus");
  };
  return { doc, retry, box, putRingOn };
}

/**
 * The question box's nav node as Decky hands it over: empty until Steam fills it. Each look at it is one
 * try, so `tries` is the time of every one. `fill()` is the moment Steam has filled it.
 */
function lateField(panel: ReturnType<typeof mountPanel>) {
  const tries: number[] = [];
  const takeFocus = vi.fn(() => {
    markLate(panel.doc, panel.box);
    return true;
  });
  let node: { TakeFocus: () => boolean } | null = null;
  let mountedAt = 0;
  registerNavFocus("unified-input", {
    get current() {
      tries.push(Date.now() - mountedAt);
      return node;
    },
  });
  return {
    tries,
    takeFocus,
    fill: () => {
      node = { TakeFocus: takeFocus };
    },
    /** Count the times from now. */
    start: () => {
      tries.length = 0;
      mountedAt = Date.now();
    },
  };
}

const advance = (ms: number) =>
  act(() => {
    vi.advanceTimersByTime(ms);
  });

/* 50, 100 ... 1000. */
const TWENTY_TRIES = Array.from({ length: 20 }, (_, i) => (i + 1) * 50);

beforeEach(() => {
  vi.useFakeTimers();
  resetNavFocusRegistry();
  resetUiDocument();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  resetUiDocument();
  document.body.innerHTML = "";
});

/**
 * The Main tab built again by the same build of the plugin (a tab switch and back): no ring watch starts,
 * so every look at the field is the claim's own.
 */
function rebuiltMainTab() {
  const panel = mountPanel();
  renderHook(() => useAskBarInitialRingClaim()).unmount();
  const field = lateField(panel);
  field.start();
  const view = renderHook(() => useAskBarInitialRingClaim());
  return { panel, field, view };
}

describe("the claim on open while the question box's nav node is empty", () => {
  it("tries 20 times, 50 ms apart, the first 50 ms after the mount, then gives up", () => {
    const { panel, field } = rebuiltMainTab();

    advance(30000);

    expect(field.tries).toEqual(TWENTY_TRIES);
    expect(panel.doc.querySelector(".gpfocus")).toBeNull();
    // focus-patterns-allow: the test reading that the page's focus was not moved either.
    expect(panel.doc.activeElement).toBe(panel.doc.body);
  });

  it("claims on the twentieth try when Steam fills the node just before it", () => {
    const { panel, field } = rebuiltMainTab();

    advance(975);
    field.fill();
    advance(30000);

    expect(field.takeFocus).toHaveBeenCalledTimes(1);
    expect(panel.doc.querySelector(".gpfocus")).toBe(panel.box);
    expect(field.tries).toEqual(TWENTY_TRIES);
  });

  it("never claims a node Steam fills after the twentieth try", () => {
    const { panel, field } = rebuiltMainTab();

    advance(1025);
    field.fill();
    advance(30000);

    expect(field.takeFocus).not.toHaveBeenCalled();
    expect(panel.doc.querySelector(".gpfocus")).toBeNull();
  });

  it.each([
    ["Steam's ring", (panel: ReturnType<typeof mountPanel>) => panel.putRingOn(panel.retry)],
    ["the page's focus alone, no ring anywhere", (panel: ReturnType<typeof mountPanel>) => panel.retry.focus()],
  ])("stops for good as soon as another control holds it: %s", (_label, hold) => {
    const { panel, field } = rebuiltMainTab();
    advance(175);

    hold(panel);
    advance(100);
    field.fill();
    panel.putRingOn(null); // whatever held it lets go again
    panel.retry.blur();
    advance(30000);

    expect(field.tries).toEqual([50, 100, 150]);
    expect(field.takeFocus).not.toHaveBeenCalled();
  });

  it("stops trying once the bar is gone", () => {
    const { field, view } = rebuiltMainTab();
    advance(175);

    view.unmount();
    advance(30000);

    expect(field.tries).toEqual([50, 100, 150]);
  });
});

/*
 * The first open after a deploy is a fresh build: the claim's one second runs, and so does the ring watch
 * (a look every 100 ms for ten seconds). Both ask the same node.
 */
describe("a fresh build whose question box node is not ready inside the claim's second", () => {
  function freshBuild() {
    const panel = mountPanel();
    const field = lateField(panel);
    field.start();
    renderHook(() => useAskBarInitialRingClaim());
    return { panel, field };
  }

  it("still puts the ring on the box within 100 ms of a node filled at a second and a half", () => {
    const { panel, field } = freshBuild();

    advance(1500);
    expect(panel.doc.querySelector(".gpfocus")).toBeNull();
    field.fill();
    advance(100);
    advance(1); // Steam's mark comes a moment after the transfer

    expect(panel.doc.querySelector(".gpfocus")).toBe(panel.box);
    expect(field.takeFocus).toHaveBeenCalledTimes(1);
  });

  it("stops looking after ten seconds and leaves the ring where it is when the node never fills", () => {
    const { panel, field } = freshBuild();

    advance(10000);
    const looks = field.tries.length;
    field.fill();
    advance(30000);

    expect(Math.max(...field.tries)).toBeGreaterThan(9000);
    expect(field.tries.length).toBe(looks);
    expect(field.takeFocus).not.toHaveBeenCalled();
    expect(panel.doc.querySelector(".gpfocus")).toBeNull();
  });
});

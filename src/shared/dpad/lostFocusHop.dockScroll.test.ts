/**
 * The scroll a plain hop asks the page for. Between the controls of the bottom dock it must ask for none:
 * on the Deck a bare focus() onto the mic centred it and moved the answer behind the dock 321 points
 * (workshop:test-evidence/plan114-B1-DOCK.json). Every other tab's hop rests on the page's scroll.
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { plainDockHop, plainHop } from "./lostFocusHop";

afterEach(() => {
  document.body.innerHTML = "";
});

function button() {
  const el = document.createElement("button");
  document.body.appendChild(el);
  return { el, focus: vi.spyOn(el, "focus") };
}

describe("the scroll a plain hop asks for", () => {
  it("is none for a hop inside the bottom dock", () => {
    const { el, focus } = button();
    expect(plainDockHop(el, "test")).toBe(true);
    expect(focus.mock.calls).toEqual([[{ preventScroll: true }]]);
  });

  it("is still the page's own for every other tab's hop", () => {
    const { el, focus } = button();
    expect(plainHop(el, "test")).toBe(true);
    expect(focus.mock.calls).toEqual([[]]);
  });
});

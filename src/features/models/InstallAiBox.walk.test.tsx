/**
 * Title: The D-pad on "Install the AI on this Deck?", with the page's focus there and gone
 *
 * Purpose: The box of mock-up board 28, way C. The ring starts on Cancel. Up from Cancel (and from Install) goes to the
 * "Starter models" row, Down from the row to Install, Left and Right step between the two buttons, and every other
 * direction holds. Counted as the drawing's table counts it: both in 2 presses, Ollama only in 4, nothing in 1. Each move
 * is Steam's own transfer onto a nav node, so it still works with the page's focus lost (lostFocusPanel.tsx).
 *
 * Used for: InstallAiBox.tsx and the shared two-button box it is built on.
 *
 * Does not: prove the ring on the device; the Deck row does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage, type PanelNavEl } from "../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { InstallAiBox } from "./InstallAiBox";

let page: PanelPage;
const pressed: { cancel: number; install: boolean[] } = { cancel: 0, install: [] };

beforeEach(() => {
  page = mountPanelPage();
  pressed.cancel = 0;
  pressed.install = [];
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

const frames = () => act(async () => new Promise<void>((r) => setTimeout(r, 120)));
/** Where the ring is, by what a person reads on it. */
const at = () => {
  const el = page.ring();
  return el?.getAttribute("aria-label") ?? el?.textContent ?? null;
};
const press = async (key: "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight") => {
  await act(async () => void page.press(key));
  await frames();
};
/** A on the ringed control: the handler of the Focusable around it. */
const pressA = async () => {
  let el = page.ring() as PanelNavEl | null;
  while (el && !el.__nav?.onOKButton) el = el.parentElement as PanelNavEl | null;
  await act(async () => void el!.__nav!.onOKButton!({ detail: {} }));
  await frames();
};

async function open(focused: boolean) {
  render(<InstallAiBox leftOut={[]} onCancel={() => pressed.cancel++} onInstall={(s) => pressed.install.push(s)} />, {
    container: page.host,
  });
  page.setFocused(focused);
  await frames();
}

describe.each([
  ["with the page's focus", true],
  ["with the page's focus lost", false],
])("the install box %s", (_name, focused) => {
  it("opens on Cancel; Up reaches the row, Down reaches Install, Left and Right step between the buttons", async () => {
    await open(focused);
    expect(at()).toBe("Cancel");
    await press("onMoveUp");
    expect(at()).toBe("Starter models");
    await press("onMoveDown");
    expect(at()).toBe("Install");
    await press("onMoveRight");
    expect(at()).toBe("Cancel");
    await press("onMoveLeft");
    expect(at()).toBe("Install");
    await press("onMoveUp");
    expect(at()).toBe("Starter models");
  });

  it("holds still at every end", async () => {
    await open(focused);
    await press("onMoveDown");
    await press("onMoveRight");
    expect(at()).toBe("Cancel");
    await press("onMoveUp");
    for (const key of ["onMoveUp", "onMoveLeft", "onMoveRight"] as const) {
      await press(key);
      expect(at(), key).toBe("Starter models");
    }
    await press("onMoveDown");
    await press("onMoveLeft");
    await press("onMoveDown");
    expect(at()).toBe("Install");
  });

  it("both in two presses", async () => {
    await open(focused);
    await press("onMoveLeft");
    await pressA();
    expect(pressed).toEqual({ cancel: 0, install: [true] });
  });

  it("Ollama only in four presses, the ring staying on the row as it unticks", async () => {
    await open(focused);
    await press("onMoveUp");
    await pressA();
    expect(at()).toBe("Starter models");
    await press("onMoveDown");
    await pressA();
    expect(pressed).toEqual({ cancel: 0, install: [false] });
  });

  it("nothing in one press", async () => {
    await open(focused);
    await pressA();
    expect(pressed).toEqual({ cancel: 1, install: [] });
  });
});

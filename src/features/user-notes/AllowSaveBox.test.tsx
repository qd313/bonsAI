/**
 * Title: "Save to Desktop note" with saving switched off asks in the box itself
 *
 * Purpose: Pin the check PERM-PRESSED for saving at the level a person sees it. The real save hook opens its box, the
 * box is drawn in the panel's page and pressed: a small card asks, Allow saves the switch and then the box for saving
 * the answer opens, Not now closes it with nothing saved and the next press asks again. Under the Kids lock there is no
 * card, only the box that was there. The card is walked with the page's focus present and lost.
 *
 * Used for: AllowSaveBox.tsx and useDesktopNoteSaveModal.tsx.
 *
 * Does not: Write a file (the back end is a stand-in), or show what Steam itself does to the highlight as a box opens.
 */
import React from "react";
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const boxes = vi.hoisted(() => ({ opened: [] as React.ReactElement[], closed: 0 }));

vi.mock("@decky/ui", async () => {
  const stubs = await (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const showModal = (box: React.ReactElement) => {
    boxes.opened.push(box);
    return { Close: () => void boxes.closed++, Update: () => {} };
  };
  return { ...stubs, showModal };
});

import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";
import { confirmGap } from "../../shared/useConfirmGap";
import { setPermissionBridge } from "../permissions/savePermission";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { DesktopNoteSaveModal, type DesktopNoteSaveModalProps } from "./DesktopNoteSaveModal";
import { useDesktopNoteSaveModal } from "./useDesktopNoteSaveModal";

const TITLE = "May bonsAI save files to the Desktop?";
const WHY = "This answer goes in the folder bonsAI_logs there.";
const EXCHANGE = { question: "Where is the Fated List?", answer: "In your room, left of the bed." };

const setCapabilities = vi.fn();
const before = vi.fn();
const finalize = vi.fn((close: () => void) => close());
let page: PanelPage;

const bridge = (locked = false) =>
  setPermissionBridge({
    enabled: false,
    kidsLockActive: locked,
    capabilities: { ...DEFAULT_CAPABILITIES },
    setCapabilities,
    onBeforeDeckyModal: before,
    onCompleteDeckyModalClose: (close) => close(),
  });

/** A on "Save to Desktop note" in the chats menu. */
function pressSave() {
  const { result } = renderHook(() =>
    useDesktopNoteSaveModal({
      filesystemWrite: false,
      lastExchange: EXCHANGE,
      jumpToPermission: vi.fn(),
      currentTab: "main",
      finalizeShowModalAndRestoreActiveTab: finalize,
      returnTabRef: { current: "main" },
    }),
  );
  act(() => result.current());
}

const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const methods = () => getRpcCallLog().map((c) => c.method);
const saves = () => getRpcCallLog().filter((c) => c.method === "save_settings");
const text = () => page.host.textContent ?? "";
const button = (name: string) =>
  Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-note-card__btn")).find((b) => b.textContent === name)!;
const ring = () => page.ring()?.textContent ?? "nothing";
/* A press, and past the half second a pressed box stays. */
async function click(name: string) {
  await act(async () => void fireEvent.click(button(name)));
  await wait(600);
}
/** Draws the newest box Steam was handed, as Steam would. */
async function drawBox() {
  cleanup();
  render(boxes.opened[boxes.opened.length - 1]!, { container: page.host });
  await wait(200);
}
async function move(key: MoveKey) {
  await act(async () => void page.press(key));
  await wait(20);
}
const noteBox = () => boxes.opened.find((b) => b.type === DesktopNoteSaveModal) as React.ReactElement<DesktopNoteSaveModalProps> | undefined;

beforeEach(() => {
  boxes.opened = [];
  boxes.closed = 0;
  resetFakeDeckyRpc();
  setRpcHandler("append_desktop_debug_note", () => ({ success: true, path: "Desktop/bonsAI_logs/x.md" }));
  setCapabilities.mockClear();
  before.mockClear();
  finalize.mockClear();
  vi.mocked(toaster.toast).mockClear();
  page = mountPanelPage();
  bridge();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  page.remove();
  setPermissionBridge(null);
  confirmGap.ms = 0;
});

describe("saving an answer while saving is off", () => {
  it("opens one box with the card, the highlight on Not now, and no way to another tab", async () => {
    pressSave();
    expect(before).toHaveBeenCalledTimes(1);
    expect(boxes.opened).toHaveLength(1);
    await drawBox();
    expect(text()).toContain(TITLE);
    expect(text()).toContain(WHY);
    expect(text()).not.toContain("Open Permissions");
    expect(ring()).toBe("Not now");
    expect(saves()).toHaveLength(0);
  });

  it("Not now closes it with nothing saved, and the next press asks again", async () => {
    pressSave();
    await drawBox();
    await click("Not now");
    expect(finalize).toHaveBeenCalledTimes(1);
    expect(boxes.closed).toBe(1);
    expect(saves()).toHaveLength(0);
    expect(boxes.opened).toHaveLength(1);
    pressSave();
    await drawBox();
    expect(text()).toContain(TITLE);
  });

  it("B does the same, once", async () => {
    pressSave();
    await drawBox();
    const nav = (page.ring() as PanelNavEl).__nav!;
    await act(async () => void nav.onCancelButton?.({ preventDefault: () => {} }));
    await act(async () => void nav.onCancelButton?.({ preventDefault: () => {} }));
    await wait(600);
    expect(finalize).toHaveBeenCalledTimes(1);
    expect(saves()).toHaveLength(0);
  });

  it("Allow saves the switch, then opens the box for this answer, which saves it", async () => {
    pressSave();
    await drawBox();
    await click("Allow");
    expect(saves()).toHaveLength(1);
    expect(saves()[0]!.args[0]).toMatchObject({ capabilities: { filesystem_write: true } });
    expect(boxes.closed).toBe(1);
    expect(boxes.opened).toHaveLength(2);
    expect(noteBox()).toBeDefined();
    await act(async () => void (await noteBox()!.props.onConfirm("bonsai-debug")));
    const written = getRpcCallLog().find((c) => c.method === "append_desktop_debug_note")!;
    expect(written.args[0]).toMatchObject({ stem: "bonsai-debug", question: EXCHANGE.question, response: EXCHANGE.answer });
  });

  it("two presses on Allow save once and open one box", async () => {
    let answer: () => void = () => {};
    setRpcHandler("save_settings", () => new Promise((resolve) => (answer = () => resolve({}))));
    pressSave();
    await drawBox();
    await click("Allow");
    await click("Allow");
    expect(boxes.opened).toHaveLength(1);
    await act(async () => answer());
    await wait(20);
    expect(saves()).toHaveLength(1);
    expect(boxes.opened).toHaveLength(2);
  });

  it("B while the save is on its way closes the box, and no second box opens", async () => {
    let answer: () => void = () => {};
    setRpcHandler("save_settings", () => new Promise((resolve) => (answer = () => resolve({}))));
    pressSave();
    await drawBox();
    await click("Allow");
    await click("Not now");
    await act(async () => answer());
    await wait(20);
    expect(finalize).toHaveBeenCalledTimes(1);
    expect(boxes.opened).toHaveLength(1);
  });

  it("an A that opened the box does not allow: Allow is deaf for a moment", async () => {
    confirmGap.ms = 500;
    pressSave();
    await drawBox();
    await wait(900);
    /* Steam says Not now has the highlight only now: the half second starts here. */
    await act(async () => void (page.ring() as PanelNavEl).__nav!.onGamepadFocus?.());
    await click("Allow");
    expect(saves()).toHaveLength(0);
    await wait(600);
    await click("Allow");
    expect(saves()).toHaveLength(1);
  });

  it.each(["Allow", "Not now", "B"])("%s twice fast: the box stays half a second and takes the second press", async (name) => {
    pressSave();
    await drawBox();
    if (name === "Allow") await move("onMoveLeft");
    const press = async () => {
      const nav = (page.ring() as PanelNavEl).__nav!;
      await act(async () => void (name === "B" ? nav.onCancelButton : nav.onOKButton)?.({ preventDefault: () => {} }));
    };
    /* A clock of the test's own: the two later presses are exactly 0.1 and 0.4 s after the first. */
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    await press();
    for (const gapMs of [100, 300]) {
      await pass(gapMs);
      expect(boxes.closed, `${gapMs} ms on`).toBe(0);
      expect(boxes.opened).toHaveLength(1);
      await press();
    }
    await pass(500);
    expect(boxes.closed).toBe(1);
    expect(boxes.opened).toHaveLength(name === "Allow" ? 2 : 1);
    expect(saves()).toHaveLength(name === "Allow" ? 1 : 0);
  });

  it("a save that fails says so in one sentence, and nothing goes on", async () => {
    setRpcHandler("save_settings", () => {
      throw new Error("no disk");
    });
    pressSave();
    await drawBox();
    await click("Allow");
    expect(boxes.opened).toHaveLength(1);
    expect(finalize).toHaveBeenCalledTimes(1);
    expect(methods()).not.toContain("append_desktop_debug_note");
    expect(toaster.toast).toHaveBeenCalledTimes(1);
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ body: "Saving to the Desktop is still off, so nothing was saved." }),
    );
  });

  it("under the Kids lock there is no card, only the box that was there", async () => {
    bridge(true);
    pressSave();
    await drawBox();
    expect(text()).not.toContain(TITLE);
    expect(text()).toContain("Open Permissions");
  });

  it.each([["with the page's focus", true], ["with the page's focus gone", false]])("walked %s", async (_f, focused) => {
    pressSave();
    page.setFocused(focused);
    await drawBox();
    expect(ring()).toBe("Not now");
    for (const key of ["onMoveRight", "onMoveDown", "onMoveUp"] as const) {
      await move(key);
      expect(ring()).toBe("Not now");
    }
    await move("onMoveLeft");
    expect(ring()).toBe("Allow");
    for (const key of ["onMoveLeft", "onMoveDown", "onMoveUp"] as const) {
      await move(key);
      expect(ring()).toBe("Allow");
    }
    await move("onMoveRight");
    expect(ring()).toBe("Not now");
  });
});

/**
 * Title: The screenshot list with screenshots switched off asks on the spot
 *
 * Purpose: Pin the check PERM-PRESSED for the screenshot list at the level a person sees it. The real list hook, the
 * real list and the real card are drawn in the panel's page and the menu's row is pressed: a small card asks, Allow
 * saves the switch and then the pictures load, Not now leaves "No pictures. Paste clipboard still works." and the next
 * opening asks again. Under the Kids lock there is no card, only the line that was there. The card is walked with the
 * page's focus present and lost. Allow is deaf for the half second after the highlight reaches Not now, so a second
 * tap of the finger that opened the list allows nothing.
 *
 * Used for: useScreenshotAllowCard.tsx, MainTabScreenshotBrowser.tsx, useScreenshotBrowser.ts, and the paperclip
 * menu's row in MainTabUnifiedAskBar.tsx.
 *
 * Does not: Model Steam's scroll, or read a real picture: the back end is a stand-in.
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { isGreyedDeckyButton } from "../../test-harness/fakeDeckyUi";
import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { confirmGap } from "../../shared/useConfirmGap";
import { setPermissionBridge } from "../permissions/savePermission";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { MainTabScreenshotBrowser } from "./MainTabScreenshotBrowser";
import { useScreenshotBrowser } from "./useScreenshotBrowser";

const TITLE = "May bonsAI see your screenshots and game logs?";
const WHY = "Then you can add a picture to your question.";
const NONE = "No pictures. Paste clipboard still works.";
const LOCKED_LINE = "Paste clipboard into Ask, or enable Screenshots and game logs in Settings, under Permissions, to attach screenshots.";

const lock = { on: false };
let page: PanelPage;

function Screen() {
  const [capabilities, setCapabilities] = useState({ ...DEFAULT_CAPABILITIES });
  setPermissionBridge({
    enabled: false,
    kidsLockActive: lock.on,
    capabilities,
    setCapabilities,
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
  const allowed = !lock.on && capabilities.media_library_access;
  const shots = useScreenshotBrowser({ getIsAsking: () => false, mediaLibraryAccess: allowed, filesystemWrite: false });
  return (
    <>
      <button type="button" onClick={() => void shots.onOpenScreenshotBrowser()}>
        open the list
      </button>
      {shots.mediaError ? <p data-under-the-box>{shots.mediaError}</p> : null}
      {shots.isScreenshotBrowserOpen ? (
        <MainTabScreenshotBrowser
          fullBleedRowStyle={{}}
          presetButtonSurface={{}}
          screenshotBrowserHostRef={shots.screenshotBrowserHostRef}
          onCloseScreenshotBrowser={shots.onCloseScreenshotBrowser}
          loadRecentScreenshots={shots.loadRecentScreenshots}
          mediaError={shots.mediaError}
          mediaLibraryEnabled={allowed}
          recentScreenshots={shots.recentScreenshots}
          isLoadingRecentScreenshots={shots.isLoadingRecentScreenshots}
          onSelectRecentScreenshot={shots.onSelectRecentScreenshot}
          setUnifiedInput={() => {}}
          onNavigateToPermissions={() => {}}
        />
      ) : null}
    </>
  );
}

const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const methods = () => getRpcCallLog().map((c) => c.method);
const saves = () => getRpcCallLog().filter((c) => c.method === "save_settings");
const lists = () => methods().filter((m) => m === "list_recent_screenshots").length;
const text = () => page.host.textContent ?? "";
const button = (name: string) =>
  Array.from(page.host.querySelectorAll<HTMLElement>("button, .bonsai-note-card__btn")).find(
    (b) => (b.getAttribute("aria-label") ?? b.textContent ?? "").trim() === name,
  )!;
const ring = () => {
  const el = page.ring();
  return el ? (el.getAttribute("aria-label") ?? el.textContent ?? "").trim() : "nothing";
};
async function click(name: string) {
  await act(async () => void fireEvent.click(button(name)));
  await wait(200);
}
async function open() {
  render(<Screen />, { container: page.host });
  await click("open the list");
}
/** A pressed card stays half a second before it goes; the list then places the highlight once it has redrawn. */
const cardGone = async () => {
  await wait(500);
  await wait(50);
};
async function move(key: MoveKey) {
  await act(async () => void page.press(key));
  await wait(20);
}

beforeEach(() => {
  lock.on = false;
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  resetLeftEdgeForTests();
  setRpcHandler("list_recent_screenshots", () => ({
    success: true,
    items: [{ path: "/s/20261224-100000.jpg", name: "20261224-100000.jpg", mtime: 1_760_000_000, size_bytes: 1 }],
  }));
  vi.mocked(toaster.toast).mockClear();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  page.remove();
  setPermissionBridge(null);
  confirmGap.ms = 0;
});

describe("the screenshot list while screenshots are off", () => {
  it("shows the card with the highlight on Not now, and nothing that sends you elsewhere", async () => {
    await open();
    expect(text()).toContain(TITLE);
    expect(text()).toContain(WHY);
    expect(text()).toContain("Paste clipboard");
    expect(text()).not.toContain("Open Permissions");
    expect(page.host.querySelector("[data-under-the-box]")).toBeNull();
    expect(lists()).toBe(0);
    expect(saves()).toHaveLength(0);
    expect(ring()).toBe("Not now");
  });

  it("Not now leaves the pictures out, with the highlight on Back, and the next opening asks again", async () => {
    await open();
    await click("Not now");
    await cardGone();
    expect(text()).not.toContain(TITLE);
    expect(text()).toContain(NONE);
    expect(text()).not.toContain("Open Permissions");
    expect(ring()).toBe("Back");
    expect(saves()).toHaveLength(0);
    await click("Back");
    await click("open the list");
    expect(text()).toContain(TITLE);
  });

  it("Allow saves both switches, then loads the pictures and puts the highlight on them", async () => {
    await open();
    await click("Allow");
    await cardGone();
    expect(saves()).toHaveLength(1);
    expect(saves()[0]!.args[0]).toMatchObject({ capabilities: { media_library_access: true, steam_logs_read: true } });
    expect(methods().indexOf("save_settings")).toBeLessThan(methods().indexOf("list_recent_screenshots"));
    expect(text()).not.toContain(TITLE);
    expect(page.host.querySelector("img")).not.toBeNull();
    expect(page.ring()?.querySelector("img")).not.toBeNull();
  });

  it("two presses on Allow save once and load once", async () => {
    let answer: () => void = () => {};
    setRpcHandler("save_settings", () => new Promise((resolve) => (answer = () => resolve({}))));
    await open();
    await click("Allow");
    expect(lists(), "nothing loads before the save is in").toBe(0);
    await click("Allow");
    await click("Not now");
    await act(async () => answer());
    await wait(200);
    expect(saves()).toHaveLength(1);
    expect(lists()).toBe(1);
  });

  it("a save that fails says so in one sentence, and no picture loads", async () => {
    setRpcHandler("save_settings", () => {
      throw new Error("no disk");
    });
    await open();
    await click("Allow");
    await cardGone();
    expect(lists()).toBe(0);
    expect(text()).toContain(NONE);
    expect(toaster.toast).toHaveBeenCalledTimes(1);
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ body: "Screenshots and game logs are still off, so no pictures were loaded." }),
    );
  });

  it("under the Kids lock there is no card, only the lines that were there", async () => {
    lock.on = true;
    await open();
    expect(text()).not.toContain(TITLE);
    expect(text()).toContain(LOCKED_LINE);
    expect(page.host.querySelector("[data-under-the-box]")).not.toBeNull();
    expect(saves()).toHaveLength(0);
  });

  it.each([["with the page's focus", true], ["with the page's focus gone", false]])("walked %s", async (_f, focused) => {
    render(<Screen />, { container: page.host });
    page.setFocused(focused);
    await click("open the list");
    expect(ring()).toBe("Not now");
    await move("onMoveRight");
    expect(ring()).toBe("Not now");
    await move("onMoveDown");
    expect(ring()).toBe("Not now");
    await move("onMoveLeft");
    expect(ring()).toBe("Allow");
    await move("onMoveRight");
    expect(ring()).toBe("Not now");
    await move("onMoveUp");
    expect(ring()).toBe("Back");
  });
});

describe("Allow just after the card came", () => {
  /** Steam says the control under the highlight has it, as it does on the Deck a moment after a hand-over. */
  const arrives = () => act(async () => void (page.ring() as PanelNavEl).__nav!.onGamepadFocus?.());
  const pressA = () => act(async () => void (button("Allow") as PanelNavEl).__nav!.onOKButton?.({ detail: {} }));
  beforeEach(() => {
    confirmGap.ms = 500;
  });

  it("does nothing by touch or by A; half a second later one press saves once", async () => {
    await open();
    await arrives();
    await click("Allow");
    await pressA();
    expect(saves()).toHaveLength(0);
    expect(lists()).toBe(0);
    expect(text()).toContain(TITLE);
    expect(toaster.toast).not.toHaveBeenCalled();
    await wait(600);
    /* A tap goes down before it clicks: it is a new press, not the end of the swallowed A. */
    await act(async () => void fireEvent.pointerDown(button("Allow")));
    await click("Allow");
    expect(saves()).toHaveLength(1);
    expect(lists()).toBe(1);
  });

  it("Not now works at once", async () => {
    await open();
    await arrives();
    await click("Not now");
    await cardGone();
    expect(text()).toContain(NONE);
  });

  it("counts from when the highlight reaches Not now, however late that is", async () => {
    await open();
    await wait(1100);
    await arrives();
    await click("Allow");
    expect(saves()).toHaveLength(0);
    await wait(600);
    await click("Allow");
    expect(saves()).toHaveLength(1);
  });

  it("when Steam never says where the highlight is, counts from the last try to hand it over", async () => {
    await open();
    await wait(400);
    await click("Allow");
    expect(saves(), "0.6 s after the card came, and the tries still run").toHaveLength(0);
    await wait(700);
    await click("Allow");
    expect(saves()).toHaveLength(1);
  });
});

describe("a second press within half a second", () => {
  /** A on whatever holds the highlight, as the second press of a quick hand is. */
  const pressRing = () => act(async () => void fireEvent.click(page.ring()!));

  it.each(["Allow", "Not now"])("%s twice: the card takes both, then the highlight goes on and the list is still open", async (name) => {
    await open();
    if (name === "Allow") await move("onMoveLeft");
    /* A clock of the test's own: the two later presses are exactly 0.1 and 0.4 s after the first. */
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    await pressRing();
    for (const gapMs of [100, 300]) {
      await pass(gapMs);
      expect(ring(), `still on the card ${gapMs} ms on`).toBe(name);
      expect(page.host.querySelector("img"), "no picture to attach yet").toBeNull();
      await pressRing();
    }
    await pass(600);
    await pass(50);
    expect(text()).not.toContain(TITLE);
    expect(text()).toContain("Paste clipboard");
    expect(saves()).toHaveLength(name === "Allow" ? 1 : 0);
    expect(lists()).toBe(name === "Allow" ? 1 : 0);
    if (name === "Allow") expect(page.ring()?.querySelector("img")).not.toBeNull();
    else expect(ring()).toBe("Back");
  });
});

describe("the paperclip menu with screenshots off", () => {
  const menuRow = async (locked: boolean) => {
    lock.on = locked;
    setPermissionBridge({
      enabled: false,
      kidsLockActive: locked,
      capabilities: { ...DEFAULT_CAPABILITIES },
      setCapabilities: () => {},
      onBeforeDeckyModal: () => {},
      onCompleteDeckyModalClose: (close) => close(),
    });
    const opened = vi.fn();
    render(<MainTabHarness calls={newMainTabCalls()} overrides={{ mediaLibraryEnabled: false, onOpenScreenshotBrowser: opened, unifiedInputHostRef: { current: null } }} />, {
      container: page.host,
    });
    await click("Attach screenshot to Ask");
    return opened;
  };

  it("opens the list, so the card can be reached; taking a screenshot stays off", async () => {
    const opened = await menuRow(false);
    expect(isGreyedDeckyButton(button("Close menu & take screenshot"))).toBe(true);
    expect(isGreyedDeckyButton(button("Attach recent screenshot"))).toBe(false);
    await click("Attach recent screenshot");
    expect(opened).toHaveBeenCalledTimes(1);
  });

  it("stays greyed under the Kids lock", async () => {
    await menuRow(true);
    expect(isGreyedDeckyButton(button("Attach recent screenshot"))).toBe(true);
  });
});

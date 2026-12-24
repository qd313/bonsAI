/**
 * Title: The chats menu, walked with the panel's page holding the browser's focus and without it
 * Purpose: On the Deck (workshop:test-evidence/plan114-B7E-RW2-RENAME.json), with the page's focus lost, A on the
 *          chat's name opened the menu with the highlight on the first chat and Down did nothing, 8 tries out of 8.
 *          This draws the real name and the real Main tab inside a page in that state (lostFocusPanel.tsx), presses
 *          the D-pad as Steam does, and asks for the same stops with the focus there and gone.
 * Used for: ChatsMenu.tsx, with chatsMenuModel.ts's moves.
 * Solves: In the model, as on the Deck, a plain `focus()` in a page without focus leaves Steam's ring where it was.
 *         Only Steam's own transfer moves it, so a dead press shows here as a ring that stays.
 * Does not: Prove that Steam's transfer scrolls the menu; the model's does not, so the menu's own scroll is what the
 *           long-list walk pins. That walk gives each row its place by hand, because jsdom lays nothing out.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelNavEl, type PanelPage } from "../../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const React = await import("react");
  /* Decky stamps tabindex="0" on what Steam navigates: without it a plain focus() could not land at all. */
  const Focusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Stamped(props, ref) {
    return <stubs.Focusable tabIndex={0} {...props} ref={ref} />;
  });
  return { ...stubs, Focusable: withPanelNav(Focusable), showModal: () => ({ Close: () => undefined }) };
});

import { ChatTitleView } from "./ChatTitleView";
import { resetChatNameNav } from "./chatNameNav";
import { resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";
import { chatRow, MainTabHarness, newMainTabCalls, type MainTabCalls } from "../../../test-harness/chatTitleTestFixtures";

let page: PanelPage;
let calls: MainTabCalls;

const TEN = Array.from({ length: 10 }, (_, i) => chatRow(`c${i + 1}`, `Chat ${i + 1}`));
const ACTIONS = ["New chat", "Rename chat", "Sum up this chat", "Save to Desktop", "Delete chat"];

const menu = () => page.host.querySelector<HTMLElement>(".bonsai-chats-menu");
const nameEl = () => page.host.querySelector<HTMLElement>(".bonsai-chat-title__name") as PanelNavEl;
/** The words of the stop Steam's ring is on. */
const at = () => (page.ring()?.getAttribute("aria-label") ?? "nothing").replace(", open now", "");

function press(dir: "Up" | "Down" | "Left" | "Right"): string {
  let heard = "";
  act(() => {
    heard = page.press(`onMove${dir}` as MoveKey);
  });
  expect(heard, `${dir} is the menu's own move`).toBe("claimed");
  return at();
}

/** A or B on the stop the ring is on, then a moment for the menu's hand-over of the ring. */
async function button(key: "onOKButton" | "onCancelButton") {
  await act(async () => {
    (page.ring() as PanelNavEl).__nav![key]!({ preventDefault: () => undefined });
  });
  await act(async () => new Promise((r) => setTimeout(r, 30)));
}

async function openMenu(startOn = "c1", chats = TEN) {
  setChatTitleTab("main");
  const [bar, body] = [page.doc.createElement("div"), page.doc.createElement("div")];
  page.host.append(bar, body);
  render(<ChatTitleView />, { container: bar });
  render(<MainTabHarness calls={calls} startOn={startOn} overrides={{ chatSlotSummaries: chats }} />, { container: body });
  act(() => page.steamMove(nameEl()));
  await button("onOKButton");
  expect(menu()).not.toBeNull();
}

beforeEach(() => {
  resetChatTitleStore();
  resetChatNameNav();
  calls = newMainTabCalls();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("the chats menu %s", (_label, focused) => {
  beforeEach(() => page.setFocused(focused));

  it("Down meets every chat and then the left buttons, holds at the end, and Up comes back the same way", async () => {
    await openMenu();
    const walk = [at()];
    for (let i = 0; i < 12; i += 1) walk.push(press("Down"));
    const down = [...TEN.map((c) => c.label), "New chat", "Sum up this chat", "Delete chat"];
    expect(walk).toEqual(down);
    expect(press("Down")).toBe("Delete chat");
    const back = [at()];
    for (let i = 0; i < 12; i += 1) back.push(press("Up"));
    expect(back).toEqual([...down].reverse());
  });

  it("Left and Right cross between the two columns of buttons, and every button is met", async () => {
    await openMenu("c10");
    const met = [press("Down"), press("Right"), press("Down"), press("Left"), press("Down")];
    expect(met).toEqual(["New chat", "Rename chat", "Save to Desktop", "Sum up this chat", "Delete chat"]);
    expect(new Set(met)).toEqual(new Set(ACTIONS));
  });

  it("A on another chat opens that one, and the ring is back on the chat's name", async () => {
    await openMenu();
    press("Down");
    press("Down");
    await button("onOKButton");
    expect(calls.selected).toEqual(["c3"]);
    expect(menu()).toBeNull();
    expect(page.ring()).toBe(nameEl());
  });

  it("A on New chat makes one, and the ring is back on the chat's name", async () => {
    await openMenu("c9", TEN.slice(0, 9));
    expect(press("Down")).toBe("New chat");
    await button("onOKButton");
    expect(calls.created).toBe(1);
    expect(menu()).toBeNull();
    expect(page.ring()).toBe(nameEl());
  });

  it("B after a walk closes the menu with the ring back on the chat's name", async () => {
    await openMenu();
    press("Down");
    await button("onCancelButton");
    expect(menu()).toBeNull();
    expect(page.ring()).toBe(nameEl());
  });

  it("Up from the first chat leaves for the chat's name", async () => {
    await openMenu();
    press("Up");
    expect(menu()).toBeNull();
    expect(page.ring()).toBe(nameEl());
  });
});

describe("a menu too short for its rows, with the page's focus gone", () => {
  const SHOWN = 120;
  const ROW = 31;

  /** Lays the stops out one under another in a menu 120 points high; the rows move with its scroll. */
  function layOut() {
    const root = menu()!;
    const box = (top: number, height: number) => ({ top, bottom: top + height, height }) as DOMRect;
    root.getBoundingClientRect = () => box(100, SHOWN);
    const stops = Array.from(root.querySelectorAll<HTMLElement>(".bonsai-chats-menu__chat, .bonsai-chats-menu__action"));
    stops.forEach((el, i) => {
      el.getBoundingClientRect = () => box(100 + i * ROW - root.scrollTop, 27);
    });
  }
  const wholeInView = () => {
    const [m, r] = [menu()!.getBoundingClientRect(), page.ring()!.getBoundingClientRect()];
    return r.top >= m.top && r.bottom <= m.bottom;
  };

  it("scrolls each row the ring reaches into view, going down and coming back up", async () => {
    page.setFocused(false);
    await openMenu();
    layOut();
    for (const dir of ["Down", "Up"] as const) {
      for (let i = 0; i < 12; i += 1) {
        const stop = press(dir);
        expect(wholeInView(), `${stop} is whole on screen`).toBe(true);
      }
    }
    expect(at()).toBe("Chat 1");
  });
});

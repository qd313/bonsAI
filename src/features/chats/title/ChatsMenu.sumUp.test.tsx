/**
 * Title: After "Sum up this chat" the menu stays open and the button says how it goes
 *
 * Purpose: Pins board 25, tab 9, B: a press on Sum up leaves the chats menu open with Steam's ring where it was; the
 *   button reads "Summing up", then "Summing up · 3 s", then "Summed up"; nothing else about the chat moves. The real
 *   name in Decky's bar and the real Main tab are drawn inside a panel page (lostFocusPanel.tsx), once with the page's
 *   focus and once without, as the real panel can be.
 *
 * Used for: ChatsMenu.tsx, sum-up/useMenuSumUpView.ts, chatsMenuStyles.ts.
 *
 * Does not: run a summary (useChatSumUpJob.test.ts does); the job's news is handed in as the chat row's own state.
 */
import { useState } from "react";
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

import { toaster } from "@decky/api";
import { ChatTitleView } from "./ChatTitleView";
import { resetChatNameNav } from "./chatNameNav";
import { getChatTitleState, resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";
import { chatRow, MainTabHarness, newMainTabCalls } from "../../../test-harness/chatTitleTestFixtures";
import { REASON_ALREADY_SUMMED, type ChatSumUpState } from "../sum-up/chatSumUpModel";

const CHATS = Array.from({ length: 3 }, (_, i) => chatRow(`c${i + 1}`, `Chat ${i + 1}`));

let page: PanelPage;
let starts: number;
let job: (news: Partial<ChatSumUpState>) => void;

/** The Main tab with the open chat's sum-up state, which a press and then the test move on. */
function World() {
  const [state, setState] = useState<Partial<ChatSumUpState>>({ canSumUp: true, summingUp: false, summingUpSeconds: null });
  job = (news) => act(() => setState((s) => ({ ...s, ...news })));
  const sumUp = {
    summary: null,
    questionsAfterSummary: 40,
    otherJobRunning: false,
    stopSumUp: () => undefined,
    ...state,
    startSumUp: () => {
      starts += 1;
      setState((s) => ({ ...s, summingUp: true }));
    },
  } as ChatSumUpState;
  return <MainTabHarness calls={newMainTabCalls()} startOn="c1" overrides={{ chatSlotSummaries: CHATS.map((c) => (c.id === "c1" ? { ...c, sumUp } : c)) }} />;
}

const menu = () => page.host.querySelector<HTMLElement>(".bonsai-chats-menu");
const nameEl = () => page.host.querySelector<HTMLElement>(".bonsai-chat-title__name") as PanelNavEl;
const button = () => page.host.querySelector<HTMLElement>(".bonsai-chats-menu__action--sumup") as PanelNavEl;
const words = () => button().textContent;
const at = () => (page.ring()?.getAttribute("aria-label") ?? "nothing").replace(", open now", "");

function press(dir: "Up" | "Down" | "Left" | "Right"): string {
  let heard = "";
  act(() => {
    heard = page.press(`onMove${dir}` as MoveKey);
  });
  expect(heard, `${dir} is the menu's own move`).toBe("claimed");
  return at();
}
async function ok(key: "onOKButton" | "onCancelButton" = "onOKButton") {
  await act(async () => {
    (page.ring() as PanelNavEl).__nav![key]!({ preventDefault: () => undefined });
  });
  await act(async () => new Promise((r) => setTimeout(r, 30)));
}
async function openMenu() {
  act(() => page.steamMove(nameEl()));
  await ok();
  expect(menu()).not.toBeNull();
}
/** Chat 1 (where the ring opens) down to the Sum up button. */
function walkToSumUp() {
  for (let i = 0; i < 4; i += 1) press("Down");
  expect(at()).toBe("Sum up this chat");
}
const done = () => job({ summingUp: false, summingUpSeconds: null, justSummedUp: true, canSumUp: false });

beforeEach(() => {
  resetChatTitleStore();
  resetChatNameNav();
  vi.mocked(toaster.toast).mockClear();
  starts = 0;
  page = mountPanelPage();
  setChatTitleTab("main");
  const [bar, body] = [page.doc.createElement("div"), page.doc.createElement("div")];
  page.host.append(bar, body);
  render(<ChatTitleView />, { container: bar });
  render(<World />, { container: body });
});
afterEach(() => {
  cleanup();
  page.remove();
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("Sum up from the chats menu %s", (_label, focused) => {
  beforeEach(() => page.setFocused(focused));

  it("keeps the menu open with the ring on the button, which says Summing up, the seconds, then Summed up", async () => {
    await openMenu();
    walkToSumUp();
    const stop = button();
    const classes = stop.getAttribute("class");
    await ok();
    expect(starts).toBe(1);
    expect(menu()).not.toBeNull();
    expect(getChatTitleState().menuOpen).toBe(true);
    expect(page.ring()).toBe(stop);
    expect(words()).toBe("Summing up");
    expect(stop.getAttribute("data-sumup")).toBe("working");

    job({ summingUpSeconds: 3 });
    expect(words()).toBe("Summing up · 3 s");
    await ok();
    expect(starts).toBe(1);
    expect(toaster.toast).not.toHaveBeenCalled();

    done();
    expect(words()).toBe("Summed up");
    expect(stop.getAttribute("data-sumup")).toBe("done");
    expect(page.ring()).toBe(stop);
    /* A rewritten class would wipe Steam's own marker off the button (focus-graph rule 8). */
    expect(stop.getAttribute("class")?.replace(/ ?gpfocus/, "")).toBe(classes?.replace(/ ?gpfocus/, ""));
    await ok();
    expect(starts).toBe(1);
    expect(toaster.toast).toHaveBeenLastCalledWith({ title: "Sum up this chat", body: REASON_ALREADY_SUMMED, duration: 3500 });
  });

  it("walks the same stops while it works, and B still goes back to the chat's name", async () => {
    await openMenu();
    walkToSumUp();
    await ok();
    const walk = [at()];
    for (const dir of ["Right", "Left", "Down", "Up", "Up"] as const) walk.push(press(dir));
    expect(walk).toEqual(["Summing up", "Save to Desktop", "Summing up", "Delete chat", "Summing up", "New chat"]);
    await ok("onCancelButton");
    expect(menu()).toBeNull();
    expect(page.ring()).toBe(nameEl());
  });

  it("goes back to Sum up this chat when the summary is stopped or fails", async () => {
    await openMenu();
    walkToSumUp();
    await ok();
    job({ summingUp: false });
    expect(menu()).not.toBeNull();
    expect(words()).toBe("Sum up this chat");
    expect(button().hasAttribute("data-sumup")).toBe(false);
    expect(button().hasAttribute("data-off")).toBe(false);
    expect(page.ring()).toBe(button());
  });

  it("says Summed up to someone who closed the menu and came back while it was still working", async () => {
    await openMenu();
    walkToSumUp();
    await ok();
    await ok("onCancelButton");
    await openMenu();
    expect(words()).toBe("Summing up");
    done();
    expect(words()).toBe("Summed up");
  });
});

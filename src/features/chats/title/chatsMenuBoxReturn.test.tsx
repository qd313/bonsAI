/**
 * Title: After a box opened from the chats menu closes, the ring is on the chat's name
 * Purpose: Pin the fix for what the Deck showed on 2026-10-08: Rename chat, then B in the rename box, and
 *          the ring landed on Decky's back arrow beside the name (one A there closes bonsAI), not on the
 *          name. The test sits where the Deck check looks: Decky's real-shaped title bar (its back arrow,
 *          then bonsAI's title view) and the real Main tab as two trees, the plugin shell's own box-close
 *          path, and Steam's ring modelled so that only Steam's own transfer moves it
 *          (test-harness/steamRing.tsx). When the box closes, Steam puts the ring on the back arrow, as
 *          the Deck measured; the question is where it is once the shell's return has run. Covers Rename,
 *          Delete and Save to Desktop, and a landing on the arrow that comes after the return.
 * Used for: ChatsMenu.tsx, chatNameNav.ts, modalReturnFocusRegistry.ts, useBonsaiPluginShell.ts.
 * Does not: Prove when Steam itself lands the ring as the box closes; only the Deck shows that, so both
 *           orders (before the return, and after it) are tested.
 *           On 2026-12-24 all four ways out of the rename box ended on Quick Access's own heading: closing a box
 *           draws the plugin anew, the name row is a new element drawn only once the chats are read, and the
 *           return looked for the old one and gave up after half a second
 *           (workshop:test-evidence/plan114-B7-RENAME-MEASURE.json). The last blocks draw that rebuild, and pin that
 *           the longer wait never undoes what the person does meanwhile.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

const hoisted = vi.hoisted(() => ({ modals: [] as React.ReactElement[] }));

vi.mock("@decky/ui", async () =>
  (await import("../../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox(
    (el: React.ReactElement) => {
      hoisted.modals.push(el);
    },
    { ring: true },
  ),
);

import { ChatTitleView } from "./ChatTitleView";
import { resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";
import { resetChatNameNav } from "./chatNameNav";
import { resetDeckyTitleParts } from "./deckyTitleParts";
import { MainTabHarness, newMainTabCalls, type MainTabCalls } from "../../../test-harness/chatTitleTestFixtures";
import { pressSteamA, putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";
import { useBonsaiPluginShell } from "../../plugin-shell/useBonsaiPluginShell";
import { buildInitialSessionSnapshot } from "../../plugin-shell/initialSessionSnapshot";
import { clearModalReturnFocus, resetModalReturnFocusRegistry } from "../../../shared/dpad/modalReturnFocusRegistry";
import { ChatSlotRenameModal } from "../slots/ChatSlotRenameModal";
import { ChatSlotDeleteModal } from "../slots/ChatSlotDeleteModal";

let calls: MainTabCalls;
let finishBoxClose: ((close: () => void) => void) | null = null;

/** The real Main tab, handed the plugin shell's own box-close path, as index.tsx hands it. */
function ShellMainTab({ onOpenDesktopNoteSave }: { onOpenDesktopNoteSave?: () => void }) {
  const shell = useBonsaiPluginShell({ getSessionSnapshot: buildInitialSessionSnapshot });
  finishBoxClose = shell.finalizeShowModalAndRestoreActiveTab;
  return (
    <MainTabHarness
      calls={calls}
      overrides={{
        onBeforeNestedDeckyModal: shell.captureSessionBeforeModal,
        onCompleteNestedDeckyModalClose: shell.finalizeShowModalAndRestoreActiveTab,
        canSaveDesktopNote: true,
        onOpenDesktopNoteSave,
      }}
    />
  );
}

/** Decky's title bar as Decky Loader's TitleView draws it: its back arrow, then bonsAI's view. */
function mount(onOpenDesktopNoteSave?: () => void) {
  setChatTitleTab("main");
  const title = render(
    <div data-testid="decky-title">
      <button className="DialogButton" aria-label="Back">
        &larr;
      </button>
      <ChatTitleView />
    </div>,
  );
  const main = render(<ShellMainTab onOpenDesktopNoteSave={onOpenDesktopNoteSave} />);
  const name = title.container.querySelector<HTMLElement>(".bonsai-chat-title__name") as SteamEl;
  const arrow = title.container.querySelector<HTMLElement>("button.DialogButton")!;
  return { name, arrow, main: main.container, title: title.container, unmountMain: main.unmount };
}

const advance = async (ms: number) => {
  await act(async () => {
    vi.advanceTimersByTime(ms);
  });
};

async function pressA(el: SteamEl) {
  await act(async () => {
    pressSteamA(el);
  });
  await advance(700);
}

const action = (main: HTMLElement, id: string) =>
  main.querySelector<HTMLElement>(`.bonsai-chats-menu__action--${id}`) as SteamEl;

/**
 * The box closes and the plugin is drawn anew, as on the Deck: the old Main tab goes (the name row with it), the ring
 * is left on Quick Access's own heading, and the new Main tab draws the name row `nameAfterMs` later, once the chats
 * are read. `meanwhile` runs `atMs` after the close, and the row is read `thenMs` after it is drawn. Returns it.
 */
async function closeAndRebuild(
  screen: ReturnType<typeof mount>,
  close: () => void,
  nameAfterMs: number,
  meanwhile?: { atMs: number; run: () => void },
  thenMs = 3000,
) {
  const heading = document.body.appendChild(document.createElement("button"));
  heading.setAttribute("aria-label", "Quick Access heading");
  await act(async () => close());
  act(() => screen.unmountMain());
  putSteamRingOn(heading);
  if (meanwhile) {
    await advance(meanwhile.atMs);
    act(meanwhile.run);
  }
  await advance(nameAfterMs - (meanwhile?.atMs ?? 0));
  render(<ShellMainTab />);
  await advance(thenMs);
  return screen.title.querySelector<HTMLElement>(".bonsai-chat-title__name") as SteamEl;
}

const where = (name: HTMLElement, arrow: HTMLElement) => {
  const ring = steamRingHolder();
  return ring === name ? "the chat's name" : ring === arrow ? "Decky's back arrow" : (ring?.getAttribute("aria-label") ?? "nothing");
};

beforeEach(() => {
  vi.useFakeTimers();
  resetChatTitleStore();
  resetChatNameNav();
  resetDeckyTitleParts();
  resetModalReturnFocusRegistry();
  clearModalReturnFocus();
  calls = newMainTabCalls();
  hoisted.modals = [];
  finishBoxClose = null;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

/** Opens the chats menu from the name and presses A on one of its actions. */
async function runAction(name: SteamEl, main: HTMLElement, id: string) {
  await pressA(name);
  await pressA(action(main, id));
}

describe("the ring after a box opened from the chats menu closes", () => {
  it("Rename chat, then B in the box: the ring is on the chat's name, not on Decky's back arrow", async () => {
    const { name, arrow, main } = mount();
    await runAction(name, main, "rename");
    const box = hoisted.modals.at(-1)!;
    expect(box.type).toBe(ChatSlotRenameModal);
    putSteamRingOn(null); // the box has the ring
    act(() => (box.props as { onCancel: () => void }).onCancel());
    putSteamRingOn(arrow); // the box closes: Steam lands the ring on the back arrow (Deck, 2026-10-08)
    await advance(1500);
    expect(where(name, arrow)).toBe("the chat's name");
  });

  it("Delete chat, then Cancel: the ring is on the chat's name", async () => {
    const { name, arrow, main } = mount();
    await runAction(name, main, "delete");
    const box = hoisted.modals.at(-1)!;
    expect(box.type).toBe(ChatSlotDeleteModal);
    putSteamRingOn(null);
    act(() => (box.props as { onKeep: () => void }).onKeep());
    putSteamRingOn(arrow);
    await advance(1500);
    expect(where(name, arrow)).toBe("the chat's name");
  });

  it("Save to Desktop, then the save window closes: the ring is on the chat's name", async () => {
    const { name, arrow, main } = mount(() => undefined);
    await runAction(name, main, "save");
    putSteamRingOn(null);
    act(() => finishBoxClose!(() => undefined));
    putSteamRingOn(arrow);
    await advance(1500);
    expect(where(name, arrow)).toBe("the chat's name");
  });

  it("a landing on the back arrow that comes after the return is taken back to the name", async () => {
    const { name, arrow, main } = mount();
    await runAction(name, main, "rename");
    const box = hoisted.modals.at(-1)!;
    putSteamRingOn(null);
    act(() => (box.props as { onCancel: () => void }).onCancel());
    await advance(150); // the shell's return has run: the ring is on the name
    expect(where(name, arrow)).toBe("the chat's name");
    putSteamRingOn(arrow); // Steam's own landing, a moment later
    await advance(400);
    expect(where(name, arrow)).toBe("the chat's name");
  });

  it("a person who walks Left onto the back arrow on purpose, later, is left there", async () => {
    const { name, arrow, main } = mount();
    await runAction(name, main, "rename");
    const box = hoisted.modals.at(-1)!;
    putSteamRingOn(null);
    act(() => (box.props as { onCancel: () => void }).onCancel());
    await advance(3000);
    putSteamRingOn(arrow);
    await advance(2000);
    expect(where(name, arrow)).toBe("Decky's back arrow");
  });
});

describe("the ring after a box closes and the plugin is drawn anew", () => {
  type Box = { onCancel: () => void; onConfirm: (label: string) => void; onKeep: () => void };
  const lastBox = () => hoisted.modals.at(-1)!.props as Box;
  const WAYS: Array<[string, "rename" | "delete", () => void]> = [
    ["Rename chat, B or Cancel", "rename", () => lastBox().onCancel()],
    ["Rename chat, Save", "rename", () => void lastBox().onConfirm("a new name")],
    ["Delete chat, Cancel or B", "delete", () => lastBox().onKeep()],
  ];

  afterEach(() => {
    vi.restoreAllMocks();
    document.querySelector('[aria-label="Quick Access heading"]')?.remove();
  });

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("%s", (_label, focused) => {
    describe.each([
      ["the name drawn again at once", 100],
      ["the chats read a second later", 1000],
    ])("%s", (_when, nameAfterMs) => {
      it.each(WAYS)("%s: the ring is on the chat's name", async (_way, id, close) => {
        vi.spyOn(document, "hasFocus").mockReturnValue(focused);
        const screen = mount();
        await runAction(screen.name, screen.main, id);
        putSteamRingOn(null);
        const name = await closeAndRebuild(screen, close, nameAfterMs);
        expect(name, "the name row is a new element").not.toBe(screen.name);
        expect(where(name, screen.arrow)).toBe("the chat's name");
      });
    });
  });

  it.each([600, 1000, 1500, 2000])("the name drawn %i ms after the close has the ring soon after, not a second later", async (nameAfterMs) => {
    const screen = mount();
    await runAction(screen.name, screen.main, "rename");
    putSteamRingOn(null);
    const name = await closeAndRebuild(screen, () => lastBox().onCancel(), nameAfterMs, undefined, 150);
    expect(where(name, screen.arrow)).toBe("the chat's name");
  });

  it("the delete icon's box, Cancel: the ring is back on the delete icon", async () => {
    const screen = mount();
    const icon = () => screen.title.querySelector<HTMLElement>('[aria-label="Delete chat"]') as SteamEl;
    await pressA(icon());
    putSteamRingOn(null);
    await closeAndRebuild(screen, () => lastBox().onKeep(), 1000);
    expect(steamRingHolder()).toBe(icon());
  });
});

/*
 * The longer wait for the name must never undo what the person does meanwhile: any press that moves ends it. Only a
 * press does: Steam moves the ring by itself for a moment after a box closes.
 */
describe("a press while the chat's name is still being drawn", () => {
  const A = 1;
  const B = 2;
  const RB = 6;
  const DOWN = 10;
  const THUMB_ON_STICK = 19;
  const press = (button: number) =>
    document.dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button } }));

  let box: HTMLElement;
  /** A stop of the plugin's own the ring can be standing on. */
  function stop(): HTMLElement {
    box = document.body.appendChild(document.createElement("div"));
    box.className = "bonsai-scope";
    return box.appendChild(document.createElement("button"));
  }

  afterEach(() => {
    vi.restoreAllMocks();
    box?.remove();
    document.querySelector('[aria-label="Quick Access heading"]')?.remove();
  });

  /** Rename chat, Cancel, the name drawn a second later, and `run` half a second (or `atMs`) after the close. */
  async function renameThen(run: () => void, atMs = 500) {
    const screen = mount();
    await runAction(screen.name, screen.main, "rename");
    putSteamRingOn(null);
    const cancel = (hoisted.modals.at(-1)!.props as { onCancel: () => void }).onCancel;
    const name = await closeAndRebuild(screen, cancel, 1000, { atMs, run });
    return { name, arrow: screen.arrow };
  }

  describe.each([
    ["with the page's focus", true],
    ["with the page's focus gone", false],
  ])("%s", (_label, focused) => {
    beforeEach(() => {
      vi.spyOn(document, "hasFocus").mockReturnValue(focused);
    });

    it.each([
      ["Down", DOWN],
      ["RB", RB],
      ["A", A],
    ])("%s: the ring stays where the press took it", async (_name, button) => {
      let went!: HTMLElement;
      await renameThen(() => {
        went = stop();
        press(button);
        putSteamRingOn(went);
      });
      expect(steamRingHolder()).toBe(went);
    });

    it("the ring on a stop of the plugin, with no press heard: it still arrives on the name", async () => {
      const { name, arrow } = await renameThen(() => putSteamRingOn(stop()));
      expect(where(name, arrow)).toBe("the chat's name");
    });

    it("a thumb resting on a stick is no press: the ring still arrives on the name", async () => {
      const { name, arrow } = await renameThen(() => press(THUMB_ON_STICK));
      expect(where(name, arrow)).toBe("the chat's name");
    });

    it("the closing press still arriving as the box goes: the ring still arrives on the name", async () => {
      const { name, arrow } = await renameThen(() => press(B), 100);
      expect(where(name, arrow)).toBe("the chat's name");
    });
  });
});

/**
 * Title: After the rename box closes, the ring is on the chat's name within half a second
 * Purpose: On the Deck the ring sat on the bonsAI tab heading for 1.8 to 2.1 seconds after the rename box, and a
 *          Down in that time did nothing: the new screen drew the chat's name only once the back end had read the
 *          chats. This builds the real chat list, the real Main tab and Decky's title bar, throws the screen away
 *          as the box closes, and makes that read take as long as it did there. Pins the ring's half second, the
 *          name shown meanwhile, that Down then enters the chat, that Steam's own late landing on the tab heading
 *          is taken back, and that a press of the person's is not.
 * Used for: keptChatList.ts, useChatSlots.ts, modalReturnFocusRegistry.ts.
 * Does not: Prove how long Steam itself takes to build the screen; only the Deck shows that.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

const hoisted = vi.hoisted(() => ({ world: null as null | { showBox: (el: React.ReactElement) => { Close: () => void } } }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  return { ...stubs, Focusable: SteamRingFocusable, showModal: (el: React.ReactElement) => hoisted.world!.showBox(el) };
});
vi.mock("../../settings/settingsPayload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../settings/settingsPayload")>()),
  toBonsaiSettingsPayload: () => ({}),
}));
vi.mock("./chatSlotsApi", async () => (await import("../../../test-harness/fakeChatSlotsStore")).fakeChatSlotsApi);

import { DeckyWorld } from "../../../test-harness/afterBoxHarness";
import { FAKE_CHAT_WAIT, placeFakeChatBehindTheBack, seedFakeChats } from "../../../test-harness/fakeChatSlotsStore";
import { ChatSlotRenameModal } from "./ChatSlotRenameModal";
import { resetChatTitleStore, takeChatFirstStop } from "../title/chatTitleStore";
import { resetChatNameNav } from "../title/chatNameNav";
import { resetDeckyTitleParts } from "../title/deckyTitleParts";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { clearBonsaiSessionSurvival } from "../../plugin-shell/bonsaiSessionSurvival";
import { clearModalReturnFocus, resetModalReturnFocusRegistry } from "../../../shared/dpad/modalReturnFocusRegistry";
import { saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { putSteamRingOn, type SteamEl } from "../../../test-harness/steamRing";

/** How long the back end took to read the chats behind a closing box, as the Deck's readings imply. */
const DECK_READ_MS = 1700;

let world: DeckyWorld;
let heading: HTMLElement;

const advance = async (ms: number) => {
  for (let done = 0; done < ms; done += 10) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
  }
};

/** Name, menu, Rename chat: the box is up, and from here the chats are read as slowly as on the Deck. */
async function openRenameBox() {
  const name = world.q(".bonsai-chat-title__name") as SteamEl;
  putSteamRingOn(name);
  act(() => void name.__nav!.onOKButton!());
  await advance(50);
  const rename = document.querySelector<HTMLElement>(".bonsai-chats-menu__action--rename") as SteamEl;
  act(() => void rename.__nav!.onOKButton!());
  await advance(50);
  expect(world.box.type).toBe(ChatSlotRenameModal);
  putSteamRingOn(null);
}

const box = () => world.box.props as { onCancel: () => void; onConfirm: (label: string) => Promise<void> };

/** The box closes, and Steam leaves the ring on the tab heading. */
async function closeBox() {
  FAKE_CHAT_WAIT.list = DECK_READ_MS;
  act(() => box().onCancel());
  putSteamRingOn(heading);
}

beforeEach(async () => {
  vi.useFakeTimers();
  window.localStorage.clear();
  resetChatTitleStore();
  resetChatNameNav();
  resetDeckyTitleParts();
  resetNavFocusRegistry();
  resetModalReturnFocusRegistry();
  clearModalReturnFocus();
  clearBonsaiSessionSurvival();
  seedFakeChats(["first", "second", "third"]);
  saveActiveChatSlotId("chat-second");
  world = new DeckyWorld("as the box closes");
  hoisted.world = world;
  heading = document.body.appendChild(document.createElement("button"));
  heading.setAttribute("aria-label", "bonsAI tab");
  await advance(300);
});
afterEach(() => {
  FAKE_CHAT_WAIT.list = 5;
  world.dispose();
  heading.remove();
  hoisted.world = null;
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("the rename box closes, %s", (_label, focused) => {
  beforeEach(() => {
    vi.spyOn(document, "hasFocus").mockReturnValue(focused);
  });

  it("B or Cancel: half a second later the ring is on the chat's name, and Down enters the chat", async () => {
    await openRenameBox();
    await closeBox();
    await advance(500);
    expect(world.builds, "the screen was built anew").toBe(2);
    expect(world.nameShown()).toContain("second, chat 2 of 3");
    expect(world.ringIs()).toBe("the chat's name");
    let moved = false;
    act(() => {
      moved = takeChatFirstStop();
    });
    expect(moved).toBe(true);
    expect(world.ringIs()).not.toBe("the chat's name");
  });

  it("Save: the new name is the one drawn at once, with the ring on it", async () => {
    await openRenameBox();
    FAKE_CHAT_WAIT.list = DECK_READ_MS;
    act(() => void box().onConfirm("a better name"));
    /* The box stays up until the rename is saved and the chats are read. */
    for (let ms = 0; world.builds < 2 && ms < 3000; ms += 10) await advance(10);
    expect(world.builds).toBe(2);
    putSteamRingOn(heading);
    await advance(500);
    expect(world.nameShown()).toContain("a better name, chat 2 of 3");
    expect(world.ringIs()).toBe("the chat's name");
  });

  it("Steam puts the ring on the tab heading again after it had arrived: it comes back to the name", async () => {
    await openRenameBox();
    await closeBox();
    await advance(300);
    expect(world.ringIs()).toBe("the chat's name");
    putSteamRingOn(heading);
    await advance(200);
    expect(world.ringIs()).toBe("the chat's name");
  });

  it("a press takes the ring away after it had arrived: it stays where the press took it", async () => {
    await openRenameBox();
    await closeBox();
    await advance(300);
    expect(world.ringIs()).toBe("the chat's name");
    document.dispatchEvent(new CustomEvent("vgp_onbuttondown", { detail: { button: 9 } }));
    putSteamRingOn(heading);
    await advance(3000);
    expect(world.ringIs()).toBe("bonsAI tab");
  });
});

describe("the list kept behind the box", () => {
  it("is only a start: what the back end reads wins", async () => {
    await openRenameBox();
    placeFakeChatBehindTheBack("made elsewhere");
    await closeBox();
    await advance(500);
    expect(world.nameShown()).toContain("second, chat 2 of 3");
    await advance(DECK_READ_MS + 200);
    expect(world.nameShown()).toContain("second, chat 3 of 4");
  });
});

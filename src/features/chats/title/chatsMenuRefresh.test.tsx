/**
 * Title: The chats menu and the chat counter are right after a chat is added or removed behind the plugin's back
 * Purpose: Pin what the Deck check looks at (plan 109 lane CH1, part 1), with the real plugin screen, the real
 *          Main tab and the real name row in Decky's bar (afterBoxHarness.tsx), and a stand-in back end whose
 *          chats a script can change while the plugin stands: 1. a chat placed by script shows in the menu the
 *          next time the menu opens, with no reload, and the counter counts it; 2. after a chat is removed
 *          behind the plugin's back, the counter is right the next time the menu opens. Without the re-read on
 *          opening, both fail: the screen keeps the list it read at start-up.
 * Used for: chatTitleStore.ts (setChatsMenuOpen, registerChatListRefresh), useChatSlots.ts.
 * Does not: Prove the real back end's own disk read (the back end reads the chat files fresh on every call).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  return { ...stubs, Focusable: SteamRingFocusable };
});
vi.mock("../../settings/settingsPayload", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../settings/settingsPayload")>()),
  toBonsaiSettingsPayload: () => ({}),
}));
vi.mock("../slots/chatSlotsApi", async () => (await import("../../../test-harness/fakeChatSlotsStore")).fakeChatSlotsApi);

import { DeckyWorld } from "../../../test-harness/afterBoxHarness";
import {
  placeFakeChatBehindTheBack,
  removeFakeChatBehindTheBack,
  seedFakeChats,
} from "../../../test-harness/fakeChatSlotsStore";
import type { SteamEl } from "../../../test-harness/steamRing";
import { clearBonsaiSessionSurvival } from "../../plugin-shell/bonsaiSessionSurvival";
import { saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { resetChatNameNav } from "./chatNameNav";
import { resetChatRowActions } from "./chatRowActions";
import { resetChatRowIconNav } from "./chatRowIconNav";
import { resetChatTitleStore } from "./chatTitleStore";
import { resetDeckyTitleParts } from "./deckyTitleParts";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { clearModalReturnFocus, resetModalReturnFocusRegistry } from "../../../shared/dpad/modalReturnFocusRegistry";

let world: DeckyWorld | null = null;

const advance = async (ms: number) => {
  for (let done = 0; done < ms; done += 10) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
  }
};

/** A on the chat's name in Decky's bar: opens the chats menu, or closes it when it is open. */
function pressName(w: DeckyWorld) {
  act(() => {
    (w.q(".bonsai-chat-title__name") as SteamEl).__nav!.onOKButton?.();
  });
}

const menuChats = (w: DeckyWorld): string[] =>
  Array.from(w.screen.querySelectorAll(".bonsai-chats-menu__label")).map((el) => el.textContent ?? "");

async function openWorld(labels: string[], open: string): Promise<DeckyWorld> {
  seedFakeChats(labels);
  saveActiveChatSlotId(`chat-${open}`);
  world = new DeckyWorld("as the box opens");
  await advance(300);
  return world;
}

beforeEach(() => {
  vi.useFakeTimers();
  window.localStorage.clear();
  resetChatTitleStore();
  resetChatNameNav();
  resetChatRowIconNav();
  resetChatRowActions();
  resetDeckyTitleParts();
  resetNavFocusRegistry();
  resetModalReturnFocusRegistry();
  clearModalReturnFocus();
  clearBonsaiSessionSurvival();
});
afterEach(() => {
  world?.dispose();
  world = null;
  vi.useRealTimers();
});

describe("the chats menu re-reads the saved chats each time it opens", () => {
  it("a chat placed by script shows in the menu the next time it opens, and the counter counts it", async () => {
    const w = await openWorld(["one", "two", "three"], "one");
    expect(w.nameShown()).toContain("one, chat 1 of 3");

    placeFakeChatBehindTheBack("placed");
    /* Nothing has opened the menu yet: the screen still has the list it read at start-up. */
    expect(w.nameShown()).toContain("one, chat 1 of 3");

    pressName(w);
    await advance(100);
    expect(menuChats(w)).toEqual(["placed", "one", "two", "three"]);
    expect(w.nameShown()).toContain("one, chat 2 of 4");
  });

  it("after a chat is removed behind the plugin's back, the counter is right the next time the menu opens", async () => {
    const w = await openWorld(["one", "two", "three", "four"], "two");
    expect(w.nameShown()).toContain("two, chat 2 of 4");

    removeFakeChatBehindTheBack("chat-one");
    expect(w.nameShown()).toContain("two, chat 2 of 4");

    pressName(w);
    await advance(100);
    expect(menuChats(w)).toEqual(["two", "three", "four"]);
    expect(w.nameShown()).toContain("two, chat 1 of 3");
  });

  it("closing the menu and opening it again re-reads once more", async () => {
    const w = await openWorld(["one", "two"], "one");
    pressName(w);
    await advance(100);
    pressName(w);
    await advance(100);
    expect(menuChats(w)).toEqual([]);

    placeFakeChatBehindTheBack("later");
    pressName(w);
    await advance(100);
    expect(menuChats(w)).toEqual(["later", "one", "two"]);
  });
});

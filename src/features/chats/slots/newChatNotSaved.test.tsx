/**
 * Title: New chat saves nothing until something is asked in it
 * Purpose: Pin what the Deck check looks at (plan 118, seen 2026-12-27): the + by the chat's name reads "New chat,
 *          not saved yet", so it must take none of the ten places and stand in no list. The real Main tab, chat
 *          list hook and title row are built as index.tsx builds them (test-harness/afterBoxHarness.tsx), with
 *          the pretend chat store. Run with the panel's page holding the browser's focus and without it.
 * Used for: useChatSlots.ts (`openNewChat`).
 * Does not: Ask a question (useChatSlots.test.ts covers the first question making the chat), or prove where
 *           Steam puts the ring (only the Deck shows that).
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "@testing-library/react";

const hoisted = vi.hoisted(() => ({
  world: null as null | { showBox: (el: React.ReactElement) => { Close: () => void } },
}));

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
import { fakeChatIds, seedFakeChats } from "../../../test-harness/fakeChatSlotsStore";
import { resetChatTitleStore } from "../title/chatTitleStore";
import { resetChatNameNav } from "../title/chatNameNav";
import { resetChatRowIconNav } from "../title/chatRowIconNav";
import { resetChatRowActions } from "../title/chatRowActions";
import { resetDeckyTitleParts } from "../title/deckyTitleParts";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { clearBonsaiSessionSurvival } from "../../plugin-shell/bonsaiSessionSurvival";
import { clearModalReturnFocus, resetModalReturnFocusRegistry } from "../../../shared/dpad/modalReturnFocusRegistry";
import { loadActiveChatSlotId, saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { pressSteamA, putSteamRingOn, type SteamEl } from "../../../test-harness/steamRing";

let world: DeckyWorld | null = null;

const advance = async (ms: number) => {
  for (let done = 0; done < ms; done += 10) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10);
    });
  }
};

async function openWorld(): Promise<DeckyWorld> {
  world = new DeckyWorld("as the box closes");
  hoisted.world = world;
  await advance(300);
  return world;
}

/** A on an element of the name row, the ring put on it first. */
async function press(w: DeckyWorld, sel: string): Promise<void> {
  const el = w.q(sel) as SteamEl;
  putSteamRingOn(el);
  act(() => {
    pressSteamA(el);
  });
  await advance(300);
}

/** The names of the chats the chats menu lists, menu opened from the chat's name. */
async function menuRows(w: DeckyWorld): Promise<string[]> {
  await press(w, ".bonsai-chat-title__name");
  return Array.from(w.screen.ownerDocument.querySelectorAll<HTMLElement>(".bonsai-chats-menu__chat")).map(
    (row) => (row.getAttribute("aria-label") ?? "").split(",")[0]!,
  );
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
  hoisted.world = null;
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe.each([
  ["holds", true],
  ["has lost", false],
])("the + by the chat's name, the panel's page %s the browser's focus", (_name, focused) => {
  beforeEach(() => {
    vi.spyOn(document, "hasFocus").mockReturnValue(focused);
    seedFakeChats(["one", "two", "three"]);
    saveActiveChatSlotId("chat-one");
  });

  it("makes no chat: the name says New chat, not saved yet, and the three saved chats are all there are", async () => {
    const w = await openWorld();
    await press(w, ".bonsai-chat-title__icon--new");

    expect(fakeChatIds()).toEqual(["chat-one", "chat-two", "chat-three"]);
    expect(w.nameShown()).toContain("New chat, not saved yet");
    expect(w.threadShown()).toBe("");
    expect(w.ringIs()).toBe("the + icon");
    /* Nothing is saved, so there is nothing to delete either: the delete icon is greyed. */
    expect(w.q(".bonsai-chat-title__icon--delete").getAttribute("data-off")).toBe("true");
    expect(await menuRows(w)).toEqual(["one", "two", "three"]);
  });

  it("pressed again, and left for the panel to be opened again: still no chat, still the new one", async () => {
    const w = await openWorld();
    await press(w, ".bonsai-chat-title__icon--new");
    await press(w, ".bonsai-chat-title__icon--new");
    w.dispose();
    resetChatTitleStore();

    const again = await openWorld();

    expect(fakeChatIds()).toEqual(["chat-one", "chat-two", "chat-three"]);
    expect(loadActiveChatSlotId()).toBeNull();
    expect(again.nameShown()).toContain("New chat, not saved yet");
    expect(again.threadShown()).toBe("");
  });
});

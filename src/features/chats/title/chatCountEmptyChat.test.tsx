/**
 * Title: An empty chat is never counted (plan 109 lane CH1, part 2; board 8 tab 3, card A)
 * Purpose: Pin what the Deck check looks at, on the words under the chat's name in Decky's bar, drawn by the
 *          real name row from the real Main tab and the real chat list hook:
 *          1. a chat with no question in it is not in the count, so another chat reads "chat 1 of 3" and not
 *             "chat 2 of 4", and the empty chat itself reads "not saved yet" whatever it is called (a chat
 *             named after a game as well as "New chat");
 *          2. a chat whose first answer is still being written has no saved question in the list yet, but
 *             keeps counting, so the number never jumps.
 *          Without the fix, test 1 reads "chat 2 of 4" and "chat 1 of 4"; test 2 stays green on purpose (it
 *          guards the fix against a count that drops the chat being answered).
 * Used for: useChatTitlePublisher.ts, ChatTitleView.tsx.
 * Does not: Prove the real back end's turn count (the back end sends `turn_count` on every row).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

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

import { MainTab } from "../../main-tab/MainTab";
import { DeckyWorld } from "../../../test-harness/afterBoxHarness";
import { baseMainTabProps } from "../../../test-harness/chatTitleTestFixtures";
import { seedFakeChats } from "../../../test-harness/fakeChatSlotsStore";
import { clearBonsaiSessionSurvival } from "../../plugin-shell/bonsaiSessionSurvival";
import { saveActiveChatSlotId } from "../../plugin-shell/pluginStorage";
import { resetChatNameNav } from "./chatNameNav";
import { resetChatRowActions } from "./chatRowActions";
import { resetChatRowIconNav } from "./chatRowIconNav";
import { ChatTitleView } from "./ChatTitleView";
import { resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";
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
  cleanup();
  vi.useRealTimers();
});

describe("an empty chat is never counted", () => {
  it("the count and the place number skip a chat with no question; it reads 'not saved yet', named after a game too", async () => {
    /* "Empty ..." chats are empty in the stand-in back end; this one is named after a game. */
    seedFakeChats(["Empty Hollow Knight", "one", "two", "three"]);
    saveActiveChatSlotId("chat-one");
    world = new DeckyWorld("as the box opens");
    await advance(300);
    expect(world.nameShown()).toContain("one, chat 1 of 3");

    /* The empty chat open: no number at all. */
    saveActiveChatSlotId("chat-empty-hollow-knight");
    world.dispose();
    seedFakeChats(["Empty Hollow Knight", "one", "two", "three"]);
    world = new DeckyWorld("as the box opens");
    await advance(300);
    expect(world.nameShown()).toContain("Empty Hollow Knight, not saved yet");
  });

  it("a chat whose first answer is still being written keeps counting", () => {
    setChatTitleTab("main");
    const rows = [
      { id: "n", label: "New chat", created_at: 0, updated_at: 3, turn_count: 0 },
      { id: "x", label: "Boss help", created_at: 0, updated_at: 2, turn_count: 4 },
      { id: "y", label: "Battery life", created_at: 0, updated_at: 1, turn_count: 4 },
    ];
    const title = render(<ChatTitleView />);
    render(
      <MainTab
        {...baseMainTabProps()}
        chatSlotSummaries={rows}
        activeChatSlotId="n"
        isAsking
        askThreadDisplayQuestion="How do I beat the second boss?"
      />,
    );
    expect(title.container.querySelector(".bonsai-chat-title__count")?.textContent).toBe("chat 1 of 3");
  });
});

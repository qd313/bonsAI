/**
 * Title: The Main tab tells Decky's bar which chat is open
 * Purpose: Pin what the chat's name in Decky's bar says for each state of the chat list (plan 84 step
 *          5): the open chat's name and "chat n of m" in the saved-chats row's own order, "New chat"
 *          and "not saved yet" for the new-chat spot or a chat nobody has asked anything in, and the
 *          unread and still-writing marks. The last test mounts the real Main tab and the real title
 *          view as two separate React roots, as Decky does, and reads the words on the name row.
 * Used for: useChatTitlePublisher.ts, MainTab.tsx, ChatTitleView.tsx.
 * Does not: Switch chats (useChatTriggerSwitch.test.tsx and the menu's tests do).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render } from "@testing-library/react";

vi.mock("@decky/ui", async () => import("../../../test-harness/fakeDeckyUi"));

import { MainTab } from "../../main-tab/MainTab";
import { ChatTitleView, chatCountLine } from "./ChatTitleView";
import { baseMainTabProps, chatRow as row, FIVE_CHATS as FIVE } from "../../../test-harness/chatTitleTestFixtures";
import { getChatTitleState, resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";
import { buildChatTitleChat, type ChatTitleSource } from "./useChatTitlePublisher";

/** A saved chat that holds a question, as the back end's list says it. */
const asked = <T extends object>(r: T) => ({ ...r, turn_count: 4 });

function source(over: Partial<ChatTitleSource> = {}): ChatTitleSource {
  return {
    summaries: FIVE,
    activeSlotId: "b",
    atCreate: false,
    generatingSlotId: null,
    unreadSlotIds: new Set(),
    answerInFlight: false,
    transcriptEmpty: false,
    ...over,
  };
}

beforeEach(() => {
  resetChatTitleStore();
});
afterEach(() => {
  cleanup();
});

describe("what the name row says", () => {
  it("names the open chat and its place, newest first: the second of five", () => {
    const c = buildChatTitleChat(source())!;
    expect(c).toMatchObject({ name: "Boss help", place: 2, count: 5, unsaved: false });
  });

  it("the new-chat spot reads New chat, not saved yet", () => {
    expect(buildChatTitleChat(source({ atCreate: true }))).toMatchObject({ name: "New chat", place: 0, unsaved: true });
  });

  it("no chat open at all (a fresh install) is the new-chat spot too", () => {
    expect(buildChatTitleChat(source({ activeSlotId: null, summaries: [] }))).toMatchObject({
      name: "New chat",
      place: 0,
      count: 0,
      unsaved: true,
    });
  });

  it("a chat made with New chat and nothing asked yet is not saved yet; once asked, it is chat n of m", () => {
    const list = [{ ...row("n", "New chat"), turn_count: 0 }, ...FIVE.map(asked)];
    expect(buildChatTitleChat(source({ summaries: list, activeSlotId: "n", transcriptEmpty: true }))).toMatchObject({
      name: "New chat",
      place: 1,
      unsaved: true,
    });
    expect(buildChatTitleChat(source({ summaries: list, activeSlotId: "n", transcriptEmpty: false }))!.unsaved).toBe(false);
  });

  it("an empty chat is never counted: the count and the place number skip it", () => {
    const list = [{ ...row("n", "Hollow Knight"), turn_count: 0 }, ...FIVE.map(asked)];
    /* Another chat open: the empty one in front does not push it from chat 2 of 5 to chat 3 of 6. */
    expect(buildChatTitleChat(source({ summaries: list, activeSlotId: "b" }))).toMatchObject({ place: 3, savedPlace: 2, count: 5 });
    expect(chatCountLine(buildChatTitleChat(source({ summaries: list, activeSlotId: "b" }))!)).toBe("chat 2 of 5");
  });

  it("any open chat with no question reads 'not saved yet', named after a game or renamed by hand too", () => {
    for (const label of ["Hollow Knight", "Raid night"]) {
      const list = [{ ...row("n", label), turn_count: 0 }, ...FIVE.map(asked)];
      const c = buildChatTitleChat(source({ summaries: list, activeSlotId: "n", transcriptEmpty: true }))!;
      expect(c).toMatchObject({ unsaved: true, savedPlace: 0, count: 5 });
      expect(chatCountLine(c)).toBe("not saved yet");
    }
  });

  it("a chat whose first answer is still being written keeps counting, so the number never jumps", () => {
    const list = [{ ...row("n", "New chat"), turn_count: 0 }, { ...row("g", "Other"), turn_count: 0 }, ...FIVE.map(asked)];
    /* Open: the question is on screen, the list has not heard of it yet. */
    const open = buildChatTitleChat(source({ summaries: list, activeSlotId: "n", transcriptEmpty: false, answerInFlight: true }))!;
    expect(open).toMatchObject({ unsaved: false, savedPlace: 1, count: 6 });
    expect(chatCountLine(open)).toBe("chat 1 of 6");
    /* Another chat open, this one still being written into: still counted. */
    const away = buildChatTitleChat(source({ summaries: list, activeSlotId: "b", generatingSlotId: "g" }))!;
    expect(away).toMatchObject({ savedPlace: 3, count: 6 });
  });

  it("a new chat whose answer just finished, unread, before the list is re-read, keeps the same count", () => {
    const list = [{ ...row("n", "New chat"), turn_count: 0 }, ...FIVE.map(asked)];
    /* On chat "b": while the answer is written (marked writing), then the instant it ends (marked unread, list stale). */
    const writing = buildChatTitleChat(source({ summaries: list, activeSlotId: "b", generatingSlotId: "n" }))!;
    const finished = buildChatTitleChat(source({ summaries: list, activeSlotId: "b", unreadSlotIds: new Set(["n"]) }))!;
    expect(chatCountLine(writing)).toBe("chat 3 of 6");
    expect(chatCountLine(finished)).toBe("chat 3 of 6");
  });

  it("waits for the list rather than calling a saved chat New chat while the list loads", () => {
    expect(buildChatTitleChat(source({ summaries: [], activeSlotId: "b" }))).toBeNull();
  });

  it("marks unread and still-writing chats, still writing winning, and the current one", () => {
    const c = buildChatTitleChat(source({ generatingSlotId: "c", unreadSlotIds: new Set(["c", "d"]) }))!;
    const marks = Object.fromEntries(c.chats.map((r) => [r.id, `${r.current ? "current " : ""}${r.writing ? "writing" : ""}${r.unread ? "unread" : ""}`.trim()]));
    expect(marks).toEqual({ a: "", b: "current", c: "writing", d: "unread", e: "" });
  });
});

describe("the real Main tab and the real title view, in two separate trees", () => {
  it("Decky's bar shows the open chat's name and 'chat 3 of 5' while the Main tab is drawn", () => {
    setChatTitleTab("main");
    const title = render(<ChatTitleView />);
    const main = render(<MainTab {...baseMainTabProps()} activeChatSlotId="c" />);
    expect(title.container.querySelector(".bonsai-chat-title__words")?.textContent).toBe("Battery life");
    expect(title.container.querySelector(".bonsai-chat-title__count")?.textContent).toBe("chat 3 of 5");
    main.unmount();
    expect(getChatTitleState().chat).toBeNull();
    expect(title.container.querySelector(".bonsai-chat-title__wordmark")).not.toBeNull();
  });
});

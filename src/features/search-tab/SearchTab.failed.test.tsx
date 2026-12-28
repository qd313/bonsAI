/**
 * Title: When the Search tab cannot read, it says what was not searched
 * Purpose: A read of the chats, the notes or the knowledge base that fails puts a line where the results
 *          would be, the real error under it (no folder path, the whole text in the log) and "Try again".
 *          The settings are still found, the typed word stays, the ring stays put when the line comes and
 *          goes to the first result when a second try works, and a late answer changes nothing.
 * Used for: SearchTab.tsx, SearchFailed.tsx, searchLines.ts (mock-up board 28, tab 3, way B).
 * Does not: Walk the tab under Steam's scroll (SearchTab.walk.test.tsx) or touch a real back end.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => (await import("./searchTabTestKit")).deckyUiForSearch());

import { SearchTab } from "./SearchTab";
import { notLoadedLine, notSearchedLine, shownError } from "./searchLines";
import { resetSearchSaved } from "./searchTabStore";
import { CHATS, GAME_NOTES, NOTES, pressOn, ringLabel, ringStop } from "./searchTabTestKit";
import { putSteamRingOn, type SteamEl } from "../../test-harness/steamRing";

const NO_PACKS = { aliasSynonym: [], expansion: [] };
const CHATS_GONE = "RPC timeout after 15000ms: list_chat_slot_questions";
const NOTES_GONE = "RPC timeout after 15000ms: list_user_notes";
const LIBRARY_GONE = "DatabaseError: database disk image is malformed";

const tab = () => <SearchTab active isAsking={false} intentPackIndex={NO_PACKS} onSettingClick={vi.fn()} />;

const type = (word: string) => fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value: word } });
const countLine = (el: HTMLElement) => el.querySelector(".bonsai-search__count-text")?.textContent;
const realError = (el: HTMLElement) => el.querySelector(".bonsai-real-error")?.textContent;
const badLine = (el: HTMLElement) => el.querySelector(".bonsai-search__bad")?.textContent;

async function settle() {
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

function press(el: Element, key: "onMoveDown" | "onMoveUp" | "onOKButton") {
  act(() => {
    pressOn(el as SteamEl, key);
  });
}

function chatsAndNotesFail() {
  api.listChatSlotQuestions.mockRejectedValue(new Error(CHATS_GONE));
  api.listUserNotes.mockRejectedValue(new Error(NOTES_GONE));
}
const everythingFails = () => {
  chatsAndNotesFail();
  api.searchRagCorpusNotes.mockRejectedValue(new Error(LIBRARY_GONE));
};

beforeEach(() => {
  resetSearchSaved();
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.saveUserNote.mockReset();
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("no word yet", () => {
  it("says the chats and notes did not load, with the real error and Try again, and nothing about having no notes", async () => {
    chatsAndNotesFail();
    const { container } = render(tab());
    await settle();
    expect(badLine(container)).toBe("Your chats and notes did not load.");
    expect(realError(container)).toBe(CHATS_GONE);
    expect(screen.getByLabelText("Try again").textContent).toBe("Try again");
    expect(container.textContent).not.toContain("You have not kept any notes yet.");
    expect(container.textContent).not.toContain("Your notes");
    expect(container.textContent).toContain("One box for your chats");
  });

  it("writes every failed read to the log in full", async () => {
    chatsAndNotesFail();
    render(tab());
    await settle();
    const logged = vi.mocked(console.error).mock.calls.map((c) => c.join(" ")).join("\n");
    expect(logged).toContain(CHATS_GONE);
    expect(logged).toContain(NOTES_GONE);
  });

  it("names only the list that did not come, and still shows the other", async () => {
    api.listChatSlotQuestions.mockRejectedValue(new Error(CHATS_GONE));
    const { container } = render(tab());
    await settle();
    expect(badLine(container)).toBe("Your chats did not load.");
    expect(screen.getByLabelText(/Steel Soul/)).toBeTruthy();
  });

  it("puts the ring on the first note when Try again works", async () => {
    chatsAndNotesFail();
    const { container } = render(tab());
    await settle();
    api.listChatSlotQuestions.mockResolvedValue(CHATS);
    api.listUserNotes.mockResolvedValue(NOTES);
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    press(screen.getByLabelText("Try again"), "onOKButton");
    await waitFor(() => expect(ringStop()).toBe(screen.getByLabelText(/Steel Soul/)));
    expect(badLine(container)).toBeUndefined();
  });

  it("says it is loading again after Try again, with the ring on a stop that is still there", async () => {
    chatsAndNotesFail();
    const { container } = render(tab());
    await settle();
    api.listChatSlotQuestions.mockImplementation(() => new Promise(() => {}));
    api.listUserNotes.mockImplementation(() => new Promise(() => {}));
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    press(screen.getByLabelText("Try again"), "onOKButton");
    await settle();
    expect(container.textContent).toContain("Loading your chats and notes…");
    expect(container.querySelector(".bonsai-real-error")).toBeNull();
    expect(ringLabel()).toBe("All games");
  });
});

describe("a word typed", () => {
  it("says the search did not work when nothing could be searched, and keeps the word", async () => {
    everythingFails();
    const { container } = render(tab());
    type("qzqz");
    await waitFor(() => expect(countLine(container)).toBe("The search did not work."));
    expect(realError(container)).toBe(CHATS_GONE);
    expect(screen.getByLabelText("Try again")).toBeTruthy();
    expect(screen.getByLabelText("Clear the search")).toBeTruthy();
    expect((screen.getByLabelText("Search for a word") as HTMLInputElement).value).toBe("qzqz");
    expect(container.textContent).not.toContain("Nothing has");
  });

  it("keeps the settings it found and says what was not searched", async () => {
    chatsAndNotesFail();
    api.searchRagCorpusNotes.mockResolvedValue({ installed: false, notes: [], reason: "" });
    const { container } = render(tab());
    type("screenshot");
    await waitFor(() => expect(countLine(container)).toBe("Your chats and notes were not searched."));
    expect(container.querySelector('[data-bonsai-search-group="bonsai"]')).not.toBeNull();
    expect(container.querySelector('[data-bonsai-search-group="chats"]')).toBeNull();
  });

  it("names the knowledge base when only it could not be searched", async () => {
    api.searchRagCorpusNotes.mockRejectedValue(new Error(LIBRARY_GONE));
    const { container } = render(tab());
    await screen.findByLabelText("Hollow Knight");
    type("qzqz");
    await waitFor(() => expect(countLine(container)).toBe("The knowledge base was not searched."));
    expect(realError(container)).toBe(LIBRARY_GONE);
  });

  it("goes to the first result when Try again works", async () => {
    everythingFails();
    const { container } = render(tab());
    type("mantis");
    await waitFor(() => expect(screen.getByLabelText("Try again")).toBeTruthy());
    api.listChatSlotQuestions.mockResolvedValue(CHATS);
    api.listUserNotes.mockResolvedValue(NOTES);
    api.searchRagCorpusNotes.mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    press(screen.getByLabelText("Try again"), "onOKButton");
    expect(ringLabel()).toBe("Clear the search");
    await waitFor(() => expect(countLine(container)).toBe("8 matches for “mantis”"));
    await waitFor(() => expect(ringStop()).toBe(container.querySelector(".bonsai-search__hit")));
  });

  it("puts the ring back on Try again when the second try fails too", async () => {
    everythingFails();
    render(tab());
    type("mantis");
    await waitFor(() => expect(screen.getByLabelText("Try again")).toBeTruthy());
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    press(screen.getByLabelText("Try again"), "onOKButton");
    await waitFor(() => expect(ringStop()).toBe(screen.getByLabelText("Try again")));
  });

  it("leaves the ring alone when the person moved it while the second try ran", async () => {
    everythingFails();
    render(tab());
    type("mantis");
    await waitFor(() => expect(screen.getByLabelText("Try again")).toBeTruthy());
    let answer: (chats: unknown) => void = () => {};
    api.listChatSlotQuestions.mockImplementation(() => new Promise((resolve) => (answer = resolve)));
    api.listUserNotes.mockResolvedValue(NOTES);
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    press(screen.getByLabelText("Try again"), "onOKButton");
    press(ringStop()!, "onMoveUp");
    const held = ringStop();
    await act(async () => answer(CHATS));
    await settle();
    expect(ringStop()).toBe(held);
  });

  it("has Try again one step below Clear, and Up goes back", async () => {
    everythingFails();
    render(tab());
    type("mantis");
    await waitFor(() => expect(screen.getByLabelText("Try again")).toBeTruthy());
    const clear = screen.getByLabelText("Clear the search");
    act(() => putSteamRingOn(clear));
    press(clear, "onMoveDown");
    expect(ringLabel()).toBe("Try again");
    press(ringStop()!, "onMoveUp");
    expect(ringLabel()).toBe("Clear the search");
  });

  it("leaves the ring where it is when the line comes", async () => {
    let fail: (e: Error) => void = () => {};
    api.searchRagCorpusNotes.mockImplementation(() => new Promise((_resolve, reject) => (fail = reject)));
    const { container } = render(tab());
    await screen.findByLabelText("Hollow Knight");
    type("greenpath");
    const clear = screen.getByLabelText("Clear the search");
    act(() => putSteamRingOn(clear));
    await waitFor(() => expect(api.searchRagCorpusNotes).toHaveBeenCalled());
    await act(async () => fail(new Error(LIBRARY_GONE)));
    await settle();
    expect(countLine(container)).toBe("The knowledge base was not searched.");
    expect(ringStop()).toBe(clear);
  });

  it("ignores the old word's failure that arrives after a new word", async () => {
    let failOld: (e: Error) => void = () => {};
    api.searchRagCorpusNotes.mockImplementationOnce(() => new Promise((_resolve, reject) => (failOld = reject)));
    const { container } = render(tab());
    await screen.findByLabelText("Hollow Knight");
    type("greenpath");
    await waitFor(() => expect(api.searchRagCorpusNotes).toHaveBeenCalledTimes(1));
    type("mantis");
    await waitFor(() => expect(countLine(container)).toBe("8 matches for “mantis”"));
    await act(async () => failOld(new Error(LIBRARY_GONE)));
    await settle();
    expect(countLine(container)).toBe("8 matches for “mantis”");
    expect(screen.queryByLabelText("Try again")).toBeNull();
  });

  it("leaves no error behind when the tab is left and drawn again", async () => {
    everythingFails();
    const first = render(tab());
    type("mantis");
    await waitFor(() => expect(countLine(first.container)).toBe("The search did not work."));
    first.unmount();
    api.listChatSlotQuestions.mockResolvedValue(CHATS);
    api.listUserNotes.mockResolvedValue(NOTES);
    api.searchRagCorpusNotes.mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
    const { container } = render(tab());
    await waitFor(() => expect(countLine(container)).toBe("8 matches for “mantis”"));
    expect(container.querySelector(".bonsai-real-error")).toBeNull();
  });
});

describe("the words", () => {
  it("names what was not searched", () => {
    const line = (chats: boolean, notes: boolean, library: boolean, matches = 2, librarySearched = false) =>
      notSearchedLine({ chats, notes, library }, matches, librarySearched);
    expect(line(true, true, false)).toBe("Your chats and notes were not searched.");
    expect(line(true, false, false)).toBe("Your chats were not searched.");
    expect(line(false, true, false)).toBe("Your notes were not searched.");
    expect(line(false, false, true)).toBe("The knowledge base was not searched.");
    expect(line(true, false, true)).toBe("Your chats and the knowledge base were not searched.");
    expect(line(false, true, true)).toBe("Your notes and the knowledge base were not searched.");
    expect(line(true, true, true)).toBe("Your chats, notes and the knowledge base were not searched.");
    expect(line(true, true, true, 0)).toBe("The search did not work.");
    expect(line(true, true, false, 0)).toBe("The search did not work.");
    expect(line(true, true, false, 0, true)).toBe("Your chats and notes were not searched.");
    expect(notLoadedLine(true, true)).toBe("Your chats and notes did not load.");
    expect(notLoadedLine(false, true)).toBe("Your notes did not load.");
  });

  it("shows an error without any folder path", () => {
    expect(shownError("[Errno 13] Permission denied: '/home/deck/homebrew/settings/bonsAI/user_notes.json'")).toBe(
      "[Errno 13] Permission denied: 'user_notes.json'",
    );
    expect(shownError("cannot open /run/media/mmcblk0p1/steamapps/kb.sqlite: locked")).toBe("cannot open kb.sqlite: locked");
    expect(shownError(CHATS_GONE)).toBe(CHATS_GONE);
    expect(shownError("read and/or write failed")).toBe("read and/or write failed");
  });
});

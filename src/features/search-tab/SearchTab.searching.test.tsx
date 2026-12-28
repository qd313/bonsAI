/**
 * Title: While the Search tab is still reading, it says so
 * Purpose: Before the chats, the notes and the knowledge base have answered, the tab says "Searching…" (with a
 *          count of what it has found so far) or "Loading your chats and notes…", and never "Nothing has …" or
 *          "You have not kept any notes yet."
 * Used for: SearchTab.tsx, searchLines.ts (mock-up board 28, tab 3, way B).
 * Does not: Cover a read that failed (SearchTab.failed.test.tsx) or touch a real back end.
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
import { searchingLine } from "./searchLines";
import { resetSearchSaved } from "./searchTabStore";
import { CHATS, GAME_NOTES, NOTES } from "./searchTabTestKit";

const NO_PACKS = { aliasSynonym: [], expansion: [] };
const never = () => new Promise<never>(() => {});

const mount = () => render(<SearchTab active isAsking={false} intentPackIndex={NO_PACKS} onSettingClick={vi.fn()} />);

const type = (word: string) => fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value: word } });
const countLine = (el: HTMLElement) => el.querySelector(".bonsai-search__count-text")?.textContent;

async function settle() {
  await act(async () => {
    for (let i = 0; i < 6; i += 1) await Promise.resolve();
  });
}

beforeEach(() => {
  resetSearchSaved();
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.saveUserNote.mockReset();
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
});

describe("the line while a word is being looked for", () => {
  it("says Searching… and never Nothing has, while nothing has answered", async () => {
    api.listChatSlotQuestions.mockImplementation(never);
    api.searchRagCorpusNotes.mockImplementation(never);
    const { container } = mount();
    type("qzqz");
    await settle();
    expect(countLine(container)).toBe("Searching…");
    expect(container.textContent).not.toContain("Nothing has");
  });

  it("counts what it has so far while the knowledge base is still looking", async () => {
    api.searchRagCorpusNotes.mockImplementation(never);
    const { container } = mount();
    await screen.findByLabelText("Hollow Knight");
    type("greenpath");
    await settle();
    expect(countLine(container)).toBe("2 matches so far. Searching…");
  });

  it("says Nothing has only once everything has answered", async () => {
    api.searchRagCorpusNotes.mockResolvedValue({ installed: true, notes: [], reason: "" });
    const { container } = mount();
    await screen.findByLabelText("Hollow Knight");
    type("qzqz");
    expect(countLine(container)).toBe("Searching…");
    await waitFor(() => expect(countLine(container)).toBe("Nothing has “qzqz”"));
  });

  it("counts one match in the singular", () => {
    expect(searchingLine(0)).toBe("Searching…");
    expect(searchingLine(1)).toBe("1 match so far. Searching…");
    expect(searchingLine(5)).toBe("5 matches so far. Searching…");
  });
});

describe("before a word is picked, while the lists are still coming", () => {
  it("says it is loading them, and nothing about having no notes", async () => {
    api.listChatSlotQuestions.mockImplementation(never);
    api.listUserNotes.mockImplementation(never);
    const { container } = mount();
    await settle();
    expect(container.textContent).toContain("Loading your chats and notes…");
    expect(container.textContent).not.toContain("You have not kept any notes yet.");
    expect(container.textContent).toContain("One box for your chats");
  });

  it("drops the loading line once they arrive", async () => {
    const { container } = mount();
    await screen.findByLabelText(/Steel Soul/);
    expect(container.textContent).not.toContain("Loading your");
  });
});

/**
 * Title: No old error stays on the Search tab
 * Purpose: The tab can stay built while Quick Access is closed, and while another tab shows. Coming back to a
 *          read that failed asks again, so the old line and error go when the read now works; a ring that was
 *          on "Try again" is not lost with the button.
 * Used for: SearchTab.tsx.
 * Does not: Cover leaving the tab so that it is built anew (SearchTab.failed.test.tsx).
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useQuickAccessVisible } from "@decky/api";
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
import { resetSearchSaved } from "./searchTabStore";
import { CHATS, GAME_NOTES, NOTES, ringStop } from "./searchTabTestKit";
import { putSteamRingOn } from "../../test-harness/steamRing";

const NO_PACKS = { aliasSynonym: [], expansion: [] };
const tab = (active = true) => <SearchTab active={active} isAsking={false} intentPackIndex={NO_PACKS} onSettingClick={vi.fn()} />;
const visible = (on: boolean) => vi.mocked(useQuickAccessVisible).mockReturnValue(on);

async function settle() {
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

beforeEach(() => {
  resetSearchSaved();
  visible(true);
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.saveUserNote.mockReset();
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: true, notes: GAME_NOTES, reason: "" });
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("Quick Access closed and opened again", () => {
  it("asks the failed lists again, and a ring on Try again ends on the first note", async () => {
    api.listChatSlotQuestions.mockRejectedValueOnce(new Error("gone"));
    api.listUserNotes.mockRejectedValueOnce(new Error("gone"));
    const view = render(tab());
    await settle();
    act(() => putSteamRingOn(screen.getByLabelText("Try again")));
    visible(false);
    view.rerender(tab());
    await settle();
    expect(api.listUserNotes).toHaveBeenCalledTimes(1);
    visible(true);
    view.rerender(tab());
    await waitFor(() => expect(ringStop()).toBe(screen.getByLabelText(/Steel Soul/)));
    expect(view.container.querySelector(".bonsai-real-error")).toBeNull();
  });

  it("leaves a ring that was elsewhere where it is", async () => {
    api.listChatSlotQuestions.mockRejectedValueOnce(new Error("gone"));
    const view = render(tab());
    await settle();
    const all = screen.getByLabelText("All games");
    act(() => putSteamRingOn(all));
    visible(false);
    view.rerender(tab());
    visible(true);
    view.rerender(tab());
    await screen.findByLabelText("Hollow Knight");
    await settle();
    expect(view.container.querySelector(".bonsai-real-error")).toBeNull();
    expect(ringStop()).toBe(all);
  });

  it("reads nothing again when nothing had failed", async () => {
    const view = render(tab());
    await settle();
    visible(false);
    view.rerender(tab());
    visible(true);
    view.rerender(tab());
    await settle();
    expect(api.listUserNotes).toHaveBeenCalledTimes(1);
  });
});

describe("another tab and back, the Search tab still built", () => {
  it("asks the knowledge base again, so its old error goes", async () => {
    api.searchRagCorpusNotes.mockRejectedValueOnce(new Error("gone"));
    const view = render(tab());
    await screen.findByLabelText("Hollow Knight");
    fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value: "mantis" } });
    await waitFor(() => expect(view.container.querySelector(".bonsai-real-error")).not.toBeNull());
    view.rerender(tab(false));
    view.rerender(tab(true));
    await waitFor(() => expect(view.container.querySelector('[data-bonsai-search-group="game"]')).not.toBeNull());
    expect(view.container.querySelector(".bonsai-real-error")).toBeNull();
  });

  it("reads the lists again, so their old error goes", async () => {
    api.listChatSlotQuestions.mockRejectedValueOnce(new Error("gone"));
    const view = render(tab());
    await settle();
    view.rerender(tab(false));
    view.rerender(tab(true));
    await screen.findByLabelText("Hollow Knight");
    expect(view.container.querySelector(".bonsai-real-error")).toBeNull();
  });
});

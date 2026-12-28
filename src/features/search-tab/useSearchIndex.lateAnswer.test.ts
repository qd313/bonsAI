/**
 * Title: A late read of the Search tab's lists does not overwrite a newer one
 * Purpose: The tab reads the chats and the notes when it opens and again when an answer finishes. When the
 *          first read comes back after the second, the second one's lists stay.
 * Used for: useSearchIndex.ts.
 * Does not: Draw the Search tab or run the back end.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
}));
vi.mock("./searchApi", () => api);

import { useSearchIndex } from "./useSearchIndex";

const note = (id: string) => ({ id, text: id, app_id: "", game_title: "", on: true, created_at: "", source_turn_id: "" });

async function settle() {
  await act(async () => {
    for (let i = 0; i < 6; i += 1) await Promise.resolve();
  });
}

beforeEach(() => {
  api.listChatSlotQuestions.mockReset().mockResolvedValue([]);
  api.listUserNotes.mockReset();
});

describe("the Search tab's reads", () => {
  it("keeps the newer lists when the older read answers last", async () => {
    let answerFirst: (notes: unknown[]) => void = () => {};
    api.listUserNotes
      .mockImplementationOnce(() => new Promise((resolve) => (answerFirst = resolve)))
      .mockResolvedValueOnce([note("new")]);
    const hook = renderHook(({ isAsking }) => useSearchIndex({ active: true, isAsking }), { initialProps: { isAsking: true } });
    await settle();
    hook.rerender({ isAsking: false });
    await settle();
    expect(hook.result.current.notes.map((n) => n.id)).toEqual(["new"]);
    answerFirst([note("old")]);
    await settle();
    expect(hook.result.current.notes.map((n) => n.id)).toEqual(["new"]);
  });
});

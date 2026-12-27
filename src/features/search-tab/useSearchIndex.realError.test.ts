/**
 * Title: A note's switch that did not take says the real error too
 * Purpose: When the call throws, the pop-up keeps the plain words as its title and carries the real error;
 *          when the back end refused with words of its own, they stand as before.
 * Used for: useSearchIndex.ts over the real searchApi.ts.
 * Does not: Draw the Search tab, or run the back end (tests/test_chat_slot_real_error.py).
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toaster } from "@decky/api";

import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { useSearchIndex } from "./useSearchIndex";

const NOTE = { id: "n-1", text: "a note", app_id: "", game_title: "", on: true, created_at: 0 };

beforeEach(() => {
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
  setRpcHandler("list_user_notes", () => ({ ok: true, notes: [NOTE] }));
  setRpcHandler("list_chat_slot_questions", () => ({ ok: true, chats: [] }));
});

async function flipNote() {
  const hook = renderHook(() => useSearchIndex({ active: true, isAsking: false }));
  await act(async () => {
    for (let i = 0; i < 4; i += 1) await Promise.resolve();
  });
  await act(async () => {
    hook.result.current.toggleNote("n-1");
    for (let i = 0; i < 4; i += 1) await Promise.resolve();
  });
}

function toasts() {
  return vi.mocked(toaster.toast).mock.calls.map(([t]) => [String(t.title), String(t.body)]);
}

describe("the Search tab's note switch", () => {
  it("shows what a call that threw said", async () => {
    setRpcHandler("save_user_note", () => {
      throw new Error("RPC timeout after 15000ms: save_user_note");
    });
    await flipNote();
    expect(toasts()).toContainEqual(["That note could not be saved.", "RPC timeout after 15000ms: save_user_note"]);
  });

  it("shows the real error the back end sent with its plain words", async () => {
    setRpcHandler("save_user_note", () => ({
      ok: false,
      error: "That note could not be saved.",
      real_error: "OSError: No space left on device",
    }));
    await flipNote();
    expect(toasts()).toContainEqual(["That note could not be saved.", "OSError: No space left on device"]);
  });
});

/**
 * Title: A note that would not switch, go or stay says the real error too
 * Purpose: The notes sheet shows the plain words on its own line. The pop-up gives them with the real error under
 *          them, the back end's own or what a call that threw said. A refusal with nothing behind it (too many
 *          notes) gets no pop-up.
 * Used for: useUserNotes.ts, with the answers user_notes_rpc.py gives (tests/test_chat_slot_real_error.py).
 * Does not: Draw the sheet or the card.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { toaster } from "@decky/api";

import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { keepNote, removeNote, switchNote } from "./useUserNotes";

beforeEach(() => {
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
});

const toasts = () => vi.mocked(toaster.toast).mock.calls.map(([t]) => [String(t.title), String(t.body)]);

const CALLS = [
  ["switching", () => switchNote("n-1", false), "save_user_note", "That note could not be saved."],
  ["removing", () => removeNote("n-1"), "delete_user_note", "That note could not be removed."],
  ["keeping", () => keepNote({ text: "a note", game: null, sourceTurnId: "t-1" }), "save_user_note", "That note could not be saved."],
] as const;

describe.each(CALLS)("%s a note", (_what, press, rpc, plain) => {
  it("shows the real error the back end sent", async () => {
    setRpcHandler(rpc, () => ({ ok: false, error: plain, code: "invalid", real_error: "OSError: No space left on device" }));
    expect(await press()).toEqual({ ok: false, error: plain });
    expect(toasts()).toEqual([[plain, "OSError: No space left on device"]]);
  });

  it("shows what a call that threw said", async () => {
    setRpcHandler(rpc, () => {
      throw new Error(`RPC timeout after 15000ms: ${rpc}`);
    });
    expect(await press()).toEqual({ ok: false, error: plain });
    expect(toasts()).toEqual([[plain, `RPC timeout after 15000ms: ${rpc}`]]);
  });
});

it("says a plain refusal once, on the sheet's own line", async () => {
  setRpcHandler("save_user_note", () => ({ ok: false, error: "That's one note too many. Remove one first.", code: "too_many" }));
  expect(await switchNote("n-1", true)).toEqual({ ok: false, error: "That's one note too many. Remove one first." });
  expect(toasts()).toEqual([]);
});

/**
 * Title: What "Did it work?" saves and reads back
 * Purpose: Pins what the screen sends to mark an answer (`save_chat_slot_how_it_went`), and that the two
 *          marks and the answer's own time come back onto the screen's turn.
 * Used for: plan 117, lane 5a; lane 5b builds the buttons on these.
 * Does not: Run the back end; tests/test_answer_how_it_went_saved.py proves what it does with them.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

const call = vi.hoisted(() => ({ fn: vi.fn(async (..._a: unknown[]): Promise<{ ok: boolean }> => ({ ok: true })) }));
vi.mock("../../../shared/deckyCall", () => ({ callDeckyWithTimeout: (...a: unknown[]) => call.fn(...a) }));

import { saveChatSlotHowItWent } from "./chatSlotsApi";
import { turnsToCollapsedTurns } from "./chatSlotTurns";

beforeEach(() => call.fn.mockClear());

describe("marking an answer", () => {
  it("sends the chat, the answer and whether it worked, and says whether it was saved", async () => {
    expect(await saveChatSlotHowItWent("s", "a1", true)).toBe(true);
    expect(call.fn).toHaveBeenCalledWith("save_chat_slot_how_it_went", [{ slot_id: "s", turn_id: "a1", worked: true }]);
    call.fn.mockResolvedValueOnce({ ok: false });
    expect(await saveChatSlotHowItWent("s", "a1", false)).toBe(false);
  });
});

describe("the marks read back from a saved chat", () => {
  const question = { id: "q1", role: "user" as const, text: "How do I beat Soul Master?", created_at: 1_790_000_000 };
  const answer = { id: "a1", role: "assistant" as const, text: "Bait the lunge.", created_at: 1_790_000_040 };

  it("carries both marks and the answer's own time", () => {
    const { collapsed } = turnsToCollapsedTurns([question, { ...answer, worked: true, asked_how_it_went: true }]);
    expect(collapsed[0]).toMatchObject({ worked: true, askedHowItWent: true, answeredAt: 1_790_000_040 });
    expect(collapsed[0]?.createdAt).toBe(1_790_000_000);
  });

  it("gives an unmarked answer neither", () => {
    const { collapsed } = turnsToCollapsedTurns([question, answer]);
    expect(collapsed[0]?.worked).toBeUndefined();
    expect(collapsed[0]?.askedHowItWent).toBeUndefined();
  });
});

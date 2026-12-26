/**
 * Title: Show details: the "Auto · Strategy" chip, as drawn, also in a reopened chat
 * Purpose: Pin plan 110b's drawing (board 9, call b3, pick A): an answer Auto picked a mode for has one more chip,
 *          first in the row, reading "Auto · Strategy"; its box says "Auto picked Strategy" and why, with nothing
 *          repeated in grey under the title; the other chips follow in their usual order. An answer whose mode was
 *          picked by hand has no such chip. The chip is part of the chat's saved chip list, so a chat reopened from
 *          its file, read back through the same list the Main tab uses, shows it too.
 * Used for: auto_mode_chip.py (the chip), ContextChipLadder.tsx and ChipExpandedBody.tsx (drawing it),
 *           chatSlotTurns.ts and archivedTurnTransparency.ts (the reopened chat's path to the ladder).
 * Does not: Check the back end's wording (tests/test_auto_mode_chip.py), or walk the D-pad (the other ladder tests).
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { archivedTurnTransparency } from "./archivedTurnTransparency";
import { ContextChipLadder } from "./ContextChipLadder";
import { turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import type { ContextChip } from "../../../types/inputTransparency";

/* The chips as the back end saves them for a Strategy answer Auto picked (the Auto chip has rank 0, the rest start at 1). */
const AUTO_CHIP: ContextChip = {
  id: "auto",
  rank: 0,
  label: "Auto picked Strategy",
  short_label: "Auto · Strategy",
  attached: true,
  tier_class: "",
  body: { title: "Auto picked Strategy", paths: [], bullets: ["This reads like a boss question."] },
};
const OTHER_CHIPS: ContextChip[] = [
  { id: "kb", rank: 1, label: "Knowledge base", short_label: "KB search", attached: true, tier_class: "", body: { title: "Knowledge base", paths: [], bullets: ["a"] } },
  { id: "model", rank: 2, label: "Routed gemma4:e2b-it-qat", short_label: "gemma4:e2b", attached: true, tier_class: "", body: { title: "Model source policy", paths: [], bullets: ["b"] } },
];

/** The saved chat, read back as the Main tab reads it, then handed to the ladder the way an older turn is. */
function reopened(chips: ContextChip[], autoPick?: { mode: "strategy"; reason_key: string; reason: string }) {
  const { collapsed } = turnsToCollapsedTurns([
    { id: "u1", role: "user", text: "How do I beat the Dreadnought?" },
    {
      id: "a1",
      role: "assistant",
      text: "Hit the weak spot.",
      transparency: { route: "ollama", success: true, context_chips: chips, overflow_skips: [], kb_attached_notes: [] },
      ...(autoPick ? { auto_pick: autoPick } : {}),
    },
  ]);
  const snapshot = archivedTurnTransparency({ turn: collapsed[0]!, index: 0, total: 1, liveSnapshot: null });
  return render(<ContextChipLadder snapshot={snapshot as never} />).container;
}

const chipTexts = (c: HTMLElement) => [...c.querySelectorAll(".bonsai-chip-ladder-chip")].map((e) => e.textContent);

describe("Auto's chip in Show details", () => {
  it("is first in the row of a reopened chat, with the other chips after it", () => {
    const c = reopened([...OTHER_CHIPS, AUTO_CHIP], { mode: "strategy", reason_key: "boss", reason: "this reads like a boss question." });
    expect(chipTexts(c).slice(0, 3)).toEqual(["Auto · Strategy", "Knowledge base", "gemma4:e2b"]);
  });

  it("opens on a box that says which mode Auto picked and why, with no grey line repeating the title", () => {
    const c = reopened([AUTO_CHIP, ...OTHER_CHIPS]);
    const box = c.querySelector<HTMLElement>(".bonsai-chip-body")!;
    expect(box.textContent).toContain("Auto picked Strategy");
    expect(box.textContent).toContain("This reads like a boss question.");
    expect(box.querySelector(".bonsai-chip-body-full")).toBeNull();
    expect(box.textContent?.match(/Auto picked Strategy/g)).toHaveLength(1);
  });

  it("is absent from the row of an answer whose mode was picked by hand", () => {
    const c = reopened(OTHER_CHIPS);
    expect(chipTexts(c).join("|")).not.toContain("Auto");
  });
});

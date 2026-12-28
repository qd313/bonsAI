/**
 * Title: What a Desktop note saves for a checklist-only answer
 * Purpose: Pin what reaches the file, through the popup's own save and through the auto-save: the steps the person
 *          can see, with a step still covered on screen never written out, else the sentence without its brackets.
 * Used for: desktopNoteAnswer.ts, useDesktopNoteSaveModal.tsx, saveReplyToDesktopNote.ts.
 * Solves: The note would have held the plugin's own mark, brackets and all (plan 111).
 * Does not: Write a file; the save call is recorded.
 */
import React from "react";
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modals: [] as React.ReactElement[], calls: [] as Record<string, string>[] }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: React.ReactElement) => {
    hoisted.modals.push(el);
  }),
);
vi.mock("@decky/api", () => ({ toaster: { toast: () => undefined } }));
vi.mock("../../shared/deckyCall", () => ({
  DECKY_RPC_TIMEOUT_MS: 1,
  callDeckyWithTimeout: async (_method: string, args: Record<string, string>[]) => (hoisted.calls.push(args[0]!), { success: true }),
  formatDeckyRpcError: (e: unknown) => String(e),
}));

import { CHECKLIST_ALONE_TEXT, UNREAD_CHOICES_TEXT } from "../answer/transcript/noWordsAnswer";
import { saveReplyToDesktopNote } from "../developer/saveReplyToDesktopNote";
import type { StrategyChecklistState } from "../../types/bonsaiUi";
import { useDesktopNoteSaveModal } from "./useDesktopNoteSaveModal";

const LIST: StrategyChecklistState = {
  title: "Reach the City of Tears",
  items: ["Take the lift down", "Cross the Fungal Wastes", "Meet the hidden king"].map((label, i) => ({ id: `${i + 1}`, label })),
  checkedIds: ["1"],
  revealedIds: [],
};
const SENTENCE = "The answer is a checklist, with no other words.";

async function savedByHand(answer: string, strategyChecklist: StrategyChecklistState | null): Promise<string> {
  const { result } = renderHook(() =>
    useDesktopNoteSaveModal({
      filesystemWrite: true, lastExchange: { question: "q", answer }, strategyChecklist, activeSlotId: "here", jumpToPermission: vi.fn(),
      currentTab: "main", finalizeShowModalAndRestoreActiveTab: (close) => close(), returnTabRef: { current: "main" },
    }),
  );
  result.current();
  await (hoisted.modals[0]!.props as { onConfirm: (stem: string) => Promise<void> }).onConfirm("note");
  return hoisted.calls[0]!.response!;
}

beforeEach(() => {
  hoisted.modals = [];
  hoisted.calls = [];
});

describe("a checklist-only answer in a Desktop note", () => {
  it("saves the steps as the person sees them, a covered one without its words", async () => {
    expect(await savedByHand(CHECKLIST_ALONE_TEXT, LIST)).toBe(
      "Reach the City of Tears\n\n1. [x] Take the lift down\n2. [ ] Cross the Fungal Wastes\n3. [ ]\n\n" +
      "----------- SPOILER ↓↓↓-----------\nMeet the hidden king\n----------- SPOILER ↑↑↑-----------",
    );
  });

  it("saves this chat's steps, never the ones another chat left on hand", async () => {
    expect(await savedByHand(CHECKLIST_ALONE_TEXT, { ...LIST, chatSlotId: "here", turnId: "a" })).toContain("Take the lift down");
    hoisted.modals = [];
    hoisted.calls = [];
    expect(await savedByHand(CHECKLIST_ALONE_TEXT, { ...LIST, chatSlotId: "other", turnId: "a" })).toBe(SENTENCE);
  });

  it("saves the sentence without its brackets when the list is gone", async () => {
    expect(await savedByHand(CHECKLIST_ALONE_TEXT, null)).toBe(SENTENCE);
  });

  it("leaves every other answer as it is, the sentence about choices too", async () => {
    expect(await savedByHand(UNREAD_CHOICES_TEXT, LIST)).toBe(UNREAD_CHOICES_TEXT);
    hoisted.modals = [];
    hoisted.calls = [];
    expect(await savedByHand("Go left.", LIST)).toBe("Go left.");
  });

  it("the auto-save never writes the brackets", () => {
    saveReplyToDesktopNote(1, CHECKLIST_ALONE_TEXT, "q");
    expect(hoisted.calls[0]!.response_text).toBe(SENTENCE);
  });
});

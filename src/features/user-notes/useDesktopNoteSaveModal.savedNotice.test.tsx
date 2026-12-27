/**
 * Title: "Note saved" comes once the panel is back
 * Purpose: The box closes as the note is saved, and a pop-up made in that moment is covered by Quick Access after a tenth
 *          of a second (seen with the chats' boxes, workshop:test-evidence/plan118-T5-ERRORS.json).
 * Used for: useDesktopNoteSaveModal.tsx and shared/onceThePanelIsBack.ts.
 * Does not: Open a real Steam box, or say how long Quick Access needs (the Deck rows do).
 */
import { act, cleanup, renderHook } from "@testing-library/react";
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const box = vi.hoisted(() => ({ content: null as unknown, close: vi.fn() }));
vi.mock("@decky/ui", async () => ({
  ...(await import("../../test-harness/fakeDeckyUi")),
  showModal: (content: unknown) => {
    box.content = content;
    return { Close: box.close };
  },
}));

import { toaster } from "@decky/api";
import { PANEL_BACK_MS } from "../../shared/onceThePanelIsBack";
import { setRpcHandler, resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { useDesktopNoteSaveModal } from "./useDesktopNoteSaveModal";

describe("the note box, once the note is saved", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    resetFakeDeckyRpc();
    vi.mocked(toaster.toast).mockClear();
  });
  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it("closes first and says so after", async () => {
    setRpcHandler("append_desktop_debug_note", () => ({ success: true, path: "Desktop/bonsAI_logs/note.md" }));
    const { result } = renderHook(() =>
      useDesktopNoteSaveModal({
        filesystemWrite: true,
        lastExchange: { question: "q", answer: "a" },
        jumpToPermission: vi.fn(),
        currentTab: "main",
        finalizeShowModalAndRestoreActiveTab: (close) => close(),
        returnTabRef: { current: "main" },
      }),
    );
    result.current();
    const { onConfirm } = (box.content as React.ReactElement<{ onConfirm: (stem: string) => Promise<void> }>).props;
    await act(async () => onConfirm("note"));

    expect(box.close).toHaveBeenCalledTimes(1);
    expect(toaster.toast).not.toHaveBeenCalled();
    await act(async () => vi.advanceTimersByTimeAsync(PANEL_BACK_MS));
    expect(toaster.toast).toHaveBeenCalledWith(expect.objectContaining({ title: "Note saved" }));
  });
});

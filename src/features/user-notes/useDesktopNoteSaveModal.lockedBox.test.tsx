/**
 * Title: The save box's "needs a permission" popup carries the plugin's look
 * Purpose: With Kids lock on and Save files to Desktop off, the popup shows the shared gray Open Permissions button
 *          (board 24, tab 2). A popup is drawn outside the plugin's box, so without its own wrapper the white frame
 *          rule never reaches it, and the gray fill hides Steam's own highlight: nothing would show where you are.
 * Used for: useDesktopNoteSaveModal.tsx.
 * Does not: Open a real Steam box. The stand-in keeps what would be shown, and the test draws it.
 */
import { cleanup, render, renderHook } from "@testing-library/react";
import type React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

const shown = vi.hoisted(() => ({ content: null as unknown }));
vi.mock("@decky/ui", async () => ({
  ...(await import("../../test-harness/fakeDeckyUi")),
  showModal: (content: unknown) => {
    shown.content = content;
    return { Close: () => {} };
  },
}));
vi.mock("../permissions/pressedAllow", () => ({ kidsLocked: () => true }));

import { useDesktopNoteSaveModal } from "./useDesktopNoteSaveModal";

afterEach(() => cleanup());

describe("saving a note while the Kids lock keeps saving off", () => {
  it("wraps the popup in the plugin's look, so the highlight frame reaches Open Permissions", () => {
    const { result } = renderHook(() =>
      useDesktopNoteSaveModal({
        filesystemWrite: false,
        lastExchange: null,
        jumpToPermission: vi.fn(),
        currentTab: "main",
        finalizeShowModalAndRestoreActiveTab: vi.fn(),
        returnTabRef: { current: "main" },
      }),
    );
    result.current();
    const box = render(shown.content as React.ReactElement);
    const button = box.getByText("Open Permissions");
    expect(button.closest(".bonsai-scope")).not.toBeNull();
    expect(box.container.querySelector("style")?.textContent).toContain("button.bonsai-settings-focus-btn.gpfocus");
  });
});

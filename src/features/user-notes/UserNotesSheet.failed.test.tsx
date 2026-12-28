/**
 * Title: The notes sheet says when your notes could not be read
 * Purpose: With the answer the back end gives for a notes file it cannot read, the sheet never says "You have
 *          no notes": it says they did not load, shows the real error, and offers "Try again", which Up from
 *          Close reaches. A try that works draws the notes with the ring on the first.
 * Used for: UserNotesSheet.tsx, UserNotesNotRead.tsx, with the real searchApi.ts under it.
 * Does not: Cover the switches and Remove (UserNotesSheet.test.tsx) or the back end (tests/test_user_notes_rpc.py).
 */
import React from "react";
import { act, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const Root = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return { ...stubs, Focusable: SteamRingFocusable, ModalRoot: Root };
});

import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { SHEET_EMPTY, UserNotesSheet } from "./UserNotesSheet";

const REAL = "JSONDecodeError: Expecting value: line 1 column 1 (char 0)";
const REFUSED = { ok: false, error: "Your notes could not be read.", code: "unreadable", real_error: REAL };
const NOTE = { id: "n-1", text: "Steel Soul run.", app_id: "", game_title: "", on: true, created_at: "", source_turn_id: "" };

async function settle() {
  await act(async () => {
    for (let i = 0; i < 8; i += 1) await Promise.resolve();
  });
}

const button = (root: ParentNode, text: string) => Array.from(root.querySelectorAll("button")).find((b) => b.textContent === text) as HTMLElement;

/** Calls a D-pad move handler of the Focusable around this button, as Steam does. */
function move(el: HTMLElement, key: "onMoveUp" | "onMoveDown") {
  act(() => {
    (el.parentElement as unknown as { __nav: Record<string, () => unknown> }).__nav[key]!();
  });
}

beforeEach(() => {
  resetFakeDeckyRpc();
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("the notes sheet, when the notes cannot be read", () => {
  it("says they did not load, with the real error and Try again, and never that there are none", async () => {
    setRpcHandler("list_user_notes", () => REFUSED);
    const { container } = render(<UserNotesSheet onClose={vi.fn()} />);
    await settle();
    expect(container.textContent).toContain("Your notes did not load.");
    expect(container.querySelector(".bonsai-real-error")?.textContent).toBe(REAL);
    expect(container.textContent).not.toContain(SHEET_EMPTY);
    expect(container.textContent).not.toContain("Loading your notes…");
    expect(document.activeElement).toBe(button(container, "Try again"));
    expect(vi.mocked(console.error).mock.calls.map((c) => c.join(" ")).join("\n")).toContain(REAL);
  });

  it("has Try again one step above Close", async () => {
    setRpcHandler("list_user_notes", () => REFUSED);
    const { container } = render(<UserNotesSheet onClose={vi.fn()} />);
    await settle();
    move(button(container, "Try again"), "onMoveDown");
    expect(document.activeElement).toBe(button(container, "Close"));
    move(button(container, "Close"), "onMoveUp");
    expect(document.activeElement).toBe(button(container, "Try again"));
  });

  it("reads again on Try again and puts the ring on the first note", async () => {
    let calls = 0;
    setRpcHandler("list_user_notes", () => (++calls === 1 ? REFUSED : { ok: true, notes: [NOTE] }));
    const { container } = render(<UserNotesSheet onClose={vi.fn()} />);
    await settle();
    await act(async () => {
      button(container, "Try again").click();
    });
    await settle();
    expect(container.textContent).not.toContain("did not load");
    expect(button(container, "Try again")).toBeUndefined();
    expect(document.activeElement?.getAttribute("aria-pressed")).toBe("true");
  });

  it("stays on Try again, with the new error, when the second try fails too", async () => {
    let calls = 0;
    setRpcHandler("list_user_notes", () => ({ ...REFUSED, real_error: `try ${++calls}` }));
    const { container } = render(<UserNotesSheet onClose={vi.fn()} />);
    await settle();
    await act(async () => {
      button(container, "Try again").click();
    });
    await settle();
    expect(container.querySelector(".bonsai-real-error")?.textContent).toBe("try 2");
    expect(document.activeElement).toBe(button(container, "Try again"));
  });
});

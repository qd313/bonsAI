/**
 * Title: A chat that could not be deleted, renamed or opened says the real error too
 * Purpose: The pop-up for each of the three keeps its plain words as the title and carries the real error
 *          under them: what the back end sent back, or what the call threw.
 * Used for: useChatSlots.ts with the Delete chat and Rename chat boxes, over the real chatSlotsApi.ts.
 * Does not: Run the back end (tests/test_chat_slot_real_error.py) or open a real Steam box.
 */
import React from "react";
import { act, fireEvent, render, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

let shown: React.ReactElement[] = [];

vi.mock("@decky/ui", async () => {
  const fake = await import("../../../test-harness/fakeDeckyUi");
  return {
    ...fake,
    // Steam's ConfirmModal draws the Save button; the stub does not, so this one stands in for it.
    ConfirmModal: (props: { onOK?: () => void; strOKButtonText?: string; children?: React.ReactNode }) => (
      <div>
        {props.children}
        <button onClick={props.onOK}>{props.strOKButtonText}</button>
      </div>
    ),
    showModal: (el: React.ReactElement) => {
      shown.push(el);
      return { Close: () => undefined, Update: () => undefined };
    },
  };
});

import { toaster } from "@decky/api";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { useChatSlotDeleteConfirm } from "./useChatSlotDeleteConfirm";
import { useChatSlotRenameModal } from "./useChatSlotRenameModal";
import { useChatSlots } from "./useChatSlots";

const boom = () => {
  throw new Error("RPC timeout after 13000ms");
};

beforeEach(() => {
  shown = [];
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
});

function chats() {
  const activeSlotIdRef = { current: "slot-a" as string | null };
  return renderHook(() =>
    useChatSlots({
      activeSlotIdRef,
      setAskThreadCollapsed: () => undefined,
      setAskThreadDisplayQuestion: () => undefined,
      setExpandedTurnKey: () => undefined,
    }),
  );
}

function toasts() {
  return vi.mocked(toaster.toast).mock.calls.map(([t]) => [String(t.title), String(t.body)]);
}

async function pressInBox(word: string) {
  const box = render(shown[shown.length - 1]!);
  await act(async () => {
    fireEvent.click(box.getByText(word));
  });
}

async function deleteChat() {
  const hook = chats();
  const { result } = renderHook(() =>
    useChatSlotDeleteConfirm({
      onDeleteSlot: (id) => hook.result.current.deleteSlot(id),
      onCompleteNestedDeckyModalClose: (fn) => fn(),
    }),
  );
  result.current("slot-b", "Beta", null);
  await pressInBox("Delete");
  await waitFor(() => expect(toaster.toast).toHaveBeenCalled(), { timeout: 3000 }); // it comes once the panel is back
}

async function renameChat() {
  const hook = chats();
  const { result } = renderHook(() =>
    useChatSlotRenameModal({
      onRename: (id, label) => hook.result.current.renameSlot(id, label),
      onCompleteNestedDeckyModalClose: (fn) => fn(),
    }),
  );
  result.current.openRenameModal("slot-b", "Beta", null);
  await pressInBox("Save");
  await waitFor(() => expect(toaster.toast).toHaveBeenCalled(), { timeout: 3000 }); // it comes once the panel is back
}

async function openChat() {
  const hook = chats();
  await act(async () => {
    await hook.result.current.selectSlot("slot-b");
  });
}

describe("Delete chat", () => {
  it("shows the back end's own error under Chat not deleted", async () => {
    setRpcHandler("delete_chat_slot", () => ({ ok: false, error: "PermissionError: Permission denied" }));
    await deleteChat();
    expect(toasts()).toContainEqual(["Chat not deleted", "PermissionError: Permission denied"]);
  });

  it("shows what a call that threw said", async () => {
    setRpcHandler("delete_chat_slot", boom);
    await deleteChat();
    expect(toasts()).toContainEqual(["Chat not deleted", "RPC timeout after 13000ms"]);
  });
});

describe("Rename chat", () => {
  it("shows the back end's own error under Chat not renamed", async () => {
    setRpcHandler("rename_chat_slot", () => ({ ok: false, error: "OSError: No space left on device" }));
    await renameChat();
    expect(toasts()).toContainEqual(["Chat not renamed", "OSError: No space left on device"]);
  });

  it("shows what a call that threw said", async () => {
    setRpcHandler("rename_chat_slot", boom);
    await renameChat();
    expect(toasts()).toContainEqual(["Chat not renamed", "RPC timeout after 13000ms"]);
  });
});

describe("opening a chat", () => {
  it("shows the back end's own error under Could not open that chat", async () => {
    setRpcHandler("get_chat_slot", () => ({ ok: false, error: "JSONDecodeError: Expecting value" }));
    await openChat();
    expect(toasts()).toContainEqual(["Could not open that chat", "JSONDecodeError: Expecting value"]);
  });

  it("shows what a call that threw said", async () => {
    setRpcHandler("get_chat_slot", boom);
    await openChat();
    expect(toasts()).toContainEqual(["Could not open that chat", "RPC timeout after 13000ms"]);
  });
});

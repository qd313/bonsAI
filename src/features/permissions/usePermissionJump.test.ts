import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useBonsaiPluginShell } from "../plugin-shell/useBonsaiPluginShell";
import { usePermissionJump } from "./usePermissionJump";
import { peekPermissionJumpFocusTarget, resetPermissionJumpRegistry } from "./permissionJumpRegistry";

describe("usePermissionJump", () => {
  beforeEach(() => {
    resetPermissionJumpRegistry();
  });

  it("jumps to permissions and arms return tab + focus target", () => {
    const tabs: string[] = ["main"];
    const setCurrentTab = (tab: string) => {
      tabs[0] = tab;
    };

    const { result } = renderHook(() =>
      usePermissionJump({ currentTab: "main", setCurrentTab, returnTabRef: { current: "main" } }),
    );

    act(() => result.current.jumpToPermission("media_library_access"));

    expect(tabs[0]).toBe("permissions");
    expect(result.current.permissionJumpReturnTab).toBe("main");
    expect(peekPermissionJumpFocusTarget()).toBe("game_context_read");
  });

  it("returns to the prior tab when returnFromPermissionJump runs", () => {
    const tabs: string[] = ["ollama"];
    const setCurrentTab = (tab: string) => {
      tabs[0] = tab;
    };

    const { result } = renderHook(() =>
      usePermissionJump({ currentTab: "ollama", setCurrentTab, returnTabRef: { current: "main" } }),
    );

    act(() => result.current.jumpToPermission("filesystem_write"));
    expect(tabs[0]).toBe("permissions");

    act(() => result.current.returnFromPermissionJump());
    expect(tabs[0]).toBe("ollama");
    expect(result.current.permissionJumpReturnTab).toBeNull();
  });

  /* The save box while saving is off: its link jumps and closes the box on one press, and closing used to bring the
     person straight back to the tab the box was opened on. */
  it("stays on the permissions when the link's own box closes on the same press", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => {
      const shell = useBonsaiPluginShell({ getSessionSnapshot: () => ({ unifiedInput: "", lastExchange: null }) as never });
      const jump = usePermissionJump({ ...shell, returnTabRef: shell.characterPickerReturnTabRef });
      return { shell, ...jump };
    });
    result.current.shell.characterPickerReturnTabRef.current = "main";
    act(() => {
      result.current.jumpToPermission("filesystem_write");
      result.current.shell.finalizeShowModalAndRestoreActiveTab(() => {});
    });
    act(() => void vi.advanceTimersByTime(1000));
    expect(result.current.shell.currentTab).toBe("permissions");
    vi.useRealTimers();
  });
});

import { describe, expect, it } from "vitest";

import { screenshotMediaErrorCapability } from "../ask/bar/MainTabUnifiedAskBar.types";
import {
  PERMISSION_DENY_MESSAGES,
  PERMISSION_TOGGLE_LABELS,
  resolvePermissionFocusTarget,
} from "./permissionDeepLink";

describe("permissionDeepLink", () => {
  it("maps each capability to its switch", () => {
    expect(resolvePermissionFocusTarget("filesystem_write")).toBe("filesystem_write");
    expect(resolvePermissionFocusTarget("media_library_access")).toBe("game_context_read");
    expect(resolvePermissionFocusTarget("steam_logs_read")).toBe("game_context_read");
    expect(resolvePermissionFocusTarget("microphone_access")).toBe("microphone_access");
  });

  it("provides deny copy for every capability key", () => {
    const keys = Object.keys(PERMISSION_DENY_MESSAGES);
    expect(keys).toContain("filesystem_write");
    expect(keys).toContain("microphone_access");
    expect(PERMISSION_DENY_MESSAGES.filesystem_write.length).toBeGreaterThan(10);
  });

  /* The screen finds which switch a screenshot error is about by the switch's name inside the message, so the two
     must be renamed together. */
  it("finds the switch named in the game-log message", () => {
    expect(screenshotMediaErrorCapability(PERMISSION_DENY_MESSAGES.steam_logs_read)).toBe("steam_logs_read");
  });

  it("says where the switches are, in every message", () => {
    for (const words of Object.values(PERMISSION_DENY_MESSAGES)) expect(words).toContain("in Settings, under Permissions,");
  });

  it("names the switches as they are drawn", () => {
    expect(PERMISSION_TOGGLE_LABELS.game_context_read).toBe("Screenshots and game logs");
  });
});

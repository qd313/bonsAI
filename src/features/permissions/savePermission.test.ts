/**
 * Title: A permission saved from where it is needed
 * Purpose: Pin that a yes is sent to the back end whole before it counts, that a failed save puts the screen back, that
 *          the kids lock lets nothing through, and that two permissions saved one after the other keep each other.
 * Used for: savePermission.ts. The downloads box's own use of it is pinned by downloadNotice.test.tsx.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { permissionBridge, savePermission, setPermissionBridge } from "./savePermission";

const setCapabilities = vi.fn();
const saves = () => getRpcCallLog().filter((c) => c.method === "save_settings").map((c) => c.args[0]);
const root = (kidsLockActive = false) =>
  setPermissionBridge({
    enabled: false,
    kidsLockActive,
    capabilities: { ...DEFAULT_CAPABILITIES },
    setCapabilities,
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });

beforeEach(() => {
  resetFakeDeckyRpc();
  setCapabilities.mockClear();
  setRpcHandler("save_settings", () => ({}));
});
afterEach(() => setPermissionBridge(null));

describe("savePermission", () => {
  it("saves the whole block and shows it", async () => {
    root();
    const next = { ...DEFAULT_CAPABILITIES, steam_logs_read: true, media_library_access: true };
    expect(await savePermission({ steam_logs_read: true, media_library_access: true })).toBe(true);
    expect(saves()).toEqual([{ capabilities: next }]);
    expect(setCapabilities.mock.calls).toEqual([[next]]);
  });

  it("puts the screen back when the save fails", async () => {
    root();
    setRpcHandler("save_settings", () => {
      throw new Error("no");
    });
    expect(await savePermission({ steam_logs_read: true })).toBe(false);
    expect(setCapabilities).toHaveBeenLastCalledWith(DEFAULT_CAPABILITIES);
    expect(permissionBridge()?.capabilities.steam_logs_read).toBe(false);
  });

  it("does nothing under the kids lock, or with no plugin root", async () => {
    root(true);
    expect(await savePermission({ steam_logs_read: true })).toBe(false);
    setPermissionBridge(null);
    expect(await savePermission({ steam_logs_read: true })).toBe(false);
    expect(saves()).toEqual([]);
    expect(setCapabilities).not.toHaveBeenCalled();
  });

  it("keeps the first permission when a second is saved before the panel has redrawn", async () => {
    root();
    await savePermission({ microphone_access: true });
    await savePermission({ internet_downloads: true });
    expect(saves()[1]).toEqual({ capabilities: { ...DEFAULT_CAPABILITIES, microphone_access: true, internet_downloads: true } });
    expect(permissionBridge()?.enabled).toBe(true);
  });
});

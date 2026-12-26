/**
 * Title: A picked answer language reaches the settings file, whenever the pick comes in
 *
 * Purpose: Closing Steam's language list rebuilds the whole screen. SettingsTab.aboutSection.test.tsx pins the plain
 * pick on the real tab. This file pins the two edges: a pick that comes in after the screen was already rebuilt still
 * reaches the settings file and the new screen, and a pick sends one field, never a whole copy of the settings.
 * Used for: useReplyLanguagePick.ts, ReplyLanguagePicker.tsx.
 * Solves: The device bug of 2026-10-17: the button went back to Follow system and the file still said follow system.
 * The real settings hook runs against a stand-in back end that keeps a "disk".
 * Does not: Draw Steam's real list or the ring, or prove Steam calls `onMenuOpened` (the Deck pick of
 * 2026-10-22 showed it does).
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const kit = await import("../../test-harness/aboutDeckyUi");
  return { ...stubs, Focusable: kit.KeepNavFocusable, Button: kit.KeepNavButton, Dropdown: kit.StopDropdown };
});

import { dropdownPickLater, openDropdownMenu } from "../../test-harness/aboutDeckyUi";
import { usePluginSettings } from "../settings/usePluginSettings";
import { ReplyLanguagePicker } from "./ReplyLanguagePicker";
import { useReplyLanguagePick } from "./useReplyLanguagePick";
import {
  captureBonsaiSessionForModal,
  clearBonsaiSessionSurvival,
  consumeBonsaiSessionAfterRemount,
  type BonsaiSessionSurvivalSnapshot,
} from "../plugin-shell/bonsaiSessionSurvival";
import { repoRoot } from "../../test-harness/repoPaths";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

const CONTRACT = JSON.parse(
  readFileSync(resolve(repoRoot(), "tests", "contracts", "settings-defaults.json"), "utf8"),
) as Record<string, unknown>;

type Disk = { current: () => Record<string, unknown>; holdLoads: () => () => void };

/** A settings file kept in memory. `holdLoads` makes load_settings wait until the returned function is called. */
function installDisk(): Disk {
  let disk: Record<string, unknown> = { ...CONTRACT, reply_language: "follow_system" };
  let gate: Promise<void> | null = null;
  setRpcHandler("load_settings", async () => {
    if (gate) await gate;
    return disk;
  });
  setRpcHandler("save_settings", (...args: unknown[]) => {
    disk = { ...disk, ...((args[0] as Record<string, unknown>) ?? {}) };
    return disk;
  });
  setRpcHandler("dbg_fe_log", () => ({ ok: true }));
  return {
    current: () => disk,
    holdLoads: () => {
      let release = () => {};
      gate = new Promise<void>((r) => (release = r));
      return () => release();
    },
  };
}

type Settings = ReturnType<typeof usePluginSettings>;

/** One About screen: the real settings hook feeding the real picker, as the About section does. */
function Screen({ out }: { out: { current: Settings | null } }) {
  const settings = usePluginSettings();
  out.current = settings;
  const pick = useReplyLanguagePick(settings.setReplyLanguage);
  return (
    <ReplyLanguagePicker
      replyLanguage={settings.replyLanguage}
      onReplyLanguageChange={pick}
      // Stands in for the shell's `captureSessionBeforeModal`: the whole session as it is when the list opens.
      onReplyLanguageMenuOpened={() =>
        captureBonsaiSessionForModal({
          currentTab: "settings",
          settingsSnapshot: settings.settingsSnapshot,
        } as unknown as BonsaiSessionSurvivalSnapshot)
      }
      effectiveLang="en"
      steamClientLanguageLabel="English"
      onMoveUp={() => true}
      onMoveDown={() => true}
    />
  );
}

const saveCalls = () => getRpcCallLog().filter((c) => c.method === "save_settings");
const dropdownOf = (root: HTMLElement) => root.querySelector<HTMLElement>('[data-decky-ui="Dropdown"]')!;

beforeEach(() => {
  window.localStorage.clear();
  clearBonsaiSessionSurvival();
  resetFakeDeckyRpc();
  vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) =>
    dispatchFakeRpc(method, args) as ReturnType<typeof call>,
  );
});

describe("an answer language picked as the screen is rebuilt", () => {
  it("the pick lands after the screen was already rebuilt: the file says czech and the new screen still reads Czech", async () => {
    const disk = installDisk();
    const first: { current: Settings | null } = { current: null };
    const view = render(<Screen out={first} />);
    await waitFor(() => expect(first.current?.settingsLoaded).toBe(true));

    openDropdownMenu(dropdownOf(view.container));
    const pick = dropdownPickLater(dropdownOf(view.container), "czech");
    view.unmount();

    // The rebuilt screen is up and has taken the note, but its settings read has not come back yet.
    const release = disk.holdLoads();
    expect(consumeBonsaiSessionAfterRemount()).not.toBeNull();
    const second: { current: Settings | null } = { current: null };
    render(<Screen out={second} />);

    await act(async () => {
      pick();
    });
    await waitFor(() => expect(disk.current().reply_language).toBe("czech"));

    await act(async () => {
      release();
    });
    await waitFor(() => expect(second.current?.settingsLoaded).toBe(true));
    expect(second.current?.replyLanguage).toBe("czech");
  });

  it("sends the one changed field, not a whole copy", async () => {
    installDisk();
    const first: { current: Settings | null } = { current: null };
    const view = render(<Screen out={first} />);
    await waitFor(() => expect(first.current?.settingsLoaded).toBe(true));

    openDropdownMenu(dropdownOf(view.container));
    const pick = dropdownPickLater(dropdownOf(view.container), "english");
    await act(async () => {
      pick();
      view.unmount();
    });

    await waitFor(() => expect(saveCalls().length).toBeGreaterThan(0));
    expect(saveCalls()[0].args).toEqual([{ reply_language: "english" }]);
  });
});

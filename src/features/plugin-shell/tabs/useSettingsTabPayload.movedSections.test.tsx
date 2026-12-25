/**
 * Title: The Settings tab is handed what Permissions and About need, and is redrawn when it changes (plan 117, G3)
 * Purpose: The payload hook's redraw list is written by hand: a value left out of it stops updating on screen and
 *          no other check says so. Pin that every value of the two moved-in sections redraws the tab, that the
 *          same values do not, and that the "Steam's language list opened" call is always the newest one.
 * Used for: useSettingsTabPayload.tsx.
 * Does not: Draw the tab.
 */
import { renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { useSettingsTabPayload, type UseSettingsTabPayloadArgs } from "./useSettingsTabPayload";
import { settingsProps } from "../../../test-harness/ringTestProps";
import type { BonsaiCapabilities } from "../../settings/bonsaiSettingsSchema";

type Moved = UseSettingsTabPayloadArgs["movedSections"];

const capabilities: BonsaiCapabilities = {
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
};

/* Stable across draws, as the plugin's own are: only what a test changes is new. */
const base = settingsProps();
const setCapabilities = () => {};
const onReturnFromPermissionJump = () => {};
const onReplyLanguageChange = () => {};
const t: Moved["about"]["t"] = (key) => key;

/** A new bundle on every call, as the main screen builds it on every draw. */
function moved(o: { permissions?: Partial<Moved["permissions"]>; about?: Partial<Moved["about"]> } = {}): Moved {
  return {
    permissions: {
      capabilities,
      setCapabilities,
      permissionJumpReturnTab: null,
      onReturnFromPermissionJump,
      kidsLockActive: false,
      ...o.permissions,
    },
    about: {
      replyLanguage: "follow_system",
      onReplyLanguageChange,
      onReplyLanguageMenuOpened: () => {},
      effectiveLang: "en",
      steamClientLanguageLabel: "English",
      t,
      ...o.about,
    },
  };
}

const draw = () =>
  renderHook((movedSections: Moved) => useSettingsTabPayload({ ...base, movedSections }), { initialProps: moved() });
const handed = (element: React.ReactElement) => (element.props as { movedSections: Moved }).movedSections;

describe("what the Settings tab is handed for Permissions and About", () => {
  it("passes both sections' values through", () => {
    const { result } = draw();
    expect(handed(result.current).permissions.capabilities).toBe(capabilities);
    expect(handed(result.current).permissions.setCapabilities).toBe(setCapabilities);
    expect(handed(result.current).about.effectiveLang).toBe("en");
    expect(handed(result.current).about.t).toBe(t);
  });

  it.each([
    ["a permission turned on", moved({ permissions: { capabilities: { ...capabilities, internet_downloads: true } } })],
    ["the Kids lock", moved({ permissions: { kidsLockActive: true } })],
    ["a jump to come back from", moved({ permissions: { permissionJumpReturnTab: "main" } })],
    ["the reply language", moved({ about: { replyLanguage: "german" } })],
    ["the language in use", moved({ about: { effectiveLang: "de" } })],
    ["Steam's own language name", moved({ about: { steamClientLanguageLabel: "Deutsch" } })],
  ] as const)("is redrawn for %s", (_what, next) => {
    const view = draw();
    const before = view.result.current;
    view.rerender(next);
    expect(view.result.current).not.toBe(before);
  });

  it("is not redrawn for the same values, and still calls the newest list-opened note", () => {
    const view = draw();
    const before = view.result.current;
    const newest = vi.fn();
    view.rerender(moved({ about: { onReplyLanguageMenuOpened: newest } }));
    expect(view.result.current).toBe(before);
    handed(view.result.current).about.onReplyLanguageMenuOpened?.();
    expect(newest).toHaveBeenCalledTimes(1);
  });
});

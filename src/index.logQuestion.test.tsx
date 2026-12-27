/**
 * Title: Tests for the plugin entry: when a typed question asks the back end about the game's log first
 * Purpose: The panel Decky loads, with a game running: a crash question is typed and the Ask button pressed. With
 *          "Read game & screenshot context" on, after "Not now", or under Steam's Kids lock, the question goes out
 *          without asking the back end about the log. With the switch off it waits on the card.
 * Used for: `npx vitest run src/index.logQuestion.test.tsx`.
 * Solves: The Ask code's own tests pass whatever index.tsx tells it about the switch.
 * Does not: Cover the card itself (useLogQuestionCard.test.tsx).
 */
import type { ReactElement } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { defaultSettingsFixture, idleBackgroundStatusFixture } from "./test-harness/rpcFixtures";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";

/* The shared stand-in's text field cannot be typed in; this one can. */
vi.mock("@decky/ui", async () => ({
  ...(await import("./test-harness/fakeDeckyUi")),
  TextField: ({ value, onChange }: Record<string, unknown>) => (
    <textarea data-test-box="" value={String(value ?? "")} onChange={onChange as () => void} />
  ),
}));

const CRASH = "Why did my game crash?";
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);

function steamWithLock(locked: boolean) {
  const register = (cb: (p: { ever_enabled: boolean; locked: boolean }) => void) => {
    cb({ ever_enabled: locked, locked });
    return { unregister: () => {} };
  };
  Object.defineProperty(globalThis, "SteamClient", {
    value: { URL: { ExecuteSteamURL: vi.fn() }, Parental: { RegisterForParentalSettingsChanges: register } },
    writable: true,
    configurable: true,
  });
}

async function askInThePanel(saved: { switchOn?: boolean; notNow?: boolean; locked?: boolean }) {
  steamWithLock(saved.locked === true);
  const settings = defaultSettingsFixture();
  setRpcHandler("load_settings", () => ({
    ...settings,
    log_question_off: saved.notNow === true,
    capabilities: { ...settings.capabilities, steam_logs_read: saved.switchOn === true, media_library_access: saved.switchOn === true },
  }));
  setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 1 }));
  vi.resetModules();
  const plugin = (await import("./index")).default as { content?: unknown };
  const { Router } = await import("@decky/ui");
  (Router as { MainRunningApp?: unknown }).MainRunningApp = { appid: 548430, display_name: "Deep Rock Galactic" };
  const { container } = render(plugin.content as ReactElement);
  await waitFor(() => expect(container.querySelector('[aria-label="Ask"]')).toBeTruthy(), { timeout: 4000 });
  await act(() => new Promise<void>((r) => setTimeout(r, 300)));
  const box = container.querySelector<HTMLElement>(".bonsai-unified-input-host [data-test-box]")!;
  fireEvent.change(box, { target: { value: CRASH } });
  await act(async () => void fireEvent.click(container.querySelector('[aria-label="Ask"]')!));
  await act(() => new Promise<void>((r) => setTimeout(r, 300)));
}

beforeEach(() => resetFakeDeckyRpc());
afterEach(async () => {
  cleanup();
  const { Router } = await import("@decky/ui");
  (Router as { MainRunningApp?: unknown }).MainRunningApp = undefined;
  Object.defineProperty(globalThis, "SteamClient", { value: { URL: { ExecuteSteamURL: vi.fn() } }, writable: true, configurable: true });
});

it.each([
  ["with the switch on", { switchOn: true }],
  ["after Not now", { notNow: true }],
  ["under the Kids lock", { locked: true }],
])("%s the back end is not asked, and the question goes out", async (_when, saved) => {
  await askInThePanel(saved);
  await waitFor(() => expect(calls("start_background_game_ai")).toHaveLength(1));
  expect(calls("check_ask_log_permission")).toEqual([]);
});

it("with the switch off the question still waits on the card", async () => {
  await askInThePanel({});
  expect(calls("check_ask_log_permission").map((c) => c.args)).toEqual([[CRASH, "548430", "Deep Rock Galactic"]]);
  expect(document.querySelector(".bonsai-held-question")?.textContent).toBe(CRASH);
  expect(calls("start_background_game_ai")).toEqual([]);
});

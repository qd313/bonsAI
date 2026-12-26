/**
 * Title: The real plugin: an older file opens on its new word, and a pick writes that word alone
 * Purpose: Mount the whole plugin the way Decky does on settings saved by 0.6.0 and look at the question box as the Deck
 *          check OLD-SETTINGS does: the button's word, and what a question then sends. Nothing tells the person about the
 *          change and no box opens. Then pick another choice in the menu: only `answer_control` is written, and the old
 *          mode, style and thinking stay in the file, so going back to 0.6.0 loses nothing.
 * Used for: `npx vitest run src/index.answerControl.test.tsx`; the wiring in index.tsx and useMainTabPayload.tsx.
 * Solves: The menu's and the hook's own tests pass even when index.tsx never joins the two.
 * Does not: Run the back end's own reading of the old file (its tests do), or the AI.
 */
import type React from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { defaultSettingsFixture } from "./test-harness/rpcFixtures";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";
import { THINKING_NOTICE_STORAGE_KEY } from "./features/plugin-shell/useDisclaimerAndLocalRuntimeGates";

const callMock = vi.hoisted(() => vi.fn());
vi.mock("./shared/deckyCall", async (importOriginal) => ({
  ...(await importOriginal<typeof import("./shared/deckyCall")>()),
  callDeckyWithTimeout: callMock,
}));

/* Steam's text field with a real one inside, so that a question can be typed. */
vi.mock("@decky/ui", async () => {
  const stubs = await import("./test-harness/fakeDeckyUi");
  const TextField = (p: Record<string, unknown>) => (
    <textarea value={String(p.value ?? "")} onChange={p.onChange as React.ChangeEventHandler<HTMLTextAreaElement>} />
  );
  return { ...stubs, TextField };
});

const argsOf = (method: string) =>
  getRpcCallLog().filter((c) => c.method === method).map((c) => c.args[0] as Record<string, unknown>);
const settle = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

async function openWith(saved: Record<string, unknown>) {
  const { answer_control: _new, ...older } = defaultSettingsFixture() as unknown as Record<string, unknown>;
  setRpcHandler("load_settings", () => ({ ...older, ...saved }));
  vi.resetModules();
  const plugin = (await import("./index")).default as { content?: unknown };
  const { container } = render(plugin.content as React.ReactElement);
  const button = () => container.querySelector<HTMLElement>(".bonsai-ask-mode-trigger");
  await waitFor(() => expect(button()).not.toBeNull());
  await settle(100);
  return { container, button: () => button()! };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  window.localStorage.clear();
  callMock.mockImplementation(async (method: string, args: unknown[]) => dispatchFakeRpc(method, args));
});
afterEach(() => {
  cleanup();
  callMock.mockReset();
});

describe("settings saved by the version before", () => {
  it.each([
    [{ ask_mode: "speed", reply_verbosity: "balanced", ask_think_effort: "off" }, "Auto"],
    [{ ask_mode: "strategy", reply_verbosity: "balanced", ask_think_effort: "low" }, "Auto"],
    [{ ask_mode: "speed", reply_verbosity: "terse", ask_think_effort: "off" }, "Quick"],
    [{ ask_mode: "expert", reply_verbosity: "balanced", ask_think_effort: "off" }, "Auto"],
    [{ answer_control: "deep" }, "Auto"],
  ])("%o opens on %s", async (saved, word) => {
    const { container, button } = await openWith(saved);
    expect(button().textContent).toBe(word);
    expect(container.querySelector(".bonsai-ask-mode-dot")).toBeNull();
  });

  it("Expert became Auto: a pick of Quick writes that one word, and the old mode stays as it was", async () => {
    const { container, button } = await openWith({ ask_mode: "expert", reply_verbosity: "detailed", ask_think_effort: "off" });
    fireEvent.click(button());
    const quick = Array.from(container.querySelectorAll<HTMLElement>('[role="menuitem"]')).find((r) => r.textContent!.startsWith("Quick"))!;
    fireEvent.click(quick);
    expect(button().textContent).toBe("Quick");
    await settle(600);
    const written = argsOf("save_settings");
    expect(written.at(-1)).toMatchObject({ answer_control: "quick" });
    for (const patch of written) {
      for (const old of ["ask_mode", "reply_verbosity", "ask_think_effort"]) expect(Object.keys(patch)).not.toContain(old);
    }
  });

  /* The tab is on: with it hidden these three go back to Auto (useDeveloperTabPayload.tsx). */
  it.each(["tune_mode", "tune_length", "tune_thinking"])("%s overrules the choice: the button carries the dot", async (tuning) => {
    const value = { tune_mode: "expert", tune_length: "terse", tune_thinking: "low" }[tuning];
    const { container, button } = await openWith({ answer_control: "auto", show_developer_tab: true, [tuning]: value });
    expect(button().textContent).toBe("Auto");
    expect(container.querySelector(".bonsai-ask-mode-dot")).not.toBeNull();
  });

  it.each([
    ["no yes to thinking: the old Expert goes along as Auto, without it", null, undefined],
    ["the yes was given before: it goes along", "1", true],
  ])("%s", async (_name, accepted, thinkingOk) => {
    if (accepted) window.localStorage.setItem(THINKING_NOTICE_STORAGE_KEY, accepted);
    const { container } = await openWith({ ask_mode: "expert", unified_input_persistence_mode: "no_persist" });
    fireEvent.change(container.querySelector(".bonsai-unified-input-host textarea")!, { target: { value: "Best charms early on?" } });
    await settle(50);
    fireEvent.click(container.querySelector<HTMLElement>('button[aria-label="Ask"]')!);
    await waitFor(() => expect(argsOf("start_background_game_ai")).toHaveLength(1));
    const sent = argsOf("start_background_game_ai")[0]!;
    expect(sent).toMatchObject({ answer_control: "auto", ask_mode: "auto" });
    expect(sent.thinking_ok).toBe(thinkingOk);
  });
});

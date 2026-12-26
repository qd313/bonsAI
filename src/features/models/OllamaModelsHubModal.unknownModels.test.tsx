/**
 * Title: The Advanced switch "Use models bonsAI does not know" works
 *
 * Purpose: Pins the only way to the licence level "Any installed model". Before, the switch set an unlock that the save
 * dropped again, because the level never moved with it, so a model of a person's own could not be used at all. Now the switch is
 * the level: it is saved with Done, dropped by Cancel, and it and "Open source only" are never both on. The list says at
 * each model bonsAI does not know whether it is used. The real hub and Browse box are drawn; each save goes through the
 * real opener's save and the real settings clean-up, which is where the switch used to be lost.
 *
 * Does not: ask a question (tests/test_unknown_model_level.py does) or place Steam's ring.
 */
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, renderHook, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({
  toggles: {} as Record<string, { checked: boolean; description: string; onChange: (on: boolean) => void }>,
  confirm: null as { onOK: () => void; onCancel: () => void } | null,
  view: null as { container: HTMLElement; unmount: () => void } | null,
}));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { render: draw } = await import("@testing-library/react");
  return {
    ...stubs,
    ToggleField: (props: { label: string; checked: boolean; description: string; onChange: (on: boolean) => void }) => {
      hoisted.toggles[props.label] = props;
      return <div data-switch={props.label} />;
    },
    ConfirmModal: (props: { onOK: () => void; onCancel: () => void }) => {
      hoisted.confirm = props;
      return <stubs.ConfirmModal {...props} />;
    },
    showModal: (el: ReactElement) => {
      hoisted.view = draw(el);
      return { Close: () => hoisted.view?.unmount(), Update: () => {} };
    },
  };
});

import { toaster } from "@decky/api";
import { useOllamaModelsHubModal, type UseOllamaModelsHubModalArgs } from "./useOllamaModelsHubModal";
import { normalizeSettings } from "../settings/bonsaiSettingsNormalizers";
import { resetPullModelsBoxMemory } from "./pull-box/pullModelsBoxMemory";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../test-harness/rpcFixtures";
import type { ModelPolicyTierId } from "./modelPolicy";

const SWITCH = "Use models bonsAI does not know";
const MINE = "my-model:latest";
const NOT_USED = "Not used. Allow it under Advanced.";
const ALLOWED = "Allowed. bonsAI does not know it.";

/** What is on disk: the saved level and its switch, cleaned up the way the plugin does on every save and load. */
let saved: { tier: ModelPolicyTierId; unlocked: boolean };
const keep = (raw: Record<string, unknown>) => {
  const s = normalizeSettings(raw as never);
  saved = { tier: s.model_policy_tier, unlocked: s.model_policy_non_foss_unlocked };
  return s;
};

async function openBox(host: Partial<UseOllamaModelsHubModalArgs["tryOrderHost"]> = {}) {
  const args = {
    modelPolicyTier: saved.tier,
    modelPolicyNonFossUnlocked: saved.unlocked,
    modelAllowHighVramFallbacks: false,
    setModelPolicyTier: vi.fn(),
    setModelPolicyNonFossUnlocked: vi.fn(),
    setModelAllowHighVramFallbacks: vi.fn(),
    activeRoutingTag: null,
    tryOrderHost: { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false, ...host },
    buildSettingsPayload: (patch?: object) => ({ ...patch }),
    hydrateFromSettings: vi.fn(),
    pauseDebouncedSettingsSave: async () => {},
    goToOllamaTab: vi.fn(),
    openModelPolicyReadme: vi.fn(),
    captureSessionBeforeModal: vi.fn(),
    finalizeShowModalAndRestoreActiveTab: (close: () => void) => close(),
  } satisfies UseOllamaModelsHubModalArgs;
  const { result } = renderHook(() => useOllamaModelsHubModal(args));
  act(() => result.current.openOllamaModelsHub());
  const c = hoisted.view!.container;
  await waitFor(() => expect(c.querySelector(".bonsai-pullmodels-header")?.textContent).toMatch(/Installed.*\(\d+\)/));
  return c;
}
const advanced = (c: HTMLElement) => fireEvent.click(c.querySelector(".bonsai-models-hub-advanced-link")!);
const setSwitch = (on: boolean) => act(() => hoisted.toggles[SWITCH]!.onChange(on));
const openSource = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-switch")).find((b) => b.textContent === "Open source only")!;
const openSourceOn = (c: HTMLElement) => openSource(c).getAttribute("aria-pressed") === "true";
const done = () => act(async () => hoisted.confirm!.onOK());
const cancel = () => act(async () => hoisted.confirm!.onCancel());
const saves = () => getRpcCallLog().filter((x) => x.method === "save_settings");
async function row(c: HTMLElement, tag: string): Promise<HTMLElement> {
  return waitFor(() => {
    const found = Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find((r) => r.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent === tag);
    expect(found).toBeDefined();
    return found!;
  });
}
const isDim = (r: HTMLElement) => r.classList.contains("bonsai-pullmodels-table-row--dim");

const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  hoisted.toggles = {};
  vi.mocked(toaster.toast).mockClear();
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  saved = { tier: "open_source_only", unlocked: false };
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("save_settings", (payload) => keep(payload as Record<string, unknown>));
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["gemma4:e2b-it-qat", MINE, "nomic-embed-text:latest"] }));
  Element.prototype.scrollIntoView = function () {};
});
afterEach(() => {
  hoisted.view?.unmount();
  Element.prototype.scrollIntoView = originalScroll;
  document.body.innerHTML = "";
});

describe("the switch", () => {
  it("is off to begin with, and says what it does and what it turns off", async () => {
    const c = await openBox();
    advanced(c);
    expect(hoisted.toggles[SWITCH]).toMatchObject({
      checked: false,
      description: "bonsAI cannot check what such a model is, how well it answers or what its licence allows. This also turns off “Open source only”.",
    });
    expect(c.textContent).not.toMatch(/Tier \d/);
  });

  it("on and Done: saved as Any installed model, still on the next time, and Open source only shows off", async () => {
    let c = await openBox();
    expect(openSourceOn(c)).toBe(true);
    advanced(c);
    setSwitch(true);
    expect(hoisted.toggles[SWITCH]!.checked).toBe(true);
    advanced(c);
    expect(openSourceOn(c)).toBe(false);
    await done();
    expect(saved).toEqual({ tier: "non_foss", unlocked: true });
    c = await openBox();
    expect(openSourceOn(c)).toBe(false);
    advanced(c);
    expect(hoisted.toggles[SWITCH]!.checked).toBe(true);
  });

  it("goes off when Open source only is turned on again", async () => {
    saved = { tier: "non_foss", unlocked: true };
    const c = await openBox();
    fireEvent.click(openSource(c));
    expect(openSourceOn(c)).toBe(true);
    advanced(c);
    expect(hoisted.toggles[SWITCH]!.checked).toBe(false);
    await done();
    expect(saved).toEqual({ tier: "open_source_only", unlocked: false });
  });

  it.each([
    ["on", "open_source_only"],
    ["off", "open_weight"],
  ] as const)("tried and turned off again: Open source only is %s, as it was before", async (_was, tier) => {
    saved = { tier, unlocked: false };
    const c = await openBox();
    advanced(c);
    setSwitch(true);
    // A look at the list in between does not lose it.
    advanced(c);
    expect(openSourceOn(c)).toBe(false);
    advanced(c);
    setSwitch(false);
    advanced(c);
    expect(openSourceOn(c)).toBe(tier === "open_source_only");
    await done();
    expect(saved).toEqual({ tier, unlocked: false });
  });

  it("on from an earlier day and turned off: Open source only goes on, the stricter default", async () => {
    saved = { tier: "non_foss", unlocked: true };
    const c = await openBox();
    advanced(c);
    setSwitch(false);
    advanced(c);
    expect(openSourceOn(c)).toBe(true);
    await done();
    expect(saved).toEqual({ tier: "open_source_only", unlocked: false });
  });

  it("Cancel drops it", async () => {
    const c = await openBox();
    advanced(c);
    setSwitch(true);
    await cancel();
    expect(saves()).toHaveLength(0);
    expect(saved).toEqual({ tier: "open_source_only", unlocked: false });
  });

  it("nothing but the switch turns it on: opening, Open source only both ways and Done leave it off", async () => {
    const c = await openBox();
    for (const level of ["open_weight", "open_source_only"] as const) {
      fireEvent.click(openSource(c));
      advanced(c);
      expect(hoisted.toggles[SWITCH]!.checked).toBe(false);
      advanced(c);
      expect(openSourceOn(c)).toBe(level === "open_source_only");
    }
    await done();
    expect(saved).toEqual({ tier: "open_source_only", unlocked: false });
  });
});

describe("a model bonsAI does not know, in the list", () => {
  it("off: dimmed, with the way to allow it, and its star says the same", async () => {
    const c = await openBox();
    const mine = await row(c, MINE);
    expect(isDim(mine)).toBe(true);
    expect(mine.textContent).toContain(NOT_USED);
    fireEvent.click(mine.querySelector(".bonsai-pullmodels-slot")!);
    await waitFor(() => expect(toaster.toast).toHaveBeenCalledWith(expect.objectContaining({ title: MINE, body: NOT_USED })));
    // Known models and the note-search model say nothing of the kind.
    expect((await row(c, "gemma4:e2b-it-qat")).textContent).not.toContain("Not used");
    expect((await row(c, "nomic-embed-text:latest")).textContent).not.toContain("Not used");
  });

  it("on: not dimmed, and allowed, at once and before Done", async () => {
    const c = await openBox();
    advanced(c);
    setSwitch(true);
    advanced(c);
    const mine = await row(c, MINE);
    expect(isDim(mine)).toBe(false);
    expect(mine.textContent).toContain(ALLOWED);
    expect(mine.textContent).not.toContain(NOT_USED);
  });

  it("with the AI on a PC, the PC's own rows say it too", async () => {
    const c = await openBox({ ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" });
    await waitFor(() => expect(c.querySelector(".bonsai-pullmodels-table-row--pc")).not.toBeNull());
    const mine = Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--pc")).find((r) => r.textContent!.includes(MINE))!;
    expect(isDim(mine)).toBe(true);
    expect(mine.textContent).toContain(NOT_USED);
  });
});

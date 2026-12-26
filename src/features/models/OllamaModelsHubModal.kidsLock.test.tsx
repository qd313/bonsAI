/**
 * Title: Under the Kids lock the two model switches stay as they were left
 *
 * Purpose: Pins board 25, tab 8, A: while Steam's parental controls are on, "Open source only" and "Use models bonsAI
 *   does not know" are greyed, a press changes nothing and says why, and neither is put to "off" by the lock. "Open
 *   source only" switched off would allow more, so no other road (the "Allow this model?" box a queued model raises)
 *   may turn it off either. The lock is read again at the moment of every press, so one that comes on while the box is
 *   open counts. "Fits this Deck" and "Allow high-VRAM models in routing" stay usable. The real hub and Browse box are
 *   drawn, and each save goes through the real opener's save and the real settings clean-up.
 *
 * Does not: place Steam's ring (PullModelsFiltersStrip.kidsLock.test.tsx walks the strip).
 */
import type { ReactElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, renderHook, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

type Toggle = { checked: boolean; disabled?: boolean; onChange: (on: boolean) => void };
const hoisted = vi.hoisted(() => ({
  toggles: {} as Record<string, unknown>,
  focusables: new WeakMap<Element, Record<string, unknown>>(),
  confirm: null as { onOK: () => void; onCancel: () => void } | null,
  view: null as { container: HTMLElement; unmount: () => void } | null,
  boxes: 0,
  lastBox: null as ReactElement | null,
}));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const React = await import("react");
  const { render: draw } = await import("@testing-library/react");
  return {
    ...stubs,
    ToggleField: (props: { label: string; checked: boolean }) => {
      hoisted.toggles[props.label] = props;
      return <div data-switch={props.label} />;
    },
    Focusable: React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Kept(props, ref) {
      const { onOKButton, ...rest } = props;
      return (
        <stubs.Focusable
          {...rest}
          ref={(el: HTMLDivElement | null) => {
            if (el) hoisted.focusables.set(el, { onOKButton });
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
        />
      );
    }),
    ConfirmModal: (props: { onOK: () => void; onCancel: () => void }) => {
      hoisted.confirm = props;
      return <stubs.ConfirmModal {...props} />;
    },
    showModal: (el: ReactElement) => {
      hoisted.boxes += 1;
      hoisted.lastBox = el;
      hoisted.view ??= draw(el);
      return { Close: () => {}, Update: () => {} };
    },
  };
});

import { toaster } from "@decky/api";
import { useOllamaModelsHubModal, type UseOllamaModelsHubModalArgs } from "./useOllamaModelsHubModal";
import { setPermissionBridge } from "../permissions/savePermission";
import { normalizeSettings } from "../settings/bonsaiSettingsNormalizers";
import { resetPullModelsBoxMemory } from "./pull-box/pullModelsBoxMemory";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../test-harness/rpcFixtures";
import type { ModelPolicyTierId } from "./modelPolicy";

const UNKNOWN = "Use models bonsAI does not know";
const HIGH_VRAM = "Allow high-VRAM models in routing";
const NOTE = { title: "AI models", body: "Parental controls keep this switch as it is.", duration: 3200 };
const LINE =
  "Parental controls active: “Open source only” and “Use models bonsAI does not know” stay as they are. They come back when Steam unlocks.";

let saved: { tier: ModelPolicyTierId; unlocked: boolean };
const keep = (raw: Record<string, unknown>) => {
  const s = normalizeSettings(raw as never);
  saved = { tier: s.model_policy_tier, unlocked: s.model_policy_non_foss_unlocked };
  return s;
};

const lock = (on: boolean) =>
  setPermissionBridge({
    enabled: false,
    kidsLockActive: on,
    capabilities: {} as never,
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });

async function openBox() {
  const args = {
    modelPolicyTier: saved.tier,
    modelPolicyNonFossUnlocked: saved.unlocked,
    modelAllowHighVramFallbacks: false,
    setModelPolicyTier: vi.fn(),
    setModelPolicyNonFossUnlocked: vi.fn(),
    setModelAllowHighVramFallbacks: vi.fn(),
    activeRoutingTag: null,
    tryOrderHost: { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false },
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
const toggle = (label: string) => hoisted.toggles[label] as Toggle;
const openSource = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-switch")).find((b) => b.textContent === "Open source only")!;
const fits = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-switch")).find((b) => b.textContent === "Fits this Deck")!;
const pressed = (el: HTMLElement) => el.getAttribute("aria-pressed") === "true";
const done = () => act(async () => hoisted.confirm!.onOK());
const tickOpenWeight = async (c: HTMLElement) => {
  const star = await waitFor(() => {
    const found = c.querySelector<HTMLElement>('[aria-label="Select qwen2.5vl:3b to pull"]');
    expect(found).not.toBeNull();
    return found!;
  });
  fireEvent.click(star);
};

const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  hoisted.toggles = {};
  hoisted.boxes = 0;
  vi.mocked(toaster.toast).mockClear();
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  saved = { tier: "open_source_only", unlocked: false };
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("save_settings", (payload) => keep(payload as Record<string, unknown>));
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] }));
  Element.prototype.scrollIntoView = function () {};
  lock(true);
});
afterEach(() => {
  hoisted.view?.unmount();
  hoisted.view = null;
  setPermissionBridge(null);
  Element.prototype.scrollIntoView = originalScroll;
  document.body.innerHTML = "";
});

describe("Open source only, in the list", () => {
  it.each(["open_source_only", "open_weight", "non_foss"] as const)("greyed, shown as it was left (%s), and a press changes nothing and says why", async (tier) => {
    saved = { tier, unlocked: tier === "non_foss" };
    const c = await openBox();
    const sw = openSource(c);
    expect(sw.getAttribute("data-bonsai-kids-locked")).toBe("true");
    expect(sw.getAttribute("aria-disabled")).toBe("true");
    expect(sw.hasAttribute("disabled"), "a disabled button could not be reached by the D-pad").toBe(false);
    expect(pressed(sw)).toBe(tier === "open_source_only");
    fireEvent.click(sw);
    expect(pressed(openSource(c))).toBe(tier === "open_source_only");
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
    await done();
    expect(saved).toEqual({ tier, unlocked: tier === "non_foss" });
  });

  it("is checked at the press: a lock that came on after the box was drawn still holds", async () => {
    lock(false);
    const c = await openBox();
    lock(true);
    fireEvent.click(openSource(c));
    expect(pressed(openSource(c))).toBe(true);
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
  });

  it("Fits this Deck stays usable", async () => {
    const c = await openBox();
    expect(fits(c).hasAttribute("data-bonsai-kids-locked")).toBe(false);
    fireEvent.click(fits(c));
    expect(pressed(fits(c))).toBe(false);
  });
});

describe("the Advanced screen", () => {
  it("says the line, greys Use models bonsAI does not know where it was left, and leaves high-VRAM usable", async () => {
    saved = { tier: "non_foss", unlocked: true };
    const c = await openBox();
    advanced(c);
    expect(c.querySelector('[data-bonsai-kids-lock-banner="1"]')?.textContent).toBe(LINE);
    expect(toggle(UNKNOWN)).toMatchObject({ checked: true, disabled: true });
    expect(toggle(HIGH_VRAM).disabled).toBeFalsy();
    act(() => toggle(HIGH_VRAM).onChange(true));
    expect(toggle(HIGH_VRAM).checked).toBe(true);
  });

  it("a press on the greyed switch, by A or by finger, says why", async () => {
    const c = await openBox();
    advanced(c);
    const wrap = c.querySelector(`[data-switch="${UNKNOWN}"]`)!.parentElement!;
    fireEvent.click(wrap);
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
    vi.mocked(toaster.toast).mockClear();
    const ok = hoisted.focusables.get(wrap)!.onOKButton as () => void;
    act(() => ok());
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
  });

  it("is checked at the press: a switch drawn before the lock changes nothing once it is on", async () => {
    lock(false);
    const c = await openBox();
    advanced(c);
    lock(true);
    act(() => toggle(UNKNOWN).onChange(true));
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
    await done();
    expect(saved).toEqual({ tier: "open_source_only", unlocked: false });
  });

  it("not locked: no line, and the switch works as before", async () => {
    lock(false);
    const c = await openBox();
    advanced(c);
    expect(c.querySelector('[data-bonsai-kids-lock-banner="1"]')).toBeNull();
    expect(toggle(UNKNOWN).disabled).toBeFalsy();
  });
});

describe("the other road to switching Open source only off", () => {
  it("queuing a model that is not open source raises no box that would turn it off", async () => {
    const c = await openBox();
    const boxes = hoisted.boxes;
    await tickOpenWeight(c);
    expect(hoisted.boxes).toBe(boxes);
    expect(pressed(openSource(c))).toBe(true);
    expect(getRpcCallLog().filter((x) => x.method === "save_settings")).toHaveLength(0);
  });

  it("an \"Allow this model?\" box already open when the lock comes on turns nothing off", async () => {
    lock(false);
    const c = await openBox();
    await tickOpenWeight(c);
    lock(true);
    const box = hoisted.lastBox as ReactElement<{ onAction: () => void }>;
    await act(async () => box.props.onAction());
    expect(pressed(openSource(c))).toBe(true);
    expect(getRpcCallLog().filter((x) => x.method === "save_settings")).toHaveLength(0);
    expect(toaster.toast).toHaveBeenCalledWith(NOTE);
  });
});

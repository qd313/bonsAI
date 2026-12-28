/**
 * Title: The greyed switch is still a stop for the D-pad
 *
 * Purpose: Under the Kids lock "Open source only" is greyed (board 25, tab 8, A). This walks the real box with Steam's
 *   ring modelled and checks that the ring still meets it going Right and Left, once each way, and that A on it changes
 *   nothing and says why.
 *
 * Does not: walk with the page's focus gone. The box is Steam's own popup, not the panel, and the strip moves with a
 *   plain focus() between siblings whether the lock is on or not (PullModelsFiltersStrip.test.tsx).
 */
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { act, configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ propsByEl: new WeakMap<Element, Record<string, unknown>>() }));
vi.mock("@decky/ui", async () => (await import("../../../test-harness/modelsBoxDpad")).dpadDeckyUi(hoisted.propsByEl));

import { toaster } from "@decky/api";
import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import { setPermissionBridge } from "../../permissions/savePermission";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { putSteamRingOn, steamRingHolder } from "../../../test-harness/steamRing";
import { DialogStandIn, pressDpad, sameContainerFocusFollows } from "../../../test-harness/modelsBoxDpad";

const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  resetFakeDeckyRpc();
  resetPullModelsBoxMemory();
  vi.mocked(toaster.toast).mockClear();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["qwen3.5:4b"] }));
  Element.prototype.scrollIntoView = function () {};
  document.addEventListener("focusin", sameContainerFocusFollows);
  setPermissionBridge({
    enabled: false,
    kidsLockActive: true,
    capabilities: {} as never,
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
});
afterEach(() => {
  setPermissionBridge(null);
  document.removeEventListener("focusin", sameContainerFocusFollows);
  Element.prototype.scrollIntoView = originalScroll;
  document.body.innerHTML = "";
});

it("Right and Left meet the greyed switch once each way, and A on it does nothing but say why", async () => {
  const onCommit = vi.fn().mockResolvedValue(undefined);
  const { container } = render(
    <DialogStandIn>
      <OllamaModelsHubModal
        activeRoutingTag={null}
        modelPolicyTier="open_source_only"
        modelPolicyNonFossUnlocked={false}
        modelAllowHighVramFallbacks={false}
        onCommitOllamaModelsHub={onCommit}
        onReadModelPolicy={vi.fn()}
        onClose={vi.fn()}
      />
    </DialogStandIn>,
  );
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-list")?.getAttribute("aria-busy")).toBe("false"));
  const strip = container.querySelector<HTMLElement>(".bonsai-pullmodels-strip")!;
  Array.from(strip.querySelectorAll<HTMLElement>("button")).forEach((b, i) => {
    b.getBoundingClientRect = () =>
      ({ left: i * 140, top: 100, width: 134, height: 24, right: i * 140 + 134, bottom: 124, x: i * 140, y: 100, toJSON: () => ({}) }) as DOMRect;
  });
  const [fits, open, fold] = Array.from(strip.querySelectorAll<HTMLElement>("button"));
  putSteamRingOn(fits!);
  const walk = [steamRingHolder()];
  for (const dir of ["Right", "Right", "Left", "Left"] as const) {
    expect(pressDpad(hoisted.propsByEl, dir)).toBe(true);
    walk.push(steamRingHolder());
  }
  expect(walk).toEqual([fits, open, fold, open, fits]);
  expect(open!.getAttribute("data-bonsai-kids-locked")).toBe("true");

  putSteamRingOn(open!);
  const ok = hoisted.propsByEl.get(open!)!.onOKButton as (e: { stopPropagation: () => void }) => void;
  act(() => ok({ stopPropagation: () => {} }));
  expect(open!.getAttribute("aria-pressed")).toBe("true");
  expect(steamRingHolder()).toBe(open);
  expect(toaster.toast).toHaveBeenCalledWith({ title: "AI models", body: "Parental controls keep this switch as it is.", duration: 3200 });
});

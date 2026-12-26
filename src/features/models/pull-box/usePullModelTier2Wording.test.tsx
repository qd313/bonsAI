/**
 * Title: The two "Allow this model?" boxes talk about the model(s) being pulled, in plain words
 *
 * Purpose: Before a model whose maker has its own terms is downloaded while "Open source only" is on, a box asks.
 * These pin its words as drawn (mock-up board 21, tab 5): what the model is, what its terms may limit, and that
 * a yes turns "Open source only" off and where to turn it back on. No reply is involved when a model is only about
 * to be pulled, so none is named. The boxes' buttons and actions are covered elsewhere.
 */
import { act, render, renderHook } from "@testing-library/react";
import type { ReactElement, ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PullModelEntry } from "../pullModelCatalog";

type BoxProps = { title?: unknown; body?: ReactNode };

const hoisted = vi.hoisted(() => ({ box: null as BoxProps | null }));

vi.mock("@decky/ui", () => ({
  ConfirmModal: () => null,
  showModal: (el: ReactElement<BoxProps>) => {
    hoisted.box = el.props;
    return { Close: () => {}, Update: () => {} };
  },
}));
vi.mock("../../downloads/downloadNotice", () => ({ confirmDownload: async () => false }));
vi.mock("../../../shared/deckyCall", () => ({
  DECKY_RPC_TIMEOUT_MS: 1000,
  formatDeckyRpcError: String,
  callDeckyWithTimeout: async () => ({ accepted: true }),
}));
vi.mock("@decky/api", () => ({ toaster: { toast: () => {} } }));

import { usePullModelSubmitSelected } from "./usePullModelSubmitSelected";
import { usePullModelTier2Confirm } from "./usePullModelTier2Confirm";

const ENTRY = { tag: "gemma3:4b", sizeGb: 3.3, licenseClass: "open_weight" } as unknown as PullModelEntry;

function textOfBox(): string {
  const { container } = render(<div>{hoisted.box?.body}</div>);
  return container.textContent ?? "";
}

beforeEach(() => {
  hoisted.box = null;
});

const AFTER = "This turns “Open source only” off. You can turn it on again in AI models.";

describe('"Allow this model?" before a pull (Pull selected)', () => {
  it("names the model and what turning it off is for, and does not mention a reply", async () => {
    const hook = renderHook(() =>
      usePullModelSubmitSelected({
        selectedTags: new Set(["gemma3:4b"]),
        modelPolicyTier: "open_source_only",
        mergedCatalog: [ENTRY],
        onApplyTier2Policy: () => {},
        completeNestedModalClose: (close) => close(),
        onPullAccepted: () => {},
        setPullBusy: () => {},
        openWeightTierConfirmedRef: { current: new Set() },
      })
    ).result.current;
    await act(() => hook.onPullSelected());

    expect(hoisted.box?.title).toBe("Allow this model?");
    const text = textOfBox();
    expect(text).toBe(`gemma3:4b is not open source. Its maker sets the terms, and they may limit use or sharing.${AFTER}`);
    expect(text).not.toMatch(/Tier \d/);
    expect(text.toLowerCase()).not.toContain("reply");
    expect(text).not.toContain("This reply used");
  });

  it("says it in the plural for several models, at most 40 words", async () => {
    const hook = renderHook(() =>
      usePullModelSubmitSelected({
        selectedTags: new Set(["gemma3:4b", "llama3.2:3b"]),
        modelPolicyTier: "open_source_only",
        mergedCatalog: [ENTRY, { ...ENTRY, tag: "llama3.2:3b" }],
        onApplyTier2Policy: () => {},
        completeNestedModalClose: (close) => close(),
        onPullAccepted: () => {},
        setPullBusy: () => {},
        openWeightTierConfirmedRef: { current: new Set() },
      })
    ).result.current;
    await act(() => hook.onPullSelected());
    expect(hoisted.box?.title).toBe("Allow these models?");
    const text = textOfBox();
    expect(text).toBe(`gemma3:4b, llama3.2:3b are not open source. Their makers set the terms, and they may limit use or sharing.${AFTER}`);
    expect(text.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(40);
  });
});

describe('"Allow this model?" for one model (one model ticked)', () => {
  it("says the same plain thing, and does not mention a reply", () => {
    const hook = renderHook(() =>
      usePullModelTier2Confirm({
        modelPolicyTier: "open_source_only",
        onApplyTier2Policy: () => {},
        openWeightTierConfirmedRef: { current: new Set() },
      })
    ).result.current;
    hook.confirmOpenWeightTierIfNeeded(ENTRY, () => {});

    expect(hoisted.box?.title).toBe("Allow this model?");
    const text = textOfBox();
    expect(text).toBe(`gemma3:4b is not open source. Its maker sets the terms, and they may limit use or sharing.${AFTER}`);
    expect(text.toLowerCase()).not.toContain("reply");
  });

  it("is at most 40 words and names no level", () => {
    const hook = renderHook(() =>
      usePullModelTier2Confirm({
        modelPolicyTier: "open_source_only",
        onApplyTier2Policy: () => {},
        openWeightTierConfirmedRef: { current: new Set() },
      })
    ).result.current;
    hook.confirmOpenWeightTierIfNeeded(ENTRY, () => {});
    const text = textOfBox();
    expect(text.split(/\s+/).filter(Boolean).length).toBeLessThanOrEqual(40);
    expect(text).not.toMatch(/Tier|open-weight/);
  });
});

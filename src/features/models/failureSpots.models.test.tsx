/**
 * Title: The model pop-ups say what did not work, then the real error
 *
 * Purpose: Pulling, deleting, pinning, saving the order and reading the list: a call that times out and one that throws
 * each give a pop-up with a plain title and the real error as its body.
 */
import { act, fireEvent, render, renderHook } from "@testing-library/react";
import type { ReactElement } from "react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ box: null as ReactElement | null }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: ReactElement) => {
    hoisted.box = el;
  }),
);
vi.mock("../downloads/downloadNotice", async (original) => ({
  ...(await original<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async () => true,
}));

import { FAILING_WAYS, passTheTime, popUps } from "../../test-harness/failingCalls";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../test-harness/rpcFixtures";
import { usePullModelCatalogRefresh } from "./pull-box/usePullModelCatalogRefresh";
import { usePullModelCustomTagPull } from "./pull-box/usePullModelCustomTagPull";
import { usePullModelDeleteConfirm } from "./pull-box/usePullModelDeleteConfirm";
import { usePullModelPinForAsk } from "./pull-box/usePullModelPinForAsk";
import { usePullModelSubmitSelected } from "./pull-box/usePullModelSubmitSelected";
import { useTryOrderPlaces, type TryOrderPlaces } from "./useTryOrderPlaces";

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function expectPopUp(title: string, error: RegExp) {
  // The list is read twice (the quick list, then the full one), so its pop-up can come twice.
  expect(new Set(popUps().map((p) => p.title))).toEqual(new Set([title]));
  expect(popUps()[0]?.body).toMatch(error);
}

describe.each(FAILING_WAYS)("a call that $way", ({ handler, error }) => {
  it("pulling a typed name", async () => {
    setRpcHandler("pull_ollama_models", handler);
    const { result } = renderHook(() =>
      usePullModelCustomTagPull({
        customTagInput: "qwen3.5:4b",
        customPullBusy: false,
        pullBusy: false,
        onPullAccepted: () => {},
        focusCustomTagChip: () => true,
        setCustomPullBusy: () => {},
        setCustomTagInput: () => {},
        setCustomTagEntryOpen: () => {},
        focusAfterRedraw: () => {},
      } as never),
    );
    void result.current.onPullCustomTag();
    await passTheTime();
    expectPopUp("The download did not start", error);
  });

  it("pulling the ticked models", async () => {
    setRpcHandler("fetch_ollama_catalog_metadata", () => ({ tags: {} }));
    setRpcHandler("pull_ollama_models", handler);
    const { result } = renderHook(() =>
      usePullModelSubmitSelected({
        selectedTags: new Set(["qwen3.5:4b"]),
        modelPolicyTier: "non_foss",
        mergedCatalog: [],
        onApplyTier2Policy: async () => {},
        completeNestedModalClose: (close: () => void) => close(),
        onBeforeNestedDeckyModal: () => {},
        onPullAccepted: () => {},
        setPullBusy: () => {},
        openWeightTierConfirmedRef: { current: true },
      } as never),
    );
    void result.current.onPullSelected();
    await passTheTime();
    expectPopUp("The download did not start", error);
  });

  it("removing a model", async () => {
    setRpcHandler("delete_ollama_model", handler);
    const { result } = renderHook(() =>
      usePullModelDeleteConfirm({
        activeRoutingTag: null,
        completeNestedModalClose: (close) => close(),
        refreshInstalledAndMeta: async () => {},
        setSelectedTags: () => {},
        setDeleteBusyTag: () => {},
      }),
    );
    result.current.confirmDelete("qwen3.5:4b", 3.4);
    const box = render(hoisted.box!);
    fireEvent.click(box.getByRole("button", { name: /Remove|Delete/ }));
    await passTheTime();
    expectPopUp("The model was not removed", error);
  });

  it("choosing the model for Ask", async () => {
    setRpcHandler("save_settings", handler);
    const { result } = renderHook(() =>
      usePullModelPinForAsk({ pinnedAskTag: null, setPinBusyTag: () => {}, setPinnedAskTag: () => {} }),
    );
    void result.current.pinModelForAsk(null, "qwen3.5:4b");
    await passTheTime();
    expectPopUp("The model for Ask was not changed", error);
  });

  it("saving the order of models", async () => {
    setRpcHandler("save_settings", handler);
    const box: { latest: TryOrderPlaces | null } = { latest: null };
    function Probe() {
      box.latest = useTryOrderPlaces({
        host: {
          ollamaLocalOnDeck: true,
          ollamaIp: "",
          textModelRoutingOrder: [],
          visionModelRoutingOrder: [],
          modelAllowHighVramFallbacks: true,
        },
        deckInstalled: new Set(["a:1b", "b:1b"]),
        deckLoading: false,
        refreshKey: null,
      });
      return null;
    }
    render(<Probe />);
    await passTheTime();
    act(() => void box.latest!.move("a:1b", 1));
    await passTheTime();
    expectPopUp("The new order was not saved", error);
  });

  it("reading the model list", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["qwen3.5:4b"] }));
    setRpcHandler("fetch_ollama_catalog_metadata", handler);
    const { result } = renderHook(() =>
      usePullModelCatalogRefresh({
        setInstalledTags: () => {},
        setSizeSource: () => {},
        setLiveSizeGbByTag: () => {},
        setLoadingMeta: () => {},
      } as never),
    );
    void result.current.refreshInstalledAndMeta();
    await passTheTime();
    expectPopUp("The model list was not updated", error);
  });
});

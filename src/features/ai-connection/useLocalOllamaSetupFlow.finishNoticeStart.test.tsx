/**
 * Title: "Local Ollama setup complete" after a press that opened a box first
 *
 * Purpose: Update and the tab's Install ask in a box first. That box closes Quick Access, so the tab that pressed may be
 * gone before it ever sees the run going, and a run that ends before the menu is opened again used to get no notice
 * (plan 111 audit of lane XT). The hook now owes the notice as soon as the back end answers the start as running or done,
 * and owes nothing to a refused start. These tests press, build the tab again and read the toasts.
 *
 * Used for: useLocalOllamaSetupFlow.tsx, the start's status callback.
 *
 * Does not: Cover what the box says (OllamaWhereAiRunsSection.updateAsksFirst.test.tsx).
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

vi.mock("../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async () => true,
}));

const finished: LocalOllamaSetupStatus = { phase: "done", stage: "complete", profile: "update_installed", done: true, error: "" };
const settle = () => act(() => new Promise((r) => setTimeout(r, 0)));

async function loadHook() {
  vi.resetModules();
  const { useLocalOllamaSetupFlow } = await import("./useLocalOllamaSetupFlow");
  const { toaster } = await import("@decky/api");
  const mount = (onDeck: boolean, status: LocalOllamaSetupStatus | null) =>
    renderHook(() =>
      useLocalOllamaSetupFlow({
        ollamaLocalOnDeck: onDeck,
        localSetupStatus: status,
        setLocalSetupStatus: () => {},
        localSetupBusy: false,
        setupAutoTestRanRef: { current: false },
        onBeforeDeckyModal: () => {},
        onCompleteDeckyModalClose: (close) => close(),
        onTestConnectionRef: { current: async () => {} },
      })
    );
  return { mount, toast: vi.mocked(toaster.toast) };
}

/** Presses Update on a tab, then drops that tab (the box closed Quick Access) and builds the next one over `after`. */
async function pressThenRebuild(answer: { accepted: boolean; reason?: string }, answered: LocalOllamaSetupStatus, after: LocalOllamaSetupStatus) {
  setRpcHandler("start_local_ollama_setup", () => answer);
  setRpcHandler("get_local_ollama_setup_status", () => answered);
  const { mount, toast } = await loadHook();
  const first = mount(false, null);
  act(() => first.result.current.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
  await settle();
  first.unmount();
  const second = mount(true, after);
  await settle();
  second.unmount();
  return toast;
}

beforeEach(() => resetFakeDeckyRpc());

describe("the finish notice after a press that opened a box", () => {
  it("is shown once on the next build when the back end took the run and it ended while no tab existed", async () => {
    const toast = await pressThenRebuild({ accepted: true }, { phase: "running", stage: "pull", profile: "update_installed" }, finished);
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("is shown when the back end answered the start with a run already done", async () => {
    const toast = await pressThenRebuild({ accepted: true }, finished, finished);
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("is not shown when the start was refused", async () => {
    const toast = await pressThenRebuild({ accepted: false, reason: "Setup already running." }, finished, finished);
    expect(toast).not.toHaveBeenCalled();
  });
});

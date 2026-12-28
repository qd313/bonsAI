/**
 * Title: The pop-up for a finished run ("Setup finished") shows once, for a real setup, never for a model pull or a rebuilt tab
 *
 * Purpose: A model pulled from the AI models box is one job on the same status as the setup. When that box closed,
 * Quick Access closed with it and the tab was built again, saw the status still reading "done" and said "Local Ollama
 * setup complete / Running connection test." although no setup had been started (Deck 2026-12-14, plan 111 block M2).
 * These tests mount the hook the way the Deck does (a new mount per box) and read the toasts it raised.
 *
 * Used for: useLocalOllamaSetupFlow.tsx, the effect that tells a finished run.
 *
 * Does not: Cover the run's start or its boxes (useLocalOllamaSetupFlow.inPlace.test.tsx).
 */
import { renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

const DONE = { phase: "done", stage: "complete", done: true, error: "" } as const;
const running = (profile: string): LocalOllamaSetupStatus => ({ phase: "running", stage: "pull", profile, done: false });
const finished = (profile: string): LocalOllamaSetupStatus => ({ ...DONE, profile });

/** Fresh module state per test: the "owed" note lives in the hook's module, as it does across Quick Access closes. */
async function loadHook() {
  vi.resetModules();
  const { useLocalOllamaSetupFlow } = await import("./useLocalOllamaSetupFlow");
  const { toaster } = await import("@decky/api");
  const test = vi.fn(async () => {});
  const done = vi.fn();
  /** One screen build: what the tab is when Quick Access comes back. `status` is the first status it holds. */
  const mount = (status: LocalOllamaSetupStatus | null) => {
    const view = renderHook(
      ({ st }: { st: LocalOllamaSetupStatus | null }) =>
        useLocalOllamaSetupFlow({
          ollamaLocalOnDeck: true,
          localSetupStatus: st,
          setLocalSetupStatus: () => {},
          localSetupBusy: st?.phase === "running",
          setupAutoTestRanRef: { current: false },
          onBeforeDeckyModal: () => {},
          onCompleteDeckyModalClose: (close) => close(),
          onTestConnectionRef: { current: test },
          onSetupDoneRef: { current: done },
        }),
      { initialProps: { st: status } }
    );
    return { set: (st: LocalOllamaSetupStatus | null) => view.rerender({ st }), unmount: view.unmount };
  };
  return { mount, toast: vi.mocked(toaster.toast), test, done };
}

beforeEach(() => vi.clearAllMocks());

describe("the finish notice", () => {
  it("is not shown when a tab is built while the status already reads done (a pull or a setup long finished)", async () => {
    const { mount, toast } = await loadHook();
    mount(finished("custom"));
    mount(finished("tier1_essentials"));
    expect(toast).not.toHaveBeenCalled();
  });

  it("tests the connection quietly on a tab built over an old finish, loudly on one that watched the run", async () => {
    const { mount, test } = await loadHook();
    mount(finished("custom"));
    expect(test).toHaveBeenCalledTimes(1);
    expect(test).toHaveBeenLastCalledWith({ quiet: true });
    const tab = mount(running("tier1_essentials"));
    tab.set(finished("tier1_essentials"));
    expect(test).toHaveBeenLastCalledWith();
  });

  it("is not shown after an unwatched model pull even when a setup was owed before it, and the debt is gone after", async () => {
    const { mount, toast } = await loadHook();
    mount(running("tier1_essentials")).unmount();
    mount(finished("custom"));
    expect(toast).not.toHaveBeenCalled();
    mount(finished("tier1_essentials"));
    expect(toast).not.toHaveBeenCalled();
  });

  it("is not shown for a model pull the tab watched from start to end", async () => {
    const { mount, toast } = await loadHook();
    const tab = mount(running("custom"));
    tab.set(finished("custom"));
    expect(toast).not.toHaveBeenCalled();
  });

  it("is shown once for a setup the tab watched from start to end, with the connection test and the autostart re-read", async () => {
    const { mount, toast, test, done } = await loadHook();
    const tab = mount(running("tier1_essentials"));
    tab.set(finished("tier1_essentials"));
    expect(toast).toHaveBeenCalledTimes(1);
    expect(toast.mock.calls[0][0]).toMatchObject({ title: "Setup finished" });
    expect(done).toHaveBeenCalledTimes(1);
    expect(test).toHaveBeenCalledWith();
  });

  it("is shown once for an Ollama update too", async () => {
    const { mount, toast } = await loadHook();
    const tab = mount(running("update_installed"));
    tab.set(finished("update_installed"));
    expect(toast).toHaveBeenCalledTimes(1);
    /* The card's own words for the end of a run, so the update has one name. */
    expect(toast.mock.calls[0][0]).toMatchObject({ title: "Update finished" });
  });

  it("is shown once when the setup ended while a box had closed Quick Access, and not again on the next build", async () => {
    const { mount, toast, test } = await loadHook();
    const before = mount(running("tier1_essentials"));
    before.unmount(); // a box closes Quick Access; the run ends while no tab exists
    const after = mount(finished("tier1_essentials"));
    expect(toast).toHaveBeenCalledTimes(1);
    expect(test).toHaveBeenCalledTimes(1);
    after.unmount();
    mount(finished("tier1_essentials"));
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("is not shown on a later build after a pull that ran while a setup note was never owed", async () => {
    const { mount, toast } = await loadHook();
    const first = mount(running("tier1_essentials"));
    first.set(finished("tier1_essentials"));
    expect(toast).toHaveBeenCalledTimes(1);
    const pull = mount(running("custom"));
    pull.unmount();
    mount(finished("custom"));
    expect(toast).toHaveBeenCalledTimes(1);
  });

  it("is not owed after a setup that was cancelled: a later build reading done shows nothing", async () => {
    const { mount, toast } = await loadHook();
    const tab = mount(running("tier1_essentials"));
    tab.set({ ...DONE, phase: "cancelled", profile: "tier1_essentials", done: true });
    mount(finished("custom"));
    expect(toast).not.toHaveBeenCalled();
  });
});

/**
 * Title: Update the AI asks first, then runs in place; a refused start is a failed line on the tab
 *
 * Purpose: Plan 87 (bug B14) took the box away so Update started at one press; plan 107 lane X1 (the maintainer's pick A,
 * board 6 tab 7) brought it back as "Update the AI?" because that press starts a download of about 1.5 GB. The hook asks
 * the download notice first (answered here by `hoisted.answer`), starts nothing on a no, and on a yes starts the setup run,
 * shows the run on the tab and opens no Steam box of its own. The words of the box are pinned in
 * OllamaWhereAiRunsSection.updateAsksFirst.test.tsx; the starter-models question for a Deck with no models in
 * OllamaWhereAiRunsSection.starterOffer.test.tsx. A refused start (downloads off, kids lock) is handed to the tab as a
 * failed line, not a toast.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ confirms: 0, modals: 0, answer: true, asked: [] as unknown[] }));
vi.mock("../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async (...asked: unknown[]) => {
    hoisted.confirms += 1;
    hoisted.asked.push(asked);
    return hoisted.answer;
  },
}));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox(() => {
    hoisted.modals += 1;
  }),
);

import { useLocalOllamaSetupFlow } from "./useLocalOllamaSetupFlow";
import { ollamaSetupFace } from "./ollamaSetupJob";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

function flow(setStatus: (s: LocalOllamaSetupStatus | null) => void = () => {}) {
  const { result } = renderHook(() =>
    useLocalOllamaSetupFlow({
      ollamaLocalOnDeck: false,
      localSetupStatus: null,
      setLocalSetupStatus: setStatus,
      localSetupBusy: false,
      setupAutoTestRanRef: { current: false },
      onBeforeDeckyModal: () => {},
      onCompleteDeckyModalClose: (close) => close(),
      onTestConnectionRef: { current: async () => {} },
    })
  );
  return result.current;
}

const setupCalls = () => getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup");
const settle = () => act(() => new Promise((r) => setTimeout(r, 0)));

beforeEach(() => {
  resetFakeDeckyRpc();
  hoisted.confirms = 0;
  hoisted.modals = 0;
  hoisted.answer = true;
  hoisted.asked = [];
});

describe("Update the AI asks first, then runs in place", () => {
  it("asks the download notice once and, on its yes, starts the setup; it opens no Steam box of its own", async () => {
    setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
    const f = flow();
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
    await settle();
    expect(hoisted.confirms).toBe(1);
    expect(setupCalls()).toHaveLength(1);
    expect(hoisted.modals).toBe(0);
  });

  it("starts nothing when the answer is no", async () => {
    hoisted.answer = false;
    setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
    const f = flow();
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
    await settle();
    expect(hoisted.confirms).toBe(1);
    expect(setupCalls()).toHaveLength(0);
  });

  it("the box is \"Update the AI?\" and counts the installed community copies it will leave as they are", async () => {
    setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
    const f = flow();
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup", { installedModels: ["a:1", "someone/qwen3:8b"] }));
    await settle();
    const [, opts] = hoisted.asked[0] as [unknown, { title: string; always: boolean; body: string }];
    expect(opts.title).toBe("Update the AI?");
    expect(opts.always).toBe(true);
    expect(opts.body).toContain("1 community copy you installed will not be updated.");
  });

  it("the tab hears a running status first, before the back end has answered", async () => {
    setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
    const heard: Array<LocalOllamaSetupStatus | null> = [];
    const f = flow((s) => heard.push(s));
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
    await settle();
    expect(heard.filter(Boolean)[0]).toMatchObject({ phase: "running" });
  });

  it("a start that throws says the update could not start, not the setup", async () => {
    setRpcHandler("start_local_ollama_setup", () => {
      throw new Error("RPC timeout after 15000ms: start_local_ollama_setup");
    });
    const heard: Array<LocalOllamaSetupStatus | null> = [];
    const f = flow((s) => heard.push(s));
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
    await settle();
    expect(heard[heard.length - 1]?.error).toBe(
      "bonsAI could not start the update.\n\nRPC timeout after 15000ms: start_local_ollama_setup",
    );
  });

  it("a refused start reaches the tab as a failed line with the reason", async () => {
    setRpcHandler("start_local_ollama_setup", () => ({ accepted: false, reason: "Internet downloads are off." }));
    const heard: Array<LocalOllamaSetupStatus | null> = [];
    const f = flow((s) => heard.push(s));
    act(() => f.runLocalSetupInPlace("update_installed", "ollama-local-setup"));
    await settle();
    expect(heard[heard.length - 1]).toMatchObject({ phase: "failed", error: "Internet downloads are off." });
    expect(hoisted.modals).toBe(0);
  });

  it("the job card has a word for the restart step", () => {
    const face = ollamaSetupFace({ phase: "running", stage: "restart", profile: "update_installed" }, "update");
    expect(face.line1).toBe("Restarting Ollama");
  });
});

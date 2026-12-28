/**
 * Title: A first "Install Ollama" on a Deck with no models offers the starter models
 *
 * Purpose: Pin plan 79 (D122 call 5), as changed by plan 87 (call 2: Install and Update run in place,
 * no download box). With the Ollama tab's "Install options..." button gone, "Install Ollama" is how a
 * new player gets the starter models in one run. The real section is drawn, "Install Ollama" is
 * pressed, and the box is read as a person would see it: the one real question, which names the starter
 * model and its size and opens with the ring on "Not now". Choosing the models runs one setup (profile
 * tier1_essentials: the engine, then the models); declining runs the engine-only setup
 * (update_installed) as before. With models already installed the box is "Update the AI?" (plan 107 lane X1; its words
 * are pinned in OllamaWhereAiRunsSection.updateAsksFirst.test.tsx) and the update runs in place after its yes.
 *
 * Does not: prove the ring on the device (jsdom has no Steam ring); that is the Deck row's job.
 */
import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modals: [] as Array<{ props: Record<string, unknown> }> }));

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((content: unknown) => {
    hoisted.modals.push(content as { props: Record<string, unknown> });
  }),
);

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { drawConfirmBox } from "../../test-harness/confirmBoxProbe";
import { STARTER_LEFT_OUT_STORAGE_KEY } from "../models/starterSetLeftOut";

function drawOnDeck() {
  return render(
    <OllamaWhereAiRunsSection
      ollamaIp="127.0.0.1"
      onOllamaIpChange={() => {}}
      onPersistOllamaIp={() => {}}
      ollamaLocalOnDeck={true}
      setOllamaLocalOnDeck={() => {}}
      ollamaLocalAutostart={false}
      setOllamaLocalAutostart={() => {}}
      namedOllamaHosts={[]}
      setNamedOllamaHosts={() => {}}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
      onOpenOllamaModelsHub={() => {}}
    />
  );
}

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const setupProfiles = () =>
  getRpcCallLog()
    .filter((c) => c.method === "start_local_ollama_setup")
    .map((c) => (c.args[0] as { profile: string }).profile);

function textOf(modal: { props: Record<string, unknown> }): string {
  const host = document.createElement("div");
  document.body.appendChild(host);
  return render(modal.props.body as React.ReactElement, { container: host }).container.textContent ?? "";
}

async function pressInstall(label: string) {
  const btn = (await screen.findByText(label)).closest("button") as HTMLButtonElement;
  await act(async () => void fireEvent.click(btn));
  await settle();
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  setDownloadPermissionBridge(null);
  hoisted.modals = [];
  setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
  window.localStorage.removeItem(STARTER_LEFT_OUT_STORAGE_KEY);
  markSettingsLoaded();
});

describe("Install Ollama with no models installed", () => {
  it("asks about the starter models with Cancel and the install button only, naming the size", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true }));
    drawOnDeck();
    await pressInstall("Install Ollama");
    expect(hoisted.modals).toHaveLength(1);
    const box = hoisted.modals[0];
    const drawn = drawConfirmBox(box);
    expect(drawn.title).toBe("Also install the starter models?");
    expect(drawn.labels).toEqual(["Install Ollama and the starter models", "Cancel"]);
    drawn.unmount();
    const text = textOf(box);
    // The short box (plan 107, board 6 tab 9) leaves out the models' exact names and says the three kinds in a few words.
    expect(text).not.toContain("gemma4");
    expect(text).not.toContain("qwen2.5vl");
    expect(text).not.toContain("nomic-embed-text");
    expect(text).toContain("the models");
    expect(text).toContain("speech models");
    expect(text).toContain("voice engine and compilers");
    // The total counts Ollama itself and the voice engine, not the models alone (plan 105, § 12).
    expect(text).toContain("About 6.9 GB in all:");
    expect(text).toContain("ollama.com, github.com, githubusercontent.com · Ollama · about 1.5 GB");
    expect(text).not.toContain("GiB");
    expect(text).toContain("huggingface.co");
    expect(text).toContain("registry.ollama.ai, cloudflarestorage.com");
    expect(text).toContain("installs Ollama only");
    expect(setupProfiles()).toEqual([]);
  });

  it("choosing the models runs one setup that installs the engine and then the models", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true }));
    drawOnDeck();
    await pressInstall("Install Ollama");
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    expect(setupProfiles()).toEqual(["tier1_essentials"]);
  });

  it("declining the models installs the engine only, as before", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true }));
    drawOnDeck();
    await pressInstall("Install Ollama");
    (hoisted.modals[0].props.onCancel as () => void)();
    await settle();
    expect(setupProfiles()).toEqual(["update_installed"]);
  });

  it("an engine that is up with no models offers them too", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: [] }));
    drawOnDeck();
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Also install the starter models?");
  });

  it("with models already installed the box is \"Update the AI?\", nothing starts until its yes, then the update runs", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: ["qwen2.5vl:3b"] }));
    drawOnDeck();
    await screen.findByText("Installed: 1");
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Update the AI?");
    expect(setupProfiles()).toEqual([]);
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    expect(setupProfiles()).toEqual(["update_installed"]);
  });
});

describe("Install pressed before the quiet connection check has answered (plan 105, lane D4)", () => {
  /** A check that answers only when the test says so: what a Deck does in the first second the tab is open. */
  function slowCheck() {
    let answer: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (answer = r)));
    return (v: unknown) => act(async () => void answer(v));
  }

  it("waits for the check, then offers the starter models on a Deck with none; it never starts the engine-only update", async () => {
    const reply = slowCheck();
    drawOnDeck();
    await pressInstall("Checking…");
    expect(setupProfiles()).toEqual([]);
    expect(hoisted.modals).toHaveLength(0);
    expect(screen.getByLabelText("Checking the AI on this Deck").textContent).toBe("Checking…");
    await reply({ reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true });
    await settle();
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Also install the starter models?");
    expect(setupProfiles()).toEqual([]);
  });

  it("a second press while it waits starts nothing more; with models found no box opens, and the next press asks \"Update the AI?\" once", async () => {
    const reply = slowCheck();
    drawOnDeck();
    await pressInstall("Checking…");
    await pressInstall("Checking…");
    await reply({ reachable: true, version: "0.12.0", models: ["qwen2.5vl:3b"] });
    await settle();
    expect(hoisted.modals).toHaveLength(0);
    expect(setupProfiles()).toEqual([]);
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Update the AI?");
    expect(setupProfiles()).toEqual([]);
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    expect(setupProfiles()).toEqual(["update_installed"]);
  });
});

describe("Install Ollama after the first-time setup left something out (plan 105, lane D3)", () => {
  it("the box and the run leave out the same pieces, and the box says so", async () => {
    window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(["note_search"]));
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true }));
    drawOnDeck();
    await pressInstall("Install Ollama");
    const text = textOf(hoisted.modals[0]);
    expect(text).not.toContain("nomic-embed-text");
    expect(text).toContain("huggingface.co");
    expect(text).toContain("Left out, as you chose at first setup: the note-search model.");
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    const starts = getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup").map((c) => c.args[0]);
    expect(starts).toEqual([{ profile: "tier1_essentials", leave_out: ["note_search"] }]);
  });
});

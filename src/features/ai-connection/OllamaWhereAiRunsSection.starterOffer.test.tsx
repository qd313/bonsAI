/**
 * Title: A first "Install Ollama" on a Deck with no models opens "Install the AI on this Deck?"
 *
 * Purpose: Pin the box of mock-up board 28, tab 1, way C, as picked on 2026-12-28, on the real Ollama tab. Two rows:
 * Ollama, ticked and fixed, and Starter models, with a tick that can be changed. "Install" and "Cancel". The sum on the
 * right follows the tick. Cancel and B stop everything: no setup is started and nothing is saved, and the tab is as it
 * was. Install with the second row unticked runs the Ollama-only setup (ollama_only); ticked, the starter set
 * (tier1_essentials). "Update the AI" with no model opens the same box. With models installed the box stays "Update
 * the AI?" (its words are pinned in OllamaWhereAiRunsSection.updateAsksFirst.test.tsx). The box for Internet downloads
 * being off is pinned in OllamaWhereAiRunsSection.installWords.test.tsx.
 *
 * Does not: prove the ring on the device (jsdom has no Steam ring); InstallAiBox.walk.test.tsx models the walk and the
 * Deck row does the rest.
 */
import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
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
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { STARTER_LEFT_OUT_STORAGE_KEY } from "../models/starterSetLeftOut";

const TITLE = "Install the AI on this Deck?";
const NOT_INSTALLED = { reachable: false, error: "Ollama is not set up on this Deck yet.", not_installed: true };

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
const later = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);
const starts = () => calls("start_local_ollama_setup").map((c) => c.args[0]);

async function pressInstall(label: string) {
  const btn = (await screen.findByText(label)).closest("button") as HTMLButtonElement;
  await act(async () => void fireEvent.click(btn));
  await settle();
}

/** The box as a person sees it, drawn from what the plugin handed to Steam. */
function drawBox(element: unknown = hoisted.modals[0]) {
  const host = document.createElement("div");
  document.body.appendChild(host);
  const view = render(element as React.ReactElement, { container: host });
  const q = within(host);
  const row = () => q.getByRole("switch", { name: "Starter models" });
  const press = async (el: Element) => {
    await act(async () => void fireEvent.click(el));
    await settle();
  };
  return {
    view,
    host,
    q,
    row,
    text: () => host.textContent ?? "",
    buttons: () => Array.from(host.querySelectorAll("button")).map((b) => b.getAttribute("aria-label") ?? b.textContent),
    total: () => host.querySelector("[data-bonsai-install-total]")!.textContent,
    tick: () => press(row()),
    install: () => press(q.getByText("Install")),
    cancel: () => press(q.getByText("Cancel")),
  };
}

function onDeck(status: unknown) {
  setRpcHandler("test_ollama_connection", () => status);
  drawOnDeck();
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  setDownloadPermissionBridge(null);
  hoisted.modals = [];
  document.body.innerHTML = "";
  setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
  window.localStorage.clear();
  markSettingsLoaded();
});

describe("the box after Install Ollama", () => {
  it("is the drawn one: title, sum, two rows, the two lines, Install and Cancel", async () => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    expect(hoisted.modals).toHaveLength(1);
    const box = drawBox();
    const { q } = box;
    for (const words of [
      TITLE,
      "What Install downloads",
      "about 6.9 GB in all",
      "Ollama",
      "about 1.5 GB · needed",
      "ollama.com, github.com, githubusercontent.com",
      "Starter models",
      "about 5.3 GB · for answers, notes and voice input",
      "registry.ollama.ai, cloudflarestorage.com · the models · about 4.6 GB",
      "huggingface.co · speech models · about 230 MB",
      "ghcr.io, archive.ubuntu.com, security.ubuntu.com and sites they hand off to · voice engine and compilers · about 500 MB",
      "The voice engine downloads even with microphone permission off.",
      "Keep the Deck awake and online. It takes a while.",
    ]) {
      expect(q.getAllByText(words, { exact: true }).length, words).toBeGreaterThan(0);
    }
    expect(box.buttons()).toEqual(["Starter models", "Install", "Cancel"]);
    expect(box.row().getAttribute("aria-checked")).toBe("true");
    expect(box.text()).not.toContain("installs Ollama only");
    expect(box.text()).not.toContain("AI program");
    expect(starts()).toEqual([]);
  });

  it.each([
    ["Cancel", async (box: ReturnType<typeof drawBox>) => box.cancel()],
    ["B", async () => void (await act(async () => (hoisted.modals[0].props.onCancel as () => void)()))],
  ])("%s stops everything: nothing is downloaded, nothing is saved, the tab is as before", async (_name, leave) => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const saved = window.localStorage.length;
    const box = drawBox();
    await leave(box);
    await later(50);
    expect(starts()).toEqual([]);
    expect(calls("save_settings")).toEqual([]);
    expect(window.localStorage.length).toBe(saved);
    box.view.unmount();
    expect(screen.getByText("Install Ollama")).toBeTruthy();
    expect(screen.queryByText(/^Failed/)).toBeNull();
  });

  it("Cancel stops everything with the second row unticked too", async () => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    await box.tick();
    await box.cancel();
    await later(50);
    expect(starts()).toEqual([]);
  });

  it("Install with both ticked runs the starter set", async () => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    await drawBox().install();
    expect(starts()).toEqual([{ profile: "tier1_essentials", leave_out: [] }]);
  });

  it("Install with the second row unticked installs Ollama only, and the sum follows the tick", async () => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    await box.tick();
    expect(box.row().getAttribute("aria-checked")).toBe("false");
    expect(box.total()).toBe("about 1.5 GB in all");
    expect(box.text()).not.toContain("The voice engine downloads");
    expect(box.text()).toContain("Keep the Deck awake and online. It takes a while.");
    await box.install();
    // A run of its own: Ollama and nothing else, whatever models are still on the disk.
    expect(starts()).toEqual([{ profile: "ollama_only" }]);
  });

  it("ticking it again brings the sum and the starter set back", async () => {
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    await box.tick();
    await box.tick();
    expect(box.total()).toBe("about 6.9 GB in all");
    await box.install();
    expect(starts()).toEqual([{ profile: "tier1_essentials", leave_out: [] }]);
  });

  it("an engine that is up with no models gets the same box from Update the AI", async () => {
    onDeck({ reachable: true, version: "0.12.0", models: [] });
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    const box = drawBox();
    expect(box.q.getByText(TITLE)).toBeTruthy();
    await box.cancel();
    await later(50);
    expect(starts()).toEqual([]);
  });

  it("with models installed the box is \"Update the AI?\", nothing starts until its yes, then the update runs", async () => {
    onDeck({ reachable: true, version: "0.12.0", models: ["qwen2.5vl:3b"] });
    await screen.findByText("Installed: 1");
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Update the AI?");
    expect(starts()).toEqual([]);
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    expect(starts()).toEqual([{ profile: "update_installed" }]);
  });

  it("under the parental lock no box opens and nothing starts", async () => {
    setDownloadPermissionBridge({
      enabled: false,
      kidsLockActive: true,
      capabilities: { ...DEFAULT_CAPABILITIES, internet_downloads: false },
      setCapabilities: () => {},
      onBeforeDeckyModal: () => {},
      onCompleteDeckyModalClose: (close) => close(),
    });
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    await later(50);
    expect(hoisted.modals).toHaveLength(0);
    expect(starts()).toEqual([]);
  });
});

describe("Install pressed before the quiet connection check has answered (plan 105, lane D4)", () => {
  /** A check that answers only when the test says so: what a Deck does in the first second the tab is open. */
  function slowCheck() {
    let answer: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (answer = r)));
    return (v: unknown) => act(async () => void answer(v));
  }

  it("waits for the check, then offers the box on a Deck with none; it never starts the engine-only update", async () => {
    const reply = slowCheck();
    drawOnDeck();
    await pressInstall("Checking…");
    expect(starts()).toEqual([]);
    expect(hoisted.modals).toHaveLength(0);
    expect(screen.getByLabelText("Checking the AI on this Deck").textContent).toBe("Checking…");
    await reply(NOT_INSTALLED);
    await settle();
    expect(hoisted.modals).toHaveLength(1);
    expect(drawBox().q.getByText(TITLE)).toBeTruthy();
    expect(starts()).toEqual([]);
  });

  it("a second press while it waits starts nothing more; with models found no box opens, and the next press asks \"Update the AI?\" once", async () => {
    const reply = slowCheck();
    drawOnDeck();
    await pressInstall("Checking…");
    await pressInstall("Checking…");
    await reply({ reachable: true, version: "0.12.0", models: ["qwen2.5vl:3b"] });
    await settle();
    expect(hoisted.modals).toHaveLength(0);
    expect(starts()).toEqual([]);
    await pressInstall("Update the AI");
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Update the AI?");
    expect(starts()).toEqual([]);
    (hoisted.modals[0].props.onAction as () => void)();
    await settle();
    expect(starts()).toEqual([{ profile: "update_installed" }]);
  });
});

describe("Install Ollama after the first-time setup left something out (plan 105, lane D3)", () => {
  it("the box and the run leave out the same pieces, and the box says so", async () => {
    window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(["note_search"]));
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    expect(box.total()).toBe("about 6.6 GB in all");
    expect(box.text()).toContain("about 5.1 GB · for answers and voice input");
    expect(box.text()).toContain("registry.ollama.ai, cloudflarestorage.com · the answer model · about 4.3 GB");
    expect(box.text()).toContain("Left out, as you chose at first setup: the note-search model. The knowledge base offers it when you use it.");
    await box.install();
    expect(starts()).toEqual([{ profile: "tier1_essentials", leave_out: ["note_search"] }]);
  });

  it("voice left out: no speech or voice lines, and the row says answers and notes", async () => {
    window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(["voice"]));
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    expect(box.text()).toContain("about 4.6 GB · for answers and notes");
    for (const gone of ["huggingface.co", "ghcr.io", "The voice engine downloads"]) expect(box.text(), gone).not.toContain(gone);
  });

  it("both left out: the row says answers only", async () => {
    window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(["note_search", "voice"]));
    onDeck(NOT_INSTALLED);
    await pressInstall("Install Ollama");
    const box = drawBox();
    expect(box.text()).toContain("about 4.3 GB · for answers");
    expect(box.text()).not.toContain("for answers and");
  });
});

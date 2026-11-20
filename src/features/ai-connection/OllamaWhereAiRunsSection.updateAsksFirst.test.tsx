/**
 * Title: Update AI & models asks first: "Update Ollama?", with the size, the sites and the ring on Cancel
 *
 * Purpose: Plan 107 lane X1, first half (board 6 tab 7, the maintainer's pick A). One press of A on "Update AI & models"
 * used to start a download of about 1.5 GB with Internet downloads on. Now the real section is drawn with models
 * installed, A is pressed on Update (the button's own click, as Steam delivers it) and what a person sees is read off the
 * box that opens: its title, the size, every site, a line saying how many community copies will not be updated, the
 * ring on Cancel (Steam's own ring, modelled), and nothing started until the left button is pressed. Cancel or B starts
 * nothing and the ring returns to Update. With Internet downloads off the one box is "Turn on internet downloads?" and
 * carries the same size and sites, so a person sees one box, not two.
 *
 * Does not: open a real Steam box; the Deck row does.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modals: [] as Array<{ props: Record<string, unknown> }> }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  return {
    ...stubs,
    Focusable: SteamRingFocusable,
    showModal: (content: unknown) => {
      hoisted.modals.push(content as { props: Record<string, unknown> });
      return { Close: () => {} };
    },
  };
});
vi.mock("@decky/api", () => ({ toaster: { toast: () => {} } }));

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { peekModalReturnFocus, resetModalReturnFocusRegistry, restoreModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { putSteamRingOn, steamRingHolder } from "../../test-harness/steamRing";

const UPDATE = "Update AI engine and installed models";
const FAILED_LINE = "Failed (check the Internet downloads permission?)";
const SITES = ["ollama.com", "github.com", "githubusercontent.com", "registry.ollama.ai"];

let models: string[] = ["a:1"];

function draw() {
  render(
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
      connectionTestBtnRef={{ current: null }}
    />,
  );
}

function bridge(enabled: boolean) {
  setDownloadPermissionBridge({
    enabled,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES, internet_downloads: enabled },
    setCapabilities: vi.fn(),
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close: () => void) => close(),
  });
}

const byLabel = (label: string) => document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);
const later = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));

/** A on Update with the ring on it, then the box it opens drawn on the same page. Resolves the drawn box. */
async function pressUpdateAndDrawBox() {
  await screen.findByText(`Installed: ${models.length}`);
  act(() => putSteamRingOn(byLabel(UPDATE)));
  await act(async () => void fireEvent.click(byLabel(UPDATE)!));
  await later(120); // a person takes longer than a blink to answer
  expect(hoisted.modals).toHaveLength(1);
  const element = hoisted.modals[0] as unknown as React.ReactElement<{ title: string; onCancel: () => void; onAction: () => void }>;
  const view = render(element);
  const cancel = view.getByText("Cancel");
  await waitFor(() => expect(steamRingHolder()).toBe(cancel));
  const action = Array.from(view.container.querySelectorAll("button")).find((b) => b.textContent !== "Cancel")!;
  const words = view.container.cloneNode(true) as HTMLElement;
  words.querySelectorAll("style").forEach((el) => el.remove()); // the box's stylesheet is text too: what a person reads is the rest
  return { view, element, cancel, action, text: words.textContent ?? "" };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  setDownloadPermissionBridge(null);
  hoisted.modals = [];
  models = ["a:1"];
  window.localStorage.clear();
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models }));
  setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "idle", stage: "", profile: "", done: true, log_tail: [] }));
  setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
  markSettingsLoaded();
});

describe("A on Update AI & models with Internet downloads on", () => {
  it("opens 'Update Ollama?' with the size and every site, the ring on Cancel, and starts nothing yet", async () => {
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    expect(box.element.props.title).toBe("Update Ollama?");
    expect(box.text).toContain("about 1.5 GB");
    for (const site of SITES) expect(box.text).toContain(site);
    expect(Array.from(box.view.container.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Update", "Cancel"]);
    expect(steamRingHolder()).toBe(box.cancel);
    expect(calls("start_local_ollama_setup")).toHaveLength(0);
    // no card yet: Update is still the button on screen
    expect(byLabel(UPDATE)).not.toBeNull();
  });

  it("the box's Update starts the update once", async () => {
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    await act(async () => void fireEvent.click(box.action));
    await later(20);
    expect(calls("start_local_ollama_setup")).toHaveLength(1);
    expect(calls("start_local_ollama_setup")[0]!.args[0]).toMatchObject({ profile: "update_installed" });
  });

  it("Cancel starts nothing, and the ring goes back to the Update button", async () => {
    bridge(true);
    draw();
    await screen.findByText("Installed: 1");
    const update = byLabel(UPDATE)!;
    const box = await pressUpdateAndDrawBox();
    expect(peekModalReturnFocus()).toBe("ollama-local-setup");
    await act(async () => void fireEvent.click(box.cancel));
    await later(20);
    expect(calls("start_local_ollama_setup")).toHaveLength(0);
    (document.activeElement as HTMLElement | null)?.blur();
    restoreModalReturnFocus();
    expect(document.activeElement).toBe(update);
  });

  it("B on the box does the same as Cancel", async () => {
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    await act(async () => void box.element.props.onCancel());
    await later(20);
    expect(calls("start_local_ollama_setup")).toHaveLength(0);
    expect(byLabel(UPDATE)).not.toBeNull();
  });

  it("with no community copy installed the box says nothing about them", async () => {
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    expect(box.text.toLowerCase()).not.toContain("community cop");
  });

  it("with two community copies installed the box says they will not be updated, and the update still asks the back end for the same profile", async () => {
    models = ["a:1", "someone/qwen3:8b", "hf.co/someone/model-gguf:Q4_K_M"];
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    expect(box.text).toContain("2 community copies you installed will not be updated.");
    expect(calls("start_local_ollama_setup")).toHaveLength(0);
    await act(async () => void fireEvent.click(box.action));
    await later(20);
    expect(calls("start_local_ollama_setup")).toHaveLength(1);
  });

  it("with one community copy installed the line is singular", async () => {
    models = ["a:1", "someone/qwen3:8b"];
    bridge(true);
    draw();
    const box = await pressUpdateAndDrawBox();
    expect(box.text).toContain("1 community copy you installed will not be updated.");
  });
});

describe("A on Update AI & models with Internet downloads off", () => {
  it("opens one box, 'Turn on internet downloads?', that carries the size, the sites and what its yes starts", async () => {
    bridge(false);
    draw();
    const box = await pressUpdateAndDrawBox();
    expect(box.element.props.title).toBe("Turn on internet downloads?");
    expect(box.text).toContain("Turn on and download");
    expect(box.text).toContain("about 1.5 GB");
    for (const site of SITES) expect(box.text).toContain(site);
    expect(box.text).toContain("starts the update");
    expect(screen.getByText(FAILED_LINE)).toBeTruthy();
    expect(calls("start_local_ollama_setup")).toHaveLength(0);
  });

  it("its yes turns downloads on and starts the update, and no second box opens", async () => {
    bridge(false);
    draw();
    const box = await pressUpdateAndDrawBox();
    await act(async () => void fireEvent.click(box.action));
    await later(40);
    expect(calls("save_settings")).toHaveLength(1);
    expect(calls("start_local_ollama_setup")).toHaveLength(1);
    expect(hoisted.modals).toHaveLength(1);
  });
});

/**
 * Title: While this Deck's AI is silent or broken the button reads "Repair the AI"
 *
 * Purpose: Draw the real section with an AI that is installed and does not work, and check what a person reads and what
 * the press does: one box that says the models stay, then the update run, and never the starter models. Mock-up board
 * 25, tab 2. Also the line's amber while the run starts the AI again (board 21, tab 4).
 *
 * Used for: deckAiState.ts, OllamaLocalSetupBlock.tsx, useLocalOllamaSetupFlow.tsx, downloadSites.ts (repairAiBox).
 *
 * Solves: An installed AI that did not answer was offered as "Install Ollama", and the press first asked about 6.9 GB
 * of starter models.
 *
 * Does not: Stop or start a real AI (tests/test_ollama_update_restart.py), or walk the tab (the jobWalk and lostFocus
 * tests do: the button is the same stop under another name).
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modals: [] as Array<{ props: Record<string, unknown> }> }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((content: unknown) => {
    hoisted.modals.push(content as { props: Record<string, unknown> });
  }),
);

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetOllamaSetupJobForTests } from "./ollamaSetupJob";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";

const WORDS = "Downloads the AI program again, about 1.5 GB, and starts it. Your models stay.";
const SILENT = { reachable: false, error: "The AI on this Deck did not answer.", failure: "refused", real_error: "URLError: [Errno 111] Connection refused" };
const BROKEN = { reachable: false, error: "The AI on this Deck answers with an error.", failure: "error", real_error: "HTTP 500: model runner stopped" };

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const runs = () => getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup").map((c) => (c.args[0] as { profile: string }).profile);

function draw(onDeck = true) {
  return render(
    <OllamaWhereAiRunsSection
      ollamaIp={onDeck ? "127.0.0.1" : "192.168.1.20"}
      onOllamaIpChange={() => {}}
      onPersistOllamaIp={() => {}}
      ollamaLocalOnDeck={onDeck}
      setOllamaLocalOnDeck={() => {}}
      ollamaLocalAutostart={false}
      setOllamaLocalAutostart={() => {}}
      namedOllamaHosts={[]}
      setNamedOllamaHosts={() => {}}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
      onOpenOllamaModelsHub={() => {}}
    />,
  );
}

let status: Record<string, unknown>;
beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  resetOllamaSetupJobForTests();
  setDownloadPermissionBridge(null);
  hoisted.modals = [];
  status = { phase: "idle", stage: "", profile: "", done: true };
  setRpcHandler("get_local_ollama_setup_status", () => status);
  setRpcHandler("start_local_ollama_setup", () => {
    status = { phase: "running", stage: "install", profile: "update_installed", done: false };
    return { accepted: true };
  });
  markSettingsLoaded();
});
afterEach(() => {
  cleanup();
  resetOllamaSetupJobForTests();
});

describe.each([
  ["silent", SILENT, "Not reachable: Test again", "It does not answer. Repair it above."],
  ["broken", BROKEN, "Broken: Test again", "It answers with an error. Repair it above."],
])("an installed AI that is %s", (_name, check, title, why) => {
  beforeEach(() => setRpcHandler("test_ollama_connection", () => check));

  it("is offered to be repaired, with the plain words on the red line and the real error in its help line", async () => {
    const { container } = draw();
    const button = await screen.findByText("Repair the AI");
    expect(button.closest("[data-bonsai-help]")!.getAttribute("data-bonsai-help")).toBe(WORDS);
    expect(screen.getByText(title)).toBeTruthy();
    const line = container.querySelector("[data-bonsai-connection-line]")!.closest("[data-bonsai-help]")!;
    expect(line.getAttribute("data-bonsai-help")).toBe(`${why} ${check.real_error}`);
    expect(screen.queryByText(/Install the official daemon/)).toBeNull();
    expect(screen.queryByText(/Starter setup|PC IP/)).toBeNull();
  });

  it("asks one question, never about the starter models, and its yes runs the update as a repair", async () => {
    draw();
    const button = await screen.findByText("Repair the AI");
    await act(async () => void fireEvent.click(button));
    await settle();
    expect(hoisted.modals).toHaveLength(1);
    const box = hoisted.modals[0].props;
    expect([box.title, box.actionLabel]).toEqual(["Repair the AI?", "Repair"]);
    expect(render(<>{box.body as React.ReactElement}</>).container.textContent).toContain(WORDS);
    expect(runs()).toEqual([]);
    await act(async () => (box.onAction as () => void)());
    await settle();
    expect(runs()).toEqual(["update_installed"]);
    expect(await screen.findByText("Repairing the AI")).toBeTruthy();
    status = { ...status, stage: "service" };
    await waitFor(() => expect(screen.getByText("Starting the AI")).toBeTruthy(), { timeout: 4000 });
  });
});

it("an AI on a PC shows the real error in small letters under the plain words", async () => {
  setRpcHandler("test_ollama_connection", () => ({ ...SILENT, error: "Could not reach Ollama. Check PC IP.", real_error: "URLError: [Errno 113] No route to host · 192.168.1.20:11434" }));
  const { container } = draw(false);
  await waitFor(() => expect(container.querySelector(".bonsai-real-error")).toBeTruthy());
  expect(container.querySelector(".bonsai-real-error")!.textContent).toBe("URLError: [Errno 113] No route to host · 192.168.1.20:11434");
  expect(container.querySelector(".bonsai-real-error")!.parentElement!.textContent).toContain("Could not reach Ollama. Check PC IP.");
});

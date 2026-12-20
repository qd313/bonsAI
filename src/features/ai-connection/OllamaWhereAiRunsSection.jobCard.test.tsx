/**
 * Title: Update on the Ollama tab: the job card, its Cancel and the connection line
 *
 * Purpose: Pin what happens after a press on "Update AI & models" on the Ollama tab, once its "Update Ollama?" box is
 * answered yes: the buttons give way to one job card with the ring on its Cancel, a second press in the first half
 * second cancels nothing, a Cancel shows its result within a second (on the tab and on the bar), and the connection
 * line keeps its height. Each block below says what it pins.
 *
 * Used for: the job card, its Cancel and the connection line on the Ollama tab (OllamaWhereAiRunsSection.tsx).
 *
 * Does not: know Steam's real timing; the Deck rows read the ring after each change. The "Update Ollama?" box is
 * pinned in OllamaWhereAiRunsSection.updateAsksFirst.test.tsx.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { putSteamRingOn, steamRingHolder } from "../../test-harness/steamRing";
import { JobBar } from "../downloads/JobBar";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

/* Update opens "Update Ollama?" first (pinned by OllamaWhereAiRunsSection.updateAsksFirst.test.tsx). This file is about what
   follows the box's yes, so the box is answered yes here. */
vi.mock("../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async () => true,
}));

// Title: Update on the Ollama tab: the buttons give way to the job card, and the ring is on its Cancel at once
//
// Purpose: Pin plan 105 lane D4's row P105-OLLAMA-BUTTONS-01 at the level the Deck check reads, Steam's own ring
// (the `gpfocus` marker the stand-in moves only on Steam's transfer): A on "Update AI & models" swaps Update
// for one job card (AI models stays under it, plan 107 lane M2) and the ring is on the card's Cancel on the same press;
// a second A in the first half second
// cancels nothing (a double press cannot start and cancel at once); a later A cancels once and the card reads
// "Stopping the update"; when the run ends the card goes and the ring is on Update, never on nothing; AI models
// (Browse models' place) has no dots. The connection line keeps one height and the ring through a check, and A on it waits while a run goes.
//
// Does not: know Steam's real timing; the Deck row reads the ring after each change.
{
  const UPDATE = "Update AI engine and installed models";
  const MODELS = "AI models";
  const CANCEL = "Cancel local Ollama setup";
  const LINE = "[data-bonsai-connection-line]";
  const RUNNING = { phase: "running", stage: "install", profile: "update_installed", done: false, accepted: true };

  let status: Record<string, unknown> = { phase: "idle", stage: "", profile: "", done: true };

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

  const byLabel = (label: string) => document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
  const ringName = () => steamRingHolder()?.getAttribute("aria-label") ?? "(no ring)";
  const cancelCalls = () => getRpcCallLog().filter((c) => c.method === "cancel_local_ollama_setup").length;

  /** A on Update with the ring on it, as Steam delivers it (the button's own onClick). */
  async function pressUpdate() {
    await screen.findByText("Installed: 1");
    act(() => putSteamRingOn(byLabel(UPDATE)));
    await act(async () => void fireEvent.click(byLabel(UPDATE)!));
  }

  describe("Update AI & models becomes one job card", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      resetModalReturnFocusRegistry();
      resetNavFocusRegistry();
      setDownloadPermissionBridge(null);
      status = { phase: "idle", stage: "", profile: "", done: true };
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
      setRpcHandler("get_local_ollama_setup_status", () => status);
      setRpcHandler("start_local_ollama_setup", () => {
        status = RUNNING;
        return { accepted: true };
      });
      setRpcHandler("cancel_local_ollama_setup", () => ({ cancel_requested: true }));
      markSettingsLoaded();
    });

    it("on the same press the buttons give way to the card and Steam's ring is on its Cancel", async () => {
      draw();
      await pressUpdate();
      await waitFor(() => expect(ringName()).toBe(CANCEL));
      expect(byLabel(UPDATE)).toBeNull();
      expect(byLabel(MODELS)).not.toBeNull();
      expect(screen.getByText("Updating AI & models")).toBeTruthy();
    });

    it("a second A in the first half second cancels nothing; a later A cancels once and the card says it is stopping", async () => {
      draw();
      await pressUpdate();
      await waitFor(() => expect(ringName()).toBe(CANCEL));
      await act(async () => void fireEvent.click(byLabel(CANCEL)!));
      expect(cancelCalls()).toBe(0);
      await act(async () => new Promise((r) => setTimeout(r, 520)));
      await act(async () => void fireEvent.click(byLabel(CANCEL)!));
      await act(async () => void fireEvent.click(byLabel(CANCEL)!));
      expect(cancelCalls()).toBe(1);
      expect(screen.getByText("Stopping the update")).toBeTruthy();
    });

    it("a Cancel the back end refuses puts Cancel back with the words, and the next press sends a new request (plan 106 R2)", async () => {
      let refuse = true;
      setRpcHandler("cancel_local_ollama_setup", () => {
        if (refuse) throw new Error("The back end did not take the cancel");
        return { cancel_requested: true };
      });
      draw();
      await pressUpdate();
      await waitFor(() => expect(ringName()).toBe(CANCEL));
      await act(async () => new Promise((r) => setTimeout(r, 520)));
      await act(async () => void fireEvent.click(byLabel(CANCEL)!));
      await waitFor(() => expect(screen.getByText("Could not stop. Try again.")).toBeTruthy());
      expect(byLabel(CANCEL)!.textContent).toBe("Cancel");
      expect(cancelCalls()).toBe(1);
      refuse = false;
      await act(async () => void fireEvent.click(byLabel(CANCEL)!));
      expect(cancelCalls()).toBe(2);
      expect(screen.getByText("Stopping the update")).toBeTruthy();
    });

    it("while Ollama's program downloads the card on screen counts megabytes, and the number rises between two reads", async () => {
      draw();
      await pressUpdate();
      await waitFor(() => expect(ringName()).toBe(CANCEL));
      expect(screen.getByText("Installing the newest Ollama")).toBeTruthy();
      status = { ...RUNNING, progress_text: "Downloading Ollama: 312 MB of 1442 MB" };
      await waitFor(() => expect(screen.getByText("Downloading Ollama: 312 MB of 1442 MB")).toBeTruthy(), { timeout: 4000 });
      status = { ...RUNNING, progress_text: "Downloading Ollama: 344 MB of 1442 MB" };
      await waitFor(() => expect(screen.getByText("Downloading Ollama: 344 MB of 1442 MB")).toBeTruthy(), { timeout: 4000 });
      expect(screen.queryByText("Downloading Ollama: 312 MB of 1442 MB")).toBeNull();
    });

    it("when the run ends the card goes and the ring is on Update, never on nothing", async () => {
      draw();
      await pressUpdate();
      await waitFor(() => expect(ringName()).toBe(CANCEL));
      status = { phase: "cancelled", stage: "", profile: "update_installed", error: "Cancelled.", done: true };
      await waitFor(() => expect(byLabel(CANCEL)).toBeNull(), { timeout: 4000 });
      await waitFor(() => expect(ringName()).toBe(UPDATE));
      expect(screen.getByText("Cancelled.")).toBeTruthy();
    });

    it("AI models has no dots, and the sites the downloads come from are named under the buttons", async () => {
      draw();
      await screen.findByText("Installed: 1");
      expect(byLabel(MODELS)!.textContent).toBe("AI models›");
      expect(byLabel(MODELS)!.textContent).not.toContain("…");
      expect(screen.getByText("From ollama.com, github.com, githubusercontent.com, ollama.ai and cloudflarestorage.com")).toBeTruthy();
    });
  });

  describe("the connection line", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      resetModalReturnFocusRegistry();
      resetNavFocusRegistry();
      setDownloadPermissionBridge(null);
      status = { phase: "idle", stage: "", profile: "", done: true };
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
      setRpcHandler("get_local_ollama_setup_status", () => status);
      setRpcHandler("start_local_ollama_setup", () => {
        status = RUNNING;
        return { accepted: true };
      });
      setRpcHandler("cancel_local_ollama_setup", () => ({ cancel_requested: true }));
      markSettingsLoaded();
    });

    it("keeps one height and the ring through a check: Checking the connection, then Connected to this Deck's AI", async () => {
      let answer: (v: unknown) => void = () => {};
      draw();
      await screen.findByText("Connected to this Deck's AI");
      const line = document.querySelector<HTMLElement>(LINE)!;
      expect(line.style.height).toBe("44px");
      setRpcHandler("test_ollama_connection", () => new Promise((r) => (answer = r)));
      act(() => putSteamRingOn(line));
      await act(async () => void fireEvent.click(line));
      expect(screen.getByText("Checking the connection")).toBeTruthy();
      expect(steamRingHolder()).toBe(line);
      expect(line.style.height).toBe("44px");
      expect(line.textContent).not.toContain("…");
      await act(async () => void answer({ reachable: false, error: "Connection refused" }));
      expect(screen.getByText("Not reachable: Test again")).toBeTruthy();
      expect(screen.getByText("Connection refused")).toBeTruthy();
      expect(steamRingHolder()).toBe(document.querySelector(LINE));
      expect(document.querySelector<HTMLElement>(LINE)!.style.height).toBe("44px");
    });

    it("A on it while a run goes starts no check: one could start the service under the installer", async () => {
      status = RUNNING;
      draw();
      await screen.findByLabelText(CANCEL);
      await screen.findByText("Connected to this Deck's AI");
      const before = getRpcCallLog().filter((c) => c.method === "test_ollama_connection").length;
      await act(async () => void fireEvent.click(document.querySelector<HTMLElement>(LINE)!));
      expect(getRpcCallLog().filter((c) => c.method === "test_ollama_connection")).toHaveLength(before);
    });
  });
}

// Title: Cancel on the AI update: the card shows the result within a second, on the tab and on the bar
//
// Purpose: Pin, at the level the Deck check reads, that a Cancel on the Ollama tab's install or update is followed by
// fast reads of the run's status. The back end is faked as "running" until the Cancel and "cancelled" straight after;
// the card leaves "Stopping the update" within 400 ms of the press (not the 1.5 seconds of the routine read), with
// the run's own words ("Cancelled.") and the buttons back. Once with the tab on screen (its own poll reads fast and
// hands every status to the card) and once with the tab away (the bar's Cancel; the follower reads fast). A run that
// is not being cancelled is read at the routine pace, not faster.
//
// Does not: move the ring (OllamaWhereAiRunsSection.jobCard.test.tsx pins where it goes when the card ends).
{
  const UPDATE = "Update AI engine and installed models";
  const CANCEL = "Cancel local Ollama setup";
  const BAR_CANCEL = "Cancel: Updating AI & models";
  const BAR = "[data-bonsai-job-bar]";
  const RUNNING = { phase: "running", stage: "install", profile: "update_installed", done: false, accepted: true };
  const CANCELLED = { phase: "cancelled", stage: "", profile: "update_installed", error: "Cancelled.", done: true };

  let status: Record<string, unknown> = { phase: "idle", stage: "", profile: "", done: true };

  const section = () => (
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
    />
  );
  function Panel({ onTab }: { onTab: boolean }) {
    return (
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab={onTab ? "ollama" : "settings"}>
        {onTab ? section() : <div>another tab</div>}
        <JobBar />
      </div>
    );
  }

  const byLabel = (label: string) => document.querySelector<HTMLElement>(`[aria-label="${label}"]`);
  const statusReads = () => getRpcCallLog().filter((c) => c.method === "get_local_ollama_setup_status").length;
  const advance = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
  /** Moves the clock until a routine read has just happened, so the next one is a full 1.5 seconds away. */
  async function justAfterARead() {
    const before = statusReads();
    while (statusReads() === before) await advance(50);
  }

  async function startUpdate(view: ReturnType<typeof render>) {
    fireEvent.click(await screen.findByLabelText(UPDATE));
    await screen.findByLabelText(CANCEL);
    await advance(600);
    return view;
  }

  describe("Cancel on the AI update shows its result within a second", () => {
    beforeEach(() => {
      vi.useFakeTimers({ shouldAdvanceTime: true });
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      resetModalReturnFocusRegistry();
      resetNavFocusRegistry();
      setDownloadPermissionBridge(null);
      status = { phase: "idle", stage: "", profile: "", done: true };
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
      setRpcHandler("get_local_ollama_setup_status", () => status);
      setRpcHandler("start_local_ollama_setup", () => {
        status = RUNNING;
        return { accepted: true };
      });
      // The back end stops the job at once: the next status read says so.
      setRpcHandler("cancel_local_ollama_setup", () => {
        status = CANCELLED;
        return { cancel_requested: true };
      });
      markSettingsLoaded();
    });
    afterEach(() => {
      cleanup();
      vi.useRealTimers();
    });

    it("on the tab: the card leaves Stopping within 400 ms and the buttons are back with Cancelled.", async () => {
      await startUpdate(render(<Panel onTab />));
      await justAfterARead();
      fireEvent.click(screen.getByLabelText(CANCEL));
      expect(screen.getByText("Stopping the update")).toBeTruthy();
      await advance(400);
      expect(screen.queryByText("Stopping the update")).toBeNull();
      expect(byLabel(CANCEL)).toBeNull();
      expect(byLabel(UPDATE)).not.toBeNull();
      expect(screen.getByText("Cancelled.")).toBeTruthy();
    });

    it("away from the tab: the bar leaves Stopping within 400 ms and says it was cancelled", async () => {
      const view = await startUpdate(render(<Panel onTab />));
      view.rerender(<Panel onTab={false} />);
      await advance(600);
      expect(document.querySelector(BAR)).not.toBeNull();
      await justAfterARead();
      fireEvent.click(screen.getByLabelText(BAR_CANCEL));
      expect(document.querySelector(BAR)!.textContent).toContain("Stopping the update");
      await advance(400);
      expect(document.querySelector(BAR)!.textContent).not.toContain("Stopping");
      expect(document.querySelector(BAR)!.textContent).toContain("Update cancelled");
    });

    it("a run nobody is cancelling is read at the routine pace", async () => {
      await startUpdate(render(<Panel onTab />));
      await justAfterARead();
      const before = statusReads();
      await advance(3100);
      expect(statusReads() - before).toBeLessThanOrEqual(3);
    });
  });
}

/**
 * Title: The Ollama tab's own rows: startup toggle, connection check, https address, Update's ring, the Deck switch
 *
 * Purpose: Pin the rows of the "Where AI runs" section that need nothing but the plain screen: the "Start the AI with
 * the Deck" toggle and its status line, the one automatic connection check after settings load, the message for an
 * https address, the ring coming back to "Update AI & models" after its box closes, and "Run AI on this Deck" turned
 * off in the middle of a run. Each block below says what it pins.
 *
 * Used for: the section's rows and their words (OllamaWhereAiRunsSection.tsx).
 *
 * Does not: prove the ring moves on the device (jsdom has no Steam ring); that is the Deck rows' job.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE } from "./ollamaAddress";
import {
  peekModalReturnFocus,
  resetModalReturnFocusRegistry,
  restoreModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { JobBar } from "../downloads/JobBar";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

// Behavior tests for the "Start the AI with the Deck" startup-entry toggle.
//
// Covers what a person sees: the toggle is off by default, and the status line under
// it reflects what the backend reports (installed/enabled/running/reason) rather than
// a fixed placeholder. ToggleField is a test-harness stub div, and no test in this
// repo simulates pressing one (see SettingsTabPresetSingleChip.test.tsx) -- React's
// change-event plugin only wires real `<input>`/`<select>`/`<textarea>` tags, so a
// synthetic click/change on the stub div never reaches its `onChange` prop. Whether
// flipping the toggle actually calls the backend is proven on the Deck, not here.
{
  function sectionElement(
    overrides: { ollamaLocalAutostart?: boolean; ollamaIp?: string; ollamaLocalOnDeck?: boolean } = {},
  ) {
    return (
      <OllamaWhereAiRunsSection
        ollamaIp={overrides.ollamaIp ?? "192.168.1.100"}
        onOllamaIpChange={() => {}}
        onPersistOllamaIp={() => {}}
        ollamaLocalOnDeck={overrides.ollamaLocalOnDeck ?? false}
        setOllamaLocalOnDeck={() => {}}
        ollamaLocalAutostart={overrides.ollamaLocalAutostart ?? false}
        setOllamaLocalAutostart={() => {}}
        namedOllamaHosts={[]}
        setNamedOllamaHosts={() => {}}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
        onOpenOllamaModelsHub={() => {}}
      />
    );
  }

  function renderSection(overrides: { ollamaLocalAutostart?: boolean } = {}) {
    return render(sectionElement(overrides));
  }

  /** ToggleField is a test-harness stub div; React sets `checked` as a DOM property, not attribute. */
  function checkedOf(el: Element | null): unknown {
    return (el as unknown as { checked?: unknown } | null)?.checked;
  }

  describe("OllamaWhereAiRunsSection startup-entry toggle", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      markSettingsLoaded();
    });

    it("renders off by default with its plain-language explanation, carried on the row for the help strip", () => {
      renderSection();

      const toggle = document.querySelector('[label="Start the AI with the Deck"]');
      expect(toggle).toBeTruthy();
      expect(checkedOf(toggle)).toBe(false);
      /* The Ollama tab folds (plan 91 § 2b): the explanation shows in the strip while the ring is on the row. */
      expect(toggle?.closest("[data-bonsai-help]")?.getAttribute("data-bonsai-help")).toMatch(/seven tenths of a second sooner/i);
      expect(screen.queryByText(/seven tenths of a second sooner/i)).toBeNull();
    });

    it("renders checked when the saved setting is on", () => {
      renderSection({ ollamaLocalAutostart: true });

      const toggle = document.querySelector('[label="Start the AI with the Deck"]');
      expect(checkedOf(toggle)).toBe(true);
    });

    it("shows the backend's plain reason when the startup entry isn't set up", async () => {
      setRpcHandler("get_ollama_local_autostart_status", () => ({
        installed: false,
        enabled: false,
        running: false,
        reason: "The local AI isn't installed on this Deck yet.",
      }));

      renderSection();

      await screen.findByText("The local AI isn't installed on this Deck yet.");
    });

    it("shows a plain confirmation once everything is on and answering", async () => {
      setRpcHandler("get_ollama_local_autostart_status", () => ({
        installed: true,
        enabled: true,
        running: true,
        reason: "",
      }));

      renderSection();

      await screen.findByText("Set up and answering questions.");
    });
  });

  /*
   * After a plugin reload the Ollama tab can mount before settings arrive, while "Ollama on this
   * Deck" still reads its default off. The one automatic check used to fire right away, went to
   * the network address placeholder, failed, and logged "test_ollama_connection failed
   * (non-loopback)" -- even though Ollama was answering normally on this Deck the whole time
   * (plugin log 2026-09-23 22:43:06, "Name or service not known"; flow H, plan 64,
   * workshop:test-evidence/plan64-OLLAMA-TAB-AFTER-RELOAD.json). The fix: wait for settingsLoadedSignal.ts's
   * flag before ever probing, so the one automatic check always uses the real, final values.
   */
  describe("OllamaWhereAiRunsSection automatic connection check", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      // Unlike the other describe block above, each test here manages this signal itself --
      // that is the exact thing under test.
      resetSettingsLoadedSignalForTests();
    });

    it("does not probe at all before settings have loaded", async () => {
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: [] }));
      const probes = () => getRpcCallLog().filter((c) => c.method === "test_ollama_connection");

      render(sectionElement({ ollamaIp: "192.168.1.", ollamaLocalOnDeck: false }));
      // Give any wrongly-eager effect a tick to have fired.
      await new Promise((r) => setTimeout(r, 20));
      expect(probes()).toHaveLength(0);
    });

    it("probes exactly once, for the real mode, the moment settings finish loading -- never the wrong host first", async () => {
      setRpcHandler("test_ollama_connection", (...args: unknown[]) =>
        String(args[0]).startsWith("127.0.0.1")
          ? { reachable: true, version: "0.12.0", models: [] }
          : { reachable: false, error: "Name or service not known" },
      );

      const probes = () => getRpcCallLog().filter((c) => c.method === "test_ollama_connection");
      // Mount as the tab would right after a reload: settings not back yet, so the on-Deck
      // switch still reads its default (off) and the IP field still holds the old LAN address.
      const { rerender } = render(sectionElement({ ollamaIp: "192.168.1.", ollamaLocalOnDeck: false }));
      await new Promise((r) => setTimeout(r, 20));
      expect(probes()).toHaveLength(0);

      // Settings land: this Deck actually runs Ollama itself.
      markSettingsLoaded();
      rerender(sectionElement({ ollamaIp: "192.168.1.", ollamaLocalOnDeck: true }));

      await screen.findByText("Update AI & models");
      expect(probes().map((c) => c.args[0])).toEqual(["127.0.0.1:11434"]);
    });

    it("keeps the newer answer when an older check finishes after it (settings already loaded)", async () => {
      let releaseSlow: (v: unknown) => void = () => {};
      setRpcHandler("test_ollama_connection", (...args: unknown[]) =>
        String(args[0]).startsWith("127.0.0.1")
          ? { reachable: true, version: "0.12.0", models: [] }
          : new Promise((resolve) => {
              releaseSlow = resolve;
            }),
      );

      // Settings are already loaded here -- this covers the general "an older probe must not
      // clobber a newer one" race (e.g. flipping the on-Deck switch twice quickly), independent
      // of the settings-load timing above.
      markSettingsLoaded();
      const { rerender } = render(sectionElement({ ollamaIp: "192.168.1.", ollamaLocalOnDeck: false }));
      rerender(sectionElement({ ollamaIp: "192.168.1.", ollamaLocalOnDeck: true }));
      await screen.findByText("Update AI & models");

      releaseSlow({ reachable: false, error: "Name or service not known" });
      await new Promise((r) => setTimeout(r, 20));
      await waitFor(() => expect(screen.getByText("Update AI & models")).toBeTruthy());
      expect(screen.queryByText("Install Ollama")).toBeNull();
    });
  });
}

// An Ollama address typed as https:// is refused with a plain message, on the field and on the
// Test connection result -- never quietly tried as plain http (0.6.0 security review, finding 7).
// A plain host:port address behaves as before.
{
  function element(ollamaIp: string, onPersistOllamaIp: (ip: string) => void = () => {}) {
    return (
      <OllamaWhereAiRunsSection
        ollamaIp={ollamaIp}
        onOllamaIpChange={() => {}}
        onPersistOllamaIp={onPersistOllamaIp}
        ollamaLocalOnDeck={false}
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

  const probes = () => getRpcCallLog().filter((c) => c.method === "test_ollama_connection");

  describe("OllamaWhereAiRunsSection https address", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      markSettingsLoaded();
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: [] }));
    });

    it("says so under the field while an https address is in it", () => {
      render(element("https://192.168.1.50:11434"));
      expect(screen.getByText(OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE)).toBeTruthy();
    });

    it("shows no message for a plain address", () => {
      render(element("192.168.1.50:11434"));
      expect(screen.queryByText(OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE)).toBeNull();
    });

    it("Test connection on an https address gives the message, saves nothing and never asks the back end to try it", async () => {
      const persist = vi.fn();
      render(element("https://192.168.1.50:11434", persist));
      fireEvent.click(screen.getByLabelText("Test connection to Ollama"));
      // The message is already under the field, and it is not repeated under the button.
      await waitFor(() => expect(screen.getAllByText(OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE)).toHaveLength(1));
      expect(screen.queryByText(/Unreachable/)).toBeNull();
      expect(probes()).toHaveLength(0);
      expect(persist).not.toHaveBeenCalled();
    });

    it("Test connection on a plain address still asks the back end and saves it", async () => {
      const persist = vi.fn();
      render(element("192.168.1.50:11434", persist));
      fireEvent.click(screen.getByLabelText("Test connection to Ollama"));
      await waitFor(() => expect(persist).toHaveBeenCalledWith("192.168.1.50:11434"));
      expect(probes().length).toBeGreaterThan(0);
    });

    it("turning 'Run AI on this Deck' off probes only the old plain address, then the https press sends nothing more", async () => {
      // Round 2 (Deck 2026-09-30): the toggle's automatic check goes to whatever the field held
      // before, and logs a lookup failure for it. That is not the https press.
      const view = render(element("192.168.1."));
      await waitFor(() => expect(probes().length).toBeGreaterThan(0));
      const seen = probes().length;
      view.rerender(element("https://127.0.0.1:11434"));
      fireEvent.click(screen.getByLabelText("Test connection to Ollama"));
      await waitFor(() => expect(screen.getByText(OLLAMA_HTTPS_NOT_SUPPORTED_MESSAGE)).toBeTruthy());
      expect(probes()).toHaveLength(seen);
      for (const call of probes()) {
        expect(String((call as { args?: unknown[] }).args?.[0] ?? "")).not.toMatch(/^https:/i);
      }
    });
  });
}

// Title: The ring comes back to "Update AI & models" after its box closes
//
// Purpose: Pin plan 74 lane 3, bug 3 (roadmap: 'After the "Update Ollama and models?" box closes
// with B, the ring goes to the Ollama tab bar'). Closing a Decky box rebuilds the tab behind it, so
// the ring lands wherever Steam puts it -- the tab bar, on the Deck
// (workshop:test-evidence/plan72-F3-DL.json, ringAfterBoxClosed). The shell already hands the ring back
// to whichever button opened a box, when that button signed up in modalReturnFocusRegistry.ts and
// said "it was me" when pressed, as "Browse models..." just below it does. This button now does too.
//
// Does not: prove the ring moves on the device (jsdom has no Steam ring); that is the Deck row's job.
{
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

  describe('"Update AI & models" and its box', () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      resetModalReturnFocusRegistry();
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: [] }));
      markSettingsLoaded();
    });

    afterEach(() => {
      resetModalReturnFocusRegistry();
    });

    it("says it opened the box, so the shell knows where the ring goes back to", async () => {
      drawOnDeck();
      const button = (await screen.findByText("Update AI & models")).closest("button") as HTMLButtonElement;
      expect(peekModalReturnFocus()).toBeNull();

      await act(async () => {
        fireEvent.click(button);
      });

      expect(peekModalReturnFocus()).not.toBeNull();
    });

    it("is the button the shell's restore reaches once the box closes", async () => {
      drawOnDeck();
      const button = (await screen.findByText("Update AI & models")).closest("button") as HTMLButtonElement;
      await act(async () => {
        fireEvent.click(button);
      });
      (document.activeElement as HTMLElement | null)?.blur();

      restoreModalReturnFocus();

      expect(document.activeElement).toBe(button);
    });
  });
}

// Title: Turning "Run AI on this Deck" off while an install runs: the job carries on, so the card and the bar must too
//
// Purpose: Plan 106 lane F3 (the third card note from plan 105's second opinion). Switching "Run AI on this Deck" off
// only hides the setup block; the install or update the back end is running does not stop. The tab used to tell the
// job's memory "nothing is running" at that moment, so the card and the bar dropped a run that was still going (and
// Cancel with them). Now the job stays: with the switch off the card is out of sight and the bar shows the run with
// its Cancel; the job reads the run's status itself, so the bar says how it ended; turned back on, the card is back
// with the run's words and no bar.
//
// Does not: stop the run (turning the switch off never did, and the Internet downloads switch is the one that does).
{
  const CANCEL = "Cancel local Ollama setup";
  const BAR = "[data-bonsai-job-bar]";
  const RUNNING = { phase: "running", stage: "install", profile: "update_installed", done: false, accepted: true };
  let status: Record<string, unknown> = RUNNING;

  function Panel({ runOnDeck }: { runOnDeck: boolean }) {
    return (
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab="ollama">
        <OllamaWhereAiRunsSection
          ollamaIp="127.0.0.1"
          onOllamaIpChange={() => {}}
          onPersistOllamaIp={() => {}}
          ollamaLocalOnDeck={runOnDeck}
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
        <JobBar />
      </div>
    );
  }

  const bar = () => document.querySelector<HTMLElement>(BAR);
  const cancelCalls = () => getRpcCallLog().filter((c) => c.method === "cancel_local_ollama_setup").length;

  describe("Run AI on this Deck turned off in the middle of a run", () => {
    beforeEach(() => {
      resetFakeDeckyRpc();
      resetSettingsLoadedSignalForTests();
      resetNavFocusRegistry();
      status = RUNNING;
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
      setRpcHandler("get_local_ollama_setup_status", () => status);
      setRpcHandler("cancel_local_ollama_setup", () => ({ cancel_requested: true }));
      markSettingsLoaded();
    });
    afterEach(() => cleanup());

    it("the run is not dropped: the card goes with the setup block and the bar shows the run, with its Cancel", async () => {
      const view = render(<Panel runOnDeck />);
      await screen.findByLabelText(CANCEL);
      expect(bar()).toBeNull();
      view.rerender(<Panel runOnDeck={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      expect(bar()!.textContent).toContain("Updating AI & models");
      expect(screen.queryByLabelText(CANCEL)).toBeNull();
      expect(screen.getByLabelText("Cancel: Updating AI & models")).toBeTruthy();
    });

    it("Cancel from the bar still stops the run", async () => {
      const view = render(<Panel runOnDeck />);
      await screen.findByLabelText(CANCEL);
      view.rerender(<Panel runOnDeck={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      await act(async () => new Promise<void>((r) => setTimeout(r, 520)));
      fireEvent.click(screen.getByLabelText("Cancel: Updating AI & models"));
      await waitFor(() => expect(cancelCalls()).toBe(1));
      expect(bar()!.textContent).toContain("Stopping the update");
    });

    it("the job reads the run itself with the switch off: the bar says how it ended", async () => {
      const view = render(<Panel runOnDeck />);
      await screen.findByLabelText(CANCEL);
      view.rerender(<Panel runOnDeck={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      status = { phase: "done", stage: "complete", profile: "update_installed", done: true, result_line: "Ollama 0.40.16 is answering." };
      await waitFor(() => expect(bar()?.textContent).toContain("Update finished"), { timeout: 4000 });
      expect(bar()!.textContent).toContain("Ollama 0.40.16 is answering.");
    });

    it("turned back on mid-run, the card is back with the run's words and the bar is gone", async () => {
      const view = render(<Panel runOnDeck />);
      await screen.findByLabelText(CANCEL);
      view.rerender(<Panel runOnDeck={false} />);
      await waitFor(() => expect(bar()).not.toBeNull());
      view.rerender(<Panel runOnDeck />);
      await screen.findByLabelText(CANCEL);
      await waitFor(() => expect(bar()).toBeNull());
      expect(screen.getByText("Updating AI & models")).toBeTruthy();
    });
  });
}

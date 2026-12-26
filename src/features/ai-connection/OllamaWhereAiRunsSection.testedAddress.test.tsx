/**
 * Title: A connection test's result belongs to the address it was tested with
 *
 * Purpose: Pin the bug seen on the Deck: with the AI on a PC, the green "Connected" line (or the red "Unreachable"
 * one) of an earlier test stayed under a PC address that was never tested. The real section is drawn, Test
 * connection is pressed, the address changes, and the line is read as a person would see it: at once, after a late
 * answer, after the panel was closed and opened again, and across "Run the AI on this Deck".
 *
 * Used for: the result line of OllamaWhereAiRunsSection.tsx.
 *
 * Does not: prove anything on the device; that is the Deck row's job. The first-time setup's PC screen has its own
 * test beside it.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import {
  captureOllamaTabLocalSnapshot,
  clearOllamaTabLocalSurvival,
  registerOllamaTabLocalGetter,
  unregisterOllamaTabLocalGetter,
  type OllamaTabLocalSnapshot,
} from "./ollamaTabLocalSurvival";

const GOOD = "192.168.1.50:11434";
const DEAD = "192.168.1.99:11434";

function element(ollamaIp: string, ollamaLocalOnDeck = false, onPersistOllamaIp: (ip: string) => void = () => {}) {
  return (
    <OllamaWhereAiRunsSection
      ollamaIp={ollamaIp}
      onOllamaIpChange={() => {}}
      onPersistOllamaIp={onPersistOllamaIp}
      ollamaLocalOnDeck={ollamaLocalOnDeck}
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

const connected = () => screen.queryByText(/Connected · Ollama/);
const unreachable = () => screen.queryByText(/Unreachable/);
const probes = () => getRpcCallLog().filter((c) => c.method === "test_ollama_connection").map((c) => c.args[0]);
const pressTest = () => fireEvent.click(screen.getByLabelText("Test connection to Ollama"));

/** Draws the section and waits for the one quiet check it runs on opening, so a press is the only check after it. */
async function open(ollamaIp: string) {
  const view = render(element(ollamaIp));
  await waitFor(() => expect(connected() ?? unreachable()).toBeTruthy());
  return view;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  clearOllamaTabLocalSurvival();
  resetSettingsLoadedSignalForTests();
  markSettingsLoaded();
  setRpcHandler("test_ollama_connection", (...args: unknown[]) =>
    args[0] === DEAD
      ? { reachable: false, error: "timed out" }
      : { reachable: true, version: "0.12.0", models: ["a:1b", "b:1b", "c:1b"] },
  );
});

afterEach(() => {
  cleanup();
  clearOllamaTabLocalSurvival();
});

describe("the result line and a changed PC address", () => {
  it("takes the Connected line away as soon as the address differs, and tests nothing by itself", async () => {
    const view = await open(GOOD);
    const before = probes();
    view.rerender(element(DEAD));
    expect(connected()).toBeNull();
    expect(unreachable()).toBeNull();
    expect(probes()).toEqual(before);
  });

  it("takes the Unreachable line away once the wrong address is corrected", async () => {
    const view = await open(DEAD);
    view.rerender(element(GOOD));
    expect(unreachable()).toBeNull();
    expect(connected()).toBeNull();
  });

  it("shows the line again when the tested address is typed back, and spaces around it are no change", async () => {
    const view = await open(GOOD);
    view.rerender(element(DEAD));
    view.rerender(element(GOOD));
    expect(connected()).toBeTruthy();
    view.rerender(element(`  ${GOOD} `));
    expect(connected()).toBeTruthy();
  });

  it("does not show an answer that arrives after the address was changed", async () => {
    const view = await open(GOOD);
    let answer: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (answer = r)));
    pressTest();
    await waitFor(() => expect(screen.getByText("Testing")).toBeTruthy());
    view.rerender(element(DEAD));
    await act(async () => void answer({ reachable: true, version: "0.12.0", models: [] }));
    await waitFor(() => expect(screen.getByText("Test connection")).toBeTruthy());
    expect(connected()).toBeNull();
  });
});

describe("the result line after the panel was closed and opened again", () => {
  it("stays with its own address: gone under a changed one, there under the tested one", async () => {
    const view = await open(GOOD);
    view.rerender(element(DEAD));
    captureOllamaTabLocalSnapshot();
    view.unmount();
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    const again = render(element(DEAD));
    expect(connected()).toBeNull();
    again.rerender(element(GOOD));
    expect(connected()).toBeTruthy();
  });

  /** Tests GOOD, puts `reopenOn` in the box, then closes the panel and opens it again. */
  async function reopenOn(address: string) {
    const view = await open(GOOD);
    view.rerender(element(address));
    captureOllamaTabLocalSnapshot();
    view.unmount();
    const before = probes().length;
    const again = render(element(address));
    return { again, since: () => probes().slice(before) };
  }

  it("checks a changed address once on opening, as a fresh open does, and typing still tests nothing", async () => {
    const { again, since } = await reopenOn(DEAD);
    await waitFor(() => expect(unreachable()).toBeTruthy());
    expect(since()).toEqual([DEAD]);
    again.rerender(element("192.168.1.7:11434"));
    await waitFor(() => expect(unreachable()).toBeNull());
    expect(since()).toEqual([DEAD]);
  });

  it("does not check again on opening when the kept result is for the address in the box", async () => {
    const { since } = await reopenOn(` ${GOOD}`);
    await waitFor(() => expect(connected()).toBeTruthy());
    expect(since()).toEqual([]);
  });

  it("drops a kept result that names no address, without a crash", () => {
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    registerOllamaTabLocalGetter(
      () =>
        ({
          connectionStatus: { reachable: true, version: "0.12.0", models: [] },
          mdnsHosts: [],
          mdnsDiscoveryMessage: null,
          localInstallMenuOpen: false,
        }) as OllamaTabLocalSnapshot,
    );
    captureOllamaTabLocalSnapshot();
    unregisterOllamaTabLocalGetter();
    render(element(DEAD));
    expect(connected()).toBeNull();
  });
});

describe("saving the address when the answer arrives late", () => {
  const good = { reachable: true, version: "0.12.0", models: [] };

  /** Opens on GOOD and presses Test with the answer held back; `answer` lets it arrive. */
  async function pressAndHold() {
    const persist = vi.fn();
    const view = render(element(GOOD, false, persist));
    await waitFor(() => expect(connected()).toBeTruthy());
    persist.mockClear();
    let release: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (release = r)));
    pressTest();
    await waitFor(() => expect(screen.getByText("Testing")).toBeTruthy());
    const answer = () => act(async () => void release(good));
    return { view, persist, answer, show: (ip: string, onDeck = false) => view.rerender(element(ip, onDeck, persist)) };
  }

  it("does not save the old address once the box holds another one, and typing it back shows no result", async () => {
    const { persist, answer, show } = await pressAndHold();
    show(DEAD);
    await answer();
    await waitFor(() => expect(screen.getByText("Test connection")).toBeTruthy());
    expect(persist).not.toHaveBeenCalled();
    show(GOOD);
    expect(connected()).toBeNull();
  });

  it("saves as before when only spaces were typed around the address", async () => {
    const { persist, answer, show } = await pressAndHold();
    show(` ${GOOD}  `);
    await answer();
    await waitFor(() => expect(persist).toHaveBeenCalledWith(GOOD));
    expect(connected()).toBeTruthy();
  });

  it('does not save when "Run the AI on this Deck" was switched on meanwhile', async () => {
    const { persist, answer, show } = await pressAndHold();
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    show(GOOD, true);
    await answer();
    expect(persist).not.toHaveBeenCalled();
  });

  it("does not save after the panel was closed and opened again on another address", async () => {
    const { view, persist, answer } = await pressAndHold();
    view.unmount();
    // The new panel's own quiet check stays out, so `answer` is still the closed panel's test.
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    render(element(DEAD, false, persist));
    await answer();
    expect(persist).not.toHaveBeenCalled();
  });

  it("still saves when the panel was closed and the address is unchanged", async () => {
    const { view, persist, answer } = await pressAndHold();
    view.unmount();
    await answer();
    await waitFor(() => expect(persist).toHaveBeenCalledWith(GOOD));
  });
});

describe('the result line and "Run the AI on this Deck"', () => {
  it("never reads a PC's answer as this Deck's while this Deck's own check is out", async () => {
    const view = await open(GOOD);
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    view.rerender(element(GOOD, true));
    await waitFor(() => expect(screen.getByText("Checking the connection")).toBeTruthy());
    expect(screen.queryByLabelText("Install Ollama on this Deck")).toBeTruthy();
    expect(screen.queryByText("Update the AI")).toBeNull();
    expect(screen.queryByText("Installed: 3")).toBeNull();
  });
});

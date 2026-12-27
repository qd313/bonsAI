/**
 * Title: The first-time setup's PC screen: a test's result belongs to the address it was tested with
 *
 * Purpose: Pin that a changed PC address loses the earlier test's line, and that the main button goes back to "Test
 * the connection" instead of closing the box on an address nobody tested.
 *
 * Used for: FirstRunWhereAiRunsModal.tsx and FirstRunPcScreen.tsx.
 *
 * Does not: prove anything on the device.
 */
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => (await import("./firstRunPopupTestKit")).deckyUiForFirstRunPopup());

import { FIRST_RUN_POPUP_WORDS, FirstRunWhereAiRunsModal } from "./FirstRunWhereAiRunsModal";
import { popupHost, resetBoxes } from "./firstRunPopupTestKit";
import { permissionBridge } from "./firstRunTestBridge";
import { OllamaWhereAiRunsSection } from "../OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../../settings/settingsLoadedSignal";

const GOOD = "192.168.1.50:11434";
const OTHER = "192.168.1.99:11434";
/** The screen's own words (FirstRunPcScreen.tsx keeps them to itself). */
const FIRST_RUN_PC_WORDS = { pcAddress: "PC address", test: "Test connection", done: "Ask your first question", back: "Back" };

const connected = () => screen.queryByText(/Connected · Ollama/);
const box = () => screen.getByLabelText(FIRST_RUN_PC_WORDS.pcAddress) as HTMLInputElement;
const type = (value: string) => act(async () => void fireEvent.change(box(), { target: { value } }));
const press = (label: string) => act(async () => void screen.getByText(label).closest("button")!.click());

async function openPcScreen(host = popupHost()) {
  render(<FirstRunWhereAiRunsModal host={host} onClose={vi.fn()} />);
  await press(FIRST_RUN_POPUP_WORDS.pc);
  await type(GOOD);
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetBoxes();
  resetSettingsLoadedSignalForTests();
  markSettingsLoaded();
  window.localStorage.clear();
});

describe("the PC screen and a changed address", () => {
  it("takes the line away and offers the test again; typing the tested address back shows it", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: [] }));
    await openPcScreen();
    await press(FIRST_RUN_PC_WORDS.test);
    await waitFor(() => expect(connected()).toBeTruthy());

    await type(OTHER);
    expect(connected()).toBeNull();
    expect(screen.queryByText(FIRST_RUN_PC_WORDS.done)).toBeNull();
    expect(screen.getByText(FIRST_RUN_PC_WORDS.test)).toBeTruthy();

    await type(` ${GOOD} `);
    expect(connected()).toBeTruthy();
    expect(screen.getByText(FIRST_RUN_PC_WORDS.done)).toBeTruthy();
  });

  it("does not show an answer that arrives after the address was changed", async () => {
    let answer: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (answer = r)));
    await openPcScreen();
    await press(FIRST_RUN_PC_WORDS.test);
    await waitFor(() => expect(screen.getByText("Testing…")).toBeTruthy());

    await type(OTHER);
    await act(async () => void answer({ reachable: true, version: "0.12.0", models: [] }));
    await waitFor(() => expect(screen.queryByText("Testing…")).toBeNull());
    expect(connected()).toBeNull();
    expect(screen.queryByText(FIRST_RUN_PC_WORDS.done)).toBeNull();
  });
});

describe("an answer that arrives late, on the PC screen", () => {
  const good = { reachable: true, version: "0.12.0", models: [] };

  /** Opens the PC screen on GOOD and presses Test with the answer held back; `answer` lets it arrive. */
  async function pressAndHold() {
    const host = popupHost();
    let release: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (release = r)));
    await openPcScreen(host);
    await press(FIRST_RUN_PC_WORDS.test);
    await waitFor(() => expect(screen.getByText("Testing…")).toBeTruthy());
    const answer = async () => {
      await act(async () => void release(good));
      await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
    };
    return { host, answer };
  }

  it("changes nothing for an address no longer in the box: nothing saved, no switch to the PC, no line later", async () => {
    const { host, answer } = await pressAndHold();
    await type(OTHER);
    await answer();
    expect(host.persistOllamaIp).not.toHaveBeenCalled();
    expect(host.setOllamaLocalOnDeck).not.toHaveBeenCalled();
    expect(host.saveSettingsNow).not.toHaveBeenCalled();
    await type(GOOD);
    expect(connected()).toBeNull();
  });

  it("saves as before when only spaces were typed", async () => {
    const { host, answer } = await pressAndHold();
    await type(`${GOOD} `);
    await answer();
    expect(host.persistOllamaIp).toHaveBeenCalledWith(GOOD);
    expect(host.setOllamaLocalOnDeck).toHaveBeenCalledWith(false);
  });

  it("does not switch to the PC after the popup was closed with Not now", async () => {
    const host = popupHost();
    let release: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((r) => (release = r)));
    let view: ReturnType<typeof render>;
    view = render(<FirstRunWhereAiRunsModal host={host} onClose={() => view.unmount()} />);
    await press(FIRST_RUN_POPUP_WORDS.pc);
    await type(GOOD);
    await press(FIRST_RUN_PC_WORDS.test);
    await waitFor(() => expect(screen.getByText("Testing…")).toBeTruthy());
    await press(FIRST_RUN_PC_WORDS.back);
    await press(FIRST_RUN_POPUP_WORDS.notNow);
    expect(screen.queryByText(FIRST_RUN_POPUP_WORDS.notNow)).toBeNull();

    await act(async () => void release(good));
    await act(async () => void (await new Promise((r) => setTimeout(r, 0))));
    expect(host.persistOllamaIp).not.toHaveBeenCalled();
    expect(host.setOllamaLocalOnDeck).not.toHaveBeenCalled();
    expect(host.saveSettingsNow).not.toHaveBeenCalled();
  });

  it("does not switch to the PC after OK chose to install on this Deck", async () => {
    permissionBridge(true);
    const { host, answer } = await pressAndHold();
    await press(FIRST_RUN_PC_WORDS.back);
    await act(async () => void screen.getByLabelText(FIRST_RUN_POPUP_WORDS.ok).click());
    await answer();
    expect(host.persistOllamaIp).not.toHaveBeenCalled();
    expect(host.setOllamaLocalOnDeck).not.toHaveBeenCalledWith(false);
  });
});

describe("the setup popup and the Ollama tab behind it each mind their own address box", () => {
  const good = { reachable: true, version: "0.12.0", models: [] };
  const tab = (ollamaIp: string, onDeck: boolean, onPersist: (ip: string) => void = () => {}) => (
    <OllamaWhereAiRunsSection
      ollamaIp={ollamaIp}
      onOllamaIpChange={() => {}}
      onPersistOllamaIp={onPersist}
      ollamaLocalOnDeck={onDeck}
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
  /** Holds back every check made from now on; the returned call answers the first of them. */
  function holdChecks() {
    const waiting: ((v: unknown) => void)[] = [];
    setRpcHandler("test_ollama_connection", () => new Promise((r) => waiting.push(r)));
    return () => act(async () => void waiting[0](good));
  }

  it("keeps the setup's good answer when the tab behind draws with the AI on this Deck and another address", async () => {
    const answer = holdChecks();
    const host = popupHost();
    await openPcScreen(host);
    await press(FIRST_RUN_PC_WORDS.test);
    render(tab(OTHER, true));
    await answer();
    await waitFor(() => expect(connected()).toBeTruthy());
    expect(host.persistOllamaIp).toHaveBeenCalledWith(GOOD);
    expect(host.setOllamaLocalOnDeck).toHaveBeenCalledWith(false);
  });

  it("keeps the tab's good answer when the setup popup draws with another address", async () => {
    const persist = vi.fn();
    const answer = holdChecks();
    render(tab(GOOD, false, persist));
    render(<FirstRunWhereAiRunsModal host={popupHost({ ollamaIp: OTHER })} onClose={vi.fn()} />);
    await answer();
    await waitFor(() => expect(connected()).toBeTruthy());
    expect(persist).toHaveBeenCalledWith(GOOD);
  });
});

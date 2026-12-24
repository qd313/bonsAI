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
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../../settings/settingsLoadedSignal";

const GOOD = "192.168.1.50:11434";
const OTHER = "192.168.1.99:11434";
/** The screen's own words (FirstRunPcScreen.tsx keeps them to itself). */
const FIRST_RUN_PC_WORDS = { pcAddress: "PC address", test: "Test connection", done: "Ask your first question" };

const connected = () => screen.queryByText(/Connected · Ollama/);
const box = () => screen.getByLabelText(FIRST_RUN_PC_WORDS.pcAddress) as HTMLInputElement;
const type = (value: string) => act(async () => void fireEvent.change(box(), { target: { value } }));
const press = (label: string) => act(async () => void screen.getByText(label).closest("button")!.click());

async function openPcScreen() {
  render(<FirstRunWhereAiRunsModal host={popupHost()} onClose={vi.fn()} />);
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

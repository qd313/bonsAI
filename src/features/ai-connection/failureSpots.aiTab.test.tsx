/**
 * Title: The AI tab says what did not work, then the real error
 *
 * Purpose: For the address search, "Start the AI with the Deck", the first set-up's PC screen and a setup that
 * ended badly: a call that times out and one that throws each leave a plain sentence, and the real error below.
 */
import React from "react";
import { act, fireEvent, render, renderHook } from "@testing-library/react";
import type { ReactElement } from "react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ box: null as ReactElement | null }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: ReactElement) => {
    hoisted.box = el;
  }),
);

import { FAILING_WAYS, passTheTime, popUps } from "../../test-harness/failingCalls";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { FirstRunSetupCardOrEmpty } from "../main-tab/FirstRunSetupCard";
import { beginFirstRunSetup, resetFirstRunSetupForTests } from "../main-tab/firstRunSetupStore";
import { startLocalOllamaSetup } from "../models/localOllamaStarterSet";
import { FirstRunPcScreen } from "./first-run/FirstRunPcScreen";
import { probeOllama } from "./first-run/ollamaConnectionProbe";
import { OllamaSetupStatusLine } from "./OllamaSetupStatusLine";
import { useMdnsOllamaDiscovery } from "./useMdnsOllamaDiscovery";
import { useOllamaLocalAutostart } from "./useOllamaLocalAutostart";

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

async function searchFor(): Promise<string> {
  const said: (string | null)[] = [];
  const { result } = renderHook(() =>
    useMdnsOllamaDiscovery({
      mdnsDiscovering: false,
      setMdnsDiscovering: () => {},
      setMdnsHosts: () => {},
      setMdnsDiscoveryMessage: (m) => said.push(m as string | null),
      ollamaLocalOnDeck: false,
      localSetupBusy: false,
      onBeforeDeckyModal: () => {},
      onCompleteDeckyModalClose: (close) => close(),
    }),
  );
  result.current.openMdnsDiscoveryConfirm();
  const box = render(hoisted.box!);
  fireEvent.click(box.getByText("Search"));
  await passTheTime();
  return said.filter(Boolean).at(-1) ?? "";
}

const pcScreen = (props: Partial<React.ComponentProps<typeof FirstRunPcScreen>>) =>
  render(
    <FirstRunPcScreen
      nav={{ stop: () => ({ ref: () => {} }) } as never}
      ip="192.168.1.9"
      onIpChange={() => {}}
      deckIp=""
      connection={null}
      testing={false}
      mdnsDiscovering={false}
      mdnsMessage={null}
      onFindLan={() => {}}
      onTest={() => {}}
      onDone={() => {}}
      onBack={() => {}}
      {...props}
    />,
  );

const realErrorOf = (el: Element) => el.querySelector(".bonsai-real-error")?.textContent ?? "";

describe.each(FAILING_WAYS)("a call that $way", ({ handler, error }) => {
  it("the address search says it did not work, then the real error", async () => {
    setRpcHandler("discover_mdns_ollama_hosts", handler);
    const [plain, real] = (await searchFor()).split("\n\n");
    expect(plain).toBe("The search for your PC did not work.");
    expect(real).toMatch(error);
    const screen = pcScreen({ mdnsMessage: `${plain}\n\n${real}` });
    expect(realErrorOf(screen.container)).toBe(real);
  });

  it("Start the AI with the Deck: a plain title, the real error as the body", async () => {
    setRpcHandler("apply_ollama_local_autostart", handler);
    setRpcHandler("get_ollama_local_autostart_status", () => ({}));
    const { result } = renderHook(() =>
      useOllamaLocalAutostart({
        setOllamaLocalAutostart: () => {},
        setAutostartStatus: () => {},
        setAutostartBusy: () => {},
      } as never),
    );
    result.current.handleToggleAutostart(true);
    await passTheTime();
    expect(popUps()).toEqual([expect.objectContaining({ title: "The startup setting did not change" })]);
    expect(popUps()[0]?.body).toMatch(error);
  });

  it("a setup that will not start, from a pop-up: a plain title, the real error as the body", async () => {
    setRpcHandler("start_local_ollama_setup", handler);
    startLocalOllamaSetup("tier1_essentials");
    await passTheTime();
    expect(popUps()).toEqual([expect.objectContaining({ title: "Setup did not start" })]);
    expect(popUps()[0]?.body).toMatch(error);
  });

  it("the first set-up's card on the Main tab: plain words, then the real error", async () => {
    resetFirstRunSetupForTests();
    setRpcHandler("start_local_ollama_setup", handler);
    const card = render(
      <FirstRunSetupCardOrEmpty>
        <div />
      </FirstRunSetupCardOrEmpty>,
    );
    act(() => beginFirstRunSetup([]));
    await passTheTime();
    expect(card.container.textContent).toContain("bonsAI could not start the setup.");
    expect(realErrorOf(card.container)).toMatch(error);
    resetFirstRunSetupForTests();
  });

  it("the first set-up's PC screen: plain words, then the real error", async () => {
    setRpcHandler("test_ollama_connection", handler);
    const test = probeOllama("192.168.1.9");
    await passTheTime();
    const status = await test;
    expect(status?.error).toBe("The PC did not answer.");
    const screen = pcScreen({ connection: status });
    expect(screen.getByText(/Unreachable/).textContent).toContain("Unreachable — The PC did not answer.");
    expect(realErrorOf(screen.container)).toMatch(error);
  });
});

it("a refused startup entry: the back end's real error is the body", async () => {
  setRpcHandler("apply_ollama_local_autostart", () => ({
    ok: false,
    reason: "Could not write the startup entry.",
    error: "PermissionError: Permission denied",
  }));
  setRpcHandler("get_ollama_local_autostart_status", () => ({}));
  const { result } = renderHook(() =>
    useOllamaLocalAutostart({
      setOllamaLocalAutostart: () => {},
      setAutostartStatus: () => {},
      setAutostartBusy: () => {},
    } as never),
  );
  result.current.handleToggleAutostart(true);
  await passTheTime();
  expect(popUps()).toEqual([
    { title: "The startup setting did not change", body: "PermissionError: Permission denied", duration: 6000 },
  ]);
});

it("a setup that ended badly draws the real error under the plain words", () => {
  const screen = render(
    <OllamaSetupStatusLine
      busy={false}
      status={{ phase: "failed", stage: "service", profile: "tier1", done: true, error: "The AI on this Deck did not start.\n\nollama serve did not answer." }}
    />,
  );
  expect(screen.getByText(/Failed:/).textContent).toContain("Failed: The AI on this Deck did not start.");
  expect(realErrorOf(screen.container)).toBe("ollama serve did not answer.");
});

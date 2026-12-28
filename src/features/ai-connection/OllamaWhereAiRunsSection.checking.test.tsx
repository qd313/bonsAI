/**
 * Title: While nothing is known of this Deck's AI the button reads "Checking…"
 *
 * Purpose: Draw the real section with a check that has not answered yet, and read the button: "Checking…", never "Update
 * the AI" turning into "Repair the AI" some 23 seconds later. A press waits for the answer, and then opens a box only for
 * what is wrong: an AI that turns out to work gets no "Update the AI?" box nobody asked for. The button is the same element
 * before and after, so the highlight stays on it (and is not pulled there when it was elsewhere). A check that breaks does
 * not leave it on "Checking…". An AI that answered minutes ago is not asked about again on screen at every opening.
 *
 * Used for: deckAiState.ts, OllamaLocalSetupBlock.tsx, OllamaWhereAiRunsSection.tsx.
 *
 * Does not: Measure the button. Its width and height are set by its style, not by its words; the Deck row looks at it.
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
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";

const CHECKING_ARIA = "Checking the AI on this Deck";
const READY = { reachable: true, version: "0.40.22", models: ["a:1"] };
const SILENT = { reachable: false, error: "The AI on this Deck did not answer.", failure: "timed_out" };

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const checks = () => getRpcCallLog().filter((c) => c.method === "test_ollama_connection").map((c) => String(c.args[0]));
const button = () => screen.getByText(/^(Checking…|Update the AI|Repair the AI)$/).closest("button") as HTMLButtonElement;
const press = async () => {
  await act(async () => void fireEvent.click(button()));
  await settle();
};
const boxes = () => hoisted.modals.map((box) => box.props.title);
const runs = () => getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup");

function section(onDeck = true, ip = "127.0.0.1") {
  return (
    <OllamaWhereAiRunsSection
      ollamaIp={ip}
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
    />
  );
}

/** A check that answers when the test says so. */
function heldCheck() {
  let answer: (result: unknown) => void = () => {};
  let fail: (error: Error) => void = () => {};
  setRpcHandler(
    "test_ollama_connection",
    () =>
      new Promise((resolve, reject) => {
        answer = resolve;
        fail = reject;
      }),
  );
  return {
    answer: (result: unknown) => act(async () => answer(result)),
    fail: (error: Error) => act(async () => fail(error)),
  };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  setDownloadPermissionBridge(null);
  hoisted.modals = [];
  setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "idle", stage: "", profile: "", done: true }));
  markSettingsLoaded();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("before the first check of this Deck's AI has answered", () => {
  it("reads Checking…, and a press waits for the answer before it asks anything", async () => {
    const check = heldCheck();
    render(section());
    await settle();
    expect(button().textContent).toBe("Checking…");
    expect(button().getAttribute("aria-label")).toBe(CHECKING_ARIA);
    expect(screen.queryByText(/Update the AI|Repair the AI/)).toBeNull();
    await act(async () => void fireEvent.click(button()));
    await settle();
    expect(hoisted.modals).toHaveLength(0);
    await check.answer(SILENT);
    await settle();
    expect(hoisted.modals).toHaveLength(1);
    expect(hoisted.modals[0].props.title).toBe("Repair the AI?");
    expect(button().textContent).toBe("Repair the AI");
  });

  it.each([
    ["the highlight is on it", true],
    ["the highlight is nowhere", false],
  ])("keeps the same button when the answer lands while %s", async (_when, focused) => {
    const check = heldCheck();
    render(section());
    await settle();
    const before = button();
    expect(before.textContent).toBe("Checking…");
    if (focused) before.focus();
    const ring = document.activeElement;
    await check.answer(SILENT);
    expect(button()).toBe(before);
    expect(before.textContent).toBe("Repair the AI");
    expect(document.activeElement).toBe(ring);
    expect(ring).toBe(focused ? before : document.body);
  });

  it.each([
    ["the highlight is on it", true],
    ["the highlight is nowhere", false],
  ])("opens no box when the AI turns out to work, and keeps the button while %s; the next press asks", async (_when, focused) => {
    const check = heldCheck();
    render(section());
    await settle();
    const before = button();
    if (focused) before.focus();
    const ring = document.activeElement;
    await press();
    await check.answer(READY);
    await settle();
    expect(boxes()).toEqual([]);
    expect(runs()).toEqual([]);
    expect(button()).toBe(before);
    expect(before.textContent).toBe("Update the AI");
    expect(before.getAttribute("aria-label")).toBe("Update AI engine and installed models");
    expect(document.activeElement).toBe(ring);
    expect(ring).toBe(focused ? before : document.body);
    await press();
    expect(boxes()).toEqual(["Update the AI?"]);
  });

  it("opens no box for a working AI with no models either; the next press offers the starter models", async () => {
    const check = heldCheck();
    render(section());
    await settle();
    await press();
    await check.answer({ ...READY, models: [] });
    await settle();
    expect(boxes()).toEqual([]);
    expect(runs()).toEqual([]);
    await press();
    expect(hoisted.modals).toHaveLength(1);
    expect(render(hoisted.modals[0] as unknown as React.ReactElement).baseElement.textContent).toContain("Install the AI on this Deck?");
  });

  it("does not stay on Checking… when the check itself breaks", async () => {
    const check = heldCheck();
    render(section());
    await settle();
    expect(button().textContent).toBe("Checking…");
    await check.fail(new Error("the back end said no"));
    await waitFor(() => expect(button().textContent).toBe("Repair the AI"));
  });
});

describe("opening the tab again", () => {
  const open = async (result: unknown) => {
    setRpcHandler("test_ollama_connection", () => result);
    const drawn = render(section());
    await settle();
    drawn.unmount();
    heldCheck();
  };

  it("keeps Update the AI while it checks, when the AI answered minutes ago", async () => {
    await open(READY);
    const later = Date.now() + 9 * 60_000;
    vi.spyOn(Date, "now").mockReturnValue(later);
    render(section());
    await settle();
    expect(button().textContent).toBe("Update the AI");
  });

  it("a press on Update the AI while that check runs still opens the update box", async () => {
    await open(READY);
    const check = heldCheck();
    render(section());
    await settle();
    expect(button().textContent).toBe("Update the AI");
    await press();
    expect(boxes()).toEqual([]);
    await check.answer(READY);
    await settle();
    expect(boxes()).toEqual(["Update the AI?"]);
  });

  it("reads Checking… when that answer is older", async () => {
    await open(READY);
    const later = Date.now() + 11 * 60_000;
    vi.spyOn(Date, "now").mockReturnValue(later);
    render(section());
    await settle();
    expect(button().textContent).toBe("Checking…");
  });

  it("reads Checking… when the last check found it not working", async () => {
    await open(READY);
    await open(SILENT);
    render(section());
    await settle();
    expect(button().textContent).toBe("Checking…");
  });

  it("checks this Deck's AI again on the way back from a test of a PC's, so the word cannot stick", async () => {
    setRpcHandler("test_ollama_connection", () => READY);
    const drawn = render(section());
    await settle();
    drawn.rerender(section(false, ""));
    await settle();
    drawn.rerender(section(false, "192.168.1.20"));
    await act(async () => void fireEvent.click(screen.getByText("Test connection")));
    await settle();
    drawn.rerender(section(true, "192.168.1.20"));
    await settle();
    expect(checks().filter((target) => target.startsWith("127.0.0.1"))).toHaveLength(2);
    expect(screen.getByText("Connected to this Deck's AI")).toBeTruthy();
  });
});

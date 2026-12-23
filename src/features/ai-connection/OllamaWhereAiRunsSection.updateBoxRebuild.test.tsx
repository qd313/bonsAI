/**
 * Title: "Update Ollama?": yes puts the ring on the job card's Cancel, though the tab was thrown away behind the box
 *
 * Purpose: Closing a Decky box rebuilds the tab behind it, so the "Update AI & models" button that was pressed is
 * gone by the time the person says yes. Pinned here on the real section: A on Update, the tab is really removed
 * (and a fresh one built, either while the box is still up or only after the yes), then the box's own Update is
 * pressed and the plugin shell's own after-box code runs. Steam's ring ends on the new card's Cancel both ways, never
 * left on the tab bar where Steam puts it as the box goes. Under the parental lock no box opens: a message says why,
 * nothing starts, the ring stays on Update, and nothing is left to pull it back there after some later box.
 *
 * Used for: OllamaWhereAiRunsSection.tsx, OllamaLocalSetupBlock.tsx, useLocalOllamaSetupFlow.tsx.
 *
 * Does not: Know when the Deck builds the new tab (so both are run), or whether Steam's ring follows the shell's
 * plain focus() onto the card as the box goes. The stand-in (lostFocusPanel.tsx) lets it follow while the page has
 * the browser's focus; the Deck check reads it.
 * The new tab also keeps the card while the back end has not yet taken the run (plan 114): Update does not come back.
 */
import React, { useState } from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const decky = vi.hoisted(() => ({
  open: (_box: unknown): void => {},
  close: (): void => {},
}));

vi.mock("@decky/ui", async () => ({
  ...(await (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds()),
  showModal: (box: unknown) => {
    decky.open(box);
    return { Close: () => decky.close(), Update: () => {} };
  },
}));

import { toaster } from "@decky/api";
import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetHeldDownloadsOffLineForTests } from "./useLocalOllamaSetupFlow";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { setDownloadPermissionBridge, useDownloadPermissionBridge } from "../downloads/downloadNotice";
import { useBonsaiPluginShell } from "../plugin-shell/useBonsaiPluginShell";
import { buildInitialSessionSnapshot } from "../plugin-shell/initialSessionSnapshot";
import { clearBonsaiSessionSurvival } from "../plugin-shell/bonsaiSessionSurvival";
import { clearOllamaTabLocalSurvival } from "./ollamaTabLocalSurvival";
import { peekModalReturnFocus, resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

const UPDATE = "Update AI engine and installed models";
const CANCEL = "Cancel local Ollama setup";
const TAB_BAR = "the tab bar";
const RUNNING = { phase: "running", stage: "install", profile: "update_installed", done: false, accepted: true };

let status: Record<string, unknown>;
let page: PanelPage;
let tabBar: HTMLElement;
let boxes: React.ReactElement[];
/** The tab on screen: its node on the panel's page and how to throw it away. Null while there is none. */
let tab: { node: HTMLElement; unmount: () => void } | null;
let shell: ReturnType<typeof useBonsaiPluginShell>;

/** The plugin's screen as index.tsx wires it, down to what a box touches: the shell, the box's hooks, the section. */
function Plugin({ kidsLock }: { kidsLock: boolean }) {
  shell = useBonsaiPluginShell({ getSessionSnapshot: buildInitialSessionSnapshot });
  const [capabilities, setCapabilities] = useState({ ...DEFAULT_CAPABILITIES, internet_downloads: !kidsLock });
  useDownloadPermissionBridge({
    enabled: !kidsLock,
    kidsLockActive: kidsLock,
    capabilities,
    setCapabilities,
    onBeforeDeckyModal: shell.captureSessionBeforeModal,
    onCompleteDeckyModalClose: shell.finalizeShowModalAndRestoreActiveTab,
  });
  return (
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
      onBeforeDeckyModal={shell.captureSessionBeforeModal}
      onCompleteDeckyModalClose={shell.finalizeShowModalAndRestoreActiveTab}
      onOpenOllamaModelsHub={() => {}}
      connectionTestBtnRef={{ current: null }}
    />
  );
}

/* In short steps: React draws at the end of each, so a hand-over a redraw sets off gets its own turn of the clock. */
async function advance(ms: number): Promise<void> {
  for (let left = ms; left > 0; left -= 100) {
    await act(async () => void (await vi.advanceTimersByTimeAsync(Math.min(100, left))));
  }
}

function mountTab(kidsLock = false): void {
  const node = page.doc.createElement("div");
  page.host.appendChild(node);
  const view = render(<Plugin kidsLock={kidsLock} />, { container: node });
  tab = { node, unmount: view.unmount };
}

/** A tab mounted and given a moment to hear from the back end. */
async function buildTab(kidsLock = false): Promise<void> {
  mountTab(kidsLock);
  await advance(100);
}

function removeTab(): void {
  act(() => tab?.unmount());
  tab?.node.remove();
  tab = null;
}

const byLabel = (label: string) => page.doc.querySelector<HTMLElement>(`[aria-label="${label}"]`);
const ringName = () => page.ring()?.getAttribute("aria-label") ?? page.ring()?.textContent ?? "(no ring)";
const starts = () => getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup");

/** Steam's ring onto Update, then A on it. */
async function pressUpdate(): Promise<void> {
  expect(byLabel(UPDATE)).not.toBeNull();
  act(() => page.steamMove(byLabel(UPDATE)!));
  await act(async () => void fireEvent.click(byLabel(UPDATE)!));
  await advance(100); // a person takes longer than a blink to answer
}

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  resetHeldDownloadsOffLineForTests();
  clearBonsaiSessionSurvival();
  clearOllamaTabLocalSurvival();
  window.localStorage.clear();
  status = { phase: "idle", stage: "", profile: "", done: true };
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
  setRpcHandler("get_local_ollama_setup_status", () => status);
  setRpcHandler("start_local_ollama_setup", () => {
    status = RUNNING;
    return { accepted: true };
  });
  markSettingsLoaded();
  page = mountPanelPage();
  tabBar = page.doc.createElement("button");
  tabBar.setAttribute("aria-label", TAB_BAR);
  page.host.appendChild(tabBar);
  boxes = [];
  tab = null;
  decky.open = (box) => void boxes.push(box as React.ReactElement);
});

afterEach(() => {
  removeTab();
  page.remove();
  setDownloadPermissionBridge(null);
  vi.useRealTimers();
});

/** When the Deck builds the new tab: while the box is still up, or only once it has gone. */
const WHEN = ["built again while the box is up", "built again only after the yes"] as const;

/** A on Update, the tab removed behind the box (and built again per `when`), then the box's own Update. */
async function sayYesAfterRebuild(when: (typeof WHEN)[number]): Promise<HTMLElement> {
  await buildTab();
  const pressed = byLabel(UPDATE)!;
  await pressUpdate();
  expect(boxes).toHaveLength(1);
  expect((boxes[0]!.props as { title: string }).title).toBe("Update Ollama?");
  expect(peekModalReturnFocus()).toBe("ollama-local-setup");

  removeTab();
  if (when === WHEN[0]) await buildTab();
  const box = render(boxes[0]!);
  await advance(100);
  decky.close = () => {
    // The box goes and Steam lands the ring itself, on the tab bar (measured on the Deck).
    window.setTimeout(() => {
      act(() => box.unmount());
      act(() => page.steamMove(tabBar));
    }, 0);
    if (when === WHEN[1]) window.setTimeout(() => mountTab(), 0);
  };
  await act(async () => void fireEvent.click(box.getByText("Update")));
  await advance(10);
  expect(ringName(), "as the box goes").toBe(TAB_BAR);
  expect(starts()).toHaveLength(1);
  expect(starts()[0]!.args[0]).toMatchObject({ profile: "update_installed" });
  return pressed;
}

describe("Yes on 'Update Ollama?' after the tab behind the box was removed", () => {
  it(`${WHEN[0]}: the ring returns to the new Update, and moves to the card's Cancel when the card takes its place`, async () => {
    const pressed = await sayYesAfterRebuild(WHEN[0]);
    expect(pressed.isConnected, "the button that was pressed is gone").toBe(false);
    await advance(300);
    expect(ringName(), "the shell's restore, before the new tab has read the run").toBe(UPDATE);
    expect(byLabel(CANCEL)).toBeNull();
    await advance(2000);
    expect(byLabel(UPDATE)).toBeNull();
    expect(ringName()).toBe(CANCEL);
    expect(page.ring()!.isConnected).toBe(true);
  });

  it(`${WHEN[1]}: the new tab opens on the card and the ring is put on its Cancel`, async () => {
    const pressed = await sayYesAfterRebuild(WHEN[1]);
    expect(pressed.isConnected, "the button that was pressed is gone").toBe(false);
    expect(byLabel(UPDATE), "the new tab never draws Update").toBeNull();
    await advance(600);
    expect(ringName()).toBe(CANCEL);
    expect(page.ring()!.isConnected).toBe(true);
    await advance(2000);
    expect(ringName(), "and it stays there").toBe(CANCEL);
  });
});

describe("Yes on 'Update Ollama?' while the back end has not taken the run yet", () => {
  it.each(WHEN)("%s: Update does not come back under the card", async (when) => {
    let take = (): void => {};
    setRpcHandler(
      "start_local_ollama_setup",
      () =>
        new Promise((resolve) => {
          take = () => {
            status = RUNNING;
            resolve({ accepted: true });
          };
        }),
    );
    await sayYesAfterRebuild(when);
    /* A tab built before the yes hears of the run at its next read; one built after it opens on the card. */
    if (when === WHEN[0]) await advance(1600);
    expect(Boolean(byLabel(UPDATE)), "Update is back").toBe(false);
    await advance(3000);
    expect(Boolean(byLabel(UPDATE)), "Update is back").toBe(false);
    expect(Boolean(byLabel(CANCEL)), "the card").toBe(true);
    await act(async () => take());
    await advance(2000);
    expect(Boolean(byLabel(CANCEL)), "the card").toBe(true);
    expect(starts()).toHaveLength(1);
  });
});

describe("A on Update AI & models under the parental lock", () => {
  it("opens no box, says why, starts nothing, and leaves the ring on Update", async () => {
    await buildTab(true);
    await pressUpdate();
    await advance(600);
    expect(boxes).toHaveLength(0);
    expect(starts()).toHaveLength(0);
    expect(byLabel(CANCEL)).toBeNull();
    expect(ringName()).toBe(UPDATE);
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ body: "Parental controls keep internet downloads off." }),
    );
  });

  it("leaves nothing behind that pulls the ring back to Update after a later box closes", async () => {
    await buildTab(true);
    await pressUpdate();
    expect(peekModalReturnFocus()).toBeNull();
    act(() => page.steamMove(tabBar));
    act(() => shell.finalizeShowModalAndRestoreActiveTab(() => {}));
    await advance(1000);
    expect(ringName()).toBe(TAB_BAR);
  });
});

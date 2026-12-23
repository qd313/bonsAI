/**
 * Title: A "downloads are off" refusal while the screen shows them on sends the screen's value once and tries once more
 *
 * Purpose: Pin the first-start fault (plan 104, lane B1; the maintainer saw it 2026-11-11). The screen showed
 * Internet downloads on, but the back end read its file and refused the setup start with "downloads_off". The
 * tab then showed "Failed (check the Internet downloads permission?)" although the person had turned it on.
 * Now the screen sends its own value to the back end once and starts the setup again once; only a second
 * refusal shows that line, and a save that does not go through says the setting could not be saved. The
 * real section is drawn and Update AI & models pressed, and the back end's answers are stood in.
 * After a second refusal the line stays on screen (plan 114): past the tab's own re-reads, on a tab built
 * again while the answer was still out, until the next press or until downloads are switched off and on,
 * from this tab's sight or from another tab. A panel merely built again is not a switch. The "could not be
 * saved" line stays on a tab built again the same way. The refused line
 * also stays over the end of an earlier run, which the back end goes on reporting after a refused start.
 *
 * Does not: prove the Deck. On a healthy back end the Deck's first-start row never showed the fault, so
 * this test (the back end made to refuse once) is what proves the fix.
 */
import { act, fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Update opens "Update Ollama?" first (pinned by OllamaWhereAiRunsSection.updateAsksFirst.test.tsx). This file is about what
   follows the box's yes, so the box is answered yes here. */
vi.mock("../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async () => true,
}));

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetHeldDownloadsOffLineForTests } from "./useLocalOllamaSetupFlow";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { setDownloadPermissionBridge, useDownloadPermissionBridge } from "../downloads/downloadNotice";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";

const OFF_LINE = "Failed (check the Internet downloads permission?)";
const REFUSED = { accepted: false, ok: false, error: "downloads_off", reason: "Internet downloads are off." };
const ON = { ...DEFAULT_CAPABILITIES, internet_downloads: true };

const later = (ms: number) => act(async () => void (await new Promise((r) => setTimeout(r, ms))));
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);

/** The tab re-reads the run's status every 1.5 seconds; this is long enough for one of those reads. */
const pastARead = () => later(1700);

/** What the screen shows for the Internet downloads permission. */
function screenShows(on: boolean) {
  setDownloadPermissionBridge({
    enabled: on,
    kidsLockActive: false,
    capabilities: { ...ON, internet_downloads: on },
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
}

function draw() {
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

/** The plugin's root, which stays drawn whichever tab is up and tells the download code what the permission is. */
function Root({ on }: { on: boolean }) {
  useDownloadPermissionBridge({
    enabled: on,
    kidsLockActive: false,
    capabilities: { ...ON, internet_downloads: on },
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
  return null;
}

async function press() {
  await screen.findByText("Installed: 1");
  const btn = (await screen.findByText("Update AI & models")).closest("button") as HTMLButtonElement;
  await act(async () => void fireEvent.click(btn));
  await later(60);
}

/** Downloads shown as on; the back end refuses the first `refusals` starts, and `saveWorks` says whether the save goes through. */
async function pressUpdate(refusals: number, saveWorks = true) {
  let refused = 0;
  setRpcHandler("start_local_ollama_setup", () => (refused++ < refusals ? REFUSED : { accepted: true }));
  setRpcHandler("save_settings", () => {
    if (!saveWorks) throw new Error("back end not answering");
    return {};
  });
  screenShows(true);
  const tab = draw();
  await press();
  return tab;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetHeldDownloadsOffLineForTests();
  setDownloadPermissionBridge(null);
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
  setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "idle", stage: "", profile: "", done: true, log_tail: [] }));
  markSettingsLoaded();
});

describe("a refusal while the screen shows Internet downloads on", () => {
  it("sends the screen's value once, starts again, and shows no failed line when the second start goes through", async () => {
    await pressUpdate(1);
    expect(calls("save_settings")).toHaveLength(1);
    expect(calls("save_settings")[0].args[0]).toEqual({ capabilities: ON });
    expect(calls("start_local_ollama_setup")).toHaveLength(2);
    expect(screen.queryByText(OFF_LINE)).toBeNull();
  });

  it("shows the failed line only when the second start is refused too, and does not try a third time", async () => {
    await pressUpdate(2);
    expect(calls("save_settings")).toHaveLength(1);
    expect(calls("start_local_ollama_setup")).toHaveLength(2);
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
  });

  it("says the setting could not be saved when the send fails, and does not start again", async () => {
    await pressUpdate(1, false);
    expect(calls("start_local_ollama_setup")).toHaveLength(1);
    expect(screen.queryByText(OFF_LINE)).toBeNull();
    expect(screen.getByText(/could not be saved/i)).toBeTruthy();
  });
});

describe("the failed line after a second refusal", () => {
  it("is still on screen after the tab has re-read the run's status", async () => {
    await pressUpdate(2);
    await pastARead();
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
    await pastARead();
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
  }, 10000);

  it("shows on a tab built again while the start was still unanswered", async () => {
    let answer: () => void = () => {};
    const held = new Promise<void>((r) => (answer = r));
    setRpcHandler("start_local_ollama_setup", async () => {
      await held;
      return REFUSED;
    });
    setRpcHandler("save_settings", () => ({}));
    screenShows(true);
    // closing the "Update Ollama?" box rebuilds the tab, and the back end may answer only after that
    const first = draw();
    await press();
    first.unmount();
    draw();
    await later(30);
    await act(async () => answer());
    await pastARead();
    expect(calls("start_local_ollama_setup")).toHaveLength(2);
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
  }, 10000);

  it("goes at the next press that the back end takes", async () => {
    await pressUpdate(2);
    await pastARead();
    await press();
    await pastARead();
    expect(calls("start_local_ollama_setup")).toHaveLength(3);
    expect(screen.queryByText(OFF_LINE)).toBeNull();
  }, 10000);

  it("goes once downloads are switched off and then allowed again", async () => {
    await pressUpdate(2);
    screenShows(false);
    await pastARead();
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
    screenShows(true);
    await pastARead();
    expect(screen.queryByText(OFF_LINE)).toBeNull();
  }, 10000);

  it("goes when downloads were switched off and on again from another tab", async () => {
    const root = render(<Root on />);
    const tab = await pressUpdate(2);
    tab.unmount();
    root.rerender(<Root on={false} />);
    root.rerender(<Root on />);
    draw();
    await pastARead();
    expect(screen.queryByText(OFF_LINE)).toBeNull();
  }, 10000);

  it("stays when the whole panel is built again, which reads off until the settings load", async () => {
    const root = render(<Root on />);
    const tab = await pressUpdate(2);
    tab.unmount();
    root.unmount();
    render(<Root on={false} />).rerender(<Root on />);
    draw();
    await pastARead();
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
  }, 10000);

  it("keeps the could-not-be-saved line on a tab built again, until the next press", async () => {
    const tab = await pressUpdate(1, false);
    tab.unmount();
    draw();
    await pastARead();
    expect(screen.getByText(/could not be saved/i)).toBeTruthy();
    await press();
    await pastARead();
    expect(calls("start_local_ollama_setup")).toHaveLength(2);
    expect(screen.queryByText(/could not be saved/i)).toBeNull();
  }, 10000);

  /* The back end keeps the last run's end until another run starts, and a refused start changes nothing there. */
  const EARLIER = "Updated to Ollama 0.40.2 and restarted it.";
  const ended = (result_line: string) => ({ phase: "done", stage: "", profile: "update_installed", done: true, result_line });

  it("is not replaced by the result of an earlier run", async () => {
    setRpcHandler("get_local_ollama_setup_status", () => ended(EARLIER));
    await pressUpdate(2);
    await pastARead();
    expect(screen.getByText(OFF_LINE)).toBeTruthy();
    expect(screen.queryByText(EARLIER)).toBeNull();
  }, 10000);

  it("goes when a newer run than that has ended", async () => {
    let last = ended(EARLIER);
    setRpcHandler("get_local_ollama_setup_status", () => last);
    await pressUpdate(2);
    await pastARead();
    last = ended("Installed Ollama 0.40.16.");
    await pastARead();
    expect(screen.queryByText(OFF_LINE)).toBeNull();
    expect(screen.getByText("Installed Ollama 0.40.16.")).toBeTruthy();
  }, 10000);
});

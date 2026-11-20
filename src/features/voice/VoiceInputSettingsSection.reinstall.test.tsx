/**
 * Title: Reinstall voice engine says what it will really do, asks every time, and starts a real reinstall
 *
 * Purpose: Plan 107, lane R1 (the maintainer's pick B, board 6 tab 3). With the engine and the speech model both there,
 * the button reads Reinstall voice engine. A press shows the box (always, also when downloads are on and both sites were
 * seen: it takes a working engine off the Deck) that names both sites as the Install box does, says it removes the
 * engine and the model first, and gives sizes that match what is fetched: the build image (about 500 MB), the model
 * (about 150 MB for base.en) and their total (about 650 MB), read off the box as drawn. Its action starts
 * `install_voice_engine` with the reinstall flag; Cancel and B start nothing. While the back end removes the old
 * engine the card says so and names every site. The Install button's own call is unchanged: no flag, no box when
 * both sites were seen.
 *
 * Does not: remove or build anything (tests/test_voice_reinstall.py does), or model where the ring lands.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modal: null as unknown }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  return {
    ...stubs,
    showModal: (content: unknown) => {
      hoisted.modal = content;
      return { Close: () => {} };
    },
  };
});

import { VoiceInputSettingsSection } from "./VoiceInputSettingsSection";
import { resetVoiceInstallMarkerForTests } from "./voiceInstallBusyStore";
import { DOWNLOAD_SITES_SEEN_STORAGE_KEY, setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { drawConfirmBox } from "../../test-harness/confirmBoxProbe";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

type Install = Record<string, unknown>;
let install: Install = { phase: "idle", done: true };

const installCalls = () => getRpcCallLog().filter((c) => c.method === "install_voice_engine");
const section = () => <VoiceInputSettingsSection voiceSttModel="base.en" setVoiceSttModel={() => {}} microphoneAccessEnabled />;
const settle = () => act(async () => new Promise<void>((r) => setTimeout(r, 0)));

function engineStatus(binary: boolean, model: boolean): void {
  setRpcHandler("get_voice_engine_status", () => ({ model_id: "base.en", binary_ready: binary, model_ready: model, ready: binary && model, install }));
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetVoiceInstallMarkerForTests();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  hoisted.modal = null;
  window.localStorage.clear();
  install = { phase: "idle", done: true };
  setDownloadPermissionBridge({
    enabled: true,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES, microphone_access: true, internet_downloads: true },
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close: () => void) => close(),
  });
  setRpcHandler("get_voice_install_status", () => install);
  setRpcHandler("install_voice_engine", () => {
    install = { phase: "running", stage: "binary_remove_start", done: false, model_id: "base.en" };
    return { accepted: true, model_id: "base.en" };
  });
  setRpcHandler("cancel_voice_install", () => ({ cancel_requested: true, running: true }));
});
afterEach(() => {
  cleanup();
  setDownloadPermissionBridge(null);
});

async function pressReinstall(): Promise<ReturnType<typeof drawConfirmBox>> {
  engineStatus(true, true);
  render(section());
  fireEvent.click(await screen.findByText("Reinstall voice engine"));
  await waitFor(() => expect(hoisted.modal).not.toBeNull());
  return drawConfirmBox(hoisted.modal);
}

describe("Reinstall voice engine's box", () => {
  it("names both sites as Install does, says it removes first, and its sizes are the real ones", async () => {
    const box = await pressReinstall();
    expect(box.title).toBe("Reinstall the voice engine?");
    expect(box.labels).toEqual(["Reinstall", "Cancel"]);
    expect(box.text).toContain(
      "bonsAI will connect to https://ghcr.io to download the voice engine's build image, which then fetches its compilers from archive.ubuntu.com and security.ubuntu.com, and the sites they hand off to (about 500 MB).",
    );
    expect(box.text).toContain("bonsAI will connect to https://huggingface.co to download the base.en speech model (about 150 MB).");
    expect(box.text).toContain("This removes the voice engine and the speech model first, then downloads and builds them again: about 650 MB in all");
    expect(box.text).toContain("The build takes a few minutes");
    expect(box.text).not.toContain("size not known");
    expect(installCalls()).toHaveLength(0);
    box.unmount();
  });

  it("asks every time: also when downloads are on and both sites were seen", async () => {
    window.localStorage.setItem(DOWNLOAD_SITES_SEEN_STORAGE_KEY, JSON.stringify(["https://ghcr.io", "https://huggingface.co"]));
    const box = await pressReinstall();
    expect(box.title).toBe("Reinstall the voice engine?");
    box.unmount();
  });

  it("its action starts the reinstall: install_voice_engine with the reinstall flag, then the card says it is removing the old engine and names every site", async () => {
    const box = await pressReinstall();
    box.pressAction();
    await waitFor(() => expect(installCalls()).toHaveLength(1));
    expect(installCalls()[0]!.args).toEqual(["base.en", true]);
    expect(await screen.findByText("Removing the old voice engine", undefined, { timeout: 4000 })).toBeTruthy();
    expect(screen.getByText("From ghcr.io, ubuntu.com and huggingface.co")).toBeTruthy();
    box.unmount();
  });

  it("Cancel and B start nothing", async () => {
    const box = await pressReinstall();
    box.pressCancel();
    await settle();
    box.pressB();
    await settle();
    expect(installCalls()).toHaveLength(0);
    box.unmount();
  });
});

describe("after a Cancel the words name the button that is there", () => {
  it("a stop that left the engine in place says Reinstall; one that left nothing says Install", async () => {
    install = { phase: "cancelled", done: true, model_id: "base.en", error: "Install cancelled." };
    engineStatus(true, true);
    render(section());
    expect(await screen.findByText("Install cancelled. Press Reinstall voice engine to start again.")).toBeTruthy();
    cleanup();
    engineStatus(false, false);
    render(section());
    expect(await screen.findByText("Install cancelled. Press Install voice engine to start again.")).toBeTruthy();
  });
});

describe("a Cancel that left no engine at all", () => {
  it("shows the back end's words (what happened, then what to do) under the cancelled line; a plain Cancel shows its line once", async () => {
    const lost = "The voice engine could not be put back as it was, so there is no voice engine now. Open Settings, Voice input and tap Install voice engine.";
    install = { phase: "cancelled", done: true, model_id: "base.en", error: lost };
    engineStatus(false, false);
    render(section());
    expect(await screen.findByText(lost)).toBeTruthy();
    expect(screen.getByText("Install cancelled. Press Install voice engine to start again.")).toBeTruthy();
    cleanup();
    install = { phase: "cancelled", done: true, model_id: "base.en", error: "Install cancelled." };
    render(section());
    await screen.findByText("Install cancelled. Press Install voice engine to start again.");
    expect(screen.queryAllByText(/Install cancelled\./)).toHaveLength(1);
  });
});

describe("Install voice engine is unchanged", () => {
  it("with the model missing it sends no reinstall flag, asks nothing when both sites were seen, and names only what is missing", async () => {
    window.localStorage.setItem(DOWNLOAD_SITES_SEEN_STORAGE_KEY, JSON.stringify(["https://huggingface.co"]));
    engineStatus(true, false);
    render(section());
    fireEvent.click(await screen.findByText("Install voice engine"));
    await waitFor(() => expect(installCalls()).toHaveLength(1));
    expect(installCalls()[0]!.args).toEqual(["base.en"]);
    expect(hoisted.modal).toBeNull();
  });

  it("on an empty Deck its box still names both sites with the model's size not known, and sends no flag", async () => {
    engineStatus(false, false);
    render(section());
    fireEvent.click(await screen.findByText("Install voice engine"));
    await waitFor(() => expect(hoisted.modal).not.toBeNull());
    const box = drawConfirmBox(hoisted.modal);
    expect(box.title).toBe("Download from the internet?");
    expect(box.text).toContain("to download the base.en speech model (size not known ahead of time).");
    box.pressAction();
    await waitFor(() => expect(installCalls()).toHaveLength(1));
    expect(installCalls()[0]!.args).toEqual(["base.en"]);
    box.unmount();
  });
});

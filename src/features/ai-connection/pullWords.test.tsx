/**
 * Title: The words while the models a person ticked download (plan 111, lane DW, board 11 tab 5, pick A)
 *
 * Purpose: Pin, at the level the Deck check reads (the card on the Ollama tab, the result line under its buttons, and the
 * bar at the bottom of the panel on any other tab), that a plain pull of the models a person ticked in the AI models box says
 * "Downloading qwen3:1.7b", then "qwen3:1.7b is ready", "Download cancelled" or "Could not download qwen3:1.7b", and never the
 * words of "Update AI & models". Two or more ticked say "Downloading 2 models" and "2 models are ready". The update itself, the
 * first-time setup and the install keep their words; an older back end (no plain failure sentence in its status) keeps working.
 *
 * Does not: check the cut with "…" (a style rule in jobLook.ts, which jobLook.test.ts reads) or the back end's sentences
 * (tests/test_ollama_pull_failure_words.py).
 */
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { JobBar } from "../downloads/JobBar";
import { noteOllamaSetupStatus, OLLAMA_SETUP_JOB, resetOllamaSetupJobForTests } from "./ollamaSetupJob";
import { resetRunningJobsForTests, runningJob } from "../downloads/runningJobs";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { resetModalReturnFocusRegistry } from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

const TAG = "qwen3:1.7b";
const FAR = "620 MB of 1.4 GB · 25 MB/s · about 31s left";
const CANCEL = "Cancel local Ollama setup";

const RUN: LocalOllamaSetupStatus = {
  phase: "running",
  stage: "pull",
  profile: "custom",
  pull_tags: [TAG],
  pull_step: 1,
  total_pull_steps: 1,
  current_tag: TAG,
  progress_text: "pulling 4a1e0c: 44% 620 MB/1.4 GB 25 MB/s 31s",
  done: false,
  accepted: true,
};
const RUN_TWO: LocalOllamaSetupStatus = { ...RUN, pull_tags: [TAG, "gemma4:e2b"], total_pull_steps: 2 };
const END = { stage: "complete", profile: "custom", pull_tags: [TAG], done: true, accepted: true };
const BAD_CONNECTION = "ollama pull qwen3:1.7b failed with exit code 1. Last output: Error: max retries exceeded: no route to host";

let status: LocalOllamaSetupStatus = { phase: "idle", stage: "", profile: "", done: true };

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
const lines = () => [...document.querySelectorAll<HTMLElement>(".bonsai-job-card__line")].map((e) => e.textContent);
const bar = () => document.querySelector<HTMLElement>("[data-bonsai-job-bar]");

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  resetRunningJobsForTests();
  resetOllamaSetupJobForTests();
  status = { phase: "idle", stage: "", profile: "", done: true };
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.40.2", models: ["a:1"] }));
  setRpcHandler("get_local_ollama_setup_status", () => status);
  setRpcHandler("cancel_local_ollama_setup", () => ({ cancel_requested: true }));
  markSettingsLoaded();
});
afterEach(() => cleanup());

describe("on the Ollama tab: the card, then the line under the buttons", () => {
  it("one ticked model: the card is titled with its name and the numbers come first, then the sites", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    expect(screen.getByText(`Downloading ${TAG}`)).toBeTruthy();
    expect(screen.queryByText("Updating AI & models")).toBeNull();
    expect(lines()[0]).toBe(FAR);
    expect(lines()[1]).toMatch(/^From ollama\.com/);
  });

  it("two ticked: the card says how many, and still which one it is on", async () => {
    status = RUN_TWO;
    draw();
    await screen.findByLabelText(CANCEL);
    expect(screen.getByText("Downloading 2 models")).toBeTruthy();
    expect(lines()[0]).toBe(`Downloading model 1 of 2 · ${TAG}`);
  });

  it("finished: the line under the buttons names the model and says it can be used", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "done", result_line: "Ollama 0.40.22 is ready. Downloaded 1 model." };
    await waitFor(() => expect(screen.getByText(`${TAG} is ready. You can use it now.`)).toBeTruthy(), { timeout: 4000 });
    expect(document.body.textContent).not.toContain("Downloaded 1 model");
  });

  it("cancelled: it says nothing was kept", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "cancelled", error: "Cancelled.", still_installed: [] };
    await waitFor(() => expect(screen.getByText(`Download cancelled. ${TAG} was not kept.`)).toBeTruthy(), { timeout: 4000 });
  });

  it("cancelled, but the model was already installed (or finished as Cancel landed): no claim that it was not kept", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "cancelled", error: "Cancelled.", still_installed: [TAG] };
    await waitFor(() => expect(screen.getByText("Download cancelled.")).toBeTruthy(), { timeout: 4000 });
    expect(document.body.textContent).not.toContain("was not kept");
  });

  it("cancelled and Ollama gave no answer about what is installed (or an older back end): no second line either", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "cancelled", error: "Cancelled." };
    await waitFor(() => expect(screen.getByText("Download cancelled.")).toBeTruthy(), { timeout: 4000 });
    expect(document.body.textContent).not.toContain("was not kept");
  });

  it("failed with the back end's plain sentence: that sentence, not the installer's raw words", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "failed", error: BAD_CONNECTION, error_plain: "No connection to the download site. Try again." };
    await waitFor(
      () => expect(screen.getByText(`Could not download ${TAG}. No connection to the download site. Try again.`)).toBeTruthy(),
      { timeout: 4000 },
    );
    expect(document.body.textContent).not.toContain("max retries");
    expect(document.body.textContent).not.toContain("Failed:");
  });

  it("an older back end sends no plain sentence: the failure still reads true, with its own error", async () => {
    status = RUN;
    draw();
    await screen.findByLabelText(CANCEL);
    status = { ...END, phase: "failed", error: "Ollama server is not running on localhost:11434." };
    await waitFor(() => expect(screen.getByText(`Could not download ${TAG}. Ollama server is not running on localhost:11434.`)).toBeTruthy(), { timeout: 4000 });
  });

  it("an update keeps its own words from start to end", async () => {
    status = { phase: "running", stage: "pull", profile: "update_installed", pull_step: 1, total_pull_steps: 1, current_tag: TAG, done: false, accepted: true };
    draw();
    await screen.findByLabelText(CANCEL);
    expect(screen.getByText("Updating AI & models")).toBeTruthy();
    status = { phase: "done", stage: "complete", profile: "update_installed", done: true, result_line: "Ollama 0.40.22 is up to date. 1 model refreshed." };
    await waitFor(() => expect(screen.getByText("Ollama 0.40.22 is up to date. 1 model refreshed.")).toBeTruthy(), { timeout: 4000 });
  });
});

describe("on any other tab: the bar at the bottom of the panel", () => {
  const onOtherTab = () =>
    render(
      <div className="bonsai-decky-tabs-root" data-bonsai-active-tab="settings">
        <JobBar />
      </div>,
    );

  it("running: the name in the title, the numbers in the line, and Cancel named for the download", () => {
    onOtherTab();
    act(() => noteOllamaSetupStatus(RUN, true));
    expect(bar()!.textContent).toContain(`Downloading ${TAG}`);
    expect(bar()!.textContent).toContain(FAR);
    expect(bar()!.textContent).not.toContain("Updating");
    expect(screen.getByLabelText(`Cancel: Downloading ${TAG}`)).toBeTruthy();
  });

  it("finished, cancelled and failed: the new words on the bar", () => {
    onOtherTab();
    act(() => noteOllamaSetupStatus(RUN, true));
    act(() => noteOllamaSetupStatus({ ...END, phase: "done", result_line: "Ollama 0.40.22 is ready. Downloaded 1 model." }));
    expect(bar()!.textContent).toContain(`${TAG} is ready`);
    expect(bar()!.textContent).toContain("You can use it now.");
    expect(bar()!.textContent).not.toContain("Update finished");

    act(() => noteOllamaSetupStatus(RUN, true));
    act(() => noteOllamaSetupStatus({ ...END, phase: "cancelled", error: "Cancelled.", still_installed: [] }));
    expect(bar()!.textContent).toContain("Download cancelled");
    expect(bar()!.textContent).toContain(`${TAG} was not kept.`);

    act(() => noteOllamaSetupStatus(RUN, true));
    act(() => noteOllamaSetupStatus({ ...END, phase: "failed", error: BAD_CONNECTION, error_plain: "No connection to the download site. Try again." }));
    expect(bar()!.textContent).toContain(`Could not download ${TAG}`);
    expect(bar()!.textContent).toContain("No connection to the download site. Try again.");
    expect(bar()!.textContent).not.toContain("Update failed");
  });

  it("a cancel with the model still installed says only that the download was cancelled", () => {
    onOtherTab();
    act(() => noteOllamaSetupStatus(RUN, true));
    act(() => noteOllamaSetupStatus({ ...END, phase: "cancelled", error: "Cancelled.", still_installed: [TAG] }));
    expect(bar()!.textContent).toBe("✕Download cancelled");
  });

  it("the meaning-search model finishes as just \"is ready\": nobody uses it by hand", () => {
    onOtherTab();
    const embed = { ...RUN, pull_tags: ["nomic-embed-text"], current_tag: "nomic-embed-text" };
    act(() => noteOllamaSetupStatus(embed, true));
    expect(bar()!.textContent).toContain("Downloading nomic-embed-text");
    act(() => noteOllamaSetupStatus({ ...END, pull_tags: ["nomic-embed-text"], phase: "done", result_line: "Ollama 0.40.22 is ready. Downloaded 1 model." }));
    expect(bar()!.textContent).toBe("✓nomic-embed-text is ready");
  });

  it("two ticked: 2 models, on the way and at the end", () => {
    onOtherTab();
    act(() => noteOllamaSetupStatus(RUN_TWO, true));
    expect(bar()!.textContent).toContain("Downloading 2 models");
    act(() => noteOllamaSetupStatus({ ...END, pull_tags: [TAG, "gemma4:e2b"], phase: "done", result_line: "Ollama 0.40.22 is ready. Downloaded 2 models." }));
    expect(bar()!.textContent).toContain("2 models are ready");
    expect(bar()!.textContent).toContain("You can use them now.");
  });

  it("Cancel on a download says it is stopping the download, not the update", () => {
    act(() => noteOllamaSetupStatus(RUN, true));
    expect(runningJob(OLLAMA_SETUP_JOB)?.face.stoppingTitle).toBe("Stopping the download");
  });

  it("an update and a first-time setup keep their words on the bar", () => {
    onOtherTab();
    act(() => noteOllamaSetupStatus({ phase: "running", stage: "check", profile: "update_installed", done: false }, true));
    expect(bar()!.textContent).toContain("Updating AI & models");
    act(() => noteOllamaSetupStatus({ phase: "done", stage: "complete", profile: "update_installed", done: true, result_line: "Ollama 0.40.22 is up to date." }));
    expect(bar()!.textContent).toContain("Update finished");
  });
});

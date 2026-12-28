/**
 * Title: The Ollama setup run as a job card: its plain words, its share done, and the job outliving the tab
 *
 * Purpose: Pin ollamaSetupJob.ts (plan 105, lane D4): each step of a run reads in plain words on the card (never the
 * installer's raw line), a download step names the model and how far and how fast, the share done follows the
 * downloads, the starter run names every site it reaches (fewer when Voice input's downloads were left out), and the
 * job ends when the run ends even with no Ollama tab on screen to read its status.
 *
 * Does not: draw the card (JobCard.test.tsx) or press anything (OllamaWhereAiRunsSection.jobCard.test.tsx).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { noteOllamaSetupStatus, OLLAMA_SETUP_JOB, ollamaSetupFace, resetOllamaSetupJobForTests, setupFinishedTitle } from "./ollamaSetupJob";
import { runningJob } from "../downloads/runningJobs";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

const PULL: LocalOllamaSetupStatus = {
  phase: "running",
  stage: "pull",
  profile: "update_installed",
  pull_step: 1,
  total_pull_steps: 2,
  current_tag: "a:1",
  progress_text: "Downloading 6e4c38e1172f: 43% 1.3 GB/3.2 GB 25 MB/s 1m10s",
};

beforeEach(() => {
  resetFakeDeckyRpc();
  resetOllamaSetupJobForTests();
});
afterEach(() => vi.useRealTimers());

describe("what the card says", () => {
  it("a step with no percentage: plain words and moving stripes", () => {
    const face = ollamaSetupFace({ phase: "running", stage: "check", profile: "update_installed" }, "update");
    expect(face).toMatchObject({ title: "Updating the AI", stoppingTitle: "Stopping the update", line1: "Checking what is installed", fraction: null });
    expect(face.sites).toBe("From ollama.com, github.com and 3 more");
  });

  it("the update card's site line never reads as a complete list of three: it says there are more, or names all five", () => {
    for (const kind of ["update", "install"] as const) {
      const sites = ollamaSetupFace({ phase: "running", stage: "check", profile: "update_installed" }, kind).sites;
      const named = sites.replace(/^From /, "").replace(/ and \d+ more$/, "").split(/, | and /);
      expect(/ and \d+ more$/.test(sites) || named.length === 5).toBe(true);
      expect(sites).not.toBe("From ollama.com, github.com and ollama.ai");
    }
  });

  it("a download: which model, then how far and how fast, never the raw installer line", () => {
    const face = ollamaSetupFace(PULL, "update");
    expect(face.line1).toBe("Downloading model 1 of 2 · a:1");
    expect(face.line2).toBe("1.3 GB of 3.2 GB · 25 MB/s · about 1m10s left");
    expect(face.fraction).toBeCloseTo(0.215, 3);
    expect(JSON.stringify(face)).not.toContain("6e4c38e1172f");
  });

  it("while Ollama's program downloads the card counts megabytes, going up between two reads, instead of one fixed line", () => {
    const at = (progress_text: string): LocalOllamaSetupStatus => ({ phase: "running", stage: "install", profile: "update_installed", progress_text });
    noteOllamaSetupStatus(at("Downloading Ollama: 312 MB of 1442 MB"), "ready");
    expect(runningJob(OLLAMA_SETUP_JOB)?.face).toMatchObject({ line1: "Installing the newest Ollama", line2: "Downloading Ollama: 312 MB of 1442 MB" });
    noteOllamaSetupStatus(at("Downloading Ollama: 344 MB of 1442 MB"), "ready");
    expect(runningJob(OLLAMA_SETUP_JOB)?.face.line2).toBe("Downloading Ollama: 344 MB of 1442 MB");
    noteOllamaSetupStatus(at("Checking the download"), "ready");
    expect(runningJob(OLLAMA_SETUP_JOB)?.face.line2).toBe("Checking the download");
  });

  it("before the first megabyte reading the install step says what it said before", () => {
    const face = ollamaSetupFace({ phase: "running", stage: "install", profile: "update_installed" }, "update");
    expect(face).toMatchObject({ line1: "Installing the newest Ollama", line2: "Keep the Deck awake and online until done." });
  });

  it("the awake line is the short sentence and fits the card's middle line (42 characters or fewer)", () => {
    const face = ollamaSetupFace({ phase: "running", stage: "install", profile: "update_installed" }, "update");
    expect(face.line2).toBe("Keep the Deck awake and online until done.");
    expect(face.line2.length).toBeLessThanOrEqual(42);
  });

  it("the starter run says more for the sites it cannot name, a few fewer once Voice input's downloads were left out", () => {
    const st = { ...PULL, profile: "tier1_essentials", starter_pieces: { ollama: "done", answer: "waiting", note_search: "waiting", speech: "waiting", voice: "waiting" } };
    expect(ollamaSetupFace(st, "setup").title).toBe("Setting up the AI");
    expect(ollamaSetupFace(st, "setup").sites).toBe("From ollama.com, github.com and 6 more");
    const lean = { ...st, starter_pieces: { ...st.starter_pieces, speech: "left_out", voice: "left_out" } };
    expect(ollamaSetupFace(lean, "setup").sites).toBe("From ollama.com, github.com and 3 more");
  });
});

describe("the job", () => {
  it("a running status publishes it, called Installing when Ollama did not answer before the press; an end ends it", () => {
    noteOllamaSetupStatus({ phase: "running", stage: "install", profile: "update_installed" }, "missing");
    expect(runningJob(OLLAMA_SETUP_JOB)?.face.title).toBe("Installing Ollama");
    noteOllamaSetupStatus({ phase: "cancelled", stage: "", profile: "update_installed", error: "Cancelled." });
    expect(runningJob(OLLAMA_SETUP_JOB)).toBeNull();
  });

  it("Ollama only is an install whatever the last check said: its title, the program's sites alone, \"Install finished\"", () => {
    const at = { phase: "running", stage: "install", profile: "ollama_only" };
    noteOllamaSetupStatus(at, "ready");
    expect(runningJob(OLLAMA_SETUP_JOB)?.face).toMatchObject({ title: "Installing Ollama", sites: "From ollama.com, github.com and 1 more" });
    expect(setupFinishedTitle("ollama_only")).toBe("Install finished");
  });

  it("with no Ollama tab reading the run, it reads the status itself and ends when the run ends", async () => {
    vi.useFakeTimers();
    let status: LocalOllamaSetupStatus = PULL;
    setRpcHandler("get_local_ollama_setup_status", () => status);
    noteOllamaSetupStatus(PULL, "ready");
    await vi.advanceTimersByTimeAsync(1600);
    expect(getRpcCallLog().filter((c) => c.method === "get_local_ollama_setup_status")).toHaveLength(1);
    expect(runningJob(OLLAMA_SETUP_JOB)).not.toBeNull();
    status = { phase: "done", stage: "complete", profile: "update_installed", result_line: "Updated." };
    await vi.advanceTimersByTimeAsync(1600);
    expect(runningJob(OLLAMA_SETUP_JOB)).toBeNull();
    await vi.advanceTimersByTimeAsync(5000);
    expect(getRpcCallLog().filter((c) => c.method === "get_local_ollama_setup_status")).toHaveLength(2);
  });
});

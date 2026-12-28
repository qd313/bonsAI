/**
 * Title: The download bar over a whole model, up to the check after its last byte
 *
 * Purpose: Pin what the job card and the bar make of the back end's progress lines (ollama_pull_progress.py): the
 * whole model's numbers, the check after the last byte said in words with the bar full (never emptied back to
 * stripes or an earlier share), and a download whose size is not known said without a total or a time.
 *
 * Does not: check how the lines are made (tests/test_ollama_pull_progress.py, over the program's own output).
 */
import { describe, expect, it } from "vitest";

import { ollamaSetupFace } from "./ollamaSetupJob";
import { setupProgressPercent } from "../main-tab/firstRunSetupProgress";
import type { LocalOllamaSetupStatus } from "./OllamaWhereAiRunsSection.types";

const at = (progress_text: string, more: Partial<LocalOllamaSetupStatus> = {}): LocalOllamaSetupStatus => ({
  phase: "running",
  stage: "pull",
  profile: "custom",
  pull_step: 1,
  total_pull_steps: 1,
  current_tag: "gemma4:e4b-it-qat",
  progress_text,
  ...more,
});

describe("a model that comes in parts", () => {
  it("says the whole model's size, speed and time", () => {
    const face = ollamaSetupFace(at("Downloading 43% 2.6 GB/6.1 GB 25 MB/s 2m10s"), "pull");
    expect(face.line1).toBe("2.6 GB of 6.1 GB · 25 MB/s · about 2m10s left");
    expect(face.fraction).toBeCloseTo(0.43);
  });

  it("after the last byte: the check in words, the bar full, no time", () => {
    const face = ollamaSetupFace(at("Checking the download"), "pull");
    expect(face.line1).toBe("Checking the download");
    expect(face.fraction).toBe(1);
  });

  it("in a set, the check fills that model's share and no more", () => {
    const face = ollamaSetupFace(at("Checking the download", { total_pull_steps: 2 }), "pull");
    expect(face.line2).toBe("Checking the download");
    expect(face.fraction).toBe(0.5);
  });

  it("with the size not known: what has arrived, no total, no time, no share", () => {
    const face = ollamaSetupFace(at("Downloaded 3.1 GB so far"), "pull");
    expect(face.line1).toBe("Downloaded 3.1 GB so far");
    expect(face.fraction).toBeNull();
  });
});

describe("the first-time setup's bar", () => {
  const setup = (progress_text: string) =>
    at(progress_text, { profile: "tier1_essentials", current_tag: "gemma4:e2b-it-qat", starter_pieces: { ollama: "done", answer: "waiting", note_search: "waiting" } });

  it("does not drop back while a model is being checked", () => {
    const before = setupProgressPercent(setup("Downloading 99% 4.2 GB/4.3 GB 25 MB/s 2s"), ["voice"]);
    expect(setupProgressPercent(setup("Checking the download"), ["voice"])).toBeGreaterThanOrEqual(before);
  });
});

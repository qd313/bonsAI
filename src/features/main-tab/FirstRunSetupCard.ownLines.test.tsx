/**
 * Title: The first-time setup's card names the speech and voice steps in its own words
 *
 * Purpose: Plan 109, lane G8-c (board 8, tab 8, card A). While the speech models download and the voice engine
 * builds, the card's line reads "Downloading the speech models…" and "Building the voice engine…", in the style of
 * "Installing Ollama…", not the AI models' "Pull 2/2 · Downloading speech model tiny.en: 40%". Read on the page, with
 * the back end's status faked as it is during each step. The answer model's line (step 1) is unchanged.
 *
 * Does not: run a download or measure the bar (firstRunSetupProgress tests do).
 */
import { act, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const fake = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  return { ...fake, Focusable: SteamRingFocusable };
});

import { FirstRunSetupCardOrEmpty } from "./FirstRunSetupCard";
import { beginFirstRunSetup, resetFirstRunSetupForTests } from "./firstRunSetupStore";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

const card = () => document.querySelector("[data-bonsai-first-run-card]")?.textContent ?? "";
const during = (extra: Record<string, unknown>) => ({
  phase: "running",
  stage: "pull",
  profile: "tier1_essentials",
  accepted: true,
  pull_step: 2,
  total_pull_steps: 2,
  current_tag: "",
  ...extra,
});

async function showCard(status: Record<string, unknown>) {
  setRpcHandler("get_local_ollama_setup_status", () => status);
  render(
    <FirstRunSetupCardOrEmpty>
      <div>empty chat</div>
    </FirstRunSetupCardOrEmpty>,
  );
  act(() => beginFirstRunSetup([]));
  await waitFor(() => expect(card()).toContain("Setting up the AI on this Deck"));
}

beforeEach(() => {
  vi.useFakeTimers({ shouldAdvanceTime: true });
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  resetFirstRunSetupForTests();
});

afterEach(() => {
  act(() => resetFirstRunSetupForTests());
  vi.useRealTimers();
});

describe("the setup card's line for the speech and voice steps", () => {
  it("while the speech models download it says so, with no 'Pull 2/2'", async () => {
    await showCard(
      during({
        progress_text: "Downloading speech model tiny.en: 40%",
        starter_pieces: { ollama: "done", answer: "done", note_search: "done", speech: "waiting", voice: "waiting" },
      }),
    );
    await waitFor(() => expect(card()).toContain("Downloading the speech models…"));
    expect(card()).not.toContain("Pull 2/2");
  });

  it("while the voice engine builds it says so, with no 'Pull 2/2'", async () => {
    await showCard(
      during({
        progress_text: "Building the voice engine (this can take several minutes)…",
        starter_pieces: { ollama: "done", answer: "done", note_search: "done", speech: "done", voice: "waiting" },
      }),
    );
    await waitFor(() => expect(card()).toContain("Building the voice engine…"));
    expect(card()).not.toContain("Pull 2/2");
  });

  it("the answer model's own line is unchanged", async () => {
    await showCard(
      during({
        pull_step: 1,
        current_tag: "gemma4:e2b-it-qat",
        progress_text: "Downloading 6e4c38e1172f: 43% 1.9 GB/4.3 GB",
        starter_pieces: { ollama: "done", answer: "waiting", note_search: "waiting", speech: "waiting", voice: "waiting" },
      }),
    );
    await waitFor(() => expect(card()).toContain("Pull 1/2 — gemma4:e2b-it-qat"));
  });

  it("at the start of the model step, before a model is named, it keeps 'Pull 0/2', not the speech line", async () => {
    await showCard(
      during({
        pull_step: 0,
        progress_text: "",
        starter_pieces: { ollama: "done", answer: "waiting", note_search: "waiting", speech: "waiting", voice: "waiting" },
      }),
    );
    await waitFor(() => expect(card()).toContain("Pull 0/2"));
    expect(card()).not.toContain("Downloading the speech models…");
  });
});

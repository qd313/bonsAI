/**
 * Title: With the AI on a PC, the AI models box's count names both computers
 *
 * Purpose: Pins board 10, tab 4, second call, pick C (plan 111 lane MP). With the AI on a PC that had 32 models the box
 * read "Installed 2 · 4.3 GB", the Deck's own count, as if the PC had two. The line beside the title now says
 * "Installed on this Deck (2) · 4.3 GB" and "On the PC (32) · 253 GB": every model the PC has, note-search ones too, and
 * their sizes added up as the PC reports them, whatever the filters hide. With the AI on the Deck it says "Installed (2)".
 *
 * Does not: check that the two fit beside the title (jsdom has no fonts); the Deck's picture does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";
import { OllamaModelsHubModal } from "./OllamaModelsHubModal";
import type { TryOrderHost } from "./useTryOrderPlaces";
import { resetPullModelsBoxMemory } from "./pull-box/pullModelsBoxMemory";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../test-harness/rpcFixtures";

configure({ asyncUtilTimeout: 10000 });

const PC: TryOrderHost = {
  ollamaLocalOnDeck: false,
  ollamaIp: "192.168.1.20",
  textModelRoutingOrder: [],
  visionModelRoutingOrder: [],
  modelAllowHighVramFallbacks: false,
};
/** 32 models, two of them for note search: 253 GB in all, as Ollama counts (1024s). */
const MODELS = [...Array.from({ length: 30 }, (_, i) => `somebody-model-${i}:7b`), "bge-m3:latest", "nomic-embed-text:latest"];
const pcAnswers = (answer: Record<string, unknown>) =>
  setRpcHandler("test_ollama_connection", (target) =>
    String(target).startsWith(PC.ollamaIp) ? answer : { reachable: true, models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] }
  );
const ANSWERS = { reachable: true, models: MODELS, model_sizes: Object.fromEntries(MODELS.map((m) => [m, (253 / 32) * 1024 ** 3])) };

beforeEach(() => {
  resetFakeDeckyRpc();
  resetPullModelsBoxMemory();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
});
afterEach(() => {
  document.body.innerHTML = "";
});

/**
 * Draws the box and waits for its list. The line beside the title is drawn by the hub, which gets the counts one step
 * after the list is done, so each case waits for the count it expects before it reads anything else.
 */
async function firstLine(host: TryOrderHost): Promise<() => Array<[string | null, string | undefined]>> {
  const { container } = render(
    <OllamaModelsHubModal
      activeRoutingTag={null}
      modelPolicyTier="open_source_only"
      modelPolicyNonFossUnlocked={false}
      modelAllowHighVramFallbacks={false}
      onCommitOllamaModelsHub={vi.fn()}
      onReadModelPolicy={vi.fn()}
      onClose={vi.fn()}
      tryOrderHost={host}
    />
  );
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-list")!.getAttribute("aria-busy")).toBe("false"));
  // Each place's words, and the part of them that stands out.
  return () =>
    Array.from(container.querySelector(".bonsai-models-hub-title-tools .bonsai-pullmodels-header-line")!.children).map((s) => [
      s.textContent,
      s.querySelector("b")?.textContent ?? undefined,
    ]);
}

describe("the count beside the title", () => {
  it("with the AI on a PC names both places, the number in brackets and its size standing out", async () => {
    pcAnswers(ANSWERS);
    const line = await firstLine(PC);
    await waitFor(() => {
      expect(line()).toHaveLength(2);
      expect(line()[0][0]).toMatch(/^Installed on this Deck \(2\) · [\d.]+ GB$/);
    });
    expect(line()[0][1]).toMatch(/^\(2\) · [\d.]+ GB$/);
    expect(line()[1]).toEqual(["On the PC (32) · 253 GB", "(32) · 253 GB"]);
  });

  it("with the AI on the Deck keeps one place, with no PC in it", async () => {
    pcAnswers(ANSWERS);
    const line = await firstLine({ ...PC, ollamaLocalOnDeck: true });
    await waitFor(() => expect(line()[0][0]).toMatch(/^Installed \(2\) · [\d.]+ GB$/));
    expect(line()).toHaveLength(1);
  });

  it("with the PC not answering names it and says so, rather than 0 models", async () => {
    pcAnswers({ reachable: false, error: "No answer." });
    const line = await firstLine(PC);
    /* Both answers are in: the Deck's count beside the title, and the box's words for a PC that gave none. */
    await waitFor(() => {
      expect(line()[0][0]).toMatch(/^Installed on this Deck \(2\)/);
      expect(document.body.textContent).toContain("Could not list models. No answer.");
    });
    expect(line()[1]).toEqual(["On the PC: no answer", "no answer"]);
  });

  it("with the PC still to answer says it is checking", async () => {
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith(PC.ollamaIp) ? new Promise(() => {}) : { reachable: true, models: ["gemma4:e2b-it-qat"] }
    );
    const line = await firstLine(PC);
    await waitFor(() => expect(line()[1]?.[0]).toBe("On the PC: checking…"));
  });

  it("with a PC that tells no sizes gives the number alone", async () => {
    pcAnswers({ reachable: true, models: MODELS });
    const line = await firstLine(PC);
    await waitFor(() => {
      expect(line()[0][0]).toMatch(/^Installed on this Deck \(2\)/);
      expect(line()).toHaveLength(2);
    });
    expect(line()[1][0]).toBe("On the PC (32)");
  });
});

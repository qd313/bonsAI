/**
 * Title: The AI models box suggests only models the "Open source only" switch allows
 *
 * Purpose: On a Deck with no AI model the one "Suggested" model was qwen2.5vl:3b, which the same box marks "Research
 * only" and draws dimmed while "Open source only" is on, the default (found while drawing mock-up board 11, plan 111).
 * Pins what is drawn: with the switch on, no suggested model has a dimmed row; with it off, the suggestion is what it
 * was; with nothing left to suggest, the word "Suggested" is not drawn.
 *
 * Does not: pin which open-source model is suggested; pullModelRecommendations.ts scores them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

import { PullModelsModal } from "./PullModelsModal";
import { PULL_MODEL_CATALOG } from "../pullModelCatalog";
import type { ModelPolicyTierId } from "../modelPolicy";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { openModelWords } from "../../../test-harness/openModelWords";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";

const box = (tier: ModelPolicyTierId) => (
  <PullModelsModal activeRoutingTag={null} onCancel={vi.fn()} onPullAccepted={vi.fn()} embedded modelPolicyTier={tier} />
);

async function openWords(tier: ModelPolicyTierId, installed: string[]) {
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: installed }));
  const view = render(box(tier));
  await waitFor(() => expect(view.container.querySelector('.bonsai-pullmodels-list[aria-busy="false"]')).not.toBeNull());
  openModelWords(view);
  return view;
}

const heading = (c: HTMLElement) => c.querySelector(".bonsai-pullmodels-find-suggested");
const suggested = (c: HTMLElement) =>
  Array.from(c.querySelectorAll('.bonsai-pullmodels-find [aria-label^="Queue "]')).map((b) => b.textContent!);
const rowOf = (c: HTMLElement, tag: string) =>
  Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
    (r) => r.querySelector(".bonsai-pullmodels-tag-name-text")!.textContent!.replace(/\s*!$/, "") === tag
  )!;

beforeEach(() => {
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
});
afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

describe("the Suggested models and the Open source only switch", () => {
  it("on a Deck with no AI model, with Open source only on, suggests a model whose own row is not dimmed", async () => {
    const { container: c } = await openWords("open_source_only", []);
    expect(heading(c)).not.toBeNull();
    expect(suggested(c).length).toBeGreaterThan(0);
    for (const tag of suggested(c)) {
      expect(rowOf(c, tag).className, `${tag} is suggested and dimmed`).not.toContain("bonsai-pullmodels-table-row--dim");
      expect(rowOf(c, tag).textContent).not.toContain("Research only");
    }
  });

  it("with the switch off, suggests what it did before, and follows the switch while the box is open", async () => {
    const view = await openWords("open_weight", []);
    expect(suggested(view.container)).toEqual(["qwen2.5vl:3b"]);
    view.rerender(box("open_source_only"));
    expect(suggested(view.container)).not.toContain("qwen2.5vl:3b");
    expect(suggested(view.container).length).toBeGreaterThan(0);
  });

  it("draws no Suggested heading when the switch leaves nothing to suggest", async () => {
    // Every open-source model that could fill the gaps, made not open source for this one test.
    const foss = PULL_MODEL_CATALOG.filter((e) => e.licenseClass === "foss");
    foss.forEach((e) => ((e as { licenseClass: string }).licenseClass = "open_weight"));
    try {
      const { container: c } = await openWords("open_source_only", []);
      expect(suggested(c)).toEqual([]);
      expect(heading(c)).toBeNull();
    } finally {
      foss.forEach((e) => ((e as { licenseClass: string }).licenseClass = "foss"));
    }
  });
});

/**
 * Title: The AI models list tags a community copy and says why a licence level passes it over (plan 107, lane M1)
 *
 * Purpose: The maintainer's pick, mock-up board 6, tab 4, B. An installed community copy (a name with a part before
 * the slash) used to sit under "Other installed" with an empty tag slot and no hint, so a person could not tell why a
 * question never used it. Now its row carries the tag "Community copy", is dimmed at the levels that pass it over, and
 * the sentence under the list says why, in plain words. At the level a person sees: the row's tag, its dimming, and
 * the words under the list, at each of the three licence levels.
 *
 * Used for: PullModelsModal.tsx (renderOtherRow, the sentence under the list), PullModelLicenceSlot.tsx, communityCopy.ts.
 *
 * Does not: decide which model answers (tests/test_community_copy_policy.py does) or check the screen's family lists
 * against the back end's (communityCopyLevelsContract.test.ts does).
 */
import { beforeEach, describe, expect, it } from "vitest";
import { render, waitFor } from "@testing-library/react";

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import type { ModelPolicyTierId } from "../modelPolicy";

const COPY = "hf.co/someone/qwen3-4b-gguf:latest";
const UNKNOWN_COPY = "someone/zzz-made-up:1b";
const PLAIN_OTHER = "nomic-embed-text:latest";
// bonsAI goes by the name only: it says a copy is not checked and its licence may differ, then which levels use it.
const NOT_CHECKED = "bonsAI does not check a community copy, and its licence may differ from the original model's.";
const KNOWN_WHY = `${NOT_CHECKED} “Open source only” passes it over; “Also try open-weight models” and “Any installed model” use it.`;
const UNKNOWN_WHY = `${NOT_CHECKED} “Open source only” and “Also try open-weight models” pass it over; only “Any installed model” uses it.`;

async function drawList(tier: ModelPolicyTierId, models: string[]) {
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models }));
  const view = render(
    <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier={tier} />,
  );
  await waitFor(() => expect(view.container.textContent).toContain("Other installed"));
  const row = (tag: string) =>
    Array.from(view.container.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
      (r) => r.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.trim() === tag,
    )!;
  const tagOf = (tag: string) => row(tag).querySelector(".bonsai-pullmodels-foss-slot")?.textContent?.trim() ?? "";
  const dim = (tag: string) => row(tag).classList.contains("bonsai-pullmodels-table-row--dim");
  const legend = () => view.container.querySelector(".bonsai-pullmodels-legend")?.textContent ?? "";
  return { ...view, row, tagOf, dim, legend };
}

describe("a community copy in the AI models list", () => {
  beforeEach(() => resetPullModelsBoxMemory());

  it("Open source only: tagged, dimmed, and the words under the list say it is passed over and where it is used", async () => {
    const list = await drawList("open_source_only", [COPY, PLAIN_OTHER]);
    expect(list.tagOf(COPY)).toBe("Community copy");
    expect(list.dim(COPY)).toBe(true);
    expect(list.legend()).toContain(KNOWN_WHY);
    expect(list.legend()).toContain("Dimmed: your licence setting would not use it.");
  });

  it("Also try open-weight models: still tagged, no longer dimmed, and the words still say it is not checked", async () => {
    const list = await drawList("open_weight", [COPY, PLAIN_OTHER]);
    expect(list.tagOf(COPY)).toBe("Community copy");
    expect(list.dim(COPY)).toBe(false);
    expect(list.legend()).toContain(KNOWN_WHY);
  });

  it("Any installed model: tagged and not dimmed, and the words still say it is not checked", async () => {
    const list = await drawList("non_foss", [COPY, UNKNOWN_COPY]);
    expect(list.tagOf(COPY)).toBe("Community copy");
    expect(list.dim(COPY)).toBe(false);
    expect(list.dim(UNKNOWN_COPY)).toBe(false);
    expect(list.legend()).toContain(NOT_CHECKED);
  });

  it("a copy of a name the licence list does not know is dimmed until the top level, and says so in its own words", async () => {
    const middle = await drawList("open_weight", [UNKNOWN_COPY]);
    expect(middle.tagOf(UNKNOWN_COPY)).toBe("Community copy");
    expect(middle.dim(UNKNOWN_COPY)).toBe(true);
    expect(middle.legend()).toContain(UNKNOWN_WHY);
    middle.unmount();
    resetPullModelsBoxMemory();
    const lowest = await drawList("open_source_only", [UNKNOWN_COPY]);
    expect(lowest.dim(UNKNOWN_COPY)).toBe(true);
    expect(lowest.legend()).toContain(UNKNOWN_WHY);
  });

  it("an installed model that is not a community copy gets no tag and no new words", async () => {
    const list = await drawList("open_source_only", [COPY, PLAIN_OTHER]);
    expect(list.tagOf(PLAIN_OTHER)).toBe("");
    expect(list.dim(PLAIN_OTHER)).toBe(false);
    const none = await drawList("open_source_only", [PLAIN_OTHER]);
    expect(none.legend()).not.toContain("community copy");
    expect(none.legend()).not.toContain(NOT_CHECKED);
  });
});

/**
 * Title: The full star is on the model the next text question will use
 *
 * Purpose: On the Deck (2026-12-15) the starred model was removed outside the plugin; the box then showed the one model
 * left as number 1 in Try with an empty star. The star showed the first SAVED name, installed or not. Pins, on the drawn
 * box, that the full star is on the first model in the order that is installed where the AI runs and is not passed over,
 * after a removal with the box's own X too, with ":latest" names, with Pictures shown and with the AI on a PC; and that
 * opening the box saves nothing.
 *
 * Does not: run the back end, whose own pick (ollama_routing.py) this mirrors.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";
import { toaster } from "@decky/api";

configure({ asyncUtilTimeout: 5000 });

const hoisted = vi.hoisted(() => ({ shown: [] as Array<{ props: Record<string, unknown> }> }));
vi.mock("@decky/ui", async () =>
  (await import("../../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: unknown) => {
    hoisted.shown.push(el as { props: Record<string, unknown> });
  }),
);

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import type { TryOrderHost } from "../useTryOrderPlaces";
import type { ModelPolicyTierId } from "../modelPolicy";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";

const GEMMA = "gemma4:e2b-it-qat";
const GONE = "qwen2.5:1.5b";
const DECK: TryOrderHost = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };

let onDeck: string[] = [];
let onPc: string[] = [];
let disk: { text: string[]; vision: string[] };

beforeEach(() => {
  hoisted.shown = [];
  vi.mocked(toaster.toast).mockClear();
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  Element.prototype.scrollIntoView = vi.fn();
  setRpcHandler("load_settings", () => ({ ...defaultSettingsFixture(), text_model_routing_order: disk.text, vision_model_routing_order: disk.vision }));
  setRpcHandler("save_settings", (p) => {
    disk.text = (p as { text_model_routing_order?: string[] }).text_model_routing_order ?? disk.text;
    return defaultSettingsFixture();
  });
  setRpcHandler("test_ollama_connection", (target) => ({ reachable: true, models: String(target).startsWith(PC.ollamaIp) ? onPc : onDeck }));
  setRpcHandler("delete_ollama_model", (tag) => {
    onDeck = onDeck.filter((t) => t !== tag);
    return { ok: true, removed: tag };
  });
});
afterEach(() => {
  document.body.innerHTML = "";
});

const starred = (c: HTMLElement) =>
  Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data"))
    .filter((r) => r.querySelector(".bonsai-pullmodels-slot--pinned")?.textContent === "★")
    .map((r) => r.querySelector(".bonsai-pullmodels-tag-name-text")!.textContent!.replace(/\s*!$/, "").trim());
const btn = (c: HTMLElement, label: string) => c.querySelector<HTMLElement>(`button[aria-label="${label}"]`)!;

async function open(host: TryOrderHost, text: string[], tier: ModelPolicyTierId = "open_source_only", vision: string[] = []) {
  disk = { text, vision };
  const { container } = render(
    <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier={tier} tryOrderHost={host} />
  );
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-place-num")).not.toBeNull());
  await act(() => new Promise<void>((r) => setTimeout(r, 30))); // the saved order has been read
  return container;
}

describe("the full star", () => {
  it("is on the first installed model when the starred one was removed outside the plugin, and opening saves nothing", async () => {
    onDeck = [GEMMA, "nomic-embed-text:latest"];
    const c = await open(DECK, [GONE]);
    expect(starred(c)).toEqual([GEMMA]);
    fireEvent.click(btn(c, "Try order for pictures questions")); // the star is about a text question, whichever order shows
    expect(starred(c)).toEqual([GEMMA]);
    expect(getRpcCallLog().filter((r) => r.method === "save_settings")).toHaveLength(0);
  });

  it("moves to the next one in the order when the starred model is removed with its X", async () => {
    onDeck = [GEMMA, "qwen3.5:4b", "qwen3:4b"];
    const c = await open(DECK, ["qwen3:4b", "qwen3.5:4b", GEMMA], "open_source_only", ["qwen3.5:4b", GEMMA]);
    expect(starred(c)).toEqual(["qwen3:4b"]);
    const row = btn(c, "qwen3:4b is used for Ask").closest(".bonsai-pullmodels-table-row--data")!;
    fireEvent.click(row.querySelector(".bonsai-pullmodels-delete-btn")!);
    await act(async () => (hoisted.shown[0].props.onAction as () => void)());
    await waitFor(() => expect(starred(c)).toEqual(["qwen3.5:4b"]));
  });

  it("knows a model by Ollama's own name:latest", async () => {
    onDeck = ["moondream:latest", "llava-phi3:latest"];
    expect(starred(await open(DECK, [GONE, "llava-phi3:latest", "moondream:latest"]))).toEqual(["llava-phi3"]);
  });

  it("with the AI on a PC follows what the PC has, not what the Deck has", async () => {
    onDeck = [GEMMA, "qwen3.5:4b"];
    onPc = ["qwen3.5:4b", "qwen3:4b"];
    expect(starred(await open(PC, [GEMMA, "qwen3.5:4b"]))).toEqual(["qwen3.5:4b"]);
    onPc = ["qwen3:4b"]; // a model the Deck lacks will answer: no Deck row may claim it
    expect(starred(await open(PC, [GEMMA, "qwen3.5:4b"]))).toEqual([]);
  });

  it("passes over a model the licence setting or the big-model switch skips", async () => {
    onDeck = ["gemma3:4b", "qwen2.5:32b", "qwen3.5:4b"];
    const order = ["qwen2.5:32b", "gemma3:4b", "qwen3.5:4b"];
    expect(starred(await open(DECK, order))).toEqual(["qwen3.5:4b"]);
    expect(starred(await open(DECK, order, "open_weight"))).toEqual(["gemma3:4b"]);
  });

  it.each([
    ["the licence setting skips", "gemma3:4b", DECK, { title: "gemma3:4b", body: "Your licence setting would not use this one." }],
    ["is too big", "qwen2.5:32b", DECK, { title: "qwen2.5:32b", body: "Skipped: too big" }],
    ["the PC has and Ask will use", "qwen3:4b", PC, { title: "Now used for Ask", body: "qwen3:4b" }],
    ["Ask will use", "qwen3:4b", DECK, { title: "Now used for Ask", body: "qwen3:4b" }],
  ] as const)("pressing the star of a model %s: the notice says what is true", async (_what, tag, host, notice) => {
    onDeck = ["gemma3:4b", "qwen2.5:32b", "qwen3:4b", "qwen3.5:4b"];
    onPc = ["qwen3.5:4b", "qwen3:4b"];
    const c = await open(host, ["qwen3.5:4b"], tag === "qwen2.5:32b" ? "open_weight" : "open_source_only");
    fireEvent.click(btn(c, `Use ${tag} for Ask`));
    await waitFor(() => expect(disk.text[0]).toBe(tag));
    await act(() => new Promise<void>((r) => setTimeout(r, 30)));
    const said = vi.mocked(toaster.toast).mock.calls.map(([t]) => ({ title: t.title, body: t.body }));
    expect(said).toEqual([notice]);
  });

  it("follows a place moved with the arrows, and a star pressed stays where it was put", async () => {
    onDeck = [GEMMA, "qwen3.5:4b"];
    const c = await open(DECK, [GEMMA, "qwen3.5:4b"]);
    fireEvent.click(btn(c, "Move qwen3.5:4b up"));
    expect(starred(c)).toEqual(["qwen3.5:4b"]);
    await waitFor(() => expect(disk.text).toEqual(["qwen3.5:4b", GEMMA]));
    fireEvent.click(btn(c, `Use ${GEMMA} for Ask`));
    for (let i = 0; i < 20; i++) {
      expect(starred(c)).toEqual([GEMMA]);
      await act(() => new Promise<void>((r) => setTimeout(r, 5)));
    }
    expect(disk.text).toEqual([GEMMA, "qwen3.5:4b"]);
  });
});

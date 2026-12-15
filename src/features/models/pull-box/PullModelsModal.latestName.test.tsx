/**
 * Title: A catalogue model Ollama reports as "name:latest" is one row in the AI models box, not two
 *
 * Purpose: Our catalogue lists llava-phi3 and moondream without a tag; Ollama reports the same models as
 * "llava-phi3:latest" and "moondream:latest". The box drew each twice (its own row, and one under "Other installed")
 * and counted it and its size twice in the title line. Pins one row, one count, the size once, and that the star, the
 * "in use" guard and Remove all act on the name Ollama knows; and that gemma4:latest, whose catalogue name already
 * ends that way, and a model the catalogue does not know stay as they are.
 *
 * Does not: run the back end. The PC's rows are named as the PC reports them.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, fireEvent, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ shown: [] as Array<{ props: Record<string, unknown> }> }));
vi.mock("@decky/ui", async () => ({
  ...(await import("../../../test-harness/fakeDeckyUi")),
  showModal: (el: unknown) => {
    hoisted.shown.push(el as { props: Record<string, unknown> });
    return { Close: () => {}, Update: () => {} };
  },
}));

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import type { TryOrderHost } from "../useTryOrderPlaces";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";

const GB = 1024 ** 3;
const DECK: TryOrderHost = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };
/** As Ollama names them, with sizes unlike the catalogue's so a wrong one shows. */
const SIZES: Record<string, number> = { "llava-phi3:latest": 3 * GB, "moondream:latest": 2 * GB, "gemma4:latest": 10 * GB, "my-own-model:latest": 5 * GB };

beforeEach(() => {
  hoisted.shown = [];
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  setRpcHandler("load_settings", () => ({ ...defaultSettingsFixture(), text_model_routing_order: ["llava-phi3:latest"] }));
  setRpcHandler("delete_ollama_model", (tag) => ({ ok: true, removed: tag }));
  // Like the back end: a name Ollama holds gets its real size, any other name gets none.
  setRpcHandler("fetch_ollama_catalog_metadata", (tags) => ({
    source: "live",
    tags: Object.fromEntries((tags as string[]).filter((t) => SIZES[t]).map((t) => [t, { size_bytes: SIZES[t], exists: true }])),
  }));
});
afterEach(() => {
  document.body.innerHTML = "";
});

async function openBox(host: TryOrderHost, onDeck: string[], onPc: string[] = [], active: string | null = null) {
  setRpcHandler("test_ollama_connection", (target) => {
    const models = String(target).startsWith(PC.ollamaIp) ? onPc : onDeck;
    return { reachable: true, models, model_sizes: Object.fromEntries(models.map((m) => [m, SIZES[m]])) };
  });
  const { container } = render(
    <PullModelsModal activeRoutingTag={active} onCancel={vi.fn()} onPullAccepted={vi.fn()} embedded tryOrderHost={host} />
  );
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-place-num")).not.toBeNull());
  await waitFor(() => expect(container.textContent).toContain("Live sizes"));
  return container;
}
const rows = (c: HTMLElement, name: string, pc = false) =>
  Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).filter(
    (r) =>
      r.classList.contains("bonsai-pullmodels-table-row--pc") === pc &&
      r.querySelector(".bonsai-pullmodels-tag-name-text")!.textContent!.replace(/\s*!$/, "").replace(/:latest$/, "") === name
  );

describe("a catalogue model installed as name:latest", () => {
  it("on the Deck is one installed row with its real size, counted once in the title line", async () => {
    const c = await openBox(DECK, ["llava-phi3:latest", "moondream:latest"]);
    for (const [name, size] of [["llava-phi3", "3.0 GB"], ["moondream", "2.0 GB"]]) {
      expect(rows(c, name), name).toHaveLength(1);
      expect(rows(c, name)[0].className).toContain("bonsai-pullmodels-table-row--installed");
      expect(rows(c, name)[0].querySelector(".bonsai-pullmodels-col--size")!.textContent).toBe(size);
      expect(rows(c, name)[0].querySelector(".bonsai-pullmodels-place-num")).not.toBeNull();
    }
    expect(c.textContent).not.toContain("Other installed");
    expect(c.textContent).toContain("Installed (2) · 5.0 GB");
  });

  it("with the AI on a PC is one row for the Deck and one for the PC, each counted once", async () => {
    const c = await openBox(PC, ["llava-phi3:latest"], ["llava-phi3:latest", "moondream:latest"]);
    expect(rows(c, "llava-phi3")).toHaveLength(1);
    expect(rows(c, "llava-phi3", true)).toHaveLength(1);
    expect(rows(c, "moondream", true)).toHaveLength(1);
    expect(c.textContent).toContain("Installed on this Deck (1) · 3.0 GB");
    expect(c.textContent).toContain("On the PC (2) · 5.0 GB");
  });

  it("Remove and the star act on the name Ollama knows, and the star shows on the row", async () => {
    const c = await openBox(DECK, ["llava-phi3:latest", "moondream:latest"]);
    await waitFor(() => expect(rows(c, "llava-phi3")[0].querySelector(".bonsai-pullmodels-slot")!.textContent).toBe("★"));
    fireEvent.click(rows(c, "moondream")[0].querySelector(".bonsai-pullmodels-slot")!);
    await waitFor(() => expect(getRpcCallLog().some((r) => r.method === "save_settings")).toBe(true));
    const saved = getRpcCallLog().find((r) => r.method === "save_settings")!.args[0] as Record<string, string[]>;
    expect(saved.text_model_routing_order).toEqual(["moondream:latest", "llava-phi3:latest"]);

    fireEvent.click(rows(c, "llava-phi3")[0].querySelector(".bonsai-pullmodels-delete-btn")!);
    (hoisted.shown[hoisted.shown.length - 1].props.onAction as () => void)();
    await waitFor(() => expect(getRpcCallLog().find((r) => r.method === "delete_ollama_model")?.args[0]).toBe("llava-phi3:latest"));
  });

  it("cannot be removed while it is the model answering", async () => {
    const c = await openBox(DECK, ["llava-phi3:latest"], [], "llava-phi3:latest");
    expect(rows(c, "llava-phi3")[0].querySelector(".bonsai-pullmodels-delete-btn")!.getAttribute("aria-disabled")).toBe("true");
  });

  it("leaves gemma4:latest on its own catalogue row and an unknown model under Other installed", async () => {
    const c = await openBox(DECK, ["gemma4:latest", "my-own-model:latest"]);
    expect(rows(c, "gemma4")).toHaveLength(1);
    expect(rows(c, "gemma4")[0].textContent).toContain("gemma4:latest");
    expect(rows(c, "my-own-model")[0].textContent).toContain("my-own-model:latest");
    expect(c.textContent).toContain("Other installed");
    expect(c.textContent).toContain("Installed (2) · 15 GB");
  });
});

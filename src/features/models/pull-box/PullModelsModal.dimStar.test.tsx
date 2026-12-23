/**
 * Title: A star the PC cannot use is dimmed, says why under the name, and does nothing
 *
 * Purpose: Pins board 13, tab 3, pick B. With the AI on a PC, a model that only this Deck has cannot answer. Its star is
 * dimmed with "Not on the PC" under the name; with the PC off every star says "PC did not answer"; while the box still
 * asks, "Checking the PC…". With no PC address typed in, no PC was asked, so every star says "No PC address" (board 17,
 * tab 3, pick A). Steam's ring lands on such a star, and A there neither saves anything nor closes the box.
 * Before it the press was saved without a word and the star stayed empty.
 *
 * Does not: measure the row (PullModelsModal.listRoom.test.tsx does).
 */
import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";
import { toaster } from "@decky/api";

configure({ asyncUtilTimeout: 5000 });

const hoisted = vi.hoisted(() => ({ propsByEl: new WeakMap<Element, Record<string, unknown>>() }));
vi.mock("@decky/ui", async () => (await import("../../../test-harness/modelsBoxDpad")).dpadDeckyUi(hoisted.propsByEl));

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildPullModelsStylesheet } from "./pullModelsStylesheet";
import type { TryOrderHost } from "../useTryOrderPlaces";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { pressDpad, sameContainerFocusFollows } from "../../../test-harness/modelsBoxDpad";
import { putSteamRingOn, steamRingHolder } from "../../../test-harness/steamRing";

const DECK: TryOrderHost = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };
const BOTH = "gemma4:e2b-it-qat";
const DECK_ONLY = "qwen3.5:0.8b";
const DECK_ONLY_OTHER = "my-own-model:7b";
const NOTES = "nomic-embed-text:latest";

let pcAnswer: () => unknown;
let order: string[];

beforeEach(() => {
  document.body.innerHTML = "";
  vi.mocked(toaster.toast).mockClear();
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  Element.prototype.scrollIntoView = vi.fn();
  order = [];
  setRpcHandler("load_settings", () => ({ ...defaultSettingsFixture(), text_model_routing_order: order }));
  setRpcHandler("save_settings", (p) => {
    order = (p as { text_model_routing_order?: string[] }).text_model_routing_order ?? order;
    return defaultSettingsFixture();
  });
  setRpcHandler("test_ollama_connection", (target) =>
    String(target).startsWith(PC.ollamaIp) ? pcAnswer() : { reachable: true, models: [BOTH, DECK_ONLY, DECK_ONLY_OTHER, NOTES] }
  );
});

const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 30)));
const star = (c: HTMLElement, tag: string) => c.querySelector<HTMLElement>(`button[aria-label^="Use ${tag} for Ask"], button[aria-label^="${tag} "]`)!;
const row = (c: HTMLElement, tag: string) => star(c, tag).closest<HTMLElement>(".bonsai-pullmodels-table-row--data")!;
const why = (c: HTMLElement, tag: string) => row(c, tag).querySelector(".bonsai-pullmodels-star-why")?.textContent ?? null;
const isDim = (c: HTMLElement, tag: string) => star(c, tag).getAttribute("aria-disabled") === "true";
const saves = () => getRpcCallLog().filter((r) => r.method === "save_settings");

async function open(host: TryOrderHost) {
  const { container } = render(
    <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded modelPolicyTier="open_source_only" tryOrderHost={host} />
  );
  await waitFor(() => expect(star(container, DECK_ONLY)).not.toBeNull());
  await settle();
  return container;
}

/** A as Steam sends it. Out: whether the press was kept from the box's own OK, which would close the box. */
function pressA(el: HTMLElement): boolean {
  const stopPropagation = vi.fn();
  act(() => (hoisted.propsByEl.get(el)!.onOKButton as (e: unknown) => void)({ stopPropagation }));
  return stopPropagation.mock.calls.length > 0;
}

const OFF = () => ({ reachable: false, error: "timed out" });
const REFUSED = () => Promise.reject(new Error("no route"));
const ASKING = () => new Promise(() => {});

describe("a star with the AI on a PC", () => {
  it.each([
    ["is on, without this model", () => ({ reachable: true, models: [BOTH] }), "Not on the PC", [DECK_ONLY, DECK_ONLY_OTHER]],
    ["is on, with no model at all", () => ({ reachable: true, models: [] }), "Not on the PC", [BOTH, DECK_ONLY, DECK_ONLY_OTHER]],
    ["is off", OFF, "PC did not answer", [BOTH, DECK_ONLY, DECK_ONLY_OTHER]],
    ["cannot be reached", REFUSED, "PC did not answer", [BOTH, DECK_ONLY, DECK_ONLY_OTHER]],
    ["is still being asked", ASKING, "Checking the PC\u2026", [BOTH, DECK_ONLY, DECK_ONLY_OTHER]],
  ])("the PC %s: dimmed with the reason, the ring lands, and A saves nothing", async (_what, answer, words, off) => {
    pcAnswer = answer;
    const c = await open(PC);
    for (const tag of [BOTH, DECK_ONLY, DECK_ONLY_OTHER]) {
      expect(isDim(c, tag), tag).toBe(off.includes(tag));
      expect(why(c, tag), tag).toBe(off.includes(tag) ? words : null);
    }
    expect(why(c, NOTES)).toBeNull(); // a note-search model has a dash, not a star
    // Down through the Deck's rows: the ring lands on every star, dimmed or not.
    document.addEventListener("focusin", sameContainerFocusFollows);
    try {
      const stars = Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-slot"));
      putSteamRingOn(stars[0]);
      for (const next of stars.slice(1)) {
        pressDpad(hoisted.propsByEl, "Down");
        expect(steamRingHolder()).toBe(next);
      }
    } finally {
      document.removeEventListener("focusin", sameContainerFocusFollows);
    }
    for (const tag of off) {
      expect(pressA(star(c, tag)), "the press must not reach the box's own OK").toBe(true);
      fireEvent.click(star(c, tag));
      await settle();
      expect(star(c, tag).textContent).toBe("\u2606");
    }
    expect(saves()).toHaveLength(0);
    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it.each([
    ["nothing typed", ""],
    ["only spaces", "   "],
  ])("no PC address (%s): every star says so, no PC is asked, and A saves nothing", async (_what, ollamaIp) => {
    const c = await open({ ...PC, ollamaIp });
    for (const tag of [BOTH, DECK_ONLY, DECK_ONLY_OTHER]) {
      expect([isDim(c, tag), why(c, tag)], tag).toEqual([true, "No PC address"]);
      expect(pressA(star(c, tag))).toBe(true);
      fireEvent.click(star(c, tag));
      await settle();
    }
    expect(c.textContent).not.toContain("did not answer");
    expect(c.textContent).toContain("Enter a PC address on the Ollama tab first"); // the line beside "Try order for"
    expect(getRpcCallLog().filter((r) => r.method === "test_ollama_connection" && String(r.args[0]).startsWith(PC.ollamaIp))).toHaveLength(0);
    expect(saves()).toHaveLength(0);
    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it("a model the PC has is starred as before", async () => {
    pcAnswer = () => ({ reachable: true, models: [BOTH, DECK_ONLY] });
    order = [BOTH, DECK_ONLY];
    const c = await open(PC);
    expect(isDim(c, DECK_ONLY)).toBe(false);
    pressA(star(c, DECK_ONLY));
    await waitFor(() => expect(order).toEqual([DECK_ONLY, BOTH]));
    expect(star(c, DECK_ONLY).textContent).toBe("\u2605");
  });

  it("when the PC answers, the reason goes away on the same button, so the ring stays", async () => {
    let answer: (v: unknown) => void = () => {};
    pcAnswer = () => new Promise((resolve) => (answer = resolve));
    order = [DECK_ONLY];
    const c = await open(PC);
    const before = star(c, BOTH);
    expect(why(c, BOTH)).toBe("Checking the PC\u2026");
    await act(async () => answer({ reachable: true, models: [BOTH, DECK_ONLY] }));
    expect(star(c, BOTH)).toBe(before);
    expect([isDim(c, BOTH), why(c, BOTH), why(c, DECK_ONLY)]).toEqual([false, null, null]);
  });

  it("with the AI on the Deck no star is dimmed and no reason stands under a name", async () => {
    const c = await open(DECK);
    expect(c.querySelectorAll('.bonsai-pullmodels-slot[aria-disabled="true"], .bonsai-pullmodels-star-why')).toHaveLength(0);
    pressA(star(c, DECK_ONLY));
    await waitFor(() => expect(order[0]).toBe(DECK_ONLY));
  });
});

describe("how it is drawn", () => {
  it("the reason is under the name in small quiet letters, and the star fades without fading its ring", async () => {
    const style = document.createElement("style");
    style.textContent = buildPullModelsStylesheet();
    document.head.appendChild(style);
    try {
      pcAnswer = () => ({ reachable: true, models: [BOTH] });
      const c = await open(PC);
      const under = row(c, DECK_ONLY).querySelector(".bonsai-pullmodels-star-why")!;
      expect(under.previousElementSibling!.textContent).toBe(DECK_ONLY);
      const u = getComputedStyle(under);
      expect([u.display, u.lineHeight, u.color, u.fontWeight]).toEqual(["block", "11px", "rgb(159, 183, 213)", "400"]);
      const s = getComputedStyle(star(c, DECK_ONLY));
      expect(s.color).toBe("rgba(197, 212, 227, 0.35)");
      expect(["", "1"]).toContain(s.opacity); // opacity on the button would fade the white ring with it
    } finally {
      style.remove();
    }
  });
});

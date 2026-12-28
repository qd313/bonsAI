/**
 * Title: The AI models box while this Deck's AI does not answer
 *
 * Purpose: Pins what a person sees and presses when the Deck's own AI is silent. Before, the box said "Installed (0)",
 * drew every model as not installed and offered the 5 GB starter set, with two models on the Deck (seen on the Deck:
 * workshop:test-evidence/plan114-B7-NO-ANSWER-BOX.json). Now it says "checking…", then "no answer", each model has a
 * question mark that cannot be ticked, and "Try again" asks once more without losing the ring. A real "no model" and
 * "Ollama is not on this Deck" still offer the starter set.
 *
 * How it models the Deck: the real box (hub, Browse, a try-order host) in Steam's dialog, walked under steamRing (Steam's
 * transfer moves the ring, a bare focus() across parts does not).
 *
 * Does not: start an AI. That asking starts it is the back end's part (test_ollama_connection_test.py).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ propsByEl: new WeakMap<Element, Record<string, unknown>>() }));
vi.mock("@decky/ui", async () => (await import("../../../test-harness/modelsBoxDpad")).dpadDeckyUi(hoisted.propsByEl));
import { toaster } from "@decky/api";
import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import type { TryOrderHost } from "../useTryOrderPlaces";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { DialogStandIn, pressDpad, sameContainerFocusFollows } from "../../../test-harness/modelsBoxDpad";
import { openModelWords } from "../../../test-harness/openModelWords";
import { putSteamRingOn, steamRingHolder } from "../../../test-harness/steamRing";

const DECK: TryOrderHost = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };
const TWO = { reachable: true, models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] };
const SILENT = { reachable: false, error: "Could not reach Ollama." };
const SILENT_WORDS = "The AI on this Deck did not answer. It may be off.";
const CHECKING_WORDS = "Checking which models can answer…";
const STARTER = "Install the starter set";

const q = (el: ParentNode, sel: string) => el.querySelector<HTMLElement>(sel)!;
/** The title line is drawn by the outer box, one redraw after the list it counts: wait for its words, never read them once. */
const countLine = (c: HTMLElement) => q(c, ".bonsai-pullmodels-header-line").textContent;
const row = (c: HTMLElement) => q(c, ".bonsai-pullmodels-tryorder");
const slots = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-list .bonsai-pullmodels-slot"));
const allQuestionMarks = (c: HTMLElement) => slots(c).length > 5 && slots(c).every((s) => s.textContent === "?");
const button = (c: HTMLElement, text: string) => Array.from(c.querySelectorAll<HTMLElement>("button")).find((b) => b.textContent === text) ?? null;
const looks = () => getRpcCallLog().filter((x) => x.method === "test_ollama_connection" && !String(x.args[0]).startsWith(PC.ollamaIp)).length;
const toasts = () => vi.mocked(toaster.toast).mock.calls.map(([t]) => t);
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 200)));
/** A as Steam delivers it: the ringed button's own handler, never a click. */
const pressA = () => act(() => (hoisted.propsByEl.get(steamRingHolder()!)!.onOKButton as (e: unknown) => void)({ stopPropagation: () => {} }));

/** Answers the Deck's look by hand, so a test can look at the box while it asks. */
function byHand() {
  const waiting: Array<(answer: unknown) => void> = [];
  setRpcHandler("test_ollama_connection", () => new Promise((resolve) => waiting.push(resolve)));
  return async (answer: unknown) => {
    await waitFor(() => expect(waiting.length).toBeGreaterThan(0));
    await act(async () => waiting.shift()!(answer));
  };
}

function drawHub(host: TryOrderHost): HTMLElement {
  return render(
    <DialogStandIn>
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
    </DialogStandIn>
  ).container;
}

/** The try-order row and the list follow each other's plain focus(), the one such hop the Deck is known to follow. */
function tryOrderAndListFollow(e: FocusEvent) {
  const side = (el: Element | null) => el?.closest(".bonsai-pullmodels-tryorder, .bonsai-pullmodels-list")?.classList[0] ?? "";
  const target = e.target as HTMLElement;
  const from = side(steamRingHolder());
  if (from && side(target) && side(target) !== from) putSteamRingOn(target);
}

const originalScroll = Element.prototype.scrollIntoView;
beforeEach(() => {
  vi.mocked(toaster.toast).mockClear();
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  Element.prototype.scrollIntoView = function () {};
  document.addEventListener("focusin", sameContainerFocusFollows);
  document.addEventListener("focusin", tryOrderAndListFollow);
});
afterEach(() => {
  vi.useRealTimers();
  document.removeEventListener("focusin", sameContainerFocusFollows);
  document.removeEventListener("focusin", tryOrderAndListFollow);
  Element.prototype.scrollIntoView = originalScroll;
  document.body.innerHTML = "";
});

describe("the AI models box while the Deck's AI is asked", () => {
  it("says it is checking, with a question mark at each model, and offers nothing to install", async () => {
    const answer = byHand();
    const c = drawHub(DECK);
    openModelWords({ container: c } as never);
    await waitFor(() => expect(countLine(c)).toBe("Installed: checking…"));
    expect(allQuestionMarks(c)).toBe(true);
    expect(row(c).textContent).toContain(CHECKING_WORDS);
    expect(button(c, STARTER)).toBeNull();
    expect(c.querySelector(".bonsai-pullmodels-find-suggested")).toBeNull();

    const slot = slots(c)[0]!;
    putSteamRingOn(slot);
    pressA();
    expect(toasts()).toEqual([expect.objectContaining({ title: "gemma4:e2b-it-qat", body: "bonsAI is still checking if this model is installed." })]);

    await answer(TWO);
    await waitFor(() => expect(countLine(c)).toContain("Installed (2) ·"));
    expect(slots(c).some((s) => s.textContent === "?")).toBe(false);
    // The answer changes what the button says, not which button it is: the ring stays on the row.
    expect(slots(c)[0]).toBe(slot);
    expect(document.activeElement).toBe(slot);
  });
});

describe("the AI models box when the Deck's AI does not answer", () => {
  async function openSilent(host = DECK) {
    setRpcHandler("test_ollama_connection", () => SILENT);
    const c = drawHub(host);
    await waitFor(() => expect(countLine(c)).toContain("no answer"));
    await settle();
    return c;
  }

  it("says so, keeps the question marks and offers Try again, not the starter set", async () => {
    const c = await openSilent();
    openModelWords({ container: c } as never);
    expect(countLine(c)).toBe("Installed: no answer");
    expect(allQuestionMarks(c)).toBe(true);
    expect(button(c, "Try again")).not.toBeNull();
    expect(row(c).textContent).toBe(`Try again${SILENT_WORDS}`);
    expect(button(c, STARTER)).toBeNull();
    expect(c.textContent).not.toContain("No AI model is installed yet");
  });

  it("shows the real error in small letters under the plain words, also a call that ran out of time", async () => {
    const real = "URLError: [Errno 111] Connection refused";
    setRpcHandler("test_ollama_connection", () => ({ ...SILENT, failure: "refused", real_error: real }));
    const c = drawHub(DECK);
    await waitFor(() => expect(c.querySelector(".bonsai-real-error")?.textContent).toBe(real));
    expect(row(c).textContent).toBe(`Try again${SILENT_WORDS}${real}`);
    setRpcHandler("test_ollama_connection", () => {
      throw new Error("RPC timeout after 52000ms: test_ollama_connection");
    });
    await act(async () => void fireEvent.click(button(c, "Try again")!));
    await waitFor(() => expect(row(c).textContent).toBe(`Try again${SILENT_WORDS}RPC timeout after 52000ms: test_ollama_connection`));
  });

  it("an AI that answers with an error is called broken, not silent", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "x", failure: "error", real_error: "HTTP 500: model runner stopped" }));
    const c = drawHub(DECK);
    await waitFor(() => expect(countLine(c)).toBe("Installed: error"));
    await waitFor(() => expect(row(c).textContent).toBe("Try againThe AI on this Deck answers with an error.HTTP 500: model runner stopped"));
    fireEvent.click(slots(c)[0]!);
    expect(toasts().at(-1)).toMatchObject({ body: "The AI has an error. Not known if installed." });
  });

  it("a model with a question mark cannot be ticked or removed, and A says why", async () => {
    const c = await openSilent();
    const slot = slots(c)[0]!;
    putSteamRingOn(slot);
    pressA();
    fireEvent.click(slot);
    expect(toasts()).toHaveLength(2);
    expect(toasts()[0]).toMatchObject({ title: "gemma4:e2b-it-qat", body: "The AI did not answer. Not known if installed." });
    expect(slot.textContent).toBe("?");
    expect(button(c, "Done")).not.toBeNull();
    expect(c.textContent).toContain("Queue 0");
    expect(c.querySelector(".bonsai-pullmodels-delete-btn")).toBeNull();
  });

  it("Try again asks once more, keeps the ring while it asks, and hands it on when the answer comes", async () => {
    const c = await openSilent();
    const answer = byHand();
    const again = button(c, "Try again")!;
    putSteamRingOn(again);
    const before = looks();
    pressA();
    pressA();
    expect(looks()).toBe(before + 1);
    await waitFor(() => expect(countLine(c)).toBe("Installed: checking…"));
    expect(row(c).textContent).toBe(`Try again${CHECKING_WORDS}`);
    expect(steamRingHolder()).toBe(again);

    await answer(SILENT);
    await waitFor(() => expect(row(c).textContent).toBe(`Try again${SILENT_WORDS}`));
    expect(steamRingHolder()).toBe(again);
    await settle();

    pressA();
    await answer(TWO);
    await waitFor(() => expect(countLine(c)).toContain("Installed (2) ·"));
    await settle();
    expect(button(c, "Try again")).toBeNull();
    expect(steamRingHolder()?.textContent).toBe("Text");
  });

  it("a ring on the try-order buttons goes to Try again when no answer comes", async () => {
    const answer = byHand();
    const c = drawHub(DECK);
    putSteamRingOn(button(c, "Pictures"));
    await answer(SILENT);
    await settle();
    expect(steamRingHolder()?.textContent).toBe("Try again");
  });

  it("the walk down and up goes through Try again once each way", async () => {
    const c = await openSilent();
    const at = () => steamRingHolder()!;
    putSteamRingOn(q(c, ".bonsai-models-hub-advanced-link"));
    const press = (dir: "Up" | "Down") => pressDpad(hoisted.propsByEl, dir);
    press("Down");
    press("Down");
    expect(at().textContent).toBe("Try again");
    press("Down");
    expect(at()).toBe(slots(c)[0]);
    press("Down");
    expect(at()).toBe(slots(c)[1]);
    press("Up");
    press("Up");
    expect(at().textContent).toBe("Try again");
    press("Up");
    expect(at().closest(".bonsai-pullmodels-strip")).not.toBeNull();
    press("Up");
    expect(at().textContent).toContain("Advanced");
  });

  it("takes an answer that comes after no answer was shown", async () => {
    vi.useFakeTimers();
    let late: (answer: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((resolve) => (late = resolve)));
    const c = drawHub(DECK);
    await act(() => vi.advanceTimersByTimeAsync(60_000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(countLine(c)).toBe("Installed: no answer");
    expect(toasts()).toHaveLength(0);
    late(TWO);
    await act(() => vi.advanceTimersByTimeAsync(1000));
    await act(() => vi.advanceTimersByTimeAsync(1000));
    expect(countLine(c)).toContain("Installed (2) ·");
    expect(button(c, "Try again")).toBeNull();
  });
});

describe("a real answer that there is no model", () => {
  it.each([
    ["the AI answers with an empty list", { reachable: true, models: [] }],
    ["Ollama is not on this Deck", { reachable: false, not_installed: true, error: "Ollama is not set up on this Deck yet. Tap Install Ollama." }],
  ])("%s: the starter set, as before", async (_what, answer) => {
    setRpcHandler("test_ollama_connection", () => answer);
    const c = drawHub(DECK);
    await waitFor(() => expect(button(c, STARTER)).not.toBeNull());
    await waitFor(() => expect(countLine(c)).toContain("Installed (0)"));
    expect(button(c, "Try again")).toBeNull();
    expect(slots(c).every((s) => s.textContent === "")).toBe(true);
  });
});

describe("with the AI on a PC", () => {
  it("only this Deck's half has no answer: the PC's count and its places are there", async () => {
    setRpcHandler("test_ollama_connection", (target) => (String(target).startsWith(PC.ollamaIp) ? { reachable: true, models: ["qwen3:4b"], model_sizes: { "qwen3:4b": 2.5e9 } } : SILENT));
    const c = drawHub(PC);
    await waitFor(() => expect(countLine(c)).toBe("Installed on this Deck: no answerOn the PC (1) · 2.3 GB"));
    expect(button(c, "Try again")).toBeNull();
    expect(row(c).textContent).toContain("Try order for");
    expect(c.querySelectorAll(".bonsai-pullmodels-table-row--pc .bonsai-pullmodels-place-num")).toHaveLength(1);
  });

  it("a silent PC stays as it was: its own words, no Try again", async () => {
    setRpcHandler("test_ollama_connection", (target) => (String(target).startsWith(PC.ollamaIp) ? SILENT : TWO));
    const c = drawHub(PC);
    await waitFor(() => expect(row(c).textContent).toContain("Could not list models. Could not reach Ollama."));
    await waitFor(() => expect(countLine(c)).toContain("Installed on this Deck (2)"));
    expect(button(c, "Try again")).toBeNull();
  });
});

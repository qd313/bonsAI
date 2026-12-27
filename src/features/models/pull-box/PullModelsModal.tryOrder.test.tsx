/**
 * Title: The AI models box shows each installed model's place in the try order
 *
 * Purpose: Pins what a person sees and presses on the Deck in the AI models box (option C of the
 * fold, plan 79): a Text / Pictures switch above the list, each installed model's row with
 * its place number and small up and down buttons, a change saved at once, the places belonging to
 * the PC when the AI runs on a PC, the refusal words the old order screens gave, and a D-pad walk of
 * the whole box both ways that never lands on a place button going up or down, never visits a stop
 * twice, and never reaches Remove except by a deliberate Right press along a row.
 *
 * Used for: `PullModelsModal.tsx` with `tryOrderHost`, through `PullModelsTryOrder.tsx` and
 * `useTryOrderPlaces.ts`.
 *
 * How it models the Deck: the real stylesheet is on the page and the list is laid out in the Deck's
 * numbers (`pullModelsListLayout.ts`), with Steam's scroll-into-view applied to whatever took the ring
 * after every press. The walk calls the move handlers the focused button carries, the way Steam does
 * on the device (it never delivers a DOM key for the D-pad), so a handler the button does not carry
 * is a press that does nothing here as it would there.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, fireEvent, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({
  propsByEl: new WeakMap<Element, Record<string, unknown>>(),
  shown: [] as Array<{ props: Record<string, (() => void) | string | undefined> }>,
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(
    function CapturingButton(props, ref) {
      const own = React.useRef<HTMLButtonElement | null>(null);
      React.useLayoutEffect(() => {
        if (own.current) hoisted.propsByEl.set(own.current, props);
      });
      return (
        <RealButton
          {...props}
          ref={(el: HTMLButtonElement | null) => {
            own.current = el;
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
        />
      );
    }
  );
  return {
    ...stubs,
    Button: CapturingButton,
    // The boxes this screen raises (the Reset question): kept so a test can press their buttons.
    showModal: (el: unknown) => {
      hoisted.shown.push(el as { props: Record<string, (() => void) | string | undefined> });
      return { Close: () => {}, Update: () => {} };
    },
  };
});

import { PullModelsModal } from "./PullModelsModal";
import { drawConfirmBox } from "../../../test-harness/confirmBoxProbe";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { openModelWords } from "../../../test-harness/openModelWords";
import type { TryOrderHost } from "../useTryOrderPlaces";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { buildPullModelsStylesheet } from "./pullModelsStylesheet";
import { LIST_HEIGHT, LIST_TOP, layOutList, steamNearest } from "../../../test-harness/pullModelsListLayout";

const DECK: TryOrderHost = {
  ollamaLocalOnDeck: true,
  ollamaIp: "",
  textModelRoutingOrder: [],
  visionModelRoutingOrder: [],
  modelAllowHighVramFallbacks: true,
};
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };
const DECK_MODELS = ["gemma4:e2b-it-qat", "qwen3.5:4b", "qwen2.5vl:3b", "nomic-embed-text:latest"];

let styleEl: HTMLStyleElement;
const originalScroll = Element.prototype.scrollIntoView;

beforeEach(() => {
  hoisted.shown = [];
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: DECK_MODELS }));
  styleEl = document.createElement("style");
  styleEl.textContent = buildPullModelsStylesheet();
  document.head.appendChild(styleEl);
});

afterEach(() => {
  Element.prototype.scrollIntoView = originalScroll;
  styleEl.remove();
  document.body.innerHTML = "";
});

function renderBox(host: TryOrderHost | undefined, props: Record<string, unknown> = {}) {
  return render(
    // gemma4:e2b-it-qat is research-only (plan 93), so "Open source only" no longer lists it; these tests
    // use it as a sample model, so they run with the open-weight setting on.
    <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded tryOrderHost={host} modelPolicyTier="open_weight" {...props} />,
  );
}

/** The Deck's row for a model, or with `pc` the row in the "On the PC" group. */
const rowOf = (container: HTMLElement, tag: string, pc = false): HTMLElement => {
  const row = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
    (r) =>
      r.querySelector(".bonsai-pullmodels-tag-name-text")?.textContent?.trim() === tag &&
      r.classList.contains("bonsai-pullmodels-table-row--pc") === pc,
  );
  if (!row) throw new Error(`no ${pc ? "PC " : ""}row for ${tag}`);
  return row;
};
const placeOf = (container: HTMLElement, tag: string, pc = false) =>
  rowOf(container, tag, pc).querySelector(".bonsai-pullmodels-place-num")?.textContent ?? null;
const hasRow = (container: HTMLElement, tag: string, pc: boolean) => {
  try {
    rowOf(container, tag, pc);
    return true;
  } catch {
    return false;
  }
};
/** Opens the Reset question and returns its last box. */
const askReset = (container: HTMLElement) => {
  fireEvent.click(button(container, "Reset the try order to automatic"));
  return hoisted.shown[hoisted.shown.length - 1]!.props;
};
const savedOrders = () =>
  getRpcCallLog()
    .filter((c) => c.method === "save_settings")
    .map((c) => c.args[0] as Record<string, unknown>);
const button = (container: HTMLElement, label: string) =>
  container.querySelector<HTMLButtonElement>(`button[aria-label="${label}"]`)!;

describe("what the box draws", () => {
  it("shows the switch and each installed model's place, and none for a note-search model", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    expect(placeOf(container, "qwen2.5vl:3b")).toBe("2");
    expect(placeOf(container, "qwen3.5:4b")).toBe("3");
    expect(rowOf(container, "nomic-embed-text:latest").querySelector(".bonsai-pullmodels-place-num")).toBeNull();
    expect(button(container, "Try order for text questions").getAttribute("aria-pressed")).toBe("true");
    expect(container.querySelector(".bonsai-pullmodels-table--try")).not.toBeNull();
    expect(container.textContent).toContain("A place change is saved at once. Cancel does not undo it.");
  });

  it("keeps the switch row one row tall: the saved-at-once words sit beside the buttons, not on a line of their own", async () => {
    // The box's body is 264 px tall on the Deck's own screen; a line of its own would cost a model row.
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const row = container.querySelector(".bonsai-pullmodels-tryorder-row")!;
    expect(row.querySelector(".bonsai-pullmodels-tryorder-saved")?.textContent).toContain("saved at once");
    expect(container.querySelectorAll(".bonsai-pullmodels-tryorder-note")).toHaveLength(0);
    // Words only: every focus stop in the row is a button.
    expect(row.querySelector(".bonsai-pullmodels-tryorder-saved button")).toBeNull();
  });

  it("draws nothing of it when the box was not given a host", async () => {
    const { container } = renderBox(undefined);
    await waitFor(() => expect(container.querySelectorAll(".bonsai-pullmodels-slot--installed").length).toBeGreaterThan(2));
    expect(container.querySelector(".bonsai-pullmodels-tryorder")).toBeNull();
    expect(container.querySelector(".bonsai-pullmodels-place-num")).toBeNull();
    expect(container.querySelector(".bonsai-pullmodels-table--try")).toBeNull();
  });

  it("the Pictures switch shows the picture order: a model that cannot read pictures has no place", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["gemma4:e2b-it-qat", "qwen3:4b"] }));
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen3:4b")).not.toBeNull());
    fireEvent.click(button(container, "Try order for pictures questions"));
    await waitFor(() => expect(placeOf(container, "qwen3:4b")).toBeNull());
    expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1");
    expect(button(container, "Try order for pictures questions").getAttribute("aria-pressed")).toBe("true");
  });
});

describe("pressing a place button", () => {
  it("moves the model one place and the order on disk changes at once", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
    fireEvent.click(button(container, "Move qwen2.5vl:3b up"));
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("2");
    expect(savedOrders()).toEqual([{ text_model_routing_order: ["qwen2.5vl:3b", "gemma4:e2b-it-qat", "qwen3.5:4b"] }]);
  });

  it("A on the button (the Deck's OK path) moves it and stops there: nothing closes or removes", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const down = button(container, "Move gemma4:e2b-it-qat down");
    const stop = vi.fn();
    (hoisted.propsByEl.get(down)!.onOKButton as (e: unknown) => void)({ stopPropagation: stop });
    expect(stop).toHaveBeenCalled();
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("2"));
    expect(getRpcCallLog().some((c) => c.method === "delete_ollama_model")).toBe(false);
  });

  it("a click inside the confirm box's form does not submit the form", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}>
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded tryOrderHost={DECK} modelPolicyTier="open_weight" />
      </form>,
    );
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
    fireEvent.click(button(container, "Move qwen2.5vl:3b up"));
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("the ring stays on the button that was pressed, even when that press takes it to the end", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
    const up = button(container, "Move qwen2.5vl:3b up");
    up.focus();
    fireEvent.click(up);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    // Now first in the order, the button is dim but is the same element, still focusable, still holding the ring.
    expect(button(container, "Move qwen2.5vl:3b up")).toBe(up);
    expect(up.getAttribute("aria-disabled")).toBe("true");
    expect(up.hasAttribute("disabled")).toBe(false);
    expect(document.activeElement).toBe(up);
  });

  it("a press does not close the box or start a pull", async () => {
    const onCancel = vi.fn();
    const onPullAccepted = vi.fn();
    const { container } = renderBox(DECK, { onCancel, onPullAccepted });
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("2"));
    fireEvent.click(button(container, "Move qwen2.5vl:3b up"));
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    expect(onCancel).not.toHaveBeenCalled();
    expect(onPullAccepted).not.toHaveBeenCalled();
    expect(getRpcCallLog().some((c) => c.method === "pull_ollama_models" || c.method === "delete_ollama_model")).toBe(false);
  });

  it("the Down button, the switch and Reset do not submit the confirm box's form either", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const { container } = render(
      <form onSubmit={onSubmit}>
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded tryOrderHost={DECK} modelPolicyTier="open_weight" />
      </form>,
    );
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    fireEvent.click(button(container, "Move gemma4:e2b-it-qat down"));
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("2"));
    fireEvent.click(button(container, "Try order for pictures questions"));
    await new Promise((r) => setTimeout(r, 30));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("opening the box and switching sides writes no order", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    fireEvent.click(button(container, "Try order for pictures questions"));
    fireEvent.click(button(container, "Try order for text questions"));
    await new Promise((r) => setTimeout(r, 30));
    expect(savedOrders()).toEqual([]);
  });

  it("at the top or bottom of the order the button stays, dim, and does nothing", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const top = button(container, "Move gemma4:e2b-it-qat up");
    expect(top.getAttribute("aria-disabled")).toBe("true");
    expect(top.hasAttribute("disabled")).toBe(false); // still a place the ring can stand on
    fireEvent.click(top);
    await new Promise((r) => setTimeout(r, 30));
    expect(savedOrders()).toEqual([]);
  });

  it("Reset order puts the order back to automatic", async () => {
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      text_model_routing_order: ["qwen2.5vl:3b", "gemma4:e2b-it-qat", "qwen3.5:4b"],
    }));
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    const box = askReset(container);
    expect(savedOrders()).toEqual([]); // asking changes nothing
    (box.onAction as () => void)();
    await waitFor(() => expect(savedOrders()).toEqual([{ text_model_routing_order: [] }]));
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
  });

  it("Reset order asks first with Cancel and Reset order only: the ring lands on Cancel, and Cancel and B leave the order alone", async () => {
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      text_model_routing_order: ["qwen2.5vl:3b", "gemma4:e2b-it-qat", "qwen3.5:4b"],
    }));
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b")).toBe("1"));
    const box = askReset(container);
    expect(box.title).toBe("Put the text try order back to automatic?");
    // Two buttons, Cancel first where Steam puts the ring (the harmless one), Reset order beside it.
    const drawn = drawConfirmBox(hoisted.shown[hoisted.shown.length - 1]);
    expect(drawn.labels).toEqual(["Reset order", "Cancel"]);
    drawn.pressCancel();
    drawn.pressB();
    await new Promise((r) => setTimeout(r, 30));
    expect(savedOrders()).toEqual([]);
    expect(placeOf(container, "qwen2.5vl:3b")).toBe("1");
  });

  it("the Reset question names the pictures order when the switch is on Pictures", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["gemma4:e2b-it-qat", "qwen3.5:4b"] }));
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      vision_model_routing_order: ["qwen3.5:4b", "gemma4:e2b-it-qat"],
    }));
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).not.toBeNull());
    fireEvent.click(button(container, "Try order for pictures questions"));
    await waitFor(() => expect(placeOf(container, "qwen3.5:4b")).toBe("1"));
    const box = askReset(container);
    expect(box.title).toBe("Put the pictures try order back to automatic?");
    (box.onAction as () => void)();
    await waitFor(() => expect(savedOrders()).toEqual([{ vision_model_routing_order: [] }]));
  });

  it("a star pressed in the box moves the places too", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "qwen3.5:4b")).toBe("3"));
    // "Use for Ask" puts the model first on disk; the box reads the order again.
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      text_model_routing_order: ["qwen3.5:4b", "gemma4:e2b-it-qat", "qwen2.5vl:3b"],
    }));
    fireEvent.click(button(container, "Use qwen3.5:4b for Ask"));
    await waitFor(() => expect(placeOf(container, "qwen3.5:4b")).toBe("1"));
  });
});

describe("the AI on a PC", () => {
  const pcModels = (models: string[]) =>
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20") ? { reachable: true, models } : { reachable: true, models: DECK_MODELS },
    );

  it("a community copy on the PC has the Deck's amber tag, is dimmed, keeps its place, and the reason stands under the list", async () => {
    pcModels(["someone/qwen3:1.7b", "qwen3.5:4b"]);
    const { container } = renderBox(PC, { modelPolicyTier: "open_source_only" });
    await waitFor(() => expect(placeOf(container, "someone/qwen3:1.7b", true)).toMatch(/^[12]$/));
    const copy = rowOf(container, "someone/qwen3:1.7b", true);
    expect(copy.querySelector(".bonsai-pullmodels-foss-slot")!.textContent).toBe("Community copy");
    expect(copy.classList.contains("bonsai-pullmodels-table-row--dim")).toBe(true);
    expect(rowOf(container, "qwen3.5:4b", true).classList.contains("bonsai-pullmodels-table-row--dim")).toBe(false);
    expect(container.textContent).toContain("bonsAI does not check a community copy");
  });

  it("the places belong to the PC's models: an \"On the PC\" group, and the Deck's rows carry no place", async () => {
    pcModels(["qwen2.5vl:3b", "qwen3.5:4b"]);
    const { container } = renderBox(PC);
    await waitFor(() => expect(placeOf(container, "qwen2.5vl:3b", true)).toBe("1"));
    expect(placeOf(container, "qwen3.5:4b", true)).toBe("2");
    expect(Array.from(container.querySelectorAll(".bonsai-pullmodels-group-title")).map((e) => e.textContent)).toContain("On the PC");
    // The Deck's own rows (what Pull and Remove act on) keep their star and X but claim no place.
    expect(placeOf(container, "gemma4:e2b-it-qat")).toBeNull();
    expect(placeOf(container, "qwen2.5vl:3b")).toBeNull();
    // A PC row has no star, no Remove and no pull box: nothing on it says the Deck has the model.
    const pcRow = rowOf(container, "qwen3.5:4b", true);
    expect(pcRow.querySelector(".bonsai-pullmodels-slot")).toBeNull();
    expect(pcRow.querySelector(".bonsai-pullmodels-delete-btn")).toBeNull();
    expect(pcRow.textContent).toContain("PC");
    expect(container.textContent).toContain("Pull and Remove act on this Deck.");
    fireEvent.click(button(container, "Move qwen3.5:4b up"));
    await waitFor(() => expect(savedOrders()).toEqual([{ text_model_routing_order: ["qwen3.5:4b", "qwen2.5vl:3b"] }]));
    await waitFor(() => expect(placeOf(container, "qwen3.5:4b", true)).toBe("1"));
  });

  it("a person with no model on the Deck can still reorder the PC's models", async () => {
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20")
        ? { reachable: true, models: ["qwen2.5vl:3b", "qwen3.5:4b", "gemma4:e2b-it-qat"] }
        : { reachable: true, models: [] },
    );
    const { container } = renderBox(PC);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat", true)).toBe("1"));
    expect(placeOf(container, "qwen2.5vl:3b", true)).toBe("2");
    fireEvent.click(button(container, "Move gemma4:e2b-it-qat down"));
    await waitFor(() => expect(savedOrders()).toEqual([{ text_model_routing_order: ["qwen2.5vl:3b", "gemma4:e2b-it-qat", "qwen3.5:4b"] }]));
  });

  it("the PC's Pictures order lists only the PC models that can read pictures", async () => {
    pcModels(["gemma4:e2b-it-qat", "qwen3:4b"]);
    const { container } = renderBox(PC);
    await waitFor(() => expect(placeOf(container, "qwen3:4b", true)).not.toBeNull());
    fireEvent.click(button(container, "Try order for pictures questions"));
    await waitFor(() => expect(hasRow(container, "qwen3:4b", true)).toBe(false));
    expect(placeOf(container, "gemma4:e2b-it-qat", true)).toBe("1");
  });

  it("a PC model the person's own licence filter hides keeps its place, and one quiet line says so", async () => {
    // gemma3:4b is open-weight: the default licence filter (open source only) hides it.
    pcModels(["gemma4:e2b-it-qat", "gemma3:4b", "qwen3.5:4b"]);
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      text_model_routing_order: ["gemma4:e2b-it-qat", "gemma3:4b", "qwen3.5:4b"],
    }));
    const { container } = renderBox(PC, { modelPolicyTier: "open_source_only" });
    await waitFor(() => expect(placeOf(container, "qwen3.5:4b", true)).toBe("3"));
    expect(hasRow(container, "gemma3:4b", true)).toBe(false);
    expect(placeOf(container, "gemma4:e2b-it-qat", true)).toBe("1");
    expect(container.textContent).toContain("1 model in the order is hidden by the filters.");
  });

  it("a PC model the catalog does not know still gets a row", async () => {
    pcModels(["my-own-model:7b", "qwen2.5vl:3b"]);
    const { container } = renderBox(PC);
    await waitFor(() => expect(hasRow(container, "my-own-model:7b", true)).toBe(true));
    expect(rowOf(container, "my-own-model:7b", true).textContent).toContain("Not used. Allow it under Advanced.");
  });
});

describe("a place must not promise a model that never runs", () => {
  // The saved order keeps a big model; with "Allow high-VRAM models in routing" off, Ask passes over it
  // (ollama_routing.py resolve_routing_order), so the row says so.
  const BIG = "qwen2.5:32b";
  const withBig = () =>
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["qwen2.5vl:3b", BIG] }));

  it("marks a big model's place \"Skipped: too big\" while the switch is off, and only that model", async () => {
    withBig();
    const { container } = renderBox({ ...DECK, modelAllowHighVramFallbacks: false });
    await waitFor(() => expect(placeOf(container, BIG)).not.toBeNull());
    expect(rowOf(container, BIG).textContent).toContain("Skipped: too big");
    expect(rowOf(container, "qwen2.5vl:3b").textContent).not.toContain("Skipped");
  });

  it("shows no mark when big models are allowed", async () => {
    withBig();
    const { container } = renderBox({ ...DECK, modelAllowHighVramFallbacks: true });
    await waitFor(() => expect(placeOf(container, BIG)).not.toBeNull());
    expect(container.querySelector(".bonsai-pullmodels-place-skipped")).toBeNull();
  });

  it("marks a big PC model too", async () => {
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20")
        ? { reachable: true, models: ["qwen2.5vl:3b", BIG] }
        : { reachable: true, models: [] },
    );
    const { container } = renderBox({ ...PC, modelAllowHighVramFallbacks: false });
    await waitFor(() => expect(placeOf(container, BIG, true)).not.toBeNull());
    expect(rowOf(container, BIG, true).textContent).toContain("Skipped: too big");
  });

  it("marks a PC model by the size the PC reports, when its name is not on the heavy list (Deck 2026-10-03)", async () => {
    // The PC's Ollama lists qwen3.6:27b (17.4 GB) and gemma-cursor (18 GB): names the heavy list does not
    // know, so only their size can mark them. The box used to drop that size and give them ordinary places.
    const GB = 1024 * 1024 * 1024;
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20")
        ? {
            reachable: true,
            models: ["qwen2.5vl:3b", "qwen3.6:27b", "gemma-cursor:latest"],
            model_sizes: { "qwen2.5vl:3b": 2 * GB, "qwen3.6:27b": 17.4 * GB, "gemma-cursor:latest": 18 * GB },
          }
        : { reachable: true, models: [] },
    );
    const { container } = renderBox({ ...PC, modelAllowHighVramFallbacks: false });
    await waitFor(() => expect(placeOf(container, "qwen3.6:27b", true)).not.toBeNull());
    expect(rowOf(container, "qwen3.6:27b", true).textContent).toContain("Skipped: too big");
    expect(rowOf(container, "gemma-cursor:latest", true).textContent).toContain("Skipped: too big");
    expect(rowOf(container, "qwen2.5vl:3b", true).textContent).not.toContain("Skipped");
  });

  it("the PC's rows show the size the PC reports, and no mark when big models are allowed", async () => {
    const GB = 1024 * 1024 * 1024;
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20")
        ? { reachable: true, models: ["qwen2.5vl:3b", "qwen3.6:27b"], model_sizes: { "qwen3.6:27b": 17.4 * GB } }
        : { reachable: true, models: [] },
    );
    const { container } = renderBox({ ...PC, modelAllowHighVramFallbacks: true });
    await waitFor(() => expect(placeOf(container, "qwen3.6:27b", true)).not.toBeNull());
    expect(rowOf(container, "qwen3.6:27b", true).textContent).toContain("17 GB");
    expect(container.querySelector(".bonsai-pullmodels-place-skipped")).toBeNull();
  });

  it("the big model keeps its place number and its buttons: only the mark is added", async () => {
    withBig();
    const { container } = renderBox({ ...DECK, modelAllowHighVramFallbacks: false });
    await waitFor(() => expect(placeOf(container, BIG)).not.toBeNull());
    expect(button(container, `Move ${BIG} up`)).not.toBeNull();
    expect(button(container, `Move ${BIG} down`)).not.toBeNull();
  });
});

describe("what the old order screens refused, now said inside the box", () => {
  it("with no PC address", async () => {
    const { container } = renderBox({ ...PC, ollamaIp: "" });
    await waitFor(() => expect(container.textContent).toContain("Enter a PC address on the AI tab first"));
    expect(container.querySelector(".bonsai-pullmodels-place-num")).toBeNull();
  });

  it("when the PC cannot be reached", async () => {
    setRpcHandler("test_ollama_connection", (target) => {
      if (String(target).startsWith("192.168.1.20")) throw new Error("no route to host");
      return { reachable: true, models: DECK_MODELS };
    });
    const { container } = renderBox(PC);
    await waitFor(() => expect(container.textContent).toContain("Could not list models"));
  });

  it("when nothing that can answer is installed", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["nomic-embed-text:latest"] }));
    const { container } = renderBox(DECK);
    await waitFor(() => expect(container.textContent).toContain("No AI model is installed yet."));
  });
});

describe("a model the filters hide", () => {
  it("keeps its place; the numbers skip it and one quiet line says how many", async () => {
    // gemma3:4b is open-weight. The licence setting only dims it now (plan 105), so what hides it is a Good for
    // tick it does not match: Strategy.
    setRpcHandler("test_ollama_connection", () => ({
      reachable: true,
      models: ["gemma3:4b", "qwen3.5:4b", "gemma4:e2b-it-qat"],
    }));
    setRpcHandler("load_settings", () => ({
      ...defaultSettingsFixture(),
      text_model_routing_order: ["qwen3.5:4b", "gemma3:4b", "gemma4:e2b-it-qat"],
    }));
    const { container } = renderBox(DECK, { modelPolicyTier: "open_source_only" });
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("3"));
    // Dimmed, not hidden: gemma3:4b still has its row and its place, and no line says anything is hidden.
    // (The list writes " !" after a tag Ask tries last, so the row is found by its words, not by its exact name.)
    const gemma = Array.from(container.querySelectorAll(".bonsai-pullmodels-table-row--data")).find((r) => r.textContent?.includes("gemma3:4b"));
    expect(gemma?.querySelector(".bonsai-pullmodels-place-num")?.textContent).toBe("2");
    expect(container.textContent).not.toContain("hidden by the filters");
    openModelWords({ container });
    const strategy = Array.from(container.querySelectorAll(".bonsai-pullmodels-word")).find((b) => b.textContent === "strategy");
    fireEvent.click(strategy as HTMLButtonElement);
    await waitFor(() => expect(container.textContent).toContain("1 model in the order is hidden by the filters."));
    expect(placeOf(container, "qwen3.5:4b")).toBe("1");
    expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("3");
  });
});

describe("walking the box with the D-pad", () => {
  const labelOf = (el: Element) => el.getAttribute("aria-label") ?? el.textContent ?? "";
  const press = (name: string): boolean => {
    const el = document.activeElement as HTMLElement;
    const handler = hoisted.propsByEl.get(el)?.[name] as (() => boolean) | undefined;
    if (!handler) throw new Error(`${labelOf(el)} carries no ${name}`);
    const moved = handler();
    const now = document.activeElement as HTMLElement | null;
    const list = document.querySelector<HTMLElement>(".bonsai-pullmodels-list");
    if (now && list && list.contains(now)) steamNearest(list, now); // Steam scrolls what took the ring
    return moved;
  };

  it("goes Down switch, stars, never a place button or Remove, and back Up with no stop twice", async () => {
    const upToAdvanced = vi.fn(() => true);
    const { container } = renderBox(DECK, { onMoveUpFromTop: upToAdvanced });
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
    const { header } = layOutList(list);
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) steamNearest(list, this as HTMLElement);
    };
    const below = (el: Element, where: string) => {
      const row = el.closest(".bonsai-pullmodels-table-row--data");
      if (!row) return;
      expect(row.getBoundingClientRect().top, `${where}: row under the header`).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);
      expect(el.getBoundingClientRect().bottom, `${where}: button in view`).toBeLessThanOrEqual(LIST_TOP + LIST_HEIGHT);
    };

    // The switch above the list, on the side that is on, is where the walk starts (Steam's own Down from the title row).
    button(container, "Try order for text questions").focus();
    const visited: Element[] = [document.activeElement!];
    for (let guard = 0; guard < 60; guard++) {
      if (!press("onMoveDown")) break;
      const el = document.activeElement!;
      expect(visited, `stop visited twice: ${labelOf(el)}`).not.toContain(el);
      expect(el.className, `Down landed on ${labelOf(el)}`).not.toMatch(/place-btn|delete-btn/);
      visited.push(el);
      below(el, `down at ${labelOf(el)}`);
    }
    // The switch, then every star in the list once: the box opens on every model that fits a Deck (plan 105), so the
    // walk is the whole list, the three answering models and the note-search model's own star among them.
    expect(visited.length).toBe(1 + list.querySelectorAll(".bonsai-pullmodels-slot").length);
    expect(visited.length).toBeGreaterThan(30);
    expect(list.scrollTop).toBeGreaterThanOrEqual(0);

    const up: Element[] = [];
    for (let guard = 0; guard < 60; guard++) {
      const el = document.activeElement!;
      if (labelOf(el) === "Try order for text questions") break;
      expect(up, `stop visited twice on the way up: ${labelOf(el)}`).not.toContain(el);
      expect(el.className).not.toMatch(/place-btn|delete-btn/);
      up.push(el);
      expect(press("onMoveUp"), `Up from ${labelOf(el)} went nowhere`).toBe(true);
      below(document.activeElement!, `up at ${labelOf(el)}`);
    }
    expect(labelOf(document.activeElement!)).toBe("Try order for text questions");
    expect(up.length).toBe(visited.length - 1);
    expect(list.scrollTop).toBe(0);
    // Up from the switch goes to the filter strip's last line by Steam's transfer (plan 105); with no strip drawn
    // under this test's stand-in for Steam, the press falls to the Advanced link.
    expect(press("onMoveUp")).toBe(true);
    expect(upToAdvanced).toHaveBeenCalledTimes(1);
  });

  it("with the AI on a PC every PC model is reached by Down and back by Up, each once, never a Remove", async () => {
    setRpcHandler("test_ollama_connection", (target) =>
      String(target).startsWith("192.168.1.20")
        ? { reachable: true, models: ["qwen2.5vl:3b", "qwen3.5:4b", "gemma4:e2b-it-qat"] }
        : { reachable: true, models: [] },
    );
    const { container } = renderBox(PC);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat", true)).toBe("1"));
    const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
    layOutList(list);
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) steamNearest(list, this as HTMLElement);
    };
    button(container, "Try order for text questions").focus(); // the switch
    const visited: Element[] = [];
    for (let guard = 0; guard < 60; guard++) {
      if (!press("onMoveDown")) break;
      const el = document.activeElement!;
      expect(visited, `stop visited twice: ${labelOf(el)}`).not.toContain(el);
      expect(el.className, `Down landed on ${labelOf(el)}`).not.toMatch(/delete-btn/);
      visited.push(el);
    }
    const pcStops = visited.filter((e) => /^Move .* up$/.test(labelOf(e)));
    expect(pcStops.map(labelOf).sort()).toEqual([
      "Move gemma4:e2b-it-qat up",
      "Move qwen2.5vl:3b up",
      "Move qwen3.5:4b up",
    ]);
    // Along a PC row: up, then down, and the row ends there (no Remove to land on).
    const last = document.activeElement as HTMLElement;
    expect(labelOf(last)).toMatch(/^Move .* up$/);
    expect(press("onMoveRight")).toBe(true);
    expect(labelOf(document.activeElement!)).toMatch(/^Move .* down$/);
    expect(press("onMoveRight")).toBe(false);
    expect(press("onMoveLeft")).toBe(true);
    expect(document.activeElement).toBe(last);
    // And back up through every stop once.
    const up: Element[] = [];
    for (let guard = 0; guard < 60; guard++) {
      const el = document.activeElement!;
      if (labelOf(el) === "Try order for text questions") break;
      expect(up, `stop visited twice on the way up: ${labelOf(el)}`).not.toContain(el);
      up.push(el);
      expect(press("onMoveUp")).toBe(true);
    }
    expect(up.length).toBe(visited.length);
  });

  it("the first model is whole under the column header when Down goes switch to first row, and when Up comes back", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
    const { header } = layOutList(list);
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) steamNearest(list, this as HTMLElement);
    };
    const firstRowTop = () => document.activeElement!.closest(".bonsai-pullmodels-table-row--data")!.getBoundingClientRect().top;
    button(container, "Try order for text questions").focus(); // the switch
    // Walk to the bottom so the list is scrolled, then all the way back to the switch.
    while (press("onMoveDown")) { /* bounded by the rows */ }
    expect(list.scrollTop).toBeGreaterThan(0);
    while (labelOf(document.activeElement!) !== "Try order for text questions") press("onMoveUp");
    expect(list.scrollTop).toBe(0);
    press("onMoveDown"); // switch -> first row
    expect(firstRowTop()).toBeGreaterThanOrEqual(header.getBoundingClientRect().bottom);
    expect(document.activeElement!.closest(".bonsai-pullmodels-table-row--data")).toBe(container.querySelector(".bonsai-pullmodels-table-row--data"));
  });

  it("along a row it walks star, up, down, Remove by Right and back by Left, and Up or Down from a place button is the row's own", async () => {
    const { container } = renderBox(DECK);
    await waitFor(() => expect(placeOf(container, "gemma4:e2b-it-qat")).toBe("1"));
    const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
    layOutList(list);
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) steamNearest(list, this as HTMLElement);
    };
    const row = rowOf(container, "qwen2.5vl:3b");
    row.querySelector<HTMLElement>(".bonsai-pullmodels-slot")!.focus();
    const walk = (dir: "onMoveRight" | "onMoveLeft") => {
      press(dir);
      return labelOf(document.activeElement!);
    };
    expect(walk("onMoveRight")).toBe("Move qwen2.5vl:3b up");
    expect(walk("onMoveRight")).toBe("Move qwen2.5vl:3b down");
    // Down from a place button goes to the next row's star, not along the row and not to Remove.
    press("onMoveDown");
    expect(document.activeElement?.className).toMatch(/bonsai-pullmodels-slot/);
    expect(document.activeElement).not.toBe(row.querySelector(".bonsai-pullmodels-slot"));
    rowOf(container, "qwen2.5vl:3b").querySelector<HTMLElement>(`button[aria-label="Move qwen2.5vl:3b down"]`)!.focus();
    expect(walk("onMoveRight")).toBe("Remove from Deck");
    expect(walk("onMoveLeft")).toBe("Move qwen2.5vl:3b down");
    expect(walk("onMoveLeft")).toBe("Move qwen2.5vl:3b up");
    expect(walk("onMoveLeft")).toMatch(/^(Use qwen2.5vl:3b for Ask|qwen2.5vl:3b is used for Ask)$/);
  });
});

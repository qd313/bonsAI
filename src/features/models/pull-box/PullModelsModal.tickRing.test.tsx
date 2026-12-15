/**
 * Title: The ring on a model's tick box or star is whole on all four sides
 *
 * Purpose: Pins plan 111 lane TK, P111-TK-TICK-RING (Deck 2026-12-15, workshop:screenshots/plan111-D2-A-press5.png): with
 * the ring on a tick box only its left and right sides showed. The ring is drawn outside the button; the cell around it
 * is exactly as tall as the button and cut off whatever stuck out, so the top and bottom lines were never seen.
 *
 * How it works: draws the box with the plugin's own popup stylesheet, puts Steam's ring marker on a tick box and on a
 * star, and reads how far the drawn ring reaches. Then, going out from the button to the list, every part that cuts off
 * what sticks out of it must leave the ring that much room, and the row (whose padding is the room) must be as tall as
 * it was.
 *
 * Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildModalPortalStylesheet } from "./gamepadAndPullModels";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { putSteamRingOn } from "../../../test-harness/steamRing";

const px = (el: Element, prop: string) => parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0;

/** The part nearest the button that cuts the ring's top and bottom lines off, or null when none does. */
function cutsTheRing(button: HTMLElement, list: HTMLElement): string | null {
  const reach = px(button, "outline-width") + px(button, "outline-offset");
  expect(reach, "the ring is drawn outside the button").toBeGreaterThan(0);
  let room = 0; // the button fills its cell's height; only padding on the way out gives the ring room
  for (let el = button.parentElement!; el !== list; el = el.parentElement!) {
    room += Math.min(px(el, "padding-top"), px(el, "padding-bottom"));
    const { overflow } = getComputedStyle(el);
    if (overflow && overflow !== "visible" && room < reach) return el.className;
  }
  return room < reach ? "the list" : null;
}

let style: HTMLStyleElement;
beforeEach(() => {
  resetPullModelsBoxMemory();
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat"] }));
  style = document.createElement("style");
  style.textContent = buildModalPortalStylesheet();
  document.head.appendChild(style);
});
afterEach(() => {
  style.remove();
  document.body.innerHTML = "";
});

describe("the ring in the AI models list's first column", () => {
  it.each([
    ["a tick box", ".bonsai-pullmodels-slot:not(.bonsai-pullmodels-slot--installed)"],
    ["an installed model's star", ".bonsai-pullmodels-slot--installed"],
  ])("on %s has its top and bottom lines, inside the row's own height", async (_what, sel) => {
    const { container } = render(
      <div className="bonsai-scope">
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />
      </div>
    );
    await waitFor(() => expect(container.querySelector(sel)).not.toBeNull());
    await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-slot--installed")).not.toBeNull());
    const button = container.querySelector<HTMLElement>(sel)!;
    putSteamRingOn(button);
    expect(cutsTheRing(button, container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!)).toBeNull();
    const row = button.closest(".bonsai-pullmodels-table-row--data")!;
    expect([px(button, "min-height"), px(row, "padding-top"), px(row, "padding-bottom")]).toEqual([24, 5, 5]);
  });
});

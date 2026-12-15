/**
 * Title: The ring on a control in the AI models box is whole on all four sides
 *
 * Purpose: Pins plan 111 lane TK. The ring is drawn outside a button, and parts of the box cut off what sticks out of
 * them (Deck 2026-12-15, workshop:screenshots/plan111-D2-A-press5.png and -words-open.png): a row's cells, as tall as
 * their buttons, took the top and bottom lines off a tick box and nearly the whole ring off the red X and the arrows.
 *
 * How it works: draws the AI models screen with the plugin's own popup stylesheet, puts Steam's ring marker on a button
 * and reads how far the drawn ring reaches. Then, going out from the button, every part that cuts off what sticks out
 * of it must leave the ring that much room on the sides where the button is right at the part's edge. The parts may
 * only take room they give back (a margin as wide as the padding), so no row, column or name moves.
 *
 * Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildModalPortalStylesheet } from "./gamepadAndPullModels";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { putSteamRingOn } from "../../../test-harness/steamRing";

type Side = "top" | "bottom" | "left" | "right";
const px = (el: Element, prop: string) => parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0;
const TICK = ".bonsai-pullmodels-slot:not(.bonsai-pullmodels-slot--installed)";
const STAR = ".bonsai-pullmodels-slot--installed";
const HOST = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };

/** How far the ring's outer glow is drawn outside a button. Read off a tick box: jsdom loses it on a star, whose own
 *  no-shadow rule comes later in the sheet but is the weaker one in a browser. */
function ringReach(box: Element): number {
  const tick = box.querySelector<HTMLElement>(TICK)!;
  putSteamRingOn(tick);
  return Math.max(0, ...[...getComputedStyle(tick).boxShadow.matchAll(/0(?:px)? 0(?:px)? 0(?:px)? (\d+)px/g)].map((m) => Number(m[1])));
}

/** For a button right at its cell's or line's edge on `sides`: every part that cuts the ring there, with the room it leaves. */
function cuts(button: HTMLElement, sides: Side[]): string[] {
  const reach = ringReach(button.closest(".bonsai-models-hub-shell")!);
  expect(reach, "the ring is drawn outside the button").toBe(5);
  return sides.flatMap((side) => {
    const list = button.closest(".bonsai-pullmodels-list");
    let room = 0;
    for (let el = button.parentElement!; !el.classList.contains("bonsai-models-hub-shell"); el = el.parentElement!) {
      if (el === list && (side === "top" || side === "bottom")) break; // up and down the list scrolls
      room += px(el, `padding-${side}`);
      const { overflow, overflowX, overflowY } = getComputedStyle(el);
      if ([overflow, overflowX, overflowY].some((o) => o && o !== "visible") && room < reach) return [`${side}: ${el.className} leaves ${room}`];
      room += px(el, `margin-${side}`);
    }
    return [];
  });
}

/** How far a part's contents sit in from where they would be with no room made for the ring. */
const shift = (el: Element, side: Side) => px(el, `padding-${side}`) + px(el, `margin-${side}`);

let style: HTMLStyleElement;
beforeEach(() => {
  resetPullModelsBoxMemory();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat", "qwen3.5:4b"] }));
  style = document.createElement("style");
  style.textContent = buildModalPortalStylesheet();
  document.head.appendChild(style);
});
afterEach(() => {
  style.remove();
  document.body.innerHTML = "";
});

async function openBox(): Promise<HTMLElement> {
  const { container } = render(
    <OllamaModelsHubModal
      activeRoutingTag={null}
      modelPolicyTier="open_source_only"
      modelPolicyNonFossUnlocked={false}
      modelAllowHighVramFallbacks={false}
      onCommitOllamaModelsHub={vi.fn()}
      onReadModelPolicy={vi.fn()}
      onClose={vi.fn()}
      tryOrderHost={HOST}
    />
  );
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-place-num")).not.toBeNull());
  return container;
}

describe("the ring in the AI models list", () => {
  it.each<[string, string, Side[]]>([
    ["a tick box", TICK, ["top", "bottom"]],
    ["an installed model's star", STAR, ["top", "bottom"]],
    ["the red X, at the list's right edge", ".bonsai-pullmodels-delete-btn", ["top", "bottom", "right"]],
    ["a try-order arrow", ".bonsai-pullmodels-place-btn", ["top", "bottom"]],
  ])("on %s is whole, inside the row's own height", async (_what, sel, sides) => {
    const c = await openBox();
    const button = c.querySelector<HTMLElement>(sel)!;
    expect(cuts(button, sides)).toEqual([]);
    const row = button.closest(".bonsai-pullmodels-table-row--data")!;
    expect([px(c.querySelector(TICK)!, "min-height"), px(row, "padding-top"), px(row, "padding-bottom")]).toEqual([24, 5, 5]);
  });

  it("gets its room at the right edge without moving the Del column or narrowing the name", async () => {
    const c = await openBox();
    const at = (sel: string) => shift(c.querySelector(sel)!, "right");
    // The box's words always ended 4 in from Steam's own edge; the list and its shell add nothing.
    expect([at(".bonsai-pullmodels-list"), at(".bonsai-pullmodels-shell"), at(".bonsai-models-hub-body")]).toEqual([0, 0, 4]);
  });
});

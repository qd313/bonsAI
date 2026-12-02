/**
 * Title: The model list's column-header row hides the rows that scroll under it
 *
 * Purpose: Pins plan 109 lane PB2 (Deck block D2, 2026-12-02, workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json,
 * pictures -middle and -last). As the AI models list scrolled, the sticky "PULL MODEL / SIZE / GOOD FOR ..." row
 * showed the words underneath it (a section heading, a model name and its "Open weight" pill) faintly through
 * itself: its background was 96% opaque, so 4% of every row behind it came through. On the Deck's screen that was
 * about five colour steps, enough to read.
 *
 * How it works: draws the box as the plugin does (its stylesheet in the page, inside the plugin's scope) and asks
 * the browser for the header row's computed style: it must stay sticky, its background must be fully opaque and
 * Steam's own box colour (rgb(14, 20, 27), read off the Deck's pictures, the same colour the confirm boxes' pinned
 * lines use), and it must stack above every row, heading, pill and button in the list.
 *
 * Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
 */
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildPullModelsStylesheet } from "./gamepadAndPullModels";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";

/** Steam's own box colour behind the AI models box, read off the Deck's pictures. */
const STEAM_BOX_RGB = [14, 20, 27];

function rgba(value: string): number[] {
  const m = /rgba?\(([^)]+)\)/.exec(value);
  if (!m) return [];
  const parts = m[1].split(",").map((p) => Number(p.trim()));
  return parts.length === 3 ? [...parts, 1] : parts;
}

const zOf = (el: Element) => {
  const z = getComputedStyle(el).zIndex;
  return z === "" || z === "auto" ? 0 : Number(z);
};

let style: HTMLStyleElement;
beforeEach(() => {
  resetPullModelsBoxMemory();
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] }));
  style = document.createElement("style");
  style.textContent = buildPullModelsStylesheet();
  document.head.appendChild(style);
});
afterEach(() => {
  style.remove();
  document.body.innerHTML = "";
});

describe("the AI models list's column-header row", () => {
  it("is opaque in Steam's box colour and stacks above every row that scrolls under it", async () => {
    const view = render(
      <div className="bonsai-scope">
        <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded onMoveUpFromTop={() => true} modelPolicyTier="open_weight" tryOrderHost={undefined} />
      </div>
    );
    await waitFor(() => expect(view.container.querySelectorAll(".bonsai-pullmodels-table-row--data").length).toBeGreaterThanOrEqual(8));
    const list = view.container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
    const header = list.querySelector<HTMLElement>(".bonsai-pullmodels-table-row--head")!;
    const head = getComputedStyle(header);

    expect(head.position).toBe("sticky");
    const bg = rgba(head.backgroundColor);
    expect(bg, `header background ${head.backgroundColor}`).toEqual([...STEAM_BOX_RGB, 1]);

    const headerZ = zOf(header);
    expect(headerZ).toBeGreaterThanOrEqual(1);
    const under = Array.from(list.querySelectorAll<HTMLElement>("*")).filter((el) => !header.contains(el));
    expect(under.length).toBeGreaterThan(0);
    const above = under.filter((el) => zOf(el) >= headerZ).map((el) => el.className);
    expect(above, "rows, headings or pills that would draw over the header").toEqual([]);
  });
});

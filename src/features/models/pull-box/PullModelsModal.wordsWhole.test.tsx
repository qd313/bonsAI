/**
 * Title: The small words in the AI models list are whole on every Text size
 *
 * Purpose: Pins plan 111 lane LT, from the Deck's own picture at Text size Large
 * (workshop:screenshots/plan111-P111-TL-PC-LIST-END-up-large-p11c.png): the column name "PULL" lost the left part of
 * its P, because the word is wider than its column there and the cell cut off what stuck out. "Skipped: too big" stood
 * under the place arrows, 0.4 of a point off them, so the ring on an arrow (5 points all round) covered part of it.
 *
 * How it works: draws the AI models screen with the plugin's own popup stylesheet and works out from its rules where the
 * words, the columns and the edges around them stand. jsdom has no fonts, so the words' widths are written
 * down: read off the Deck's pictures and matched in Chrome.
 *
 * Does not: paint pixels; the Deck's look check does.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildModalPortalStylesheet } from "../../../styles/modalPortalStylesheet";
import { PULL_MODELS_ROW_GAP_PX, PULL_MODELS_TRACKS } from "./gamepadAndPullModels";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { TEXT_SCALE } from "../../../shared/text-size/chatTextSize";

const HOST = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
/** "PULL" in its bold capitals at Normal, as wide as the Deck draws it, without the space after each letter. */
const PULL_LETTERS_PX = 24.5;
/** "Skipped: too big" at Normal, read off the same pictures. */
const SKIPPED_WORDS_PX = 60.3;
/** How far the ring reaches outside an arrow (PullModelsModal.tickRing.test.tsx reads it off the drawn ring). */
const RING_PX = 5;
/** The space after each letter of PULL: the header's own 0.05em of its 10 px letters, and less at Large. */
function pullLetterSpace(css: string, scale: number): number {
  const m = /--head \.bonsai-pullmodels-col--pull \{[^}]*letter-spacing: min\(0\.05em, calc\(([\d.]+)px - ([\d.]+)px \* \(var\(--bonsai-text-scale, 1\) - 1\)\)\)/.exec(css);
  return m ? Math.min(0.5 * scale, Number(m[1]) - Number(m[2]) * (scale - 1)) : 0.5 * scale;
}

const q = (el: ParentNode, sel: string) => el.querySelector<HTMLElement>(sel)!;
const px = (el: Element, prop: string) => parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0;

let style: HTMLStyleElement;
beforeEach(() => {
  resetPullModelsBoxMemory();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, models: ["gemma4:e2b-it-qat", "qwen2.5:32b"] }));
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
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-place-skipped")).not.toBeNull());
  return container;
}

describe("the small words in the AI models list", () => {
  it.each(Object.entries(TEXT_SCALE))("%s text: the column name PULL is whole, clear of the list's edge and of MODEL", async (_size, scale) => {
    const c = await openBox();
    const head = q(c, ".bonsai-pullmodels-table-row--head");
    const cell = q(head, ".bonsai-pullmodels-col--pull");
    expect(cell.textContent).toBe("Pull");
    expect(getComputedStyle(cell).justifyContent).toBe("center");
    // Centred in its column, a wider word sticks out the same on both sides.
    const space = pullLetterSpace(style.textContent!, scale);
    if (scale <= 1) expect(space, "the other three sizes keep the header's spacing").toBeCloseTo(0.5 * scale, 6);
    const out = (PULL_LETTERS_PX * scale + 4 * space - PULL_MODELS_TRACKS.pull) / 2;
    if (out > 0) expect(getComputedStyle(cell).overflow, `the cell cuts ${out.toFixed(1)} off each side`).toBe("visible");
    expect(out).toBeLessThan(px(head, "padding-left") - 1);
    expect(PULL_MODELS_ROW_GAP_PX - out + space, "the gap before MODEL").toBeGreaterThan(2.5);
    // The columns are where they were: the name starts after 26 and the gap.
    expect([PULL_MODELS_TRACKS.pull, PULL_MODELS_ROW_GAP_PX]).toEqual([26, 4]);
  });

  it.each(Object.entries(TEXT_SCALE))("%s text: Skipped: too big stands clear of the ring on either arrow, and of every word in its row", async (_size, scale) => {
    const c = await openBox();
    const words = q(c, ".bonsai-pullmodels-place-skipped");
    const cell = words.closest<HTMLElement>(".bonsai-pullmodels-col--try")!;
    const row = words.closest<HTMLElement>(".bonsai-pullmodels-table-row--data")!;
    expect(words.textContent).toBe("Skipped: too big");
    const [up, down] = Array.from(cell.querySelectorAll<HTMLElement>("button"));

    // Across, from the cell's left edge: the number, a gap, up, a gap, down.
    const gap = px(cell, "gap");
    const upLeft = px(q(cell, ".bonsai-pullmodels-place-num"), "width") + gap;
    expect(upLeft + px(up, "width") + gap).toBeGreaterThan(upLeft); // down is further right, so up's ring is the near one
    expect(down).toBeDefined();
    const right = /^calc\(100% - ([\d.]+)px\)$/.exec(getComputedStyle(words).right);
    expect(right, "the words end at a place of their own, left of the arrows").not.toBeNull();
    const wordsRight = Number(right![1]);
    expect(wordsRight).toBeLessThanOrEqual(upLeft - RING_PX);
    // They run left under the Deck fit stars and stop short of Good for.
    const wordsLeft = wordsRight - SKIPPED_WORDS_PX * scale;
    expect(wordsLeft).toBeGreaterThan(-PULL_MODELS_ROW_GAP_PX - PULL_MODELS_TRACKS.fit);

    // Down, from the cell's top: the words are out of the row's count, so it is as tall as its neighbours.
    expect([getComputedStyle(cell).position, getComputedStyle(words).position]).toEqual(["relative", "absolute"]);
    expect([px(cell, "margin-top"), px(cell, "margin-bottom")]).toEqual([0, 0]);
    const cellPx = px(up, "min-height");
    const wordsBottom = cellPx - px(words, "bottom");
    expect(wordsBottom).toBeLessThanOrEqual(cellPx + px(row, "padding-bottom") - 1);
    // The number (11 at Normal, capitals 0.7 of it) is centred in the cell; the stars beside it are smaller.
    expect(wordsBottom - Number(getComputedStyle(words).lineHeight) * 8 * scale).toBeGreaterThan(cellPx / 2 + (0.7 * 11 * scale) / 2 + 1);
  });
});

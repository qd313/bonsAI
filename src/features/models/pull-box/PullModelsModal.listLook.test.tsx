/**
 * Title: How the AI models list looks: header row, ring, small words and the Suggested row
 *
 * Purpose: Draw the AI models box with the plugin's own popup stylesheet and check what the browser says about it,
 * in four parts. The column-header row is sticky and fully opaque, so rows scrolled under it do not show through.
 * The D-pad ring is whole on all four sides of a control. The small words are whole on every Text size. The
 * "Suggested" row follows the "Open source only" switch. Each block below says what it pins.
 *
 * Used for: the AI models box's stylesheet (pullModelsStylesheet.ts, modalPortalStylesheet.ts) and PullModelsModal.tsx.
 *
 * Solves: words showing through the header row, a ring with a side cut off, a word cut by its column, and a
 * suggestion the same box then draws dimmed.
 *
 * Does not: paint pixels (jsdom draws nothing; the Deck's look check does).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";
import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { PULL_MODELS_ROW_GAP_PX, PULL_MODELS_TRACKS, buildPullModelsStylesheet } from "./pullModelsStylesheet";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import { buildModalPortalStylesheet } from "../../../styles/modalPortalStylesheet";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { openModelWords } from "../../../test-harness/openModelWords";
import { putSteamRingOn } from "../../../test-harness/steamRing";
import { TEXT_SCALE } from "../../../shared/text-size/chatTextSize";
import { PULL_MODEL_CATALOG } from "../pullModelCatalog";
import { type ModelPolicyTierId } from "../modelPolicy";

configure({ asyncUtilTimeout: 10000 });

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
});

// Title: The model list's column-header row hides the rows that scroll under it
//
// Purpose: Pins plan 109 lane PB2 (Deck block D2, 2026-12-02, workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json,
// pictures -middle and -last). As the AI models list scrolled, the sticky "PULL MODEL / SIZE / GOOD FOR ..." row
// showed the words underneath it (a section heading, a model name and its "Open weight" pill) faintly through
// itself: its background was 96% opaque, so 4% of every row behind it came through. On the Deck's screen that was
// about five colour steps, enough to read.
//
// How it works: draws the box as the plugin does (its stylesheet in the page, inside the plugin's scope) and asks
// the browser for the header row's computed style: it must stay sticky, its background must be fully opaque and
// Steam's own box colour (rgb(14, 20, 27), read off the Deck's pictures, the same colour the confirm boxes' pinned
// lines use), and it must stack above every row, heading, pill and button in the list.
//
// Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
{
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
  describe("the AI models list's column-header row", () => {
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
}

// Title: The ring on a control in the AI models box is whole on all four sides
//
// Purpose: Pins plan 111 lane TK. The ring is drawn outside a button, and parts of the box cut off what sticks out of
// them (Deck 2026-12-15, workshop:screenshots/plan111-D2-A-press5.png and -words-open.png): a row's cells, as tall as
// their buttons, took the top and bottom lines off a tick box and nearly the whole ring off the red X and the arrows, and the box's own
// left edge took the left side off every control that starts a line ("chat", "Fits this Deck", "Type a name").
//
// How it works: draws the AI models screen with the plugin's own popup stylesheet, puts Steam's ring marker on a button
// and reads how far the drawn ring reaches. Then, going out from the button, every part that cuts off what sticks out
// of it must leave the ring that much room on the sides where the button is right at the part's edge. The parts may
// only take room they give back (a margin as wide as the padding), so no row, column or name moves.
//
// Does not: paint pixels (jsdom draws nothing); the Deck's look check does.
{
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

  describe("the ring at the box's left and top edges", () => {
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

    it("is whole on every control that starts a line, and on the tools' line, with nothing moved", async () => {
      const c = await openBox();
      openModelWords({ container: c });
      const word = c.querySelector<HTMLElement>(".bonsai-pullmodels-word")!;
      const typeAName = c.querySelector<HTMLElement>(".bonsai-pullmodels-custom-tag-chip")!;
      const [fits] = Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-switch"));
      expect([word.textContent, fits.textContent]).toEqual(["chat", "Fits this Deck"]);
      expect(cuts(word, ["left"])).toEqual([]);
      expect(cuts(typeAName, ["left"])).toEqual([]);
      expect(cuts(fits, ["left", "top"])).toEqual([]);
      const shell = c.querySelector(".bonsai-pullmodels-shell")!;
      const body = c.querySelector(".bonsai-models-hub-body")!;
      expect([shift(shell, "left"), shift(body, "left")]).toEqual([0, 0]);
      // The tools' line stays 2 above where Steam's gap under the title ends.
      expect(shift(shell, "top") + shift(body, "top")).toBe(-2);
    });
  });
}

// Title: The small words in the AI models list are whole on every Text size
//
// Purpose: Pins plan 111 lane LT, from the Deck's own picture at Text size Large
// (workshop:screenshots/plan111-P111-TL-PC-LIST-END-up-large-p11c.png): the column name "PULL" lost the left part of
// its P, because the word is wider than its column there and the cell cut off what stuck out. "Skipped: too big" stood
// under the place arrows, 0.4 of a point off them, so the ring on an arrow (5 points all round) covered part of it.
//
// How it works: draws the AI models screen with the plugin's own popup stylesheet and works out from its rules where the
// words, the columns and the edges around them stand. jsdom has no fonts, so the words' widths are written
// down: read off the Deck's pictures and matched in Chrome.
//
// Does not: paint pixels; the Deck's look check does.
{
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
}

// Title: The AI models box suggests only models the "Open source only" switch allows
//
// Purpose: On a Deck with no AI model the one "Suggested" model was qwen2.5vl:3b, which the same box marks "Research
// only" and draws dimmed while "Open source only" is on, the default (found while drawing mock-up board 11, plan 111).
// Pins what is drawn: with the switch on, no suggested model has a dimmed row; with it off, the suggestion is what it
// was; with nothing left to suggest, the word "Suggested" is not drawn.
//
// Does not: pin which open-source model is suggested; pullModelRecommendations.ts scores them.
{
  const box = (tier: ModelPolicyTierId) => (
    <PullModelsModal activeRoutingTag={null} onCancel={vi.fn()} onPullAccepted={vi.fn()} embedded modelPolicyTier={tier} />
  );

  async function openWords(tier: ModelPolicyTierId, installed: string[]) {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: installed }));
    const view = render(box(tier));
    await waitFor(() => expect(view.container.querySelector('.bonsai-pullmodels-list[aria-busy="false"]')).not.toBeNull());
    openModelWords(view);
    return view;
  }

  const heading = (c: HTMLElement) => c.querySelector(".bonsai-pullmodels-find-suggested");
  const suggested = (c: HTMLElement) =>
    Array.from(c.querySelectorAll('.bonsai-pullmodels-find [aria-label^="Queue "]')).map((b) => b.textContent!);
  const rowOf = (c: HTMLElement, tag: string) =>
    Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data")).find(
      (r) => r.querySelector(".bonsai-pullmodels-tag-name-text")!.textContent!.replace(/\s*!$/, "") === tag
    )!;

  describe("the Suggested models and the Open source only switch", () => {
    beforeEach(() => {
      resetPullModelsBoxMemory();
      resetFakeDeckyRpc();
    });
    afterEach(() => {
      vi.restoreAllMocks();
      document.body.innerHTML = "";
    });

    it("on a Deck with no AI model, with Open source only on, suggests a model whose own row is not dimmed", async () => {
      const { container: c } = await openWords("open_source_only", []);
      expect(heading(c)).not.toBeNull();
      expect(suggested(c).length).toBeGreaterThan(0);
      for (const tag of suggested(c)) {
        expect(rowOf(c, tag).className, `${tag} is suggested and dimmed`).not.toContain("bonsai-pullmodels-table-row--dim");
        expect(rowOf(c, tag).textContent).not.toContain("Research only");
      }
    });

    it("with the switch off, suggests what it did before, and follows the switch while the box is open", async () => {
      const view = await openWords("open_weight", []);
      expect(suggested(view.container)).toEqual(["qwen2.5vl:3b"]);
      view.rerender(box("open_source_only"));
      expect(suggested(view.container)).not.toContain("qwen2.5vl:3b");
      expect(suggested(view.container).length).toBeGreaterThan(0);
    });

    it("draws no Suggested heading when the switch leaves nothing to suggest", async () => {
      // Every open-source model that could fill the gaps, made not open source for this one test.
      const foss = PULL_MODEL_CATALOG.filter((e) => e.licenseClass === "foss");
      foss.forEach((e) => ((e as { licenseClass: string }).licenseClass = "open_weight"));
      try {
        const { container: c } = await openWords("open_source_only", []);
        expect(suggested(c)).toEqual([]);
        expect(heading(c)).toBeNull();
      } finally {
        foss.forEach((e) => ((e as { licenseClass: string }).licenseClass = "foss"));
      }
    });
  });
}

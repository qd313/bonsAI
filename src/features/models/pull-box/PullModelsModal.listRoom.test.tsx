/**
 * Title: On the Deck's own screen the AI models list shows five models, four at every step of a walk
 *
 * Purpose: Pins the maintainer's bar for the AI models box (plan 111 lane MR): at least five model rows whole in view with
 * the list at its top and at least four at every step, with the AI on the Deck and with the AI on a PC, on every Text
 * size, the ringed row always whole and never under the column names. Before it the Deck showed one row, and none with
 * the AI on a PC (2026-12-14, workshop:test-evidence/plan111-P111-M5-MODELS-ROWS.json). With the words opened, or "Type
 * a name" open, every ringed row is still whole (plan 109 lane PB, whose test this file was).
 *
 * How it models the Deck: the real box (hub, Browse, a try-order host) is drawn with the plugin's real stylesheet, and
 * the heights are added up from what the styles give the parts that are really drawn, so a part that comes back above
 * the list, a line that grows with the Text size or a wider gap takes its room away from the list here as on the Deck.
 * Only Steam's own numbers are written down: the page is 534 tall, and what surrounds the dialog's words takes 270.
 * The list is then laid out in those heights and walked under steamRing (Steam's transfer moves the ring, a bare focus()
 * across parts does not) with Steam's scroll into view after every press (the sticky column names count as free space).
 *
 * Does not: measure fonts (jsdom has none). How wide the words beside "Try order for" run is worked out from the Deck's
 * own picture; the Deck check decides.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ propsByEl: new WeakMap<Element, Record<string, unknown>>() }));
vi.mock("@decky/ui", async () => (await import("../../../test-harness/modelsBoxDpad")).dpadDeckyUi(hoisted.propsByEl));

import { OllamaModelsHubModal } from "../OllamaModelsHubModal";
import type { TryOrderHost } from "../useTryOrderPlaces";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildPullModelsStylesheet } from "./pullModelsStylesheet";
import { resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { DialogStandIn, pressDpad, sameContainerFocusFollows } from "../../../test-harness/modelsBoxDpad";
import { foldButton, openModelWords } from "../../../test-harness/openModelWords";
import { makeFontSizeReader } from "../../../test-harness/settledFontSize";
import { putSteamRingOn, steamRingHolder } from "../../../test-harness/steamRing";
import { TEXT_SCALE } from "../../../shared/text-size/chatTextSize";

const PAGE_PX = 534;
/** Steam's bars, the dialog's padding, title, gaps and footer, and 8 of slack (pullModelsBoxRoom.ts). */
const OUTSIDE_THE_WORDS_PX = 270;
const DECK: TryOrderHost = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
const PC: TryOrderHost = { ...DECK, ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20" };
/** Two of the three are too big for Ask (by size), so their places carry "Skipped: too big". */
const PC_MODELS = ["gemma4:e2b-it-qat", "qwen2.5:32b", "qwen3.5:4b", "qwen3.6:27b", "llava:7b", "qwen3:4b", "bge-m3:latest"];
const css = buildPullModelsStylesheet();

const q = (el: ParentNode, sel: string) => el.querySelector<HTMLElement>(sel)!;
const px = (el: Element, prop: string) => parseFloat(getComputedStyle(el).getPropertyValue(prop)) || 0;

/** A line's height in px from its line-height rule ("13px", "1.3", "max(1.15em, a part only Large has)") and its letters' size. */
function linePx(el: Element, scale: number): number {
  const font = makeFontSizeReader(css, scale)(el);
  const raw = getComputedStyle(el).lineHeight || /line-height: (max\(.*\));/.exec(css.slice(css.indexOf(`.${el.classList[el.classList.length - 1]} {`)))![1];
  const max = /^max\(([\d.]+)em, calc\(([\d.]+)px \* \(var\(--bonsai-text-scale, 1\) - 1\) \/ ([\d.]+)\)\)$/.exec(raw);
  if (max) return Math.max(Number(max[1]) * font, (Number(max[2]) * (scale - 1)) / Number(max[3]));
  if (raw.endsWith("px")) return parseFloat(raw);
  return Number(raw) * font;
}

/** How tall one drawn line of the box is: the height its rule gives it. No rule: the line could be any height. */
function fixedLine(el: Element): number {
  const h = px(el, "height") || px(el, "min-height");
  expect(h, `the line .${el.className.split(" ").pop()} has no height of its own`).toBeGreaterThan(0);
  return h;
}

/** The words beside "Try order for", wrapped in the room they have: lines x line height. Widths off the Deck's picture. */
function noteHeight(row: Element, scale: number): number {
  const el = row.querySelector(".bonsai-pullmodels-tryorder-saved, .bonsai-pullmodels-tryorder-note")!;
  const CHAR = 0.467; // of the letters' size
  const starter = row.querySelector(".bonsai-pullmodels-starter-set-chip");
  // The label and the three buttons take 234, 157 of it letters; the starter set button alone 121, 97 of it letters.
  const room = starter ? 604 - (121 + 97 * (scale - 1)) : 604 - (234 + 157 * (scale - 1));
  const font = makeFontSizeReader(css, scale)(el);
  let lines = 1;
  let used = 0;
  for (const word of el.textContent!.trim().split(/\s+/)) {
    const w = (word.length + 1) * CHAR * font;
    if (used + w > room && used > 0) {
      lines += 1;
      used = 0;
    }
    used += w;
  }
  return lines * linePx(el, scale);
}

/** The list's window on the Deck's own screen, from the parts drawn above it; `extra` is an opened strip's second part. */
function listWindow(c: HTMLElement, scale: number, extra = 0): number {
  const body = q(c, ".bonsai-models-hub-body");
  const cap = /min\(calc\(100vh - (\d+)px\), (\d+)px\)/.exec(body.getAttribute("style")!)!;
  const bodyPx = Math.min(PAGE_PX - Number(cap[1]), Number(cap[2]));
  // The dialog may not grow: what the body takes of it is its height less what it is lifted into the title's gap.
  expect(bodyPx + px(body, "margin-top")).toBeLessThanOrEqual(PAGE_PX - OUTSIDE_THE_WORDS_PX);
  const shell = q(c, ".bonsai-pullmodels-shell");
  expect(Array.from(shell.children).filter((e) => e.tagName !== "STYLE")).toHaveLength(1); // the count is beside the title
  const main = q(c, ".bonsai-pullmodels-main");
  const [strip, tryOrder, list] = Array.from(main.children);
  expect(main.children).toHaveLength(3);
  expect(list.className).toContain("bonsai-pullmodels-list");
  expect(strip.children).toHaveLength(extra ? 2 : 1);
  expect(tryOrder.children).toHaveLength(1);
  const stripPx = fixedLine(strip.children[0]) + (extra ? px(strip, "gap") + extra : 0);
  const tryPx = Math.max(fixedLine(tryOrder.children[0]), noteHeight(tryOrder.children[0], scale));
  return bodyPx - px(shell, "padding-top") - stripPx - tryPx - 2 * px(main, "gap");
}

/** The column names, the tallest a model row can be and a heading, from the drawn cells' own rules. */
function heights(c: HTMLElement, scale: number) {
  const frame = (el: Element) => px(el, "padding-top") + px(el, "padding-bottom") + 1; // and the line under it
  const head = q(c, ".bonsai-pullmodels-table-row--head");
  const row = q(c, ".bonsai-pullmodels-table-row--data");
  const cell = (sel: string) => q(c, `.bonsai-pullmodels-table-row--data ${sel}`);
  const modes = cell(".bonsai-pullmodels-col--modes");
  const tallest = [
    px(cell(".bonsai-pullmodels-slot"), "min-height"),
    2 * linePx(modes, scale) + px(modes, "margin-top") + px(modes, "margin-bottom"),
    2 * linePx(cell(".bonsai-pullmodels-chip--licence-name"), scale) + 4,
  ];
  const skipped = c.querySelector(".bonsai-pullmodels-place-skipped");
  if (skipped && getComputedStyle(skipped).position !== "absolute") {
    const tryCell = skipped.closest(".bonsai-pullmodels-col--try")!;
    tallest.push(22 + linePx(skipped, scale) + px(tryCell, "margin-top") + px(tryCell, "margin-bottom"));
  }
  for (const under of Array.from(c.querySelectorAll(".bonsai-pullmodels-star-why"))) {
    tallest.push(linePx(under.parentElement!.querySelector(".bonsai-pullmodels-tag-name-text")!, scale) + linePx(under, scale));
  }
  const title = c.querySelector(".bonsai-pullmodels-group-title"); // none when every model drawn is under the first heading
  return {
    names: linePx(head.children[1], scale) + frame(head),
    row: Math.max(...tallest) + frame(row),
    title: title ? linePx(title, scale) + px(title, "margin-top") + px(title, "margin-bottom") : 0,
  };
}

const rect = (top: number, h: number, left = 0, width = 0) =>
  ({ top, bottom: top + h, left, right: left + width, width, height: h, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
const LIST_TOP = 209;

/** Lays the list out in a window `windowPx` tall; Steam's scroll into view comes back with the count of whole rows. */
function layOut(list: HTMLElement, windowPx: number, h: { names: number; row: number; title: number }) {
  const header = q(list, ".bonsai-pullmodels-table-row--head");
  const rows = Array.from(list.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data"));
  const parts = Array.from(
    list.querySelectorAll<HTMLElement>(".bonsai-pullmodels-group-title, .bonsai-pullmodels-table-row--data, .bonsai-pullmodels-tryorder-end, .bonsai-pullmodels-more-note, .bonsai-pullmodels-legend")
  );
  let y = h.names;
  let scroll = 0;
  for (const el of parts) {
    const at = y;
    const tall = rows.includes(el) ? h.row : el.matches(".bonsai-pullmodels-group-title") ? h.title : 30;
    el.getBoundingClientRect = () => rect(LIST_TOP + at - scroll, tall);
    for (const b of Array.from(el.querySelectorAll<HTMLElement>("button"))) b.getBoundingClientRect = () => rect(LIST_TOP + at - scroll + (tall - 24) / 2, 24);
    y += tall;
  }
  const max = Math.max(0, y - windowPx);
  Object.defineProperty(list, "scrollHeight", { value: y, configurable: true });
  Object.defineProperty(list, "scrollTop", { configurable: true, get: () => scroll, set: (v: number) => (scroll = Math.max(0, Math.min(max, v))) });
  list.getBoundingClientRect = () => rect(LIST_TOP, windowPx);
  header.getBoundingClientRect = () => rect(LIST_TOP, h.names);
  const bottom = LIST_TOP + windowPx;
  const isWhole = (r: HTMLElement) => {
    const b = r.getBoundingClientRect();
    return b.top >= LIST_TOP + h.names - 0.01 && b.bottom <= bottom + 0.01;
  };
  return {
    rows,
    isWhole,
    whole: () => rows.filter(isWhole).length,
    steamNearest: (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      if (r.bottom <= LIST_TOP) list.scrollTop = scroll - (LIST_TOP - r.top);
      else if (r.bottom > bottom) list.scrollTop = scroll + (r.bottom - bottom);
    },
  };
}

/**
 * The try-order button and the first model row are in two containers, and the box moves between them by a plain focus():
 * the one such hop the Deck is known to follow, both ways (2026-12-14, the walks in plan111-P111-M5-MODELS-ROWS.json).
 */
function tryOrderAndListFollow(e: FocusEvent) {
  const side = (el: Element | null) => el?.closest(".bonsai-pullmodels-tryorder, .bonsai-pullmodels-list")?.classList[0] ?? "";
  const target = e.target as HTMLElement;
  const from = side(steamRingHolder());
  if (from && side(target) && side(target) !== from) putSteamRingOn(target);
}

const originalScroll = Element.prototype.scrollIntoView;
let style: HTMLStyleElement;
beforeEach(() => {
  resetPullModelsBoxMemory();
  resetFakeDeckyRpc();
  setRpcHandler("load_settings", () => defaultSettingsFixture());
  setRpcHandler("test_ollama_connection", (target) =>
    String(target).startsWith(PC.ollamaIp)
      ? { reachable: true, models: PC_MODELS, model_sizes: Object.fromEntries(PC_MODELS.map((m) => [m, 5e9])) }
      : { reachable: true, models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] }
  );
  style = document.createElement("style");
  style.textContent = css;
  document.head.appendChild(style);
  Element.prototype.scrollIntoView = function () {};
  document.addEventListener("focusin", sameContainerFocusFollows);
  document.addEventListener("focusin", tryOrderAndListFollow);
});
afterEach(() => {
  document.removeEventListener("focusin", sameContainerFocusFollows);
  document.removeEventListener("focusin", tryOrderAndListFollow);
  Element.prototype.scrollIntoView = originalScroll;
  style.remove();
  document.body.innerHTML = "";
});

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

async function openBox(host: TryOrderHost): Promise<HTMLElement> {
  const container = drawHub(host);
  await waitFor(() => expect(container.querySelector(".bonsai-pullmodels-place-num")).not.toBeNull());
  return container;
}

const press = (dir: "Up" | "Down" | "Left" | "Right") => pressDpad(hoisted.propsByEl, dir);
const PLACES: Array<[string, TryOrderHost]> = [
  ["on the Deck", DECK],
  ["on a PC", PC],
];
const CASES = PLACES.flatMap(([where, host]) => Object.entries(TEXT_SCALE).map(([size, scale]) => [where, size, host, scale] as const));

describe("the AI models box on the Deck's own screen", () => {
  it.each(Object.entries(TEXT_SCALE))("%s text, this Deck's AI silent: Try again and its words leave the list its five rows", async (_size, scale) => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: false, error: "no" }));
    const c = drawHub(DECK);
    await waitFor(() => expect(q(c, ".bonsai-pullmodels-tryorder").textContent).toContain("Try again"));
    const h = heights(c, scale);
    expect(listWindow(c, scale)).toBeGreaterThanOrEqual(h.names + 5 * h.row);
  });

  it.each(CASES)("AI %s, %s text: the list has room for its column names and five rows", async (_where, _size, host, scale) => {
    const c = await openBox(host);
    const h = heights(c, scale);
    const room = listWindow(c, scale);
    expect(room, `list ${room.toFixed(1)}, names ${h.names.toFixed(1)}, row ${h.row.toFixed(1)}`).toBeGreaterThanOrEqual(h.names + 5 * h.row);
    // Both headings can be in the window at once ("Other installed", then "On the PC"): still four rows.
    expect(room - h.names - 2 * h.title).toBeGreaterThanOrEqual(4 * h.row);
  });

  it.each(CASES)("AI %s, %s text: five whole rows at the top, four at every step of the whole list, Down and Up", async (_where, _size, host, scale) => {
    const c = await openBox(host);
    const list = q(c, ".bonsai-pullmodels-list");
    const box = layOut(list, listWindow(c, scale), heights(c, scale));
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) box.steamNearest(this as HTMLElement);
    };
    // The line of tools and the try-order line, where the Deck draws them.
    [".bonsai-pullmodels-strip", ".bonsai-pullmodels-tryorder"].forEach((sel, line) =>
      Array.from(q(c, sel).querySelectorAll<HTMLElement>("button")).forEach((b, i) => {
        b.getBoundingClientRect = () => rect(153 + line * 28, 24, 60 + i * 130, 120);
      })
    );
    expect(box.whole()).toBeGreaterThanOrEqual(5);

    const name = () => steamRingHolder()!.getAttribute("aria-label") ?? steamRingHolder()!.textContent!;
    const look = (way: string) => {
      const row = steamRingHolder()!.closest<HTMLElement>(".bonsai-pullmodels-table-row--data");
      if (row) expect(box.isWhole(row), `${way}: the ringed row is cut at ${name()}`).toBe(true);
      expect(box.whole(), `${way}: whole rows at ${name()}`).toBeGreaterThanOrEqual(4);
    };
    const walk = (dir: "Up" | "Down", until: Element) => {
      const seen: Element[] = [steamRingHolder()!];
      while (steamRingHolder() !== until) {
        expect(press(dir), `${dir} from ${name()}`).toBe(true);
        expect(seen, `${name()} visited twice going ${dir}`).not.toContain(steamRingHolder());
        seen.push(steamRingHolder()!);
        look(dir);
      }
      return seen;
    };

    const advanced = q(c, ".bonsai-models-hub-advanced-link");
    putSteamRingOn(advanced);
    press("Down");
    const tools = [name()];
    while (press("Right") && !tools.includes(name())) tools.push(name());
    expect(tools).toEqual([
      "Fits this Deck: leave out models that are slow or too big for a Deck",
      "Open source only: dim models whose licence is not open source",
      "Pick a word or type a name \u25be",
    ]);
    press("Left");
    press("Left");
    const last = box.rows[box.rows.length - 1].querySelector<HTMLElement>("button")!;
    const down = walk("Down", last);
    expect(down.length).toBe(2 + box.rows.length); // a switch, the try-order button, every row once
    press("Down");
    expect(name()).toBe("Done");
    putSteamRingOn(last);
    const up = walk("Up", advanced);
    expect(up.length).toBe(box.rows.length + 3); // every row, the try-order button, a switch, Advanced
    expect(up[box.rows.length].getAttribute("aria-label")).toBe("Try order for text questions");
    expect(list.scrollTop).toBe(0);
  });

  it.each(Object.entries(TEXT_SCALE))("%s text, AI on a PC: rows with a reason under the name are no taller, and each is whole when ringed, Down and Up", async (_size, scale) => {
    const onDeck = ["gemma4:e2b-it-qat", "qwen3.5:0.8b", "qwen2.5:1.5b", "llava-phi3:latest", "my-own-model:7b"];
    setRpcHandler("test_ollama_connection", (target) => ({ reachable: true, models: String(target).startsWith(PC.ollamaIp) ? ["gemma4:e2b-it-qat"] : onDeck }));
    const c = await openBox(PC);
    await waitFor(() => expect(c.querySelectorAll(".bonsai-pullmodels-star-why")).toHaveLength(4));
    const list = q(c, ".bonsai-pullmodels-list");
    const h = heights(c, scale);
    // The name and the reason together are no taller than the row's 24-point buttons.
    for (const two of Array.from(c.querySelectorAll(".bonsai-pullmodels-name-two"))) {
      expect(linePx(q(two, ".bonsai-pullmodels-tag-name-text"), scale) + linePx(q(two, ".bonsai-pullmodels-star-why"), scale)).toBeLessThanOrEqual(24);
    }
    const box = layOut(list, listWindow(c, scale), h);
    Element.prototype.scrollIntoView = function (this: Element) {
      if (list.contains(this)) box.steamNearest(this as HTMLElement);
    };
    const stop = (row: HTMLElement) => row.querySelector<HTMLElement>("button")!;
    putSteamRingOn(stop(box.rows[0]));
    for (const [dir, rows] of [["Down", box.rows], ["Up", [...box.rows].reverse()]] as const) {
      rows.forEach((row, i) => {
        if (i) press(dir);
        expect(steamRingHolder(), `${dir} to ${row.textContent}`).toBe(stop(row));
        expect(box.isWhole(row), `${dir}: ${row.textContent} is cut`).toBe(true);
      });
    }
  });

  it.each(Object.entries(TEXT_SCALE))("%s text: how far apart the two lines of a model's Good for stand, with the row as tall as ever", async (size, scale) => {
    const c = await openBox(PC);
    const cells = Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-table-row--data .bonsai-pullmodels-col--modes"));
    expect(c.querySelector(".bonsai-pullmodels-table-row--pc .bonsai-pullmodels-col--modes")).not.toBeNull();
    for (const cell of cells) {
      // 13 at Large (it was 12); the other three as they were, 1.15 of the letters.
      expect(linePx(cell, scale)).toBeCloseTo(size === "large" ? 13 : 1.15 * 9.5 * scale, 6);
      // Two lines stay inside the row's own frame, so they never reach the next row's words.
      const row = cell.closest(".bonsai-pullmodels-table-row--data")!;
      expect(-px(cell, "margin-top")).toBe(-px(cell, "margin-bottom"));
      expect(-px(cell, "margin-top")).toBeLessThan(px(row, "padding-top"));
      // No taller than the row's 24-point buttons, so the row stays 34.7 as the Deck draws it.
      expect(2 * linePx(cell, scale) + px(cell, "margin-top") + px(cell, "margin-bottom")).toBeLessThanOrEqual(24);
    }
  });

  // The last row of each list: a curated model, one under "Other installed" (with a place, and a note-search one without), a PC's.
  it.each([
    ["a model to pull", "llava-phi3", DECK, ["gemma4:e2b-it-qat"]],
    ["an installed model", "llava-phi3", DECK, ["gemma4:e2b-it-qat", "llava-phi3"]],
    ["another installed model", "my-own-model:7b", DECK, ["gemma4:e2b-it-qat", "my-own-model:7b"]],
    ["a note-search model", "nomic-embed-text:latest", DECK, ["gemma4:e2b-it-qat", "nomic-embed-text:latest"]],
    ["a model on the PC", "qwen3.6:27b", PC, ["gemma4:e2b-it-qat"]],
  ] as const)("last row is %s: Down to Done from any stop of it shows the lines under it, Up shows the row whole", async (_what, last, host, onDeck) => {
    setRpcHandler("test_ollama_connection", (target) => ({ reachable: true, models: String(target).startsWith(PC.ollamaIp) ? PC_MODELS : [...onDeck] }));
    const c = await openBox(host);
    const list = q(c, ".bonsai-pullmodels-list");
    const windowPx = listWindow(c, 1);
    const box = layOut(list, windowPx, heights(c, 1));
    const row = box.rows[box.rows.length - 1];
    expect(row.textContent).toContain(last);
    const lines = Array.from(list.querySelectorAll<HTMLElement>(".bonsai-pullmodels-tryorder-end, .bonsai-pullmodels-more-note, .bonsai-pullmodels-legend"));
    expect(lines.map((l) => l.textContent).join(" ")).toMatch(/bigger models? (is|are) off: turn off Fits this Deck/);
    for (const stop of Array.from(row.querySelectorAll<HTMLElement>("button"))) {
      const at = stop.getAttribute("aria-label")!;
      putSteamRingOn(stop);
      expect(box.isWhole(row), `${at}: the row`).toBe(true);
      press("Down");
      expect(steamRingHolder()!.textContent, at).toBe("Done");
      for (const l of lines) expect(l.getBoundingClientRect().bottom, `${at}: "${l.textContent}" is under the list's edge`).toBeLessThanOrEqual(LIST_TOP + windowPx);
      putSteamRingOn(stop); // Up from Done, Steam's own move
      expect(box.isWhole(row), `${at}: the row after Up`).toBe(true);
    }
    const before = list.scrollTop;
    putSteamRingOn(q(c, ".bonsai-pullmodels-tryorder button")); // out of the top of the list, as from a list of one model
    expect(list.scrollTop).toBe(before);
  });

  it.each(PLACES)("AI %s: with the words open, and with the typed-name field open too, every ringed row is still whole", async (_where, host) => {
    for (const typing of [false, true]) {
      const c = await openBox(host);
      openModelWords({ container: c });
      if (typing) fireEvent.click(q(c, '[aria-label="Type a model name by hand"]'));
      const find = q(c, ".bonsai-pullmodels-find");
      // The label (20 as Steam spaces it), one line of words, then "Type a name" or its open field.
      expect(Boolean(c.querySelector(".bonsai-pullmodels-custom-tag-row"))).toBe(typing);
      const field = typing ? Number(/custom-tag-row input \{\s*height: (\d+)px/.exec(css)![1]) : 24;
      const extra = px(find, "padding-top") + 20 + px(q(find, ".bonsai-pullmodels-word"), "height") + field + 2 * px(find, "gap");
      const list = q(c, ".bonsai-pullmodels-list");
      const box = layOut(list, listWindow(c, 1, extra), heights(c, 1));
      Element.prototype.scrollIntoView = function (this: Element) {
        if (list.contains(this)) box.steamNearest(this as HTMLElement);
      };
      putSteamRingOn(box.rows[0].querySelector<HTMLElement>("button"));
      for (const row of box.rows) {
        expect(row.contains(steamRingHolder())).toBe(true);
        expect(box.isWhole(row), `${row.textContent} (typing: ${typing})`).toBe(true);
        press("Down");
      }
      expect(foldButton(c).getAttribute("aria-expanded")).toBe("true");
    }
  });
});

describe("no AI model on the Deck yet (board 11, tab 1, B)", () => {
  const STARTER = '[aria-label="Install the starter set"]';
  const noModel = (onDeck: string[], onPc: string[] = PC_MODELS) =>
    setRpcHandler("test_ollama_connection", (target) => ({ reachable: true, models: String(target).startsWith(PC.ollamaIp) ? onPc : onDeck }));
  async function openFresh(host: TryOrderHost, text: string) {
    const c = drawHub(host);
    await waitFor(() => expect(q(c, ".bonsai-pullmodels-tryorder").textContent).toContain(text));
    return c;
  }

  it.each(Object.entries(TEXT_SCALE))("%s text: two Downs from opening reach the starter set button, beside its words, and no model row is lost", async (_size, scale) => {
    noModel(["nomic-embed-text:latest"]); // the note-search model cannot chat: still no AI model
    const c = await openFresh(DECK, "No AI model is installed yet.");
    putSteamRingOn(q(c, ".bonsai-models-hub-advanced-link"));
    press("Down");
    expect(steamRingHolder()!.textContent).toBe("Fits this Deck");
    press("Down");
    expect(steamRingHolder()!.textContent).toBe("Install the starter set");
    expect(foldButton(c).getAttribute("aria-expanded")).toBe("false");
    const row = q(c, ".bonsai-pullmodels-tryorder-row");
    expect(Array.from(row.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Install the starter set"]);
    expect(row.textContent).toBe(
      "Install the starter set" + "No AI model is installed yet. This downloads one that can chat, read screenshots and plan."
    );
    expect(noteHeight(row, scale)).toBeLessThanOrEqual(24);
    const h = heights(c, scale);
    expect(listWindow(c, scale)).toBeGreaterThanOrEqual(h.names + 5 * h.row);
    // On into the list and back.
    press("Down");
    expect(steamRingHolder()).toBe(c.querySelector(".bonsai-pullmodels-list button"));
    press("Up");
    expect(steamRingHolder()!.textContent).toBe("Install the starter set");
    press("Up");
    expect(q(c, ".bonsai-pullmodels-strip").contains(steamRingHolder())).toBe(true);
    // Opened, the words do not show it a second time.
    openModelWords({ container: c });
    expect(c.querySelectorAll(STARTER)).toHaveLength(1);
  });

  it("with a model installed the row is the try order again and the button is back behind the words", async () => {
    noModel(["qwen3.5:4b"]);
    const c = await openBox(DECK);
    expect(q(c, ".bonsai-pullmodels-tryorder-row").textContent).toMatch(/^Try order forTextPicturesReset order/);
    expect(c.querySelector(STARTER)).toBeNull();
    openModelWords({ container: c });
    expect(q(c, ".bonsai-pullmodels-find").querySelector(STARTER)).not.toBeNull();
  });

  it("with the AI on a PC nothing moves: the Deck having no model of its own, or the PC having none, leaves the row as it was", async () => {
    noModel([]);
    const c = await openBox(PC);
    expect(q(c, ".bonsai-pullmodels-tryorder-row").textContent).toMatch(/^Try order forTextPicturesReset order/);
    openModelWords({ container: c });
    expect(q(c, ".bonsai-pullmodels-find").querySelector(STARTER)).not.toBeNull();
    noModel([], []);
    const none = await openFresh(PC, 'under "Pick a word or type a name"');
    expect(q(none, ".bonsai-pullmodels-tryorder-row").querySelector(STARTER)).toBeNull();
  });

  it("the ring on a try-order button while the models are being listed goes to the starter set button when it takes their place", async () => {
    let answer: (v: unknown) => void = () => {};
    setRpcHandler("test_ollama_connection", () => new Promise((resolve) => (answer = resolve)));
    const c = await openFresh(DECK, "Checking which models can answer");
    putSteamRingOn(q(c, '[aria-label="Try order for text questions"]'));
    await act(async () => answer({ reachable: true, models: [] }));
    await waitFor(() => expect(steamRingHolder()?.textContent).toBe("Install the starter set"));
  });
});

describe("what sits on the two lines above the list", () => {
  it("the folded words' button has its own letter size, not the general chip's, and the line's height", async () => {
    const fold = foldButton(await openBox(DECK));
    expect(makeFontSizeReader(css, 1)(fold)).toBe(9.5);
    expect(px(fold, "height")).toBe(24);
    // Its padding comes from the same rule; jsdom lets the later rule win whatever the selectors say, so it is not asked.
  });
});

describe("the words that left the top of the box are still in it", () => {
  const SAVED = "A place change is saved at once. Cancel does not undo it.";

  it.each(CASES)("AI %s, %s text: the words beside Try order for, on two lines at most", async (_where, _size, host, scale) => {
    const c = await openBox(host);
    const said = host === PC ? `Places are for the PC. Pull and Remove act on this Deck. ${SAVED}` : SAVED;
    expect(q(c, ".bonsai-pullmodels-tryorder-saved").textContent).toBe(said);
    expect(noteHeight(q(c, ".bonsai-pullmodels-tryorder-row"), scale)).toBeLessThanOrEqual(24);
  });

  it("with the AI on a PC, what Pull and Remove act on is said once, and what the filters hide stays after the last model", async () => {
    setRpcHandler("load_settings", () => ({ ...defaultSettingsFixture(), text_model_routing_order: [] }));
    const c = await openBox(PC);
    expect(c.textContent!.split("Pull and Remove act on this Deck.")).toHaveLength(2);
    openModelWords({ container: c });
    fireEvent.click(Array.from(c.querySelectorAll<HTMLElement>(".bonsai-pullmodels-word")).find((b) => b.textContent === "pictures")!);
    const end = q(c, ".bonsai-pullmodels-list .bonsai-pullmodels-tryorder-end");
    expect(end.textContent).toMatch(/^\d+ models? in the order (is|are) hidden by the filters\. .*The numbers skip (it|them)\.$/);
    const rows = c.querySelectorAll(".bonsai-pullmodels-table-row--data");
    expect(rows[rows.length - 1].compareDocumentPosition(end) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("the count and Advanced are on the title's line, the count in brackets and bold", async () => {
    const c = await openBox(DECK);
    const tools = q(c, ".bonsai-models-hub-title-tools");
    expect(tools.contains(q(c, ".bonsai-models-hub-advanced-link"))).toBe(true);
    await waitFor(() => expect(c.querySelectorAll(".bonsai-pullmodels-header")).toHaveLength(1));
    await waitFor(() => expect(tools.querySelector(".bonsai-pullmodels-header-line")!.textContent).toMatch(/^Installed \(2\) · /));
    const lines = Array.from(tools.querySelectorAll(".bonsai-pullmodels-header-line")).map((l) => Array.from(l.children).map((s) => s.textContent));
    expect(lines[0][0]).toMatch(/^Installed \(2\) · /);
    expect(lines[1][0]).toBe("Queue 0 · < 0.1 GB");
    expect(lines[1][1]).toMatch(/^(Offline|Live) sizes$/);
    expect(q(tools, "b").textContent).toMatch(/^\(2\) · /);
    // Two 15-point lines centred on Steam's 28-point title line: they take nothing from the list.
    expect(px(q(tools, ".bonsai-pullmodels-header-line"), "height")).toBe(15);
    expect(getComputedStyle(tools).position).toBe("absolute");
  });
});

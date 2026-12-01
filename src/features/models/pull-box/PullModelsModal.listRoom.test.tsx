/**
 * Title: On the Deck's own screen, every model row that holds the ring is wholly in view
 *
 * Purpose: Pins plan 109 lane PB (Deck 2026-12-01, workshop:test-evidence/plan109-M-PULL.json). On the
 * Deck's own 854 x 534 screen the AI models box gave its model list a window 42.8 tall, 25.6 of it the
 * sticky column-header row, so a 34.7 row had 17.2 of room and every ringed row was half cut, on all 31 rows
 * both ways. With "Type a model name by hand" open (its field drew 46 tall) the window held the header alone.
 *
 * How it models the Deck: the box's body is capped at the screen less 270 (OllamaModelsHubModal.tsx), so 264
 * here. What this lane does not change (the size line, the switches, the word label and first word line, the
 * try-order line, Steam's own bits) is one number taken from the Deck's measure: 156.9, the body less the list
 * window and the pieces below. The pieces this lane does change are read from the box itself: the gaps and the
 * word strip's top padding from the stylesheet, the second strip line (the "Type a name" chip, 24, or the open
 * field: 46 as Steam draws it, or the height the stylesheet sets), and whether the legend sits below the list
 * (its 12.3 line and a gap) or inside it. Before this lane that sum gives the Deck's 42.8 and 20.8.
 *
 * The walk then lays the list out in those boxes (rows 34.7, the ring's button 24 inside with 5.35 above) and
 * runs Steam's scroll into view after every press (the sticky header counts as free space, a row already
 * partly inside is not scrolled), walks Down every row to the end and Up back to the first, visits no stop
 * twice, and asks of each ringed row: is all of it below the header and above the window's bottom edge?
 *
 * Does not: measure fonts (jsdom has none); the Deck check does.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { configure, render, waitFor } from "@testing-library/react";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ buttonProps: [] as Array<Record<string, unknown>> }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(function CapturingButton(props, ref) {
    React.useLayoutEffect(() => {
      hoisted.buttonProps.push(props);
    });
    return <RealButton {...props} ref={ref} />;
  });
  return { ...stubs, Button: CapturingButton };
});

import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { buildPullModelsStylesheet } from "./gamepadAndPullModels";
import { setRpcHandler } from "../../../test-harness/fakeDeckyRpc";

/** The Deck's own screen and the hub's cap on the box's body (534 - 270). */
const BODY_PX = 534 - 270;
/** Everything in the body this lane leaves alone, from the Deck's measure (see the header). */
const UNCHANGED_PX = 156.9;
const HEADER_PX = 25.6;
const ROW_PX = 34.7;
const SLOT_INSET_PX = 5.35;
const SLOT_PX = 24;
const TITLE_PX = 18;
const LEGEND_PX = 12.3;
/** "Type a name" closed, and Steam's own field when nothing sets its height (measured, field picture). */
const CHIP_PX = 24;
const STEAM_FIELD_PX = 46;

const css = buildPullModelsStylesheet();
/** The px value of `prop` in the first rule whose selector ends with `selector` and sets it. */
function cssPx(selector: string, prop: string): number | null {
  for (let at = css.indexOf(`${selector} {`); at >= 0; at = css.indexOf(`${selector} {`, at + 1)) {
    const body = css.slice(at, css.indexOf("}", at));
    const m = new RegExp(`(?:^|[\\s;{])${prop}:\\s*([\\d.]+)px`).exec(body);
    if (m) return Number(m[1]);
  }
  return null;
}

/** The list window's height on the Deck's screen for the box as drawn in `container`. */
function listWindowPx(container: HTMLElement, fieldOpen: boolean): number {
  const main = container.querySelector(".bonsai-pullmodels-main")!;
  const list = container.querySelector(".bonsai-pullmodels-list")!;
  const legend = container.querySelector(".bonsai-pullmodels-legend")!;
  const legendBelow = !list.contains(legend);
  const shellGap = cssPx(".bonsai-scope .bonsai-pullmodels-shell", "gap")!;
  const mainGap = cssPx(".bonsai-scope .bonsai-pullmodels-main", "gap")!;
  const findPad = cssPx(".bonsai-scope .bonsai-pullmodels-find", "padding-top") ?? 0;
  // The strip, the try-order line and the list (and the legend, when it sits below the list) are main's parts on
  // the Deck, which showed the try-order line; this box is drawn without it, so it has one part fewer.
  const parts = 3 + (legendBelow ? 1 : 0);
  expect(main.children.length).toBe(parts - 1);
  const fieldPx = cssPx(".bonsai-scope .bonsai-pullmodels-custom-tag-row input", "height") ?? STEAM_FIELD_PX;
  const second = fieldOpen ? Math.max(fieldPx, 26) : CHIP_PX;
  return BODY_PX - UNCHANGED_PX - shellGap - mainGap * (parts - 1) - findPad - second - (legendBelow ? LEGEND_PX : 0);
}

const rect = (top: number, bottom: number) =>
  ({ top, bottom, left: 0, right: 0, width: 0, height: bottom - top, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** Lays the list out in the Deck's boxes inside a window `windowPx` tall; the legend, if inside, comes last. */
function layOut(list: HTMLElement, windowPx: number) {
  const LIST_TOP = 300;
  const header = list.querySelector<HTMLElement>(".bonsai-pullmodels-table-row--head")!;
  const items = Array.from(
    list.querySelectorAll<HTMLElement>(".bonsai-pullmodels-group-title, .bonsai-pullmodels-table-row--data, .bonsai-pullmodels-more-note, .bonsai-pullmodels-legend")
  );
  const at = new Map<HTMLElement, [number, number]>();
  let y = HEADER_PX;
  for (const el of items) {
    const h = el.classList.contains("bonsai-pullmodels-table-row--data")
      ? ROW_PX
      : el.classList.contains("bonsai-pullmodels-group-title")
        ? TITLE_PX
        : LEGEND_PX + 6;
    at.set(el, [y, h]);
    y += h;
  }
  Object.defineProperty(list, "clientHeight", { value: windowPx, configurable: true });
  Object.defineProperty(list, "scrollHeight", { value: y, configurable: true });
  const maxScroll = Math.max(0, y - windowPx);
  let scroll = 0;
  Object.defineProperty(list, "scrollTop", {
    configurable: true,
    get: () => scroll,
    set: (v: number) => {
      scroll = Math.max(0, Math.min(maxScroll, v));
    },
  });
  list.getBoundingClientRect = () => rect(LIST_TOP, LIST_TOP + windowPx);
  header.getBoundingClientRect = () => rect(LIST_TOP, LIST_TOP + HEADER_PX);
  for (const el of items) {
    const [cy, h] = at.get(el)!;
    const top = () => LIST_TOP + cy - scroll;
    el.getBoundingClientRect = () => rect(top(), top() + h);
    for (const btn of Array.from(el.querySelectorAll<HTMLElement>("button"))) {
      btn.getBoundingClientRect = () => rect(top() + SLOT_INSET_PX, top() + SLOT_INSET_PX + SLOT_PX);
    }
  }
  /** Steam's scroll into view as the Deck did it (pullModelsListLayout.ts says why the header is "free"). */
  const steamNearest = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    if (r.bottom <= LIST_TOP) list.scrollTop = scroll - (LIST_TOP - r.top);
    else if (r.bottom > LIST_TOP + windowPx) list.scrollTop = scroll + (r.bottom - (LIST_TOP + windowPx));
  };
  return { header, top: LIST_TOP, bottom: () => LIST_TOP + windowPx, steamNearest };
}

function latestByAriaLabel(label: string): Record<string, unknown> | undefined {
  const m = hoisted.buttonProps.filter((p) => p["aria-label"] === label);
  return m[m.length - 1];
}

const original = Element.prototype.scrollIntoView;
beforeEach(() => {
  hoisted.buttonProps = [];
  resetPullModelsBoxMemory();
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"] }));
});
afterEach(() => {
  Element.prototype.scrollIntoView = original;
  document.body.innerHTML = "";
});

async function renderBox() {
  const view = render(
    <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded onMoveUpFromTop={() => true} modelPolicyTier="open_weight" tryOrderHost={undefined} />
  );
  await waitFor(() => expect(view.container.querySelectorAll(".bonsai-pullmodels-table-row--data").length).toBeGreaterThanOrEqual(8));
  return view.container;
}

/** Walks Down every row and Up back to the first in a window `windowPx` tall; returns the rows that were cut. */
async function walk(container: HTMLElement, windowPx: number): Promise<string[]> {
  const list = container.querySelector<HTMLElement>(".bonsai-pullmodels-list")!;
  const box = layOut(list, windowPx);
  Element.prototype.scrollIntoView = function (this: Element) {
    if (list.contains(this)) box.steamNearest(this as HTMLElement);
  };
  const cut: string[] = [];
  const label = (el: Element) => el.getAttribute("aria-label") ?? "";
  const check = (way: string) => {
    const el = document.activeElement as HTMLElement;
    const row = el.closest<HTMLElement>(".bonsai-pullmodels-table-row--data")!.getBoundingClientRect();
    const headerBottom = box.header.getBoundingClientRect().bottom;
    if (row.top < headerBottom - 0.01 || row.bottom > box.bottom() + 0.01) {
      cut.push(`${way} ${label(el)}: row ${row.top.toFixed(1)}-${row.bottom.toFixed(1)}, room ${headerBottom.toFixed(1)}-${box.bottom().toFixed(1)}`);
    }
  };
  list.querySelector<HTMLElement>(".bonsai-pullmodels-slot")!.focus();
  box.steamNearest(document.activeElement as HTMLElement);
  const down: string[] = [];
  for (let guard = 0; guard < 80; guard++) {
    const el = document.activeElement as HTMLElement;
    expect(down, `stop visited twice going down: ${label(el)}`).not.toContain(label(el));
    down.push(label(el));
    check("down");
    if (!(latestByAriaLabel(label(el))!.onMoveDown as () => boolean)()) break;
    box.steamNearest(document.activeElement as HTMLElement);
  }
  expect(down.length).toBe(list.querySelectorAll(".bonsai-pullmodels-table-row--data").length);
  // Down off the last model is Steam's own move to Done, outside the list: the list's end is then in view.
  const last = document.activeElement as HTMLElement;
  last.blur();
  const legend = container.querySelector<HTMLElement>(".bonsai-pullmodels-legend")!;
  if (list.contains(legend)) {
    expect(legend.getBoundingClientRect().bottom, "the legend after the last model, once Down leaves the list").toBeLessThanOrEqual(box.bottom() + 0.01);
  }
  // Up from Done is Steam's own move back onto the last model's button, then its scroll into view.
  last.focus();
  box.steamNearest(last);
  const up: string[] = [];
  for (let guard = 0; guard < 80; guard++) {
    const el = document.activeElement as HTMLElement;
    expect(up, `stop visited twice going up: ${label(el)}`).not.toContain(label(el));
    up.push(label(el));
    check("up");
    if (up.length === down.length) break;
    expect((latestByAriaLabel(label(el))!.onMoveUp as () => boolean)()).toBe(true);
    box.steamNearest(document.activeElement as HTMLElement);
  }
  expect(up).toEqual([...down].reverse());
  return cut;
}

describe("the AI models list on the Deck's own screen (plan 109 lane PB)", () => {
  it("gives a whole row room under the header, with the typed-name row shut and open", async () => {
    const container = await renderBox();
    const shut = listWindowPx(container, false);
    const open = listWindowPx(container, true);
    expect(shut - HEADER_PX, `list window ${shut.toFixed(1)} with the row shut`).toBeGreaterThanOrEqual(ROW_PX);
    expect(open - HEADER_PX, `list window ${open.toFixed(1)} with the row open`).toBeGreaterThanOrEqual(ROW_PX);
  });

  it("shows every ringed row whole, Down to the last model and Up to the first, with the typed-name row shut", async () => {
    const container = await renderBox();
    expect(await walk(container, listWindowPx(container, false))).toEqual([]);
  });

  it("shows every ringed row whole with the typed-name row open", async () => {
    const container = await renderBox();
    expect(await walk(container, listWindowPx(container, true))).toEqual([]);
  });
});

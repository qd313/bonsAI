/**
 * Title: "Type a model name" as a chip in the filters column, and the D-pad inside its open row
 *
 * Purpose: Pins plan 62, § 3e #4 -- the typed-tag entry (a text field and a Pull button) used to
 * be its own permanent row above the list. It is one chip instead (on the old Filters row, and since
 * plan 91 at the foot of the filters column), and pressing it swaps the chip for the field. The cost named in the brief is real and
 * worth pinning: one extra press to reach the field that used to be visible immediately.
 *
 * Plan 107 lane P1 (Deck 2026-11-18, cancel1118-PULL-EARLY.json): once the chip had opened, the ring
 * sat on the close "×" and Left did nothing, twice, so a controller could never reach the field. The
 * "×" was handed the strip's Left move, which found nothing left of the open row and held the press.
 * The walk below is pressed the way Steam routes a press (`steamStep`: the stop's own handler, then each
 * container around it along its declared flow), inside a box laid out in boxes with Steam's own scroll
 * into view after every landing, and bounded, so no stop may be visited twice.
 *
 * Covers: the chip is what's shown by default (not the field); pressing it reveals the field and
 * moves the ring to the "×"; the "×" collapses back to the chip and returns the ring to it; Left from
 * the "×" reaches the field in at most two presses, with nothing typed and with a name typed; a further
 * Left from the field follows the strip's own rule; A on the field is left to Steam's text field (its
 * keyboard); B anywhere in the row closes just the row; A on Pull with a typed name starts the pull; and
 * (plan 109 lane PB) Up or Down back onto the open row lands on its field, not its "×".
 *
 * Does not: prove Steam's keyboard opens (jsdom has none), nor that the ring moves on the device; the
 * Deck row does. A greyed Decky button takes the ring on the Deck (measured 2026-09-16 and 2026-10-12,
 * see fakeDeckyUi.tsx), so the greyed Pull is a stop here; if the Deck skipped it, Left would reach the
 * field in one press, still inside the two the check allows.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";

// As the old Filters panel's tests noted (that file is gone since plan 91): these assertions wait on a
// requestAnimationFrame-scheduled focus move, and the default 1000ms waitFor window measured
// flaky under the full related-test run (many jsdom environments sharing one worker), not because
// the focus move itself was ever wrong.
configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({ confirmDownload: vi.fn(async () => false) }));

vi.mock("../../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../../downloads/downloadNotice")>()),
  confirmDownload: hoisted.confirmDownload,
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const kit = await import("../../../test-harness/aboutDeckyUi");
  /* A greyed Decky button stays a stop and takes the ring (fakeDeckyUi.tsx says why); it only swallows the press. */
  const GreyableButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(function GreyableButton(props, ref) {
    const { disabled, onClick, ...rest } = props;
    return (
      <kit.KeepNavButton
        {...rest}
        ref={ref}
        aria-disabled={disabled ? "true" : undefined}
        onClick={disabled ? (e: Event) => e.preventDefault() : onClick}
      />
    );
  });
  /* Steam's text field: one stop (the input), its move handlers kept on it; A belongs to Steam (its keyboard). */
  const StopTextField = (props: Record<string, unknown>) => {
    const nav: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(props)) if (/^on(Move|OK|Cancel|Activate)/.test(k)) nav[k] = v;
    return (
      <input
        aria-label="Model name field"
        data-decky-ui="Focusable"
        data-steam-stop="true"
        tabIndex={0}
        value={String(props.value ?? "")}
        onChange={props.onChange as React.ChangeEventHandler<HTMLInputElement>}
        ref={(el) => {
          if (el) (el as unknown as { __nav: unknown }).__nav = nav;
        }}
      />
    );
  };
  return { ...stubs, Focusable: kit.KeepNavFocusable, Button: GreyableButton, TextField: StopTextField };
});

import { steamStep, type SteamDirection } from "../../../test-harness/aboutDeckyUi";
import { PullModelsModal } from "./PullModelsModal";
import { resetPullModelsBoxMemory } from "./pullModelsBoxMemory";
import { openModelWords } from "../../../test-harness/openModelWords";

const CHIP = "Type a model name by hand";
const CLOSE = "Close typing a model name by hand";
const PULL = "Pull custom model tag";
const FIELD = "Model name field";

function renderModal(overrides: Partial<React.ComponentProps<typeof PullModelsModal>> = {}) {
  return openModelWords(
    render(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded {...overrides} />)
  );
}

/*
 * The box laid out in boxes (top, left, width, height in the box's own scroll content), as drawn: the two switches,
 * the words five to a line, the open "Type a name" row on a line of its own (flex-basis 100%), the other chips after.
 * Every rect follows the box's scroll, and the box shows 60 px, so the row starts below the fold.
 */
const VIEW = 60;
let scrollTop = 0;
type Box = { top: number; left: number; width: number; height: number };
const all = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
function boxOf(el: Element): Box | null {
  const words = all(".bonsai-pullmodels-word");
  const rowTop = 46 + Math.ceil(words.length / 5) * 28;
  const openRow = document.querySelector(".bonsai-pullmodels-custom-tag-row");
  const label = el.getAttribute("aria-label");
  if (el.classList.contains("bonsai-pullmodels-switch")) return { top: 0, left: all(".bonsai-pullmodels-switch").indexOf(el as HTMLElement) * 260, width: 254, height: 30 };
  if (el.classList.contains("bonsai-pullmodels-fold")) return { top: 0, left: 520, width: 140, height: 30 };
  const w = words.indexOf(el as HTMLElement);
  if (w >= 0) return { top: 46 + Math.floor(w / 5) * 28, left: (w % 5) * 66, width: 60, height: 22 };
  if (el === openRow) return { top: rowTop, left: 0, width: 500, height: 28 };
  if (label === FIELD) return { top: rowTop + 1, left: 0, width: 380, height: 26 };
  if (label === PULL) return { top: rowTop + 1, left: 386, width: 50, height: 26 };
  if (label === CLOSE) return { top: rowTop + 2, left: 442, width: 30, height: 24 };
  if (label === CHIP) return { top: rowTop, left: 0, width: 90, height: 24 };
  const chips = all(".bonsai-pullmodels-find .bonsai-pullmodels-chip").filter(
    (c) => !c.matches(".bonsai-pullmodels-custom-tag-chip, .bonsai-pullmodels-custom-tag-close, .bonsai-pullmodels-custom-pull-btn"),
  );
  const j = chips.indexOf(el as HTMLElement);
  if (j >= 0) return openRow ? { top: rowTop + 34, left: j * 130, width: 120, height: 24 } : { top: rowTop, left: 96 + j * 130, width: 120, height: 24 };
  return null;
}
const realRect = HTMLElement.prototype.getBoundingClientRect;
function layOut() {
  scrollTop = 0;
  HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
    const b = boxOf(this);
    if (!b) return realRect.call(this);
    const top = b.top - scrollTop;
    return { top, left: b.left, width: b.width, height: b.height, bottom: top + b.height, right: b.left + b.width, x: b.left, y: top, toJSON: () => ({}) } as DOMRect;
  };
}

/** Steam's own scroll after a landing: a stop not wholly in view is brought just into view. */
function steamGlide(el: Element | null) {
  const b = el && boxOf(el);
  if (!b) return;
  if (b.top < scrollTop) scrollTop = b.top;
  else if (b.top + b.height > scrollTop + VIEW) scrollTop = b.top + b.height - VIEW;
}

const at = () => document.activeElement as HTMLElement;
const nameOf = (el: Element | null) => el?.getAttribute("aria-label") ?? el?.textContent?.trim() ?? "(nothing)";
function press(dir: SteamDirection): string {
  const to = steamStep(at(), dir);
  steamGlide(to);
  return nameOf(at());
}
/** Left presses from where the ring is until it stops moving or reaches the field; every landing named, none twice. */
function walkLeftToField(limit = 4): string[] {
  const seen = [nameOf(at())];
  for (let i = 0; i < limit && nameOf(at()) !== FIELD; i++) {
    const here = nameOf(at());
    const next = press("Left");
    if (next === here) break;
    expect(seen, `${next} visited twice`).not.toContain(next);
    seen.push(next);
  }
  return seen;
}
/** Right presses from the field until the "×", every landing named once. */
function walkRightToClose(): void {
  const seen = [nameOf(at())];
  for (let i = 0; i < 3 && nameOf(at()) !== CLOSE; i++) {
    const next = press("Right");
    expect(seen, `${next} visited twice`).not.toContain(next);
    seen.push(next);
  }
  expect(nameOf(at())).toBe(CLOSE);
}
/** One of Steam's buttons as Steam delivers it: the stop's own handler, then each container around it. */
function deliver(el: HTMLElement, name: string): boolean {
  const evt = { stopPropagation: () => {}, preventDefault: () => {} };
  for (let up: HTMLElement | null = el; up; up = up.parentElement) {
    const h = (up as HTMLElement & { __nav?: Record<string, (e: unknown) => unknown> }).__nav?.[name];
    if (h) {
      let r: unknown;
      act(() => {
        r = h(evt);
      });
      if (name === "onOKButton" || r === true) return true;
    }
  }
  return false;
}

async function openRow() {
  const view = renderModal();
  fireEvent.click(view.container.querySelector(`[aria-label="${CHIP}"]`) as HTMLButtonElement);
  await waitFor(() => expect(nameOf(at())).toBe(CLOSE));
  steamGlide(at());
  return view;
}

beforeEach(() => {
  resetPullModelsBoxMemory();
  hoisted.confirmDownload.mockClear();
  layOut();
});

afterEach(() => {
  HTMLElement.prototype.getBoundingClientRect = realRect;
  document.body.innerHTML = "";
});

describe('"Type a model name" starts as a chip, not a field', () => {
  it("shows the chip and no text field until pressed", () => {
    const { container } = renderModal();
    expect(container.querySelector(`[aria-label="${CHIP}"]`)).not.toBeNull();
    expect(container.querySelector(`[aria-label="${FIELD}"]`)).toBeNull();
    expect(container.querySelector(`[aria-label="${PULL}"]`)).toBeNull();
  });

  it("pressing the chip reveals the field and Pull button, and moves the ring to the close button", async () => {
    const { container } = await openRow();
    expect(container.querySelector(`[aria-label="${FIELD}"]`)).not.toBeNull();
    // Pull starts greyed (nothing typed yet); the close button is where the ring is sent.
    expect(container.querySelector(`[aria-label="${PULL}"]`)?.getAttribute("aria-disabled")).toBe("true");
    // The field opens where the chip was, inside the strip (plan 91, plan 105).
    const column = container.querySelector(".bonsai-pullmodels-strip")!;
    expect(column.contains(container.querySelector(`[aria-label="${PULL}"]`))).toBe(true);
  });
});

describe('"×" collapses the field back to the chip', () => {
  it("closing returns the ring to the chip and hides the field again", async () => {
    const { container } = await openRow();
    fireEvent.click(container.querySelector(`[aria-label="${CLOSE}"]`) as HTMLButtonElement);
    await waitFor(() => {
      expect(nameOf(at())).toBe(CHIP);
      expect(container.querySelector(`[aria-label="${FIELD}"]`)).toBeNull();
    });
  });
});

describe("the D-pad inside the open row reaches the field (Deck 2026-11-18)", () => {
  it("nothing typed: Left from the × reaches the field in at most two presses, no stop twice", async () => {
    await openRow();
    // The row opened below the fold: Steam's scroll brought it into view before the walk.
    expect(scrollTop).toBeGreaterThan(0);
    const walk = walkLeftToField();
    expect(walk[walk.length - 1]).toBe(FIELD);
    expect(walk.length - 1).toBeLessThanOrEqual(2);
    expect(walk).toEqual([CLOSE, PULL, FIELD]);
  });

  it("a name typed: × → Left → Pull → Left → the field, no stop twice", async () => {
    const { container } = await openRow();
    const field = container.querySelector<HTMLInputElement>(`[aria-label="${FIELD}"]`)!;
    fireEvent.change(field, { target: { value: "qwen2.5:0.5b" } });
    expect(container.querySelector(`[aria-label="${PULL}"]`)?.getAttribute("aria-disabled")).toBeNull();
    expect(walkLeftToField()).toEqual([CLOSE, PULL, FIELD]);
  });

  it("a further Left from the field follows the strip's rule (alone on its line: it holds), and Right walks back", async () => {
    await openRow();
    walkLeftToField();
    expect(steamStep(at(), "Left")).toBe(at());
    expect(nameOf(at())).toBe(FIELD);
    expect(press("Right")).toBe(PULL);
    expect(press("Right")).toBe(CLOSE);
    // Right from the × follows the strip's rule too: nothing on its line to the right, so it holds.
    expect(press("Right")).toBe(CLOSE);
  });

  it("Up and Down from the field leave the row the same way as from the ×", async () => {
    await openRow();
    const upFromClose = press("Up");
    expect(upFromClose).not.toMatch(/model name/);
    // Down from that word comes back to the open row, landing on its field (plan 109 lane PB).
    expect(press("Down")).toBe(FIELD);
    walkRightToClose();
    const downFromClose = press("Down");
    expect(downFromClose).not.toMatch(/model name/);
    expect(press("Up")).toBe(FIELD);
    expect(press("Up")).toBe(upFromClose);
    expect(press("Down")).toBe(FIELD);
    expect(press("Down")).toBe(downFromClose);
  });

  /*
   * Plan 109 lane PB (Deck 2026-12-01, plan109-M-PULL.json): with the row open, Up then Down came back to the
   * "×", never to the field, because the strip's landing for this stop was the "×". The pass on the Deck: Up then
   * Down, and Down then Up, from the field ends on the field. Each walk is bounded and names every landing once.
   */
  it("Up then Down, and Down then Up, from the field end on the field", async () => {
    await openRow();
    walkLeftToField();
    for (const [there, back] of [["Up", "Down"], ["Down", "Up"]] as const) {
      const seen = [FIELD];
      const away = press(there);
      expect(away, `${there} from the field left the row`).not.toMatch(/model name/);
      expect(seen).not.toContain(away);
      seen.push(away);
      expect(press(back), `${there} then ${back} from the field`).toBe(FIELD);
      expect(at().tagName).toBe("INPUT");
    }
  });

  it("A on the field is Steam's (its keyboard); B in the row closes just the row", async () => {
    const { container } = await openRow();
    walkLeftToField();
    // Nothing the plugin puts on the field or its row hears A, so the press is Steam's field's own: its keyboard.
    const row = container.querySelector(".bonsai-pullmodels-custom-tag-row")!;
    for (const el of [at(), row]) {
      const nav = (el as unknown as { __nav?: Record<string, unknown> }).__nav ?? {};
      expect(Object.keys(nav).filter((k) => /^on(OK|Activate)/.test(k))).toEqual([]);
    }
    expect(deliver(at(), "onCancelButton")).toBe(true);
    await waitFor(() => {
      expect(nameOf(at())).toBe(CHIP);
      expect(container.querySelector(`[aria-label="${FIELD}"]`)).toBeNull();
    });
  });

  it("A on Pull with a typed name starts the pull of that name", async () => {
    const { container } = await openRow();
    fireEvent.change(container.querySelector(`[aria-label="${FIELD}"]`)!, { target: { value: "qwen2.5:0.5b" } });
    press("Left");
    expect(nameOf(at())).toBe(PULL);
    expect(deliver(at(), "onOKButton")).toBe(true);
    await waitFor(() => expect(hoisted.confirmDownload).toHaveBeenCalledTimes(1));
    expect(JSON.stringify(hoisted.confirmDownload.mock.calls[0])).toContain("qwen2.5:0.5b");
  });

  it("A on the × closes the row; B on Pull closes it too", async () => {
    const { container } = await openRow();
    expect(deliver(at(), "onOKButton")).toBe(true);
    await waitFor(() => expect(nameOf(at())).toBe(CHIP));
    fireEvent.click(container.querySelector(`[aria-label="${CHIP}"]`) as HTMLButtonElement);
    await waitFor(() => expect(nameOf(at())).toBe(CLOSE));
    press("Left");
    expect(deliver(at(), "onCancelButton")).toBe(true);
    await waitFor(() => expect(nameOf(at())).toBe(CHIP));
  });
});

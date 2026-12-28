/**
 * Title: A finger on an underlined word, the way Steam hands it on
 * Purpose: On the Deck a tap on a word reaches the word's own tap handler and then, like A, the Focusable's
 *          `onActivate`. The word had `onActivate` wired, so one tap opened the full box at once, it stayed, and a
 *          second tap asked the AI (workshop:test-evidence/plan118-T2-WORDS.json). A tap now steps the short hint, the
 *          full box, closed, and only "Explain further" asks by finger. A on the controller is unchanged.
 *          Steam also scrolls the word into place while the tap is still going on. The word then stands somewhere else
 *          when the finger's click is handed out, so the click goes to the page and never to the word (T4-WORDS).
 * Used for: GlossaryTermChip.tsx.
 * How it works: the Focusable stand-in calls `onActivate` after a click, as Steam does, and keeps the handlers Steam
 *          calls for A on the element.
 * Does not: Prove what Steam calls for a finger: that is the Deck row.
 */
import React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

type Press = { onOKButton?: () => void; onButtonDown?: (e: unknown) => unknown };

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const Focusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function TappedFocusable(props, ref) {
    const { onActivate, onOKButton, onButtonDown, onCancelButton, onGamepadFocus, onGamepadBlur, navRef, children, ...rest } =
      props as Record<string, never> & { children?: React.ReactNode };
    return (
      <div
        {...rest}
        ref={(el) => {
          if (el) (el as unknown as { press: Press }).press = { onOKButton, onButtonDown };
          if (typeof ref === "function") ref(el);
        }}
        onClick={() => (onActivate as undefined | (() => void))?.()}
      >
        {children}
      </div>
    );
  });
  return { ...stubs, Focusable };
});

import { DrgGlossaryTermChip, TAP_FULL_DISMISS_MS, TAP_PEEK_DISMISS_MS } from "./GlossaryTermChip";
import { TEST_GLOSSARY_TERMS } from "../../test-harness/glossaryTestTerms";

const kitingTerm = TEST_GLOSSARY_TERMS.find((t) => t.id === "kiting")!;

let asked: ReturnType<typeof vi.fn>;
beforeEach(() => {
  vi.useFakeTimers();
  asked = vi.fn();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function draw() {
  const utils = render(<DrgGlossaryTermChip term={kitingTerm} matchedText="kiting" onExplainFurther={asked} />);
  const chip = utils.container.querySelector<HTMLElement>(".bonsai-drg-glossary-term")!;
  const text = utils.container.querySelector<HTMLElement>(".bonsai-drg-glossary-term-text")!;
  const box = () => document.querySelector<HTMLElement>(".bonsai-drg-glossary-tooltip");
  /* A finger: it goes down, the highlight moves to the word, and the click comes. */
  const tap = () => {
    fireEvent.pointerDown(text);
    fireEvent.focus(chip);
    fireEvent.click(text);
  };
  /* The same finger when the page jumps under it: the focus is the last the word hears, the click is the page's. */
  const tapThatMovesThePage = () => {
    fireEvent.pointerDown(text);
    fireEvent.focus(chip);
    fireEvent.click(utils.container);
  };
  const press = () => (chip as unknown as { press: Press }).press;
  return { chip, tap, tapThatMovesThePage, box, press };
}

describe("a tap on an underlined word, as Steam hands it on", () => {
  it("shows the short hint first, and the hint goes by itself", () => {
    const { tap, box } = draw();
    tap();
    expect(box()?.textContent).toBe(kitingTerm.peek);
    act(() => void vi.advanceTimersByTime(TAP_PEEK_DISMISS_MS + 1));
    expect(box()).toBeNull();
  });

  it("never asks the AI, however often the word is tapped", () => {
    const { tap, box } = draw();
    tap();
    tap();
    expect(box()?.textContent).toContain(kitingTerm.full);
    tap();
    expect(box()).toBeNull();
    expect(asked).not.toHaveBeenCalled();
  });

  it("asks only from the Explain further button, which the finger cannot knock away", () => {
    const { tap, box } = draw();
    tap();
    tap();
    const button = box()!.querySelector<HTMLElement>(".bonsai-drg-glossary-explain-further")!;
    /* The press on the button does not take the focus off the word: that would shut the box before the click. */
    expect(fireEvent.mouseDown(button)).toBe(false);
    fireEvent.click(button);
    expect(asked).toHaveBeenCalledTimes(1);
  });
});

/*
 * In the order a real browser gave with Steam's scroll in it: pointerdown on the word, mousedown on the word, focus, the
 * page moves at once, mouseup and click on the page (measured with real touch events; on the Deck 278 to 185, 3 of 3).
 */
describe("a tap that makes the page move", () => {
  const wait = (ms: number) => act(() => void vi.advanceTimersByTime(ms));

  it("shows the short hint, which goes by itself after its 4 seconds", () => {
    const { tapThatMovesThePage, box } = draw();
    tapThatMovesThePage();
    expect(box()?.textContent).toBe(kitingTerm.peek);
    wait(TAP_PEEK_DISMISS_MS - 100);
    expect(box()?.textContent).toBe(kitingTerm.peek);
    wait(200);
    expect(box()).toBeNull();
    expect(asked).not.toHaveBeenCalled();
  });

  it("opens the full box on the second tap, for its own 10 seconds, and shuts it on the third", () => {
    const { chip, tapThatMovesThePage, box } = draw();
    const text = chip.querySelector<HTMLElement>(".bonsai-drg-glossary-term-text")!;
    const tapInPlace = () => (fireEvent.pointerDown(text), fireEvent.click(text));
    tapThatMovesThePage();
    wait(1500);
    tapInPlace();
    wait(TAP_PEEK_DISMISS_MS);
    expect(box()?.textContent).toContain(kitingTerm.full);
    tapInPlace();
    expect(box()).toBeNull();
    expect(asked).not.toHaveBeenCalled();
  });

  it("leaves a hint the controller brought up alone: it stays while the highlight is on the word", () => {
    const { chip, tapThatMovesThePage, box } = draw();
    tapThatMovesThePage();
    fireEvent.blur(chip);
    expect(box()).toBeNull();
    fireEvent.focus(chip); // back on the word by the D-pad, a moment after the finger
    wait(TAP_FULL_DISMISS_MS * 2);
    expect(box()?.textContent).toBe(kitingTerm.peek);
  });
});

describe("A on an underlined word", () => {
  it("opens the full box and asks on the second press, as before", () => {
    const { chip, box, press } = draw();
    fireEvent.focus(chip);
    act(() => press().onOKButton!());
    expect(box()?.textContent).toContain(kitingTerm.full);
    expect(asked).not.toHaveBeenCalled();
    act(() => press().onOKButton!());
    expect(asked).toHaveBeenCalledTimes(1);
  });
});

/*
 * A definition longer than the room above the question box scrolls inside its box, and the button was the part
 * scrolled out of sight (on the Deck: "Charms"). It now stays at the box's lower edge.
 */
describe("the Explain further button in a box too short for its words", () => {
  it("stays at the box's lower edge, with the line that says what A does", () => {
    const { tap, box } = draw();
    tap();
    tap();
    const foot = box()!.querySelector<HTMLElement>(".bonsai-drg-glossary-foot")!;
    expect(foot.style.position).toBe("sticky");
    expect(foot.querySelector(".bonsai-drg-glossary-explain-further")).toBeTruthy();
    expect(foot.querySelector(".bonsai-drg-glossary-hint")).toBeTruthy();
  });
});

import { describe, expect, it } from "vitest";
import { fireEvent, render } from "@testing-library/react";
import { SettingsTabOllamaKeepAliveSlider } from "./SettingsTabOllamaKeepAliveSlider";
import { OllamaReplyVerbositySlider } from "./OllamaReplyVerbositySlider";
import { SettingsTabConnectionTimeoutSlider } from "./SettingsTabConnectionTimeoutSlider";
import { OLLAMA_KEEP_ALIVE_ORDER } from "./ollamaKeepAlive";
import { REPLY_VERBOSITY_ORDER } from "../settings/replyVerbosity";
import { MAX_REQUEST_TIMEOUT_SECONDS, MIN_LATENCY_WARNING_SECONDS } from "../settings/bonsaiSettingsSchema";

/*
 * Deck 2026-12-23 (plan114-B1-SLIDER-lowest.png and -highest.png): with a slider knob at its first or
 * last place, the white ring reached 3 screen pixels past the border of the card around the track. The
 * knob's middle sits on the track's end, so half the knob and its ring stick out past the track, and the
 * card's side padding was smaller than that. These render each real slider, put focus on the knob and
 * compare what the knob draws with the room the card leaves it.
 */

/** Room to spare between the ring's outer edge and the inside of the card's border. */
const SPARE = 2;

const px = (value: string): number => {
  const found = /(-?\d+(?:\.\d+)?)px/.exec(value);
  if (!found) throw new Error(`no px value in "${value}"`);
  return Number(found[1]);
};

/** How far the focused knob draws past its own middle, and the card padding on each side of its track. */
function edgeNumbers(thumbFocusable: HTMLElement) {
  fireEvent.focus(thumbFocusable);
  const dot = thumbFocusable.firstElementChild as HTMLElement;
  /* The knob is content-box: its border is drawn outside its width. */
  const reach = px(dot.style.width) / 2 + px(dot.style.border) + px(dot.style.outlineOffset) + px(dot.style.outline);
  const thumbBox = thumbFocusable.parentElement as HTMLElement;
  const card = thumbBox.parentElement!.parentElement as HTMLElement;
  expect(card.style.border).toMatch(/1px solid/);
  return { reach, left: px(card.style.paddingLeft), right: px(card.style.paddingRight) };
}

function expectRingInsideCard(container: HTMLElement, thumbs: number) {
  const found = Array.from(container.querySelectorAll<HTMLElement>('[data-decky-ui="Focusable"]'));
  expect(found).toHaveLength(thumbs);
  for (const thumb of found) {
    const { reach, left, right } = edgeNumbers(thumb);
    expect(left).toBeGreaterThanOrEqual(reach + SPARE);
    expect(right).toBeGreaterThanOrEqual(reach + SPARE);
  }
}

describe("a slider knob at the end of its track keeps its ring inside the card", () => {
  it.each([OLLAMA_KEEP_ALIVE_ORDER[0], OLLAMA_KEEP_ALIVE_ORDER[OLLAMA_KEEP_ALIVE_ORDER.length - 1]])(
    "Keep models loaded at %s",
    (value) => {
      const { container } = render(<SettingsTabOllamaKeepAliveSlider value={value} onChange={() => {}} />);
      expectRingInsideCard(container, 1);
    },
  );

  it.each([REPLY_VERBOSITY_ORDER[0], REPLY_VERBOSITY_ORDER[REPLY_VERBOSITY_ORDER.length - 1]])(
    "Reply style at %s",
    (value) => {
      const { container } = render(<OllamaReplyVerbositySlider value={value} onChange={() => {}} />);
      expectRingInsideCard(container, 1);
    },
  );

  it("both timeout knobs, one at each end of the shared track", () => {
    const { container } = render(
      <SettingsTabConnectionTimeoutSlider
        warningSec={MIN_LATENCY_WARNING_SECONDS}
        timeoutSec={MAX_REQUEST_TIMEOUT_SECONDS}
        onChange={() => {}}
      />,
    );
    expectRingInsideCard(container, 2);
  });
});

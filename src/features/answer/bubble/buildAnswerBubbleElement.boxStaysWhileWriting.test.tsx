/**
 * Title: While an answer is written, its box stays where it is
 *
 * Purpose: Feeds the screen the live texts the back end really sends, through the real typing effect and the
 * real bubble, and looks at every moment for the answer's box.
 *
 * Used for: useSmoothStreamReveal.ts and buildAnswerBubbleElement.tsx together.
 *
 * Solves: on the Deck the whole box was gone for about a tenth of a second, a few times while one answer was
 * written. The back end's text starts with a blank line at one moment and without it at the next, and the typing
 * effect took that for a new text and started again from nothing: no words, so no box. A cover a person had
 * opened, and the ring, went with it.
 *
 * Does not: Test how the back end covers or trims (tests/ does).
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { useSmoothStreamReveal } from "../stream/useSmoothStreamReveal";
import { STREAM_BEAT_MS } from "../stream/streamBeat";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";

const F = "`".repeat(3);
const COVER = `${F}bonsai-spoiler\nWatcher Knights waits.\n${F}`;

/* The answer as the transcript draws it: no box while there are no words to show (showLiveResponse). */
function Live({ text }: { text: string }) {
  const shown = useSmoothStreamReveal({ targetText: text, enabled: true, done: false });
  return (
    <>
      {shown.trim()
        ? buildAnswerBubbleElement({
            body: shown,
            streaming: true,
            spoilerMaskingEnabled: true,
            maxWidthCss: "100%",
            answerKey: "live",
            askQuestion: "How do I beat Hornet?",
          })
        : null}
    </>
  );
}

const box = (container: HTMLElement) => container.querySelector(".bonsai-chat-ai-bubble");

/**
 * Sends each live text in turn and lets the typing effect run a few beats on it. Says at which moments the box was
 * not the same box as the one that first appeared, and what words stood outside a cover.
 */
function play(texts: string[]) {
  const view = render(<Live text={texts[0]!} />);
  const missing: string[] = [];
  let first: Element | null = null;
  const look = (text: string) => {
    const now = box(view.container);
    first = first ?? now;
    if (first && now !== first) missing.push(JSON.stringify(text.slice(-24)));
  };
  for (const text of texts) {
    act(() => view.rerender(<Live text={text} />));
    look(text);
    for (let beat = 0; beat < 3; beat += 1) {
      act(() => {
        vi.advanceTimersByTime(STREAM_BEAT_MS);
      });
      look(text);
    }
  }
  return { view, missing, first: () => first };
}

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
});

describe("the answer's box while it is written", () => {
  /* The back end's live texts for the Deck stand-in's answer, in order: the blank line in front comes and goes. */
  const blankLineComesAndGoes = [
    `\n${COVER}\n`,
    COVER,
    `\n${COVER}\n\n- L`,
    `\n${COVER}\n\n- Look`,
    `${COVER}\n\n- Look`,
    `\n${COVER}\n\n- Look\n- Hornet is big.`,
  ];

  it("stays when the new text only loses or gains the blank line in front of it", () => {
    const { view, missing, first } = play(blankLineComesAndGoes);
    expect(missing).toEqual([]);
    expect(first()).not.toBeNull();
    expect(view.container.textContent).toContain("Hornet is big.");
    expect(view.container.textContent).not.toContain("Watcher Knights");
  });

  it("keeps a cover open that a person opened while the answer was written", () => {
    const { view } = play(blankLineComesAndGoes.slice(0, 1));
    fireEvent.click(view.container.querySelector(".bonsai-spoiler-reveal-target button")!);
    expect(view.container.textContent).toContain("Watcher Knights waits.");
    for (const text of blankLineComesAndGoes.slice(1)) {
      act(() => view.rerender(<Live text={text} />));
      for (let beat = 0; beat < 3; beat += 1) {
        expect(view.container.textContent).toContain("Watcher Knights waits.");
        act(() => {
          vi.advanceTimersByTime(STREAM_BEAT_MS);
        });
      }
    }
  });

  /* The back end's own texts once more: words already on screen turn out to name a boss, and are covered whole. */
  it("stays, with the cover shut, when the words on screen come to be hidden from the first letter", () => {
    const { view, missing, first } = play([
      "Rest on the bench first, then face the",
      `\n${F}bonsai-spoiler\nRest on the bench first, then face the Watcher Knights\n${F}\n`,
    ]);
    expect(missing).toEqual([]);
    expect(first()).not.toBeNull();
    expect(view.container.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
    expect(view.container.textContent).not.toContain("bench");
    expect(view.container.textContent).not.toContain("Watcher");
  });
});

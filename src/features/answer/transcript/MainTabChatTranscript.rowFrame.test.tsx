/**
 * Title: The white frame goes with the question row it stands round
 *
 * Purpose: Press A on a folded older question and the row moves up, as the question above it folds. The frame must
 * move with it: the row draws it, and Steam's own is off.
 *
 * Used for: buildTurnHeaderElement.tsx (the two stops a question row is) and questionBubble.ts (the frame's rule).
 *
 * Solves: seen on the Deck: Steam places its frame once, when a control takes the highlight, on a layer above the
 * panel. The frame stayed where the row had been, over the answer.
 *
 * Does not: Measure the drawn page (jsdom lays nothing out), or see Steam's frame. The Deck check does.
 */
import { describe, expect, it, vi } from "vitest";

import { MainTabChatTranscript } from "./MainTabChatTranscript";
import { buildQuestionBubbleSection } from "./questionBubble";
import { activate, chatProps, renderChat, ROW, turn } from "../../../test-harness/earlierListTestKit";

/* Steam's Focusable with its handlers kept, saying whether Steam's own frame was turned off on it. */
vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const base = await (await import("../../../test-harness/earlierListNavStub")).deckyUiWithNavNodes();
  const Real = base.Focusable as React.ComponentType<Record<string, unknown>>;
  const Focusable = React.forwardRef<HTMLElement, Record<string, unknown>>(function Framed({ noFocusRing, ...props }, ref) {
    return <Real {...props} ref={ref} data-frame-off={String(noFocusRing === true)} />;
  });
  return { ...base, Focusable };
});

/** Both stops a question row can be: an older row, and the words beside Retry on the newest. */
const STOPS = `${ROW}, .bonsai-chat-turn-row-body`;

/** The stylesheet's selectors that draw a 2px outline. */
function framingSelectors(): string[] {
  const css = buildQuestionBubbleSection().replace(/\/\*[\s\S]*?\*\//g, "");
  return Array.from(css.matchAll(/([^{}]+)\{([^{}]*)\}/g))
    .filter(([, , body]) => /outline:\s*2px solid/.test(body!))
    .map(([, selector]) => selector!.trim());
}

describe("the frame round a question row", () => {
  const turns = [turn("older", "how do I get past the first gate"), turn("newest", "how do I cross the acid pool")];
  const retry = { onRetryLastResponse: () => {} };

  it("is drawn by the row itself, on the older rows and the newest, with Steam's own off", () => {
    const { container } = renderChat(retry, turns, "newest");
    container.classList.add("bonsai-scope"); // the panel's own class, which every rule of the sheet starts from
    const stops = Array.from(container.querySelectorAll<HTMLElement>(STOPS));
    expect(stops).toHaveLength(2);
    const selectors = framingSelectors();
    for (const stop of stops) {
      expect(stop.dataset.frameOff, stop.textContent ?? "").toBe("true");
      /* Only while the highlight is on it, which Steam marks with gpfocus with or without the page's focus. */
      expect(selectors.some((s) => stop.matches(s))).toBe(false);
      stop.classList.add("gpfocus");
      expect(selectors.some((s) => stop.matches(s))).toBe(true);
      stop.classList.remove("gpfocus");
    }
  });

  it("stays on the pressed row: A unfolds it and it is the same control", () => {
    const onTurnActivate = vi.fn();
    const out = renderChat({ ...retry, onTurnActivate }, turns, "newest");
    const row = out.container.querySelector<HTMLElement>(ROW)!;
    activate(row);
    expect(onTurnActivate).toHaveBeenCalledWith("older");
    out.rerender(<MainTabChatTranscript {...chatProps({ ...retry, onTurnActivate }, turns, "older")} />);
    expect(row.isConnected).toBe(true);
    expect(row.getAttribute("aria-expanded")).toBe("true");
  });
});

/**
 * Title: A replaced live row gives the ring back to the question's text, not Retry, with the page's focus gone
 * Purpose: Pin plan 113's maybe (d): the ring is on the live question's text, the panel's page has lost the
 *          browser's focus, and the live row is thrown away for a saved question. Steam's transfer onto the new
 *          row lands on its first control, Retry, and a plain focus() onto the text then moves only the page's
 *          focus: the ring stayed on Retry, where an A asks the question again.
 * Used for: useLiveTurnHeaderRingRestore.ts, on the real transcript.
 * Solves: MainTabChatTranscript.headerRingRestore.test.tsx walks the same path only while the page has its focus,
 *         where a plain focus() carries the ring.
 * Does not: Show that the Deck reaches this state; it was made to happen here only.
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

/* Steam's nav node on every Focusable. The question's text gets Decky's tabindex as it mounts, before the layout
   effect under test; the row and Retry's slot are containers, so a transfer onto the row lands on Retry's button. */
vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const { panelDeckyUi } = await import("../../../test-harness/transcriptPanelWalk");
  const stubs = await panelDeckyUi();
  const Nav = stubs.Focusable as React.ElementType;
  const Stamped = React.forwardRef<HTMLElement, Record<string, unknown>>(function Stamped(props, ref) {
    const stamp = (el: HTMLElement | null) => {
      if (el?.classList.contains("bonsai-chat-turn-row-body")) el.setAttribute("tabindex", "0");
      if (typeof ref === "function") ref(el);
      else if (ref) ref.current = el;
    };
    return <Nav {...props} ref={stamp} />;
  });
  return { ...stubs, Focusable: Stamped };
});

const SAVED = turn("saved-1", "where do I find life crystals");
const WRITING = chatProps(
  {
    isAsking: true,
    isStreamingPreview: true,
    streamDisplayText: "Build an arena.",
    askThreadDisplayQuestion: "how do I prepare for the eye of cthulhu",
    onRetryLastResponse: () => {},
    lastExchange: null,
  },
  [SAVED],
  "live",
);
const OVER = { ...WRITING, isAsking: false, isStreamingPreview: false, streamDisplayText: "", askThreadDisplayQuestion: "", expandedTurnKey: SAVED.id };

let page: PanelPage;
beforeEach(() => {
  resetNavFocusRegistry();
  resetAnswerStopRegistry();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

it.each([
  ["text", ".bonsai-chat-turn-row-body", "Your question"],
  ["Retry", '[aria-label="Retry same prompt"]', "Retry same prompt"],
])("from the live question's %s the ring goes to the same stop on the saved question", (_name, stop, label) => {
  const view = render(<MainTabChatTranscript {...WRITING} />, { container: page.host });
  const held = page.host.querySelector<HTMLElement>(`.bonsai-chat-turn-row-header[data-bonsai-turn-id="live"] ${stop}`)!;
  act(() => page.steamMove(held));
  view.rerender(<MainTabChatTranscript {...WRITING} />);
  page.setFocused(false);

  view.rerender(<MainTabChatTranscript {...OVER} />);

  expect(held.isConnected).toBe(false);
  expect(page.ring()?.getAttribute("aria-label")).toBe(label);
  expect(page.active()).toBe(page.ring());
  expect(page.ring()?.closest("[data-bonsai-turn-id]")?.getAttribute("data-bonsai-turn-id")).toBe(SAVED.id);
});

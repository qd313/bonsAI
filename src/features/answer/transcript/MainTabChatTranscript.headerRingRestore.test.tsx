/**
 * Title: The ring goes back to the question's line when the live row is replaced
 * Purpose: Pin useLiveTurnHeaderRingRestore on the one path where it still has work: the live row is thrown
 *          away and a saved question takes its place. The ring goes to that question's line, to the same
 *          stop (Retry for Retry, the text for the text), only when nothing else holds it, and does nothing
 *          at all when there is no saved question to go to.
 * Used for: MainTabChatTranscript.tsx and useLiveTurnHeaderRingRestore.ts.
 * Solves: An ordinary finish keeps the live row's own elements (useLiveTurnTwin.ts), so the streamFinish
 *         tests never reach the move at all: both its conditions could be turned round with every test green.
 *         Here the ask ends with nothing new saved, so the live row really is destroyed.
 * Does not: Prove where the Deck puts the ring, or what makes an ask end unsaved there.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

/* Steam's nav node on every Focusable and Button, with Decky's tabindex="0" stamped as it mounts: the move
   under test runs in a layout effect, before a test could stamp it. */
vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const Nav = withPanelNav(stubs.Focusable);
  const Stamped = React.forwardRef<HTMLElement, Record<string, unknown>>(function Stamped(props, ref) {
    return (
      <Nav
        {...props}
        ref={(el: HTMLElement | null) => {
          el?.setAttribute("tabindex", "0");
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
      />
    );
  });
  return { ...stubs, Focusable: Stamped, Button: withPanelNav(stubs.Button) };
});

const QUESTION = "how do I prepare for the eye of cthulhu";
const SAVED = turn("saved-1", "where do I find life crystals");

/** An answer being written, over `saved` earlier questions. */
function writing(saved: MainTabChatTranscriptProps["askThreadCollapsed"]): MainTabChatTranscriptProps {
  return chatProps(
    {
      isAsking: true,
      isStreamingPreview: true,
      streamDisplayText: "Build an arena.",
      askThreadDisplayQuestion: QUESTION,
      onRetryLastResponse: () => {},
      lastExchange: null,
    },
    saved ?? [],
    "live",
  );
}

/** The same chat once the ask is over with nothing new saved: the newest saved question opens. */
function over(saved: MainTabChatTranscriptProps["askThreadCollapsed"]): MainTabChatTranscriptProps {
  return {
    ...writing(saved),
    isAsking: false,
    isStreamingPreview: false,
    streamDisplayText: "",
    askThreadDisplayQuestion: "",
    expandedTurnKey: saved?.length ? saved[saved.length - 1]!.id : null,
  };
}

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

function inRow(turnId: string, selector: string): HTMLElement {
  const el = page.host.querySelector<HTMLElement>(
    `.bonsai-chat-turn-row-header[data-bonsai-turn-id="${turnId}"] ${selector}`,
  );
  expect(el, `no ${selector} on the question ${turnId}`).toBeTruthy();
  return el!;
}
const retryOf = (turnId: string) => inRow(turnId, '[aria-label="Retry same prompt"]');
const textOf = (turnId: string) => inRow(turnId, ".bonsai-chat-turn-row-body");

/* By name (which question's row, which control), so a failure says where the ring went. */
function nameOf(el: Element | null): string {
  if (!el) return "nothing";
  const row = el.closest("[data-bonsai-turn-id]")?.getAttribute("data-bonsai-turn-id") ?? "outside the chat";
  return `${row}: ${el.getAttribute("aria-label")}`;
}

/** Render the writing answer, put Steam's ring on a live stop, and let the next streamed word record it. */
function ringOnLive(saved: MainTabChatTranscriptProps["askThreadCollapsed"], stop: (id: string) => HTMLElement) {
  const view = render(<MainTabChatTranscript {...writing(saved)} />, { container: page.host });
  const el = stop("live");
  /* The live Retry is greyed, which jsdom will not focus; Steam's ring sits on it all the same. */
  act(() => page.steamMove(el));
  view.rerender(<MainTabChatTranscript {...writing(saved)} />);
  expect(nameOf(page.ring())).toBe(nameOf(el));
  page.transfers.length = 0;
  return { el, finish: () => view.rerender(<MainTabChatTranscript {...over(saved)} />) };
}

describe("the live row is destroyed with Steam's ring on its question line", () => {
  it.each([
    ["Retry", "Retry same prompt", retryOf],
    ["text", "Your question", textOf],
  ])("the ring goes from the live question's %s to the same stop on the saved question", (_name, label, stop) => {
    const { el, finish } = ringOnLive([SAVED], stop);

    finish();

    expect(el.isConnected).toBe(false);
    expect(nameOf(page.ring())).toBe(`saved-1: ${label}`);
    expect(nameOf(page.active())).toBe(`saved-1: ${label}`);
    /* It got there by Steam's own transfer onto the question's line, not by a bare focus(). */
    expect(page.transfers.length).toBeGreaterThan(0);
  });

  it("leaves the ring where it is when something else holds it by then", () => {
    const { el, finish } = ringOnLive([SAVED], retryOf);
    const ask = page.doc.body.appendChild(page.doc.createElement("button"));
    ask.setAttribute("aria-label", "Ask");
    /* Steam moves the ring with no redraw of the chat: the last one still saw it on the live Retry. */
    act(() => page.steamMove(ask));

    finish();

    expect(el.isConnected).toBe(false);
    expect(nameOf(page.ring())).toBe("outside the chat: Ask");
    expect(nameOf(page.active())).toBe("outside the chat: Ask");
    expect(page.transfers.length).toBe(0);
  });

  it("moves nothing, and does not fail, when the chat has no saved question to go to", () => {
    const { el, finish } = ringOnLive([], retryOf);

    finish();

    expect(el.isConnected).toBe(false);
    expect(nameOf(page.ring())).toBe("nothing");
    expect(nameOf(page.active())).toBe("nothing");
    expect(page.transfers.length).toBe(0);
  });
});

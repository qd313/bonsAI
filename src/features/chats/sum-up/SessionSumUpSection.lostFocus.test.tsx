/**
 * Title: What "Sum up" and its card bring into view, with the panel's page in and out of the browser's focus
 * Purpose: The highlight on a grey "Sum up" brings the line that says why out from behind the question box, and the
 *          highlight on the card shows it whole. Both hung on the page's focus event alone, so with the page's focus lost
 *          the button was grey and nothing said why.
 * Used for: SessionSumUpSection.tsx. The boxes follow the pane's scroll; Steam's own glide runs after every landing.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { steamGlide, WALK_RULES, type Box, type SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import type { ChatSumUpState } from "./chatSumUpModel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), Button: withPanelNav(stubs.Button) };
});

import { SessionSumUpSection } from "./SessionSumUpSection";

const PANE = { top: 88, bottom: 765, dockTop: 601 };
const SUMMARY = {
  text: "Playing Hollow Knight.\n- Asked about the Mantis Lords.",
  covers_through_turn_id: "t-1", turns_covered: 9, oldest_turns_unread: 0, hidden_notes_left_out: 0,
  written_at: "2026-12-23T12:00:00.000Z", suggested_title: "",
} as ChatSumUpState["summary"];
const state = (over: Partial<ChatSumUpState>): ChatSumUpState => ({
  summary: null, canSumUp: false, questionsAfterSummary: 0, summingUp: false, summingUpSeconds: null,
  otherJobRunning: false, startSumUp: () => {}, stopSumUp: () => {}, ...over,
});

let page: PanelPage;
beforeEach(() => {
  vi.useFakeTimers();
  page = mountPanelPage({ steamCalls: true });
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
});

/** The section in a pane with the question box over its lower end, every box put by class, settled, then back at the top. */
function draw(chat: ChatSumUpState, boxes: Record<string, Box>, rule: SteamScrollRule | undefined) {
  const { container } = render(
    <div className="TabContentsScroll">
      <SessionSumUpSection state={chat} answerInFlight={false} onMoveUpFromButton={() => false} onMoveDownPastSection={() => false} />
      <div className="bonsai-main-tab-dock" />
    </div>,
    { container: page.host },
  );
  const pane = container.firstElementChild as HTMLElement;
  let scroll = 0;
  Object.defineProperties(pane, {
    scrollTop: { get: () => scroll, set: (v: number) => (scroll = v) },
    scrollHeight: { value: 2000 },
    clientHeight: { value: PANE.bottom - PANE.top },
  });
  const put = (el: Element, at: () => Box) => {
    el.getBoundingClientRect = () => ({ top: at()[0], bottom: at()[1], height: at()[1] - at()[0], left: 0, right: 300, width: 300 }) as DOMRect;
  };
  const find = (name: string) => pane.getElementsByClassName(name)[0] as HTMLElement;
  put(pane, () => [PANE.top, PANE.bottom]);
  put(find("bonsai-main-tab-dock"), () => [PANE.dockTop, PANE.bottom]);
  for (const [name, [from, to]] of Object.entries(boxes)) {
    put(find(name), () => [from - scroll, to - scroll]);
    find(name).setAttribute("tabindex", "0");
  }
  act(() => void vi.advanceTimersByTime(3000));
  scroll = 0;
  const land = (name: string) => {
    act(() => page.steamMove(find(name)));
    steamGlide(find(name), pane, rule, { paneTop: PANE.top, dockTop: PANE.dockTop });
    act(() => void vi.advanceTimersByTime(3000));
  };
  return { find, land };
}

describe.each([["present", true], ["lost", false]] as const)("the page's focus %s", (_name, focused) => {
  describe.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))("Steam's scroll: %s", (_rule, rule) => {
    it("the highlight on a grey Sum up brings the line that says why into view", () => {
      const f = draw(state({}), { "bonsai-sumup-btn": [560, 590], "bonsai-sumup-reason": [596, 640] }, rule);
      page.setFocused(focused);
      f.land("bonsai-sumup-btn");
      expect(f.find("bonsai-sumup-reason").getBoundingClientRect().bottom).toBeLessThanOrEqual(PANE.dockTop);
      expect(f.find("bonsai-sumup-btn").getBoundingClientRect().top).toBeGreaterThanOrEqual(PANE.top);
    });

    it("the highlight on the card shows the whole card", () => {
      const f = draw(state({ summary: SUMMARY, canSumUp: true }), { "bonsai-sumup-btn": [400, 430], "bonsai-sumup-card": [436, 700] }, rule);
      page.setFocused(focused);
      f.land("bonsai-sumup-card");
      const card = f.find("bonsai-sumup-card").getBoundingClientRect();
      expect(card.bottom).toBeLessThanOrEqual(PANE.dockTop);
      expect(card.top).toBeGreaterThanOrEqual(PANE.top);
    });
  });
});

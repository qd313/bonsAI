/**
 * Title: "Try again" with the panel's page without the browser's focus
 * Purpose: In the state the Deck can reopen Quick Access in, only Steam's own transfer moves the ring. Clear,
 *          Try again and the first result are reached by it: the ring and the page's focus stay together.
 * Used for: SearchTab.tsx, SearchFailed.tsx.
 * Does not: Walk the whole tab (SearchTab.failedWalk.test.tsx).
 */
import React from "react";
import { act, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => {
  const kit = (await import("./searchTabTestKit")).deckyUiForSearch();
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Plain = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Plain({ children, focusable, noFocusRing: _n, flow: _f, ...rest }, ref) {
    const dom = Object.fromEntries(Object.entries(rest).filter(([k]) => !/^on(Move|OK|Cancel|Button|Activate|Gamepad)/.test(k)));
    return (
      <div ref={ref} {...dom} {...(focusable === true ? { tabIndex: 0 } : {})}>
        {children as React.ReactNode}
      </div>
    );
  });
  return { ...kit, Focusable: withPanelNav(Plain) };
});

import { SearchTab } from "./SearchTab";
import { resetSearchSaved } from "./searchTabStore";
import { CHATS, NOTES } from "./searchTabTestKit";
import { mountPanelPage, type PanelNavEl, type PanelPage } from "../../test-harness/lostFocusPanel";

let panel: PanelPage;

const stop = (label: string) => panel.host.querySelector<HTMLElement>(`[aria-label="${label}"]`)!;
const ringLabel = () => panel.ring()?.getAttribute("aria-label") ?? "";

async function settle(ms = 0) {
  await act(async () => void (await new Promise((r) => window.setTimeout(r, ms))));
}

beforeEach(() => {
  resetSearchSaved();
  api.listChatSlotQuestions.mockReset().mockRejectedValue(new Error("RPC timeout after 15000ms: list_chat_slot_questions"));
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: false, notes: [], reason: "" });
  vi.spyOn(console, "error").mockImplementation(() => {});
  panel = mountPanelPage();
});

afterEach(() => panel.remove());

describe("with the panel's focus lost", () => {
  it("Down from Clear reaches Try again, and a try that works puts the ring on the first result", async () => {
    const view = render(<SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} />, {
      container: panel.host,
    });
    await settle();
    fireEvent.change(stop("Search for a word"), { target: { value: "screenshot" } });
    await settle(400);
    act(() => panel.transferTo(stop("Clear the search")));
    panel.setFocused(false);
    expect(panel.press("onMoveDown")).toBe("claimed");
    expect(ringLabel()).toBe("Try again");
    expect(panel.active()).toBe(panel.ring());

    api.listChatSlotQuestions.mockResolvedValue(CHATS);
    act(() => {
      (panel.ring() as PanelNavEl).__nav?.onOKButton?.();
    });
    expect(ringLabel()).toBe("Clear the search");
    await settle(400);
    const first = panel.host.querySelector<HTMLElement>(".bonsai-search__hit");
    expect(panel.ring()).toBe(first);
    expect(panel.active()).toBe(first);
    view.unmount();
  });
});

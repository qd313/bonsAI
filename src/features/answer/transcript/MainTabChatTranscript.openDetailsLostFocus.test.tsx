/**
 * Title: Into the open Show details and back out while the panel's page has lost the browser's focus
 * Purpose: Pin row P103-DETAILS-STRIP-01 as the Deck failed it, 0 of 3
 *          (workshop:test-evidence/plan114-B2-P103-DETAILS-STRIP-01.json): with Show details open, Down from the notes
 *          line jumped to the suggestion chips above the question box, and Up from those jumped back to the notes line.
 *          Neither reached the row of small chips between them, nor the box under it.
 * Used for: ContextChipLadder.tsx (its chips as stops Steam's transfer can land on), through
 *           buildDetailsPanelElement.tsx, focusPerTurnRow.ts and presetRowFocusNav.tsx's way Up.
 * Solves: The real transcript in the lost-focus page (lostFocusPanel.tsx), whose transfer refuses a node with nothing
 *         to press and no mark as a stop, as Steam's does. Steam's own step finds nothing either, so a declined press shows.
 * Does not: Scroll, or draw the dock: the suggestion chip here is a plain stop with the row's own Up.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { registerNavFocus, resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), Button: withPanelNav(stubs.Button) };
});

import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const NOTE = {
  name: "Mantis Lords", kind: "boss", card: "Three sisters.", trust_tier: "wiki", source_host: "hollowknight.wiki",
  source_license: "CC BY-SA", domain: "game", game_title: "Hollow Knight",
};
const chip = (id: string, rank: number, label: string) => ({
  id, rank, label, attached: true, tier_class: "", body: { title: label, paths: [], bullets: [label] },
});
const PROPS = {
  fullBleedRowStyle: {}, isAsking: false, selectedAttachment: null, ollamaContext: {}, unifiedInput: "",
  showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "Stay low and jump the Mantis Lords' dash.",
  elapsedSeconds: null, lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "speed",
  askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: "how do I beat them",
  lastExchange: { question: "how do I beat them", answer: "Stay low and jump the Mantis Lords' dash." },
  transparencySnapshot: {
    route: "ollama", success: true, kb_attached_notes: [NOTE],
    context_chips: [chip("kb", 1, "KB search"), chip("sections", 2, "29 sections")],
  },
  onRetryLastResponse: () => {}, onReplyFeedback: () => {}, liveReplyFeedbackRating: null,
} as unknown as MainTabChatTranscriptProps;

let page: PanelPage;
let suggestion: HTMLElement;

const one = (selector: string) => page.host.querySelector<HTMLElement>(selector)!;
/** The ring's stop. A chip's redraw as it opens wipes the ring's mark, which Steam puts back; then the page's focus tells. */
const where = () => {
  const ring = page.ring() ?? page.active();
  if (!ring) return "nothing";
  if (ring.classList.contains("bonsai-kb-notes-block")) return "notes line";
  if (ring === suggestion) return "suggestion chip";
  return (ring.textContent ?? "").trim();
};
/** One press, Steam's own step finding nothing; then what React and the page still owed. */
async function press(key: MoveKey): Promise<string> {
  await act(async () => {
    if (page.ring() === suggestion && key === "onMoveUp") chipRowExitUp();
    else page.press(key);
    await Promise.resolve();
  });
  return where();
}

beforeEach(async () => {
  resetNavFocusRegistry();
  page = mountPanelPage();
  render(<MainTabChatTranscript {...PROPS} />, { container: page.host });
  suggestion = page.doc.createElement("button");
  page.host.after(suggestion);
  registerNavFocus("preset-carousel", { current: { TakeFocus: () => (page.transferTo(suggestion), true) } });
  await act(async () => one(".bonsai-chat-details-divider").click());
});
afterEach(() => {
  cleanup();
  page.remove();
});

describe.each([{ focus: "present", focused: true }, { focus: "gone", focused: false }])("the page's focus $focus", ({ focused }) => {
  it("Down from the notes line lands on the first small chip and Right on the next, three times of three", async () => {
    page.setFocused(focused);
    for (let round = 1; round <= 3; round++) {
      act(() => page.steamMove(one(".bonsai-kb-notes-block")));
      const open = one(".bonsai-chip-ladder-chip--active").textContent;
      expect(await press("onMoveDown"), `round ${round}`).toBe(open);
      if (open === "KB search") expect(await press("onMoveRight")).toBe("29 sections");
      expect((page.active()?.textContent ?? "").trim(), "the page's focus left the ring").toBe("29 sections");
    }
  });

  it("Up from the suggestion chips lands in the open details, not on the notes line above them", async () => {
    page.setFocused(focused);
    act(() => page.steamMove(suggestion));
    expect(await press("onMoveUp")).toBe("KB search");
  });
});

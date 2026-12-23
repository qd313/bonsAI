/**
 * Title: Opening "From the notes" brings its header to the top of the panel
 * Purpose: Pin that a press on the block scrolls the panel so the block's header is at the top, also when the screen
 *          redraws between the press and the scroll, or redraws without a pause, and that closing it again at once
 *          does not scroll.
 * Used for: useKbNotesFold.ts, through the real chat.
 * Does not: Know the Deck's real heights, or Steam's own scroll after a press.
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../../knowledge-library/kbNoteUsedByAnswer", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../../knowledge-library/kbNoteUsedByAnswer")>()),
  kbNotesUsedByAnswer: (notes: unknown) => notes,
}));

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

const PANE_TOP = 24;
/** Where the block's header stands in the pane's content, and how far under the pane's top the scroll puts it. */
const HEADER_AT = 500;
const TOP_GAP = 4;

const TURN: AskThreadCollapsedTurn = {
  id: "t1",
  question: "is there a day limit in pikmin 2",
  answer: "No, Pikmin 2 has no day limit.",
  transparency: {
    route: "ollama",
    success: true,
    context_chips: [{ id: "kb", rank: 1, label: "KB", attached: true, tier_class: "", body: { title: "t", paths: [], bullets: [] } }],
    overflow_skips: [],
    kb_attached_notes: [
      {
        name: "Starting out in Pikmin 2",
        kind: "mechanic",
        card: "There is no day limit this time.",
        trust_tier: "wiki_verified",
        source_host: "www.pikminwiki.com",
        source_license: "CC-BY-SA-4.0",
        domain: "strategy",
        game_title: "Pikmin 2",
      },
    ],
  },
};

function chat(redraw: number): React.ReactElement {
  const props = {
    fullBleedRowStyle: {},
    isAsking: false,
    selectedAttachment: null,
    ollamaContext: {},
    unifiedInput: "x".repeat(redraw),
    showSlowWarning: false,
    latencyWarningSeconds: 30,
    ollamaResponse: "",
    elapsedSeconds: null,
    lastApplied: null,
    canSaveDesktopNote: false,
    onOpenDesktopNoteSave: () => {},
    askMode: "strategy",
    askThreadCollapsed: [TURN],
    expandedTurnKey: TURN.id,
    askThreadDisplayQuestion: "",
    lastExchange: null,
  } as unknown as MainTabChatTranscriptProps;
  return (
    <div className="Tabs_TabContentsScroll" data-pane="">
      <MainTabChatTranscript {...props} />
    </div>
  );
}

function mount() {
  const view = render(chat(0));
  const pane = view.container.querySelector<HTMLElement>("[data-pane]")!;
  let scrollTop = 0;
  Object.defineProperty(pane, "scrollTop", { configurable: true, get: () => scrollTop, set: (v: number) => (scrollTop = v) });
  Object.defineProperty(pane, "scrollHeight", { configurable: true, value: 2000 });
  Object.defineProperty(pane, "clientHeight", { configurable: true, value: 366 });
  const box = (top: number) => ({ top, bottom: top + 20, left: 0, right: 300, width: 300, height: 20, x: 0, y: top }) as DOMRect;
  vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return box(this === pane ? PANE_TOP : PANE_TOP + HEADER_AT - scrollTop);
  });
  const block = () => view.container.querySelector<HTMLElement>(".bonsai-kb-notes-block")!;
  return {
    press: () => fireEvent.click(block()),
    redraw: (n: number) => view.rerender(chat(n)),
    isOpen: () => block().textContent!.includes("There is no day limit this time."),
    scrollTop: () => scrollTop,
  };
}

const frame = () => act(async () => void (await vi.advanceTimersByTimeAsync(17)));

describe('opening "From the notes"', () => {
  beforeEach(() => void vi.useFakeTimers());
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("scrolls its header to the top of the panel", async () => {
    const c = mount();
    c.press();
    await frame();
    expect(c.isOpen()).toBe(true);
    expect(c.scrollTop()).toBe(HEADER_AT - TOP_GAP);
  });

  it("still does when the screen redraws in the instant after the press", async () => {
    const c = mount();
    c.press();
    c.redraw(1);
    await frame();
    expect(c.isOpen()).toBe(true);
    expect(c.scrollTop()).toBe(HEADER_AT - TOP_GAP);
  });

  it("does it at the next frame even while redraws keep coming", async () => {
    const c = mount();
    c.press();
    for (let n = 1; n <= 5; n++) {
      c.redraw(n);
      await act(async () => void (await vi.advanceTimersByTimeAsync(4)));
    }
    expect(c.scrollTop()).toBe(HEADER_AT - TOP_GAP);
  });

  it("does not scroll when it is closed again at once", async () => {
    const c = mount();
    c.press();
    c.press();
    await frame();
    expect(c.isOpen()).toBe(false);
    expect(c.scrollTop()).toBe(0);
  });
});

/**
 * Title: The memory bar's words, its rail and A on it (plan 108b, board 7 card 2C)
 * Purpose: Pin what P108B-TAB-LINE-01 reads on the bar: "AI in memory: 5.9 GB" with the rail at that share of the
 *          Deck's 16 GB; "Nothing loaded"; A with the AI loaded and all quiet (the rail empties at the press, "Freed
 *          about 5.9 GB", then "Nothing loaded"); A while an answer is being written (the answering words, then
 *          "Nothing loaded" once the let-go has happened by itself); A with nothing loaded ("Nothing was loaded" for a
 *          moment); a failed reading keeps the last one and shows no error; it reads as it appears, every 10 seconds
 *          while the panel shows, and not at all while the panel is closed or once it is gone. With the AI on a PC the
 *          Ollama tab draws no bar and reads nothing.
 *          Plan 110c (P110C-TAB-BAR, board 9 card c1-A drawn folded as c2-A): a reading with the Deck's total draws
 *          the head line, three parts with their exact bytes and a key of three rows; a game is always folded into
 *          "Everything else", whatever the reading says about it; a reading with no total keeps today's bar; the
 *          press's words stand in for the head line, and freeing moves the AI's part into free.
 * Used for: OllamaMemoryBar.tsx, useOllamaMemoryBar.ts, OllamaTab.tsx.
 * Does not: Walk the D-pad (OllamaTab.memoryBarWalk.test.tsx does) or reach the back end (tests/
 *           test_ollama_free_memory_button.py does): the two methods are answered by the fake back end here.
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { toaster, useQuickAccessVisible } from "@decky/api";
import { useRef } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { OllamaMemoryBar } from "./OllamaMemoryBar";
import { MEMORY_BAR_FREED_MS, MEMORY_BAR_REFRESH_MS, MEMORY_BAR_SAY_MS, MEMORY_BAR_WAITING_REFRESH_MS } from "./useOllamaMemoryBar";
import { OllamaTab } from "./OllamaTab";
import { ollamaProps } from "../../test-harness/ringTestProps";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";

const GIB = 1024 * 1024 * 1024;
const LOADED = Math.round(5.9 * GIB);
const READ = "get_ollama_memory_in_use";
/* The Deck's numbers, near what it reads: 14.5 GB in all, the AI 5.9, everything else 6.0, free 2.6. */
const TOTAL = Math.round(14.5 * GIB);
const OTHER = Math.round(6.0 * GIB);
const FREE_NOW = TOTAL - LOADED - OTHER;
const FREE = "free_ollama_memory_now";
const ANSWERING = "The AI is answering. It will be let go when it finishes.";

function Bar() {
  const host = useRef<HTMLDivElement>(null);
  return <OllamaMemoryBar hostRef={host} onMoveUp={() => true} onMoveDown={() => true} />;
}

/** Let the fake back end's answers arrive (each is a resolved promise) without moving the clock. */
const settle = () => act(async () => {
  for (let i = 0; i < 5; i++) await Promise.resolve();
});
const tick = (ms: number) => act(async () => {
  await vi.advanceTimersByTimeAsync(ms);
});
const reading = (loaded: number, waiting = false) => setRpcHandler(READ, () => ({ reachable: true, loaded_bytes: loaded, waiting }));
/** A reading with the Deck's whole memory, as plan 110c's back end answers. */
const split = (r: { ai: number; total?: number | null; free?: number | null; other?: number | null; game?: number | null; state?: string; waiting?: boolean }) =>
  setRpcHandler(READ, () => ({
    reachable: true,
    loaded_bytes: r.ai,
    waiting: r.waiting ?? false,
    total_bytes: r.total === undefined ? TOTAL : r.total,
    free_bytes: r.free === undefined ? FREE_NOW : r.free,
    other_bytes: r.other === undefined ? OTHER : r.other,
    game_bytes: r.game ?? null,
    game_state: r.state ?? "off",
  }));
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method).length;

async function mount() {
  const view = render(<Bar />);
  await settle();
  const bar = () => view.container.querySelector<HTMLButtonElement>("[data-bonsai-memory-bar]")!;
  const fill = () => view.container.querySelector<HTMLElement>("[data-bonsai-memory-bar-fill]")!.style.width;
  const parts = () =>
    Array.from(view.container.querySelectorAll<HTMLElement>("[data-bonsai-memory-part]")).map((el) => ({
      part: el.dataset.bonsaiMemoryPart,
      bytes: Number(el.dataset.bytes),
      width: parseFloat(el.style.width),
      background: el.style.background,
    }));
  const key = () => Array.from(view.container.querySelectorAll<HTMLElement>("[data-bonsai-memory-key]")).map((el) => el.textContent);
  return { view, bar, fill, parts, key, words: () => bar().textContent };
}

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  vi.mocked(useQuickAccessVisible).mockReturnValue(true);
  vi.mocked(toaster.toast).mockClear();
});
afterEach(() => {
  cleanup();
  vi.mocked(useQuickAccessVisible).mockReturnValue(false);
  vi.useRealTimers();
});

describe("what the bar reads", () => {
  it("loaded: 'AI in memory: 5.9 GB', the rail filled to that share of the Deck's 16 GB", async () => {
    reading(LOADED);
    const b = await mount();
    expect(b.words()).toBe("AI in memory: 5.9 GB");
    expect(parseFloat(b.fill())).toBeCloseTo((5.9 / 16) * 100, 3);
  });

  it("nothing loaded, and Ollama not answering at all: 'Nothing loaded', an empty rail", async () => {
    reading(0);
    const b = await mount();
    expect(b.words()).toBe("Nothing loaded");
    expect(b.fill()).toBe("0%");
    b.view.unmount();
    setRpcHandler(READ, () => ({ reachable: false, loaded_bytes: 0, waiting: false }));
    expect((await mount()).words()).toBe("Nothing loaded");
  });

  it("a failed reading keeps the last one and shows no error", async () => {
    reading(LOADED);
    const b = await mount();
    setRpcHandler(READ, () => {
      throw new Error("Ollama did not answer");
    });
    await tick(MEMORY_BAR_REFRESH_MS);
    expect(b.words()).toBe("AI in memory: 5.9 GB");
    expect(toaster.toast).not.toHaveBeenCalled();
  });
});

describe("A on the bar", () => {
  it("loaded and all quiet: 'Freeing memory…' at the press, then 'Freed 5.9 GB · next answer about 8 s slower' for 4 s, then 'Nothing loaded'", async () => {
    reading(LOADED);
    let answer: (v: unknown) => void = () => {};
    setRpcHandler(FREE, () => new Promise((r) => (answer = r)));
    const b = await mount();
    fireEvent.click(b.bar());
    expect(b.fill(), "the rail empties at the press itself, before the back end answers").toBe("0%");
    expect(b.words(), "the words change at the press, not when the back end answers").toBe("Freeing memory…");
    await tick(1500);
    expect(b.words(), "still waiting for the back end").toBe("Freeing memory…");
    reading(0);
    answer({ state: "let_go", freed_bytes: LOADED, loaded_bytes: 0 });
    await settle();
    expect(b.words()).toBe("Freed 5.9 GB · next answer about 8 s slower");
    expect(b.fill()).toBe("0%");
    await tick(MEMORY_BAR_FREED_MS - 1);
    expect(b.words(), "the freed line stays the full 4 s").toBe("Freed 5.9 GB · next answer about 8 s slower");
    await tick(1);
    expect(b.words()).toBe("Nothing loaded");
    expect(calls(FREE)).toBe(1);
  });

  it("while an answer is being written: the answering words, the rail stays; 'Nothing loaded' once the let-go has happened by itself", async () => {
    reading(LOADED);
    setRpcHandler(FREE, () => ({ state: "waiting", freed_bytes: 0, loaded_bytes: LOADED }));
    const b = await mount();
    reading(LOADED, true);
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()).toBe(ANSWERING);
    expect(b.words()).not.toContain("Freeing");
    expect(parseFloat(b.fill())).toBeCloseTo((5.9 / 16) * 100, 3);
    await tick(MEMORY_BAR_WAITING_REFRESH_MS);
    expect(b.words(), "still answering: the let-go waits").toBe(ANSWERING);
    reading(0); /* the answer ended and the waiting task let the AI go */
    await tick(MEMORY_BAR_WAITING_REFRESH_MS);
    expect(b.words()).toBe("Nothing loaded");
    expect(calls(FREE), "the let-go happens by itself: the bar never presses again").toBe(1);
  });

  it("nothing loaded: 'Nothing was loaded' for a moment, then 'Nothing loaded'", async () => {
    reading(0);
    const b = await mount();
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()).toBe("Nothing was loaded");
    expect(b.words()).not.toContain("Freeing");
    await tick(MEMORY_BAR_SAY_MS);
    expect(b.words()).toBe("Nothing loaded");
  });

  it("two quick presses send one let-go", async () => {
    reading(LOADED);
    setRpcHandler(FREE, () => new Promise(() => {}));
    const b = await mount();
    fireEvent.click(b.bar());
    fireEvent.click(b.bar());
    await settle();
    expect(calls(FREE)).toBe(1);
  });

  it("a press the back end could not finish reads again and shows what is really loaded, with no error", async () => {
    reading(LOADED);
    setRpcHandler(FREE, () => ({ state: "refused", freed_bytes: 0, loaded_bytes: LOADED }));
    const b = await mount();
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()).toBe("AI in memory: 5.9 GB");
    expect(parseFloat(b.fill())).toBeCloseTo((5.9 / 16) * 100, 3);
    expect(toaster.toast).not.toHaveBeenCalled();
  });
});

describe("when the bar reads", () => {
  it("once as it appears, every 10 seconds while the panel shows, and never once it is gone", async () => {
    reading(LOADED);
    const b = await mount();
    expect(calls(READ)).toBe(1);
    await tick(MEMORY_BAR_REFRESH_MS);
    expect(calls(READ)).toBe(2);
    await tick(MEMORY_BAR_REFRESH_MS - 1);
    expect(calls(READ)).toBe(2);
    b.view.unmount();
    await tick(MEMORY_BAR_REFRESH_MS * 3);
    expect(calls(READ)).toBe(2);
  });

  it("nothing at all while the panel is closed, and once as it opens again", async () => {
    vi.mocked(useQuickAccessVisible).mockReturnValue(false);
    reading(LOADED);
    const b = await mount();
    await tick(MEMORY_BAR_REFRESH_MS * 3);
    expect(calls(READ)).toBe(0);
    vi.mocked(useQuickAccessVisible).mockReturnValue(true);
    b.view.rerender(<Bar />);
    await settle();
    expect(calls(READ)).toBe(1);
    expect(b.words()).toBe("AI in memory: 5.9 GB");
  });
});

describe("only with the AI on this Deck", () => {
  for (const onDeck of [true, false]) {
    it(`the Ollama tab with Waiting and memory open and the AI ${onDeck ? "on this Deck draws the bar and reads it" : "on a PC draws no bar and reads nothing"}`, async () => {
      resetFoldedTabsForTests();
      setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
      const view = render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={onDeck} />);
      await settle();
      expect(view.container.querySelector("[data-bonsai-memory-bar]") !== null).toBe(onDeck);
      expect(calls(READ)).toBe(onDeck ? 1 : 0);
    });
  }
});

describe("the Deck's whole memory (plan 110c, card c1-A drawn folded)", () => {
  const head = (used: string) => `Memory: ${used} of 14.5 GB in use`;

  it("a reading with the total: the head line, three parts with their exact bytes and shares, a key of three rows", async () => {
    split({ ai: LOADED });
    const b = await mount();
    expect(b.words()?.startsWith(head("11.9"))).toBe(true);
    expect(b.parts().map((p) => [p.part, p.bytes])).toEqual([
      ["ai", LOADED],
      ["other", OTHER],
      ["free", FREE_NOW],
    ]);
    expect(b.parts()[0]!.width).toBeCloseTo((LOADED / TOTAL) * 100, 2);
    expect(b.parts()[1]!.width).toBeCloseTo((OTHER / TOTAL) * 100, 2);
    expect(b.parts()[2]!.width).toBeCloseTo((FREE_NOW / TOTAL) * 100, 2);
    expect(b.parts()[0]!.background).toBe("rgb(119, 196, 218)");
    expect(b.parts()[1]!.background).toBe("rgb(92, 101, 115)");
    expect(b.parts()[2]!.background).toContain("repeating-linear-gradient");
    expect(b.key()).toEqual(["bonsAI's AI5.9 GB", "Everything else6.0 GB", "Free2.6 GB"]);
    expect(b.words()).not.toContain("AI in memory");
  });

  for (const [state, game] of [["off", null], ["unreadable", null], ["no_game", null], ["read", Math.round(3.3 * GIB)]] as const) {
    it(`the game is folded into "Everything else" with game_state "${state}": no game part, no game word`, async () => {
      split({ ai: LOADED, other: game ? OTHER - game : OTHER, game, state });
      const b = await mount();
      expect(b.parts().map((p) => p.part)).toEqual(["ai", "other", "free"]);
      expect(b.parts()[1]!.bytes).toBe(OTHER);
      expect(b.words()?.toLowerCase()).not.toContain("game");
    });
  }

  it("the AI not loaded: its row reads 0 GB and the head line stays (no 'Nothing loaded')", async () => {
    split({ ai: 0, other: OTHER, free: TOTAL - OTHER });
    const b = await mount();
    expect(b.words()?.startsWith(head("6.0"))).toBe(true);
    expect(b.key()[0]).toBe("bonsAI's AI0 GB");
    expect(b.parts()[0]!.width).toBe(0);
    expect(b.words()).not.toContain("Nothing loaded");
  });

  for (const total of [undefined, null, 0] as const) {
    it(`a reading with ${total === undefined ? "no total at all" : `a total of ${total}`} draws exactly today's bar`, async () => {
      if (total === undefined) reading(LOADED);
      else split({ ai: LOADED, total });
      const b = await mount();
      expect(b.words()).toBe("AI in memory: 5.9 GB");
      expect(parseFloat(b.fill())).toBeCloseTo((5.9 / 16) * 100, 3);
      expect(b.parts()).toEqual([]);
    });
  }

  it("A: 'Freeing memory…' stands in for the head line and the AI's part is an outline; the freed line, the AI's part moved into free; then the head line again", async () => {
    split({ ai: LOADED });
    let answer: (v: unknown) => void = () => {};
    setRpcHandler(FREE, () => new Promise((r) => (answer = r)));
    const b = await mount();
    fireEvent.click(b.bar());
    expect(b.words()?.startsWith("Freeing memory…")).toBe(true);
    expect(b.words()).not.toContain("Memory: ");
    expect(b.parts()[0]!.background).toBe("transparent");
    split({ ai: 0, other: OTHER, free: TOTAL - OTHER });
    answer({ state: "let_go", freed_bytes: LOADED, loaded_bytes: 0 });
    await settle();
    expect(b.words()?.startsWith("Freed 5.9 GB · next answer about 8 s slower")).toBe(true);
    expect(b.parts().map((p) => p.bytes)).toEqual([0, OTHER, FREE_NOW + LOADED]);
    expect(b.key()[0]).toBe("bonsAI's AI0 GB");
    await tick(MEMORY_BAR_FREED_MS);
    expect(b.words()?.startsWith(head("6.0"))).toBe(true);
  });

  it("the freed line says the size the AI's row showed, not Ollama's own lower number; today's bar keeps Ollama's", async () => {
    const OLLAMA_OWN = Math.round(1.7 * GIB);
    const TRUE_SIZE = Math.round(2.3 * GIB);
    split({ ai: TRUE_SIZE, other: OTHER, free: TOTAL - OTHER - TRUE_SIZE });
    setRpcHandler(FREE, () => ({ state: "let_go", freed_bytes: OLLAMA_OWN, loaded_bytes: 0 }));
    const b = await mount();
    expect(b.key()[0]).toBe("bonsAI's AI2.3 GB");
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()?.startsWith("Freed 2.3 GB · next answer about 8 s slower")).toBe(true);
    b.view.unmount();
    reading(TRUE_SIZE);
    const today = await mount();
    fireEvent.click(today.bar());
    await settle();
    expect(today.words()).toBe("Freed 1.7 GB · next answer about 8 s slower");
  });

  it("A with nothing loaded: 'Nothing was loaded' for a moment, then the head line", async () => {
    split({ ai: 0, other: OTHER, free: TOTAL - OTHER });
    const b = await mount();
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()?.startsWith("Nothing was loaded")).toBe(true);
    await tick(MEMORY_BAR_SAY_MS);
    expect(b.words()?.startsWith(head("6.0"))).toBe(true);
  });

  it("while an answer is being written: the answering line stands in for the head line, the parts stay", async () => {
    split({ ai: LOADED });
    setRpcHandler(FREE, () => ({ state: "waiting", freed_bytes: 0, loaded_bytes: LOADED }));
    const b = await mount();
    split({ ai: LOADED, waiting: true });
    fireEvent.click(b.bar());
    await settle();
    expect(b.words()?.startsWith(ANSWERING)).toBe(true);
    expect(b.parts()[0]!.bytes).toBe(LOADED);
  });
});

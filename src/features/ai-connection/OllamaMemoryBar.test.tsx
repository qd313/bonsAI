/**
 * Title: The memory bar's words, its rail and A on it (plan 108b, board 7 card 2C)
 * Purpose: Pin what P108B-TAB-LINE-01 reads on the bar: "AI in memory: 5.9 GB" with the rail at that share of the
 *          Deck's 16 GB; "Nothing loaded"; A with the AI loaded and all quiet (the rail empties at the press, "Freed
 *          about 5.9 GB", then "Nothing loaded"); A while an answer is being written (the answering words, then
 *          "Nothing loaded" once the let-go has happened by itself); A with nothing loaded ("Nothing was loaded" for a
 *          moment); a failed reading keeps the last one and shows no error; it reads as it appears, every 10 seconds
 *          while the panel shows, and not at all while the panel is closed or once it is gone. With the AI on a PC the
 *          Ollama tab draws no bar and reads nothing.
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
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method).length;

async function mount() {
  const view = render(<Bar />);
  await settle();
  const bar = () => view.container.querySelector<HTMLButtonElement>("[data-bonsai-memory-bar]")!;
  const fill = () => view.container.querySelector<HTMLElement>("[data-bonsai-memory-bar-fill]")!.style.width;
  return { view, bar, fill, words: () => bar().textContent };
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
    it(`the Ollama tab with Connection tuning open and the AI ${onDeck ? "on this Deck draws the bar and reads it" : "on a PC draws no bar and reads nothing"}`, async () => {
      resetFoldedTabsForTests();
      setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
      const view = render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={onDeck} />);
      await settle();
      expect(view.container.querySelector("[data-bonsai-memory-bar]") !== null).toBe(onDeck);
      expect(calls(READ)).toBe(onDeck ? 1 : 0);
    });
  }
});

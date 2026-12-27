/**
 * Title: The "Enable local knowledge base" chip never shows while the knowledge base is on
 * Purpose: Pin the fix for the roadmap's "The 'Enable local knowledge base' chip showed while the
 *          knowledge base was on" (plan 70 flow L7; again in plan72-F4-TIP.json, right after an
 *          answer that had used the knowledge base).
 * Used for: useSuggestedPromptChips.
 * Solves: The Ask hook reseeds the chips after every answer from inside applyBackgroundStatusToUi,
 *         a useCallback that does not list reseedSuggestedPrompts among its dependencies. It kept
 *         the copy from its first render, when the knowledge-base setting still read its UI
 *         default (off) because settings had not loaded yet, so every after-answer reseed drew
 *         from the pool that still holds the "Enable local knowledge base" chip. These tests hold
 *         an early copy the same way.
 */
import { Router } from "@decky/ui";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSuggestedPromptChips, type UseSuggestedPromptChipsArgs } from "./useSuggestedPromptChips";
import { LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT, setFrozenTestChips } from "./presets";
import { fetchSessionRagChipCandidates } from "./sessionRagChipCandidates";
import { getSessionRagCarouselCandidates, setSessionRagCarouselCandidates } from "./composePresetSeedsWithSessionRag";
import { saveActiveChatSlotId } from "../plugin-shell/pluginStorage";

vi.mock("./sessionRagChipCandidates", () => ({
  fetchSessionRagChipCandidates: vi.fn(async () => []),
}));

const base: UseSuggestedPromptChipsArgs = {
  survivalPeek: null,
  trackedRunningAppId: "",
  useLocalKnowledgeBase: false,
  settingsLoaded: false,
};

const kbChipShown = (texts: string[]) => texts.includes(LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT);

describe("useSuggestedPromptChips: no 'Enable local knowledge base' chip while it is on", () => {
  beforeEach(() => {
    setFrozenTestChips([]);
  });

  it("a reseed held from before settings loaded still reads the setting as it is now", async () => {
    const { result, rerender } = renderHook((args: UseSuggestedPromptChipsArgs) => useSuggestedPromptChips(args), {
      initialProps: base,
    });
    // The Ask hook's copy, taken on the first render (setting still at its default, off).
    const heldReseed = result.current.reseedSuggestedPrompts;

    // Settings load: the knowledge base is on.
    rerender({ ...base, useLocalKnowledgeBase: true, settingsLoaded: true });

    // Many after-answer reseeds through the held copy; "general" follow-ups include that chip.
    for (let i = 0; i < 300; i++) {
      await act(async () => {
        await heldReseed("contextual", "general", true);
      });
      const texts = result.current.suggestedPrompts.map((p) => p.text);
      expect(kbChipShown(texts), `reseed ${i}: ${texts.join(" | ")}`).toBe(false);
    }
  });

  it("chips kept from before (the reopen snapshot) lose that chip once the setting reads on", () => {
    const { result } = renderHook(() =>
      useSuggestedPromptChips({
        ...base,
        useLocalKnowledgeBase: true,
        survivalPeek: {
          suggestedPrompts: [
            { text: "Why is my Deck running hot?", category: "thermal" },
            { text: LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT, category: "general" },
            { text: "How do I fix stuttering?", category: "performance" },
          ],
        } as unknown as UseSuggestedPromptChipsArgs["survivalPeek"],
      }),
    );
    expect(kbChipShown(result.current.suggestedPrompts.map((p) => p.text))).toBe(false);
  });
});

describe("useSuggestedPromptChips: a changed spoiler setting asks for the game's chips again", () => {
  it("saves first, then draws the row from the new list; settings loading is not a change", async () => {
    const boss = { text: "How do I beat Boss1?", category: "strategy", domain: "strategy" };
    const item = { ...boss, text: "How do I use Item4?" };
    const steps: string[] = [];
    let covered = false;
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async () => {
      steps.push("fetch");
      return [covered ? item : boss];
    });
    const args = {
      ...base,
      useLocalKnowledgeBase: true,
      saveSettingsNow: async () => {
        steps.push("save");
        covered = true;
      },
    };
    const { result, rerender } = renderHook((p: UseSuggestedPromptChipsArgs) => useSuggestedPromptChips(p), {
      initialProps: { ...args, spoilerSetting: "default" },
    });
    const show = (spoilerSetting: string, settingsLoaded: boolean) =>
      act(async () => rerender({ ...args, spoilerSetting, settingsLoaded }));
    try {
      await show("open", false);
      expect(steps).toEqual([]);
      await show("open", true);
      expect(steps).toEqual(["fetch"]);
      expect(result.current.suggestedPrompts.map((p) => p.text)).toContain(boss.text);
      await show("default", true);
      expect(steps).toEqual(["fetch", "save", "fetch"]);
      const texts = result.current.suggestedPrompts.map((p) => p.text);
      expect(texts).toContain(item.text);
      expect(texts).not.toContain(boss.text);
    } finally {
      vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async () => []);
      setSessionRagCarouselCandidates([]);
    }
  });
});

describe("useSuggestedPromptChips: the closest notes lead only the row drawn right after an answer", () => {
  const game = (text: string, closest?: true) => ({
    text,
    category: "strategy",
    domain: "strategy",
    ...(closest ? { closest } : {}),
  });

  it("an after-answer reseed opens on the two closest chips; a later reseed of the cached list does not", async () => {
    vi.mocked(fetchSessionRagChipCandidates).mockResolvedValueOnce([
      game("How do I beat Boss1?", true),
      game("How do I use Item4?", true),
      game("How do I deal with Enemy0?"),
    ]);
    const { result } = renderHook(() =>
      // Settings not yet "loaded", so the cold-open reseed does not take the one prepared answer first.
      useSuggestedPromptChips({ ...base, useLocalKnowledgeBase: true, settingsLoaded: false }),
    );
    await act(async () => {
      await result.current.reseedSuggestedPrompts("contextual", "strategy", true);
    });
    expect(result.current.suggestedPrompts.slice(0, 2).map((p) => p.text)).toEqual([
      "How do I beat Boss1?",
      "How do I use Item4?",
    ]);
    // Nothing new was asked: the same game's list comes from the cache, and the closest are spent.
    // Every per-slot roll loses (0.99), so only the closest marks could put two game chips in front.
    const dice = vi.spyOn(Math, "random").mockReturnValue(0.99);
    try {
      await act(async () => {
        await result.current.reseedSuggestedPrompts("random");
      });
    } finally {
      dice.mockRestore();
    }
    const texts = result.current.suggestedPrompts.slice(0, 2).map((p) => p.text);
    expect(texts).not.toEqual(["How do I beat Boss1?", "How do I use Item4?"]);
    expect(result.current.suggestedPrompts.filter((p) => p.ragTip === true)).toHaveLength(1);
  });

  it("the list the rotation draws from carries the marks after an answer and loses them on a cached reseed", async () => {
    vi.mocked(fetchSessionRagChipCandidates).mockResolvedValueOnce([game("C1", true), game("C2", true), game("C3")]);
    const { result } = renderHook(() =>
      useSuggestedPromptChips({ ...base, useLocalKnowledgeBase: true, settingsLoaded: false }),
    );
    try {
      await act(async () => {
        await result.current.reseedSuggestedPrompts("contextual", "strategy", true);
      });
      expect(getSessionRagCarouselCandidates().filter((c) => c.closest).map((c) => c.text)).toEqual(["C1", "C2"]);
      await act(async () => {
        await result.current.reseedSuggestedPrompts("random");
      });
      expect(getSessionRagCarouselCandidates().some((c) => c.closest)).toBe(false);
      expect(getSessionRagCarouselCandidates().map((c) => c.text)).toEqual(["C1", "C2", "C3"]);
    } finally {
      setSessionRagCarouselCandidates([]);
    }
  });
});

/* The running game is read off Steam's router, as the hook itself reads it. */
const router = Router as unknown as { MainRunningApp: unknown };
const originalApp = router.MainRunningApp;
const run = (appid: number, name: string) => (router.MainRunningApp = { appid, display_name: name });
const bossOf = (appName: string) => ({ text: `How do I use ${appName} Relic?`, category: "strategy", domain: "strategy" });
const published = () => getSessionRagCarouselCandidates().map((c) => c.text);

describe("useSuggestedPromptChips: notes off, another game, notes back on", () => {
  afterEach(() => {
    router.MainRunningApp = originalApp;
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async () => []);
    setSessionRagCarouselCandidates([]);
    setFrozenTestChips([]);
  });

  it("keeps no button of the old game, and asks again once the notes are saved as on", async () => {
    const steps: string[] = [];
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async ({ appName }) => {
      steps.push(`fetch ${appName}`);
      return [bossOf(appName)];
    });
    const args = {
      ...base,
      settingsLoaded: true,
      useLocalKnowledgeBase: true,
      trackedRunningAppId: "1",
      saveSettingsNow: async () => {
        steps.push("save");
      },
    };
    run(1, "Hades");
    const { rerender } = renderHook((p: UseSuggestedPromptChipsArgs) => useSuggestedPromptChips(p), {
      initialProps: args,
    });
    await act(async () => {});
    expect(published()).toEqual([bossOf("Hades").text]);

    await act(async () => rerender({ ...args, useLocalKnowledgeBase: false }));
    run(2, "Portal 2");
    await act(async () => rerender({ ...args, useLocalKnowledgeBase: false, trackedRunningAppId: "2" }));
    expect(published()).toEqual([]);

    await act(async () => rerender({ ...args, trackedRunningAppId: "2" }));
    expect(steps).toEqual(["fetch Hades", "save", "fetch Portal 2"]);
    expect(published()).toEqual([bossOf("Portal 2").text]);
  });

  it("does not ask twice when the saved setting simply arrives", async () => {
    let fetches = 0;
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async () => {
      fetches += 1;
      return [];
    });
    const { rerender } = renderHook((p: UseSuggestedPromptChipsArgs) => useSuggestedPromptChips(p), {
      initialProps: base,
    });
    await act(async () => rerender({ ...base, useLocalKnowledgeBase: true, settingsLoaded: true }));
    expect(fetches).toBe(1);
  });
});

describe("useSuggestedPromptChips: another chat is opened", () => {
  afterEach(() => {
    saveActiveChatSlotId(null);
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(async () => []);
    setSessionRagCarouselCandidates([]);
  });

  const open = async (id: string | null) => act(async () => saveActiveChatSlotId(id));
  const mountWith = async (fetch: () => Promise<ReturnType<typeof bossOf>[]>) => {
    vi.mocked(fetchSessionRagChipCandidates).mockImplementation(fetch);
    const view = renderHook(() =>
      useSuggestedPromptChips({ ...base, useLocalKnowledgeBase: true, settingsLoaded: true }),
    );
    await act(async () => {});
    return view;
  };

  it("asks again, and the new chat's buttons take the place of the old ones", async () => {
    saveActiveChatSlotId("first");
    let name = "First";
    await mountWith(async () => [bossOf(name)]);
    expect(published()).toEqual([bossOf("First").text]);
    name = "Second";
    await open("second");
    expect(published()).toEqual([bossOf("Second").text]);
    name = "None";
    await open(null);
    expect(published()).toEqual([bossOf("None").text]);
  });

  it("does not ask when a question makes its own chat: the row stays as it is", async () => {
    let fetches = 0;
    const { result } = await mountWith(async () => {
      fetches += 1;
      return [];
    });
    const row = result.current.suggestedPrompts;
    await open("made-by-the-question");
    expect(fetches).toBe(1);
    expect(result.current.suggestedPrompts).toBe(row);
  });

  it("drops a late reply for the chat that was left", async () => {
    saveActiveChatSlotId("first");
    let answerLate: (v: ReturnType<typeof bossOf>[]) => void = () => undefined;
    let calls = 0;
    await mountWith(() => {
      calls += 1;
      return calls === 1
        ? new Promise((resolve) => (answerLate = resolve))
        : Promise.resolve([bossOf("Second")]);
    });
    await open("second");
    await act(async () => answerLate([bossOf("First")]));
    expect(published()).toEqual([bossOf("Second").text]);
  });
});

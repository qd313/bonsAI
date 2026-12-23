import { afterEach, describe, expect, it } from "vitest";
import {
  LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT,
  TEMP_CAROUSEL_FROZEN_TEXTS,
  TEMP_PRESET_CAROUSEL_FROZEN,
  detectPromptCategory,
  getContextualPresets,
  getRandomPresetExcluding,
  getRandomPresets,
  holdMsForPresetText,
  setFrozenTestChips,
  getFrozenTestChips,
  frozenTestChipsActive,
  SHOW_BETA_PRESET_CHIPS,
} from "./presets";
import { questionBypassesOllamaPcIpRequirement } from "../ask/flow/localOnlyAskCommands";

/** Regression tests for preset sampling and category detection heuristics. */
describe("presets", () => {
  // The runtime freeze is module-level state (see setFrozenTestChips), so every case here has to
  // clear it or it leaks into the sampling tests below and they fail for the wrong reason.
  afterEach(() => setFrozenTestChips([]));

  it("returns requested number of random presets when possible", () => {
    const presets = getRandomPresets(3);
    expect(presets.length).toBe(3);
  });

  it("detects category from explicit preset text", () => {
    expect(detectPromptCategory("Please help with battery optimization")).toBe("battery");
    expect(detectPromptCategory("How do I fix stuttering?")).toBe("troubleshooting");
    expect(detectPromptCategory("Diagnose a slow Ollama response")).toBe("ollama");
    expect(detectPromptCategory("How do I find Ollama on my LAN?")).toBe("ollama");
    expect(detectPromptCategory("What should I do if Ask times out?")).toBe("ollama");
    expect(detectPromptCategory("How do I use Find LAN on the Ollama tab?")).toBe("ollama");
    expect(detectPromptCategory("How do I bind a BonsAI quick-launch chord?")).toBe("controls");
    expect(detectPromptCategory("How do I enable token streaming?")).toBe("general");
    expect(detectPromptCategory("What should I expect while answers stream in?")).toBe("general");
  });

  it("detects category for the wave 2 preset refresh (2026-09-05)", () => {
    // These must hit the exact-preset-text match, not the keyword fallback. Three of the six
    // start with "how do i", which is itself a "strategy" keyword (CATEGORY_KEYWORDS) -- so if
    // the exact match ever stopped firing (e.g. a wording change added a "for ..." clause, which
    // detectPromptCategory strips before comparing), these would silently reclassify as
    // "strategy" instead of failing loudly. This test is the tripwire for that.
    expect(detectPromptCategory("How do I turn on Thinking mode?")).toBe("general");
    expect(detectPromptCategory("What does Kids master lock do?")).toBe("general");
    expect(detectPromptCategory("What is Caveman reply style?")).toBe("general");
    expect(detectPromptCategory("Where do your game tips come from?")).toBe("general");
    expect(detectPromptCategory("How do I start a new named chat?")).toBe("general");
    expect(detectPromptCategory("How do I ask about a game that isn't running?")).toBe("general");
  });

  // The same twenty questions as tests/test_power_words_need_company.py. A power button is a
  // suggestion from one of these three topics.
  const POWER_TOPICS = ["battery", "performance", "thermal"];
  it.each([
    "In Portal 2 what is the thermal discouragement beam",
    "How do I raise the water in the water temple?",
    "How do I get past the giant fan in this level?",
    "Where does the battery go in the battery puzzle?",
    "How do I get a speed boost in this race?",
    "Why does my plasma rifle overheat so fast?",
    "Which overclock is best for the Gunner?",
    "How do I earn Watts at the dens?",
    "How do I get a better performance rank on this mission?",
    "How do I beat the loud summon in Final Fantasy?",
    "Where is the Temple Knight?",
    "What are the best fps games on sale?",
  ])("a game question brings no power button: %s", (question) => {
    for (let i = 0; i < 25; i += 1) {
      const shown = getContextualPresets(detectPromptCategory(question), 3);
      expect(shown.filter((p) => POWER_TOPICS.includes(p.category)).map((p) => p.text)).toEqual([]);
    }
  });

  it("a piece of a longer word is not a power word", () => {
    expect(detectPromptCategory("Is Final Fantasy a long story?")).toBe("general");
    expect(detectPromptCategory("Where is the village with the red flag?")).toBe("general");
  });

  // The topic each one had before the words needed company.
  it.each([
    ["My Deck runs hot in Portal 2", "general"],
    ["How do I save battery life?", "battery"],
    ["game stutters on my Deck", "troubleshooting"],
    ["Is my Deck thermal throttling in Elden Ring?", "thermal"],
    ["What TDP should I use for this game?", "battery"],
    ["My battery drains too fast, what can I change?", "battery"],
    ["How can I improve performance in Cyberpunk 2077?", "performance"],
    ["Why does the fps drop in the city?", "performance"],
    ["Why is my Deck's fan so loud?", "thermal"],
    ["My Deck overheats when I play Baldur's Gate 3", "thermal"],
  ])("a Deck question keeps its power buttons: %s", (question, topic) => {
    expect(detectPromptCategory(question)).toBe(topic);
    const shown = getContextualPresets(topic, 3);
    expect(shown.some((p) => POWER_TOPICS.includes(p.category))).toBe(true);
  });

  it("returns contextual presets with requested length", () => {
    const presets = getContextualPresets("performance", 3);
    expect(presets.length).toBe(3);
  });

  it("when TEMP_PRESET_CAROUSEL_FROZEN is on, random and contextual triples match TEMP_CAROUSEL_FROZEN_TEXTS", () => {
    if (!TEMP_PRESET_CAROUSEL_FROZEN) return;
    // The frozen list may be longer than the carousel's three slots (a whole QA batch staged in
    // one deploy); the first three fill it and rotation walks the rest.
    const want = [...TEMP_CAROUSEL_FROZEN_TEXTS].slice(0, 3);
    expect(getRandomPresets(3).map((p) => p.text)).toEqual(want);
    expect(getContextualPresets("performance", 3).map((p) => p.text)).toEqual(want);
  });

  it("when carousel is not frozen, preset sampling is not locked to the frozen testing triple", () => {
    if (TEMP_PRESET_CAROUSEL_FROZEN) return;
    const key = [...TEMP_CAROUSEL_FROZEN_TEXTS].join("\0");
    let sawOtherRandom = false;
    let sawOtherContextual = false;
    for (let i = 0; i < 40; i++) {
      if (getRandomPresets(3).map((p) => p.text).join("\0") !== key) sawOtherRandom = true;
      if (getContextualPresets("performance", 3).map((p) => p.text).join("\0") !== key) sawOtherContextual = true;
      if (sawOtherRandom && sawOtherContextual) break;
    }
    expect(sawOtherRandom).toBe(true);
    expect(sawOtherContextual).toBe(true);
  });

  it("holdMsForPresetText clamps by length, at the pace it is given", () => {
    const pace = { msPerChar: 100, minHoldMs: 4000, maxHoldMs: 9000 };
    expect(holdMsForPresetText("a", pace)).toBe(4000);
    expect(holdMsForPresetText("x".repeat(200), pace)).toBe(9000);
    expect(holdMsForPresetText("x".repeat(60), pace)).toBe(6000);
  });

  it("getRandomPresetExcluding avoids listed texts when possible", () => {
    const all = getRandomPresets(50).map((p) => p.text);
    const exclude = new Set(all.slice(0, all.length - 1));
    const one = getRandomPresetExcluding(exclude);
    expect(exclude.has(one.text)).toBe(false);
  });

  it("excludes KB-advice static seed when useLocalKnowledgeBase is on (all samplers)", () => {
    for (let i = 0; i < 40; i++) {
      const random = getRandomPresets(50, { useLocalKnowledgeBase: true });
      expect(random.some((p) => p.text === LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT)).toBe(false);
      const contextual = getContextualPresets("performance", 50, { useLocalKnowledgeBase: true });
      expect(contextual.some((p) => p.text === LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT)).toBe(false);
      const excluding = getRandomPresetExcluding(new Set(), { useLocalKnowledgeBase: true });
      expect(excluding.text).not.toBe(LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT);
    }
  });

  it("includes KB-advice static seed when useLocalKnowledgeBase is off", () => {
    const all = getRandomPresets(50, { useLocalKnowledgeBase: false });
    expect(all.some((p) => p.text === LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT)).toBe(true);
  });
});

describe("frozen test chips", () => {
  afterEach(() => setFrozenTestChips([]));

  const BATCH = [
    "how do i deal with the exploders",
    "what is red sugar for",
    "how do i beat the twins",
  ];

  it("drives the carousel with arbitrary text that is not a built-in preset", () => {
    // The whole reason this exists: TEMP_CAROUSEL_FROZEN_TEXTS resolves entries against
    // PRESET_PROMPTS and skips misses, so a real QA question could never be frozen.
    setFrozenTestChips(BATCH);
    expect(getRandomPresets(3).map((p) => p.text)).toEqual(BATCH);
    expect(getContextualPresets("performance", 3).map((p) => p.text)).toEqual(BATCH);
  });

  it("badges frozen chips so a batch is never mistaken for real carousel output", () => {
    setFrozenTestChips(BATCH);
    expect(getRandomPresets(3).every((p) => p.testChip === true)).toBe(true);
  });

  it("keeps rotation inside the batch instead of drifting back to sampled prompts", () => {
    setFrozenTestChips(BATCH);
    const next = getRandomPresetExcluding(new Set([BATCH[0]!, BATCH[1]!]));
    expect(next.text).toBe(BATCH[2]);
  });

  it("walks a batch longer than the three slots", () => {
    const long = [...BATCH, "how do i sink underwater"];
    setFrozenTestChips(long);
    const next = getRandomPresetExcluding(new Set(long.slice(0, 3)));
    expect(next.text).toBe("how do i sink underwater");
  });

  it("treats fewer than three entries as off, rather than showing a short carousel", () => {
    setFrozenTestChips(["only one"]);
    expect(frozenTestChipsActive()).toBe(false);
    expect(getRandomPresets(3).some((p) => p.text === "only one")).toBe(false);
  });

  it("trims and drops blank entries when the batch is set", () => {
    setFrozenTestChips(["  a  ", "", "b", "c"]);
    expect(getFrozenTestChips()).toEqual(["a", "b", "c"]);
  });

  it("clears back to normal sampling", () => {
    setFrozenTestChips(BATCH);
    setFrozenTestChips([]);
    expect(frozenTestChipsActive()).toBe(false);
    expect(getRandomPresets(3).some((p) => p.testChip)).toBe(false);
  });
});

describe("suggestion chip pool", () => {
  it("never offers a typed command as a suggestion chip (plan 70, flow L6)", () => {
    // "bonsai:vac-check" sat in the chip list and rotated through the chips like a question.
    // A raw typed command, such as the shortcut-setup and note commands.
    const isCommand = (text: string) =>
      questionBypassesOllamaPcIpRequirement(text) && /^\/?\s*bonsai:/i.test(text);
    for (const options of [undefined, { useLocalKnowledgeBase: true }]) {
      expect(getRandomPresets(500, options).some((p) => isCommand(p.text))).toBe(false);
      for (const category of ["troubleshooting", "ollama", "general"]) {
        expect(getContextualPresets(category, 500, options).some((p) => isCommand(p.text))).toBe(false);
      }
      for (let i = 0; i < 300; i++) {
        expect(isCommand(getRandomPresetExcluding(new Set(), options).text)).toBe(false);
      }
    }
  });
});

// Plan 72 lane 8 (0.6.0): chips for features that are unbuilt, shelved or cannot do what they
// say must never reach a player. They stay in the file for later; SHOW_BETA_PRESET_CHIPS brings
// them back.
describe("unfinished chips stay hidden", () => {
  const HIDDEN = [
    "How do I enable token streaming?",
    "What should I expect while answers stream in?",
    "Can you set a quiet fan profile?",
    "What does my Proton log say about the last crash?",
    "Are there issues with my Steam Input layout?",
    "Suggest mods or tweaks for this game",
    "Open Steam Input config",
    "How do I bind a BonsAI quick-launch chord?",
    "How do I find Ollama on my LAN?",
    "How do I use Find LAN on the Ollama tab?",
  ];
  afterEach(() => setFrozenTestChips([]));

  it("the flag that brings them back is off", () => {
    expect(SHOW_BETA_PRESET_CHIPS).toBe(false);
  });

  it("no sampler can pick one, with or without the knowledge base on", () => {
    for (const useLocalKnowledgeBase of [false, true]) {
      const opts = { useLocalKnowledgeBase };
      // Asking for more than the pool returns the whole pool.
      const whole = getRandomPresets(10_000, opts).map((p) => p.text);
      expect(whole.length).toBeGreaterThan(20);
      for (const cat of ["performance", "controls", "troubleshooting", "ollama", "general", "thermal", "nope"]) {
        whole.push(...getContextualPresets(cat, 10_000, opts).map((p) => p.text));
      }
      // Excluding every visible chip makes the rotation fall back to the full pool it draws from.
      const visible = new Set(getRandomPresets(10_000, opts).map((p) => p.text));
      for (let i = 0; i < 200; i++) {
        whole.push(getRandomPresetExcluding(visible, opts).text);
        whole.push(getRandomPresetExcluding(new Set(), opts).text);
      }
      for (const text of HIDDEN) expect(whole).not.toContain(text);
    }
  });

  it("still knows their category, so a typed question matching one routes the same", () => {
    expect(detectPromptCategory("Open Steam Input config")).toBe("controls");
  });
});

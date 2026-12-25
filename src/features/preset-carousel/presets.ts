/**
 * Title: The suggested-question chips on the Main tab
 *
 * Purpose: The Main tab shows a small row of suggested questions — "Why is
 * my Deck running hot?", "How do I fix stuttering?", and so on — that the
 * user can tap to fill the Ask bar instead of typing. This file is the
 * whole list of those questions, which topic each belongs to (battery,
 * thermal, performance, controls, troubleshooting, Ollama, general,
 * strategy), and the code that picks which ones show: at random, or leaning
 * toward questions related to whatever topic the last question was about.
 *
 * Used for: the suggested-question row on the Main tab, and picking which
 * Ask mode a chip's own question should run in — some, like "How do I get
 * past this part?", are asked in Strategy. The saved mode does not change.
 *
 * Solves: one list of questions, their topics, and the picking rules, so
 * "which question comes up next" is decided in one place instead of being
 * scattered across the Main tab's own view code.
 *
 * Does not: actually send a question once a chip is tapped, or decide
 * whether a chip should be swapped out for the name of the game currently
 * running — that swap is `joinPresetWithRunningGame.ts`'s job, done after a
 * question is picked from here.
 *
 * How the row decides what to show, in order:
 *   1. Is a pinned QA batch of exact questions currently in force (set from
 *      a hidden developer setting, `dev_frozen_test_chips`, no rebuild
 *      needed)? If three or more are pinned, show those, in the order they
 *      were pinned, and nothing below this runs. This exists so a tester can
 *      ask the exact same handful of questions on every run, which random or
 *      topic-based picking cannot promise.
 *   2. Otherwise, if the developer-only, shipped-off `TEMP_PRESET_CAROUSEL_FROZEN`
 *      flag is on and at least three of its fixed question list match real
 *      questions in the list below, show those instead — a lighter version
 *      of step 1 for local testing, at the cost of needing a rebuild to
 *      change the batch.
 *   3. Otherwise, show real suggestions: either random questions from the
 *      full list, or, when the previous question's topic is known, more
 *      questions from a handful of related topics first, topped up with
 *      random ones if that is not enough to fill the row. With a game running and a
 *      question that names no topic, the three are two buttons about playing the game and then how
 *      well it runs on the Deck.
 *
 * Gotchas:
 *   - Freezing the row (steps 1 or 2) also stops it from mixing in a
 *     knowledge-base tip chip, so a test that expects to see one cannot pass
 *     while either freeze is on.
 *   - Fewer than three pinned questions is treated as "no freeze" on
 *     purpose: a short pinned batch would otherwise mix pinned and random
 *     chips in the same row, which defeats the point of pinning for a
 *     repeatable test.
 */
import { questionBypassesOllamaPcIpRequirement } from "../ask/flow/localOnlyAskCommands";
import type { AskModeId } from "../ask/bar/askMode";

export type PresetPrompt = {
  text: string;
  category: string;
  beta?: boolean;
  /** When set, the question this chip fills in is asked in this mode (e.g. Strategy), that once. */
  preferAskMode?: AskModeId;
  /**
   * This chip names something from the corpus for the running game, so it carries a
   * **Tip** badge. Game RAG chips only — shared Proton/Deck troubleshooting chips do not get one,
   * because the badge is a claim about *this game* being covered, and a generic Deck tip is not.
   */
  ragTip?: boolean;
  /** A shared Deck tip from the library: no badge, but it goes with the notes' switch like the game's own. */
  sharedTip?: true;
  /**
   * A pinned QA question (see `setFrozenTestChips`). Badged **Test** so a frozen batch is never
   * mistaken for real carousel output — the whole point of freezing is that these chips are not
   * what the plugin would have chosen.
   */
  testChip?: boolean;
  /**
   * The run question of the set that follows a story question (see getContextualPresets): it is the
   * third button onto the row, ahead of any note still waiting.
   */
  comesThird?: true;
};

/**
 * **Prompt-testing helper (default off):** When `true`, the main-tab preset carousel uses the
 * fixed strings in `TEMP_CAROUSEL_FROZEN_TEXTS` (order preserved) instead of random or
 * contextual sampling — stable chips for repeatable Deck / model checks. Shipped builds keep
 * this `false`; set to `true` locally while working through matrices in `docs/testing.md`.
 *
 * Freezing also suppresses session-RAG mixing (`composePresetSeedsWithSessionRag`), so a suite
 * that asserts a RAG chip appears cannot pass while this is on — guard those cases on the flag
 * the way `presets.test.ts` does rather than leaving them to fail.
 */
export const TEMP_PRESET_CAROUSEL_FROZEN = false;

/**
 * Runtime frozen test chips, set from `dev_frozen_test_chips` in settings.
 *
 * Two things this does that `TEMP_CAROUSEL_FROZEN_TEXTS` below cannot, both of which is why it
 * exists rather than the constant being edited:
 *
 * 1. **Arbitrary text.** The constant resolves each entry against `PRESET_PROMPTS` and silently
 *    skips anything that does not match, so a QA question like *"how do i deal with the
 *    exploders"* can never be frozen — it is not a built-in preset. These are the questions QA
 *    actually needs.
 * 2. **No rebuild.** The constant is compile-time, so staging a batch costs a build and a deploy.
 *
 * Module-level on purpose: it mirrors the constant it supersedes, and the alternative is
 * threading a parameter through `getRandomPresets`, `getContextualPresets` and
 * `getRandomPresetExcluding` plus every caller, for a value that is global by nature.
 *
 * Fewer than three entries is treated as off — a short freeze would silently mix frozen and
 * sampled chips, which is the one thing a deterministic QA run cannot have. (The threshold comes
 * from the three-slot row; the row shows two chips now and the rule stays as a floor,
 * because seeds are still drawn in threes.)
 */
let runtimeFrozenChipTexts: readonly string[] = [];

/** How many pinned questions it takes before the list is used. The Developer tab says so from this number too. */
export const FROZEN_TEST_CHIPS_MIN = 3;

/** Replace the frozen QA batch. Empty (or fewer than three) restores normal sampling. */
export function setFrozenTestChips(texts: readonly string[]): void {
  runtimeFrozenChipTexts = texts.map((t) => String(t ?? "").trim()).filter(Boolean);
}

/** The frozen batch currently in force, in carousel order. */
export function getFrozenTestChips(): readonly string[] {
  return runtimeFrozenChipTexts;
}

/** True when a frozen batch is driving the carousel, so RAG mixing and reseeding must stand down. */
export function frozenTestChipsActive(): boolean {
  return runtimeFrozenChipTexts.length >= FROZEN_TEST_CHIPS_MIN;
}

/**
 * The frozen entry after `currentText`, wrapping at the end; null when no batch is in force.
 *
 * With fewer than three chips on screen, "first frozen entry not on screen" — the rule
 * `getRandomPresetExcluding` uses — cannot walk a batch: it ping-pongs between the first two
 * entries when the row is one chip. Round-robin from the last entry the row
 * introduced walks the whole batch in order, which is what a staged QA run needs; the slot
 * rotation (presetSlotRotation.ts) drives it and skips entries another chip is still showing.
 */
export function nextFrozenPresetAfter(currentText: string): PresetPrompt | null {
  const frozen = frozenPresets();
  if (frozen.length < FROZEN_TEST_CHIPS_MIN) return null;
  const idx = frozen.findIndex((p) => p.text === currentText);
  return frozen[(idx + 1) % frozen.length] ?? null;
}

/**
 * Frozen chip texts in order. The chip row walks the batch in this order (two chips on screen at a
 * time; carousel mode keeps up to five in its history) — list more than three to
 * stage a whole QA batch in one deploy. Each entry must match a `text` in `PRESET_PROMPTS`; an
 * entry that matches nothing is skipped, and if fewer than three resolve the freeze falls back to
 * random sampling.
 */
export const TEMP_CAROUSEL_FROZEN_TEXTS: readonly string[] = [
  "What are the best settings for 60fps?",
  "How do I fix stuttering?",
  "When should I pick Deep instead of Quick?",
] as const;

/** Static seed nudging users to turn on the KB; excluded from sampling when the setting is on. */
export const LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT =
  "Enable local knowledge base for better game tips";

export type PresetSamplerOptions = {
  /**
   * When true, KB-advice static seeds are excluded. Gates on `use_local_knowledge_base`
   * only — corpus installed state is not visible on this path.
   */
  useLocalKnowledgeBase?: boolean;
};

/**
  * Chips marked `beta` are left out of every sampler while this is false: they ask
  * about unbuilt or shelved features (fan profiles, mods, Steam Input layout reading, Proton logs,
  * the old streaming switch, the quick-launch chord, Find LAN), or read like a button that opens a
  * Steam screen when they only send words. Set it to true to bring them all back with their
  * "[beta]" badge; the entries themselves stay below.
  */
export const SHOW_BETA_PRESET_CHIPS = false;

/**
 * A raw typed command ("bonsai:...") is never offered as a suggestion chip either: "bonsai:vac-check"
 * would rotate through the chips like a question. The shortcut-setup and note
 * commands still match that rule.
 */
function samplerPool(options?: PresetSamplerOptions): PresetPrompt[] {
  return PRESET_PROMPTS.filter(
    (p) =>
      (SHOW_BETA_PRESET_CHIPS || !p.beta) &&
      !(questionBypassesOllamaPcIpRequirement(p.text) && /^\/?\s*bonsai:/i.test(p.text)) &&
      !(options?.useLocalKnowledgeBase && p.text === LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT),
  );
}

const PRESET_PROMPTS: PresetPrompt[] = [
  // Shipped — advice-first questions (TDP/GPU guidance); action only for strong shipped surfaces.
  { text: "How can I optimize for battery life?", category: "battery" },
  { text: "How do I balance FPS and battery?", category: "battery" },
  { text: "What TDP should I use for menus and idle?", category: "battery" },
  { text: "What's the efficiency sweet spot for this game?", category: "performance" },
  { text: "What are the best settings for 60fps?", category: "performance" },
  { text: "Recommended TDP for this game?", category: "performance" },
  { text: "What are the best FSR settings?", category: "performance" },
  { text: "Why is my Deck running hot?", category: "thermal" },
  { text: "Recommended controller layout?", category: "controls" },
  { text: "How can I reduce input lag?", category: "controls" },
  { text: "Open Steam Input config", category: "controls", beta: true },
  { text: "How do I fix Steam Input for this game?", category: "controls" },
  { text: "How do I bind a BonsAI quick-launch chord?", category: "controls", beta: true },
  { text: "Why is my game crashing?", category: "troubleshooting" },
  { text: "How do I fix stuttering?", category: "troubleshooting" },
  { text: "Help me troubleshoot a Proton issue", category: "troubleshooting" },
  { text: "Game won't launch, what should I check?", category: "troubleshooting" },
  { text: "Diagnose a slow Ollama response", category: "ollama" },
  { text: "How do I find Ollama on my LAN?", category: "ollama", beta: true },
  { text: "How do I use Find LAN on the Ollama tab?", category: "ollama", beta: true },
  { text: "Why can't bonsAI reach my PC Ollama host?", category: "ollama" },
  { text: "What should I do if Ask times out?", category: "ollama" },
  { text: "What settings should I use?", category: "general" },
  { text: "Any known issues running this on Deck?", category: "general" },
  { text: "How well does this game run on Deck?", category: "general" },
  { text: "Describe what you see in this screenshot", category: "general" },
  { text: "What do the model policy tiers mean?", category: "general" },
  { text: "Which Ollama model fits my Deck setup?", category: "general" },
  { text: "Which Ollama essentials should I pull for this Deck?", category: "general" },
  { text: LOCAL_KNOWLEDGE_BASE_ADVICE_PRESET_TEXT, category: "general" },
  { text: "When should I pick Deep instead of Quick?", category: "general", preferAskMode: "expert" },
  { text: "How do I set up voice input on the Deck?", category: "general" },
  { text: "How do I get past this part?", category: "strategy", preferAskMode: "strategy" },
  { text: "I'm stuck — what should I try next?", category: "strategy", preferAskMode: "strategy" },
  { text: "Help me beat this boss or encounter", category: "strategy", preferAskMode: "strategy" },
  { text: "How do I get steps for a boss?", category: "strategy", preferAskMode: "strategy" },
  { text: "What's ahead (without spoilers)?", category: "strategy", preferAskMode: "strategy" },
  // Chips for later features that had none yet. Ollama LAN discovery, the
  // quick-launch chord and token streaming are covered by earlier entries — see the "ollama"/"controls"
  // entries above and the beta streaming pair below. All plain informational asks about the plugin itself, so none
  // carry ragTip (that badge is a claim the knowledge base covers the running game) or
  // preferAskMode (none of these need a different Ask mode to answer well).
  { text: "How do I make it think before it answers?", category: "general" },
  { text: "What does Kids master lock do?", category: "general" },
  { text: "How do I get Caveman to answer me?", category: "general" },
  { text: "Where do your game tips come from?", category: "general" },
  { text: "How do I start a new named chat?", category: "general" },
  { text: "How do I ask about a game that isn't running?", category: "general" },
  // Roadmap previews (honest beta; click only fills input).
  { text: "How do I enable token streaming?", category: "general", beta: true },
  { text: "What should I expect while answers stream in?", category: "general", beta: true },
  { text: "Can you set a quiet fan profile?", category: "thermal", beta: true },
  { text: "What does my Proton log say about the last crash?", category: "troubleshooting", beta: true },
  { text: "Are there issues with my Steam Input layout?", category: "controls", beta: true },
  { text: "Suggest mods or tweaks for this game", category: "general", beta: true },
];

const FOLLOW_UP_CATEGORIES: Record<string, string[]> = {
  performance: ["performance", "thermal", "battery"],
  battery: ["battery", "performance", "thermal"],
  thermal: ["thermal", "battery", "performance"],
  controls: ["controls", "troubleshooting", "general"],
  troubleshooting: ["troubleshooting", "performance", "general"],
  /** After Ollama/latency chips, prefer model policy and connection-adjacent prompts over TDP/FPS. */
  ollama: ["general", "general", "troubleshooting"],
  general: ["general", "performance", "battery"],
  /** A power word that turned out to be a thing in the game (a thermal beam): no power buttons. */
  game: ["general", "strategy", "troubleshooting"],
  /** The same, beside a word that may be about the Deck: the same set, never led by the game buttons. */
  unsure: ["general", "strategy", "troubleshooting"],
  strategy: ["strategy", "general", "troubleshooting"],
};

/** "The deck of the ship" and a bare "deck" (cards) are not the Steam Deck. */
const DECK_NAMED = /\bsteam\s*deck\b|\bsteamos\b|\bqam\b|\bquick\s+access\b|\b(?:my|the|this|on)\s+deck\b(?!\s+of\b)/;

/**
 * Words that may well be about the Deck though no rule is sure: heat, freezing, crashing, slowness, noise,
 * the battery. A game uses some of them too ("the lava is hot"); such a question only keeps the buttons it
 * had, so being wrong costs nothing.
 */
const MAYBE_THE_DECK =
  /\b(?:hot(?:ter)?|warm(?:er|s|ing)?|freez(?:e|es|ing)|froze(?:n)?|hang(?:s|ing)?|hung|crash\w*|black screen|(?:won['’]?t|will not|doesn['’]?t) (?:start|launch)|lag(?:s|gy|ged|ging)?|stutter\w*|slow(?:s|er|ly|ing)?|loud(?:er)?|nois(?:e|es|y)|drain(?:s|ed|ing)?|charg(?:e|es|ed|ing))\b/;

/** Things in games that are spelled like power words, cut out before the power rules look. */
const GAME_SENSES =
  /(?<!\d\s)\bfps (?:games?|genre|shooters?|titles?|campaigns?)\b|\b(?:flashlight|torch|camera|camcorder|lantern|car|suit|power cell)(?:'?s)? batter(?:y|ies)\b|\bperformance (?:rank\w*|rating|review|score|grade|bonus|evaluation|report)\b|\bperformance of (?:the|a|an|this|that) (?:play|show|band|opera|song|concert|actor|singer|dancer)s?\b/g;

/**
 * Ways to say something runs badly. In order beside the word, not anywhere in the sentence: "slow the
 * performance of the play" is not a complaint about the Deck. The back end's rules are the same, and
 * tests/contracts/power-questions.json holds the two together.
 */
const COMPLAINT =
  "(?:awful|horrible|horrendous|terrible|atrocious|slow|slower|sluggish|laggy|choppy|janky|jittery|unstable|" +
  "unplayable|garbage|trash|crap|drop(?:s|ped|ping)?|dips?|tank(?:s|ed|ing)|suck(?:s|ed)?|suffers?)";
const PERFORMANCE_COMPLAINT = new RegExp(
  `\\bperformance[\\s,]+(?:[\\w']+[\\s,]+){0,6}${COMPLAINT}\\b|\\b${COMPLAINT} performance\\b|` +
    `\\bfix(?:es|ing)? (?:[\\w']+ ){0,2}performance\\b|\\b(?:laggy|choppy)\\b`,
);
const BATTERY_COMPLAINT =
  /\b(?:kill|eat|drain|burn|chew|destroy|murder|hog|suck|wreck|ruin)(?:s|es|ed|ing)? (?:through |up |down )?(?:all )?(?:of )?(?:my )?battery\b|\bbattery (?:[\w']+ ){0,2}(?:runs?|running|ran|go|goes|going|went) (?:out|down|flat) (?:(?:so|too|very|really|super) )?(?:fast|faster|quick|quickly|early|soon)\b|\bmy battery (?:[\w']+ ){0,2}runs? out\b|\bbattery (?:is|gets|seems) (?:[\w']+ )?(?:awful|horrible|terrible|bad|poor|garbage|trash)\b|\bbattery sucks\b/;

type PowerRule = {
  category: "battery" | "performance" | "thermal";
  /** Enough by itself: none of these words means anything else in a game. */
  alone?: RegExp;
  /** [word, second words]. The word counts only beside a second word, or when the Deck is named. */
  pairs: [RegExp, RegExp][];
};

/**
 * The three topics that bring power buttons. Same idea as the back end's rules (tdp_intent.py):
 * "thermal", "battery", "speed" and "fan" are all things inside games, so one alone is not enough.
 */
const POWER_RULES: PowerRule[] = [
  {
    category: "battery",
    alone: /\b(?:tdp|wattage|power (?:limit|cap|draw|sav(?:ing|er)|usage|consumption|profile|settings?))\b/,
    pairs: [
      [
        /\bbatter(?:y|ies)\b/,
        /\bbattery (?:\w+ )?(?:life|drain\w*|sav(?:ing|er)|lasts?|lasting|dies|dying|usage|use|percent\w*|optimi\w*|limit|tips)\b|\b(?:sav(?:e|ing)|extend|preserve|conserve|stretch|improve|optimi[sz]e) (?:\w+ ){0,2}battery\b|\bhow much battery\b|\bon battery\b|\b(?:hours?|performance|efficiency)\b/,
      ],
      [/\bbattery\b/, BATTERY_COMPLAINT],
      [/\bwatts?\b/, /\b(?:limit|cap|set|draw|lower|battery|performance)\b|\b\d+ ?watts?\b|\bhow many watts (?:should|can)\b/],
      [/\bpower\b/, /\b(?:battery|watts?)\b/],
      [/\bcharg(?:e|es|ed|er|ing)\b/, /\b(?:usb|dock|docked|power bank)\b/],
      [/\bidle\b/, /\b(?:battery|watts?)\b/],
    ],
  },
  {
    category: "performance",
    alone: /\d ?fps\b|\b(?:fps|frame ?rates?|fsr)\b/,
    pairs: [
      [
        /\bperformance\b/,
        /\b(?:improve|better|best|boost|increase|maximi[sz]e|optimi\w*|balance|bad|poor|terrible|low|worse|settings?|tweaks?|tips|mode|issues?|problems?|graphics|overlay|battery|efficiency|sweet ?spot|runs?|running)\b/,
      ],
      [/\bperformance\b/, PERFORMANCE_COMPLAINT],
      [/\bspeeds?\b/, /\b(?:download|clocks?|gpu|cpu)\b/],
      [/\bresolutions?\b/, /\b(?:screen|display|monitor|tv|docked|graphics|settings?|720p|800p|1080p|1440p|4k)\b/],
    ],
  },
  {
    category: "thermal",
    pairs: [
      [/\bthermals?\b/, /\b(?:throttl\w*|limits?|paste|temperatures?|overheat\w*|battery|performance|gpu|cpu|deck)\b/],
      [/\bfans?\b/, /\b(?:nois[ey]|loud\w*|scream\w*|quiet\w*|curve|profile)\b/],
      [/\btemp(?:s|eratures?)?\b/, /\b(?:gpu|cpu|apu|throttl\w*)\b/],
      [/\boverheat\w*/, /\b(?:deck|handheld|battery|fans?)\b/],
      [/\b(?:over)?heat(?:s|ed|ing)?\b/, /\b(?:gpu|cpu|apu|throttl\w*|when i play|while playing)\b/],
      [/\bcool(?:s|ed|er|ing)?\b/, /\b(?:gpu|cpu|apu)\b/],
      [/\bnois[ey]\b/, /\bfans?\b/],
      [/\b(?:over|under)clock(?:s|ed|ing)?\b/, /\b(?:gpu|cpu|apu|ram)\b/],
      [/\blong sessions?\b/, /\bbattery\b/],
    ],
  },
];

/** The power topic, "game" when a power word is there but means a thing in the game, or null. */
function powerCategory(question: string): string | null {
  const text = question.replace(GAME_SENSES, " ");
  const deckNamed = DECK_NAMED.test(text);
  const hit = POWER_RULES.find(
    ({ alone, pairs }) =>
      alone?.test(text) || pairs.some(([word, second]) => word.test(text) && (deckNamed || second.test(text))),
  );
  if (hit) return hit.category;
  const wordAlone = text !== question || POWER_RULES.some(({ pairs }) => pairs.some(([word]) => word.test(text)));
  return wordAlone ? "game" : null;
}

/** Whole words, with the usual endings, so "temple" is not "temp" and "flag" is not "lag". */
function hasKeyword(text: string, keyword: string): boolean {
  return new RegExp(`(?<![a-z0-9])${keyword}(?:s|es|ed|ing)?(?![a-z0-9])`).test(text);
}

const CATEGORY_KEYWORDS: [string, string[]][] = [
  [
    "ollama",
    [
      "ollama",
      "ollama_host",
      "11434",
      "keep alive",
      "keep_alive",
      "inference latency",
      "model loads",
      "find lan",
      "mdns",
      "named host",
      "pc ollama",
      "connection",
      "timeout",
      "essentials",
      "pull model",
    ],
  ],
  ["controls", ["controller", "layout", "input", "button", "joystick", "trackpad", "steam input", "chord", "quick-launch"]],
  ["troubleshooting", ["crash", "stutter", "fix", "error", "bug", "buggy", "issue", "problem", "lag", "laggy", "lagging", "proton", "launch", "won't"]],
  ["general", ["compatibility", "verified", "run on deck", "voice input", "quick or deep", "token streaming", "stream in"]],
  [
    "strategy",
    [
      "stuck",
      "beat",
      "beaten",
      "boss",
      "puzzle",
      "level",
      "walkthrough",
      "how do i",
      "can't get",
      "progress",
      "progression",
      "temple",
      "dungeon",
    ],
  ],
];

/**
 * When `TEMP_PRESET_CAROUSEL_FROZEN` and `count === 3`, replace the triple with
 * `TEMP_CAROUSEL_FROZEN_TEXTS` in order. Shared by `getRandomPresets` and `getContextualPresets`.
 */
/**
 * Frozen texts resolved to prompts, in list order. Returns `[]` when fewer than three resolve,
 * which is the caller's signal to fall back to normal sampling rather than show a short carousel.
 */
function frozenPresets(): PresetPrompt[] {
  // Runtime list wins. Its entries are free text and are NOT looked up in PRESET_PROMPTS -- that
  // lookup is exactly what stops the constant below from being usable for real QA questions.
  if (frozenTestChipsActive()) {
    return runtimeFrozenChipTexts.map((text) => ({
      text,
      category: "testing",
      testChip: true,
    }));
  }
  if (!TEMP_PRESET_CAROUSEL_FROZEN) return [];
  const resolved: PresetPrompt[] = [];
  for (const text of TEMP_CAROUSEL_FROZEN_TEXTS) {
    const p = samplerPool().find((x) => x.text === text);
    if (p) {
      resolved.push(p);
    }
  }
  return resolved.length >= 3 ? resolved : [];
}

function applyTempFrozenCarousel(picked: PresetPrompt[], count: number): PresetPrompt[] {
  if ((!TEMP_PRESET_CAROUSEL_FROZEN && !frozenTestChipsActive()) || count < 3 || picked.length < 3) {
    return picked;
  }
  const resolved = frozenPresets();
  return resolved.length >= 3 ? resolved.slice(0, count) : picked;
}

export function getRandomPresets(count: number, options?: PresetSamplerOptions): PresetPrompt[] {
  /** Shuffle and return a bounded random subset of starter prompts. */
  const pool = [...samplerPool(options)];
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const sliced = pool.slice(0, count);
  if (count === 3) {
    return applyTempFrozenCarousel(sliced, count);
  }
  return sliced;
}

/**
 * Milliseconds to keep a preset fully visible after fade-in; scales with text length (clamped).
 * The numbers come from the caller (presetPace.ts: one set for one chip showing, one for two), so
 * the pace is changed in one place.
 */
export function holdMsForPresetText(
  text: string,
  pace: { msPerChar: number; minHoldMs: number; maxHoldMs: number },
): number {
  return Math.min(pace.maxHoldMs, Math.max(pace.minHoldMs, text.length * pace.msPerChar));
}

/**
 * Pick a random preset whose `text` is not in `exclude`.
 * If every prompt is excluded (unlikely), falls back to a random prompt from the full list.
 */
export function getRandomPresetExcluding(
  exclude: Set<string>,
  options?: PresetSamplerOptions,
): PresetPrompt {
  // Rotation must honour the freeze or the carousel drifts back to random prompts a tick after
  // it is seeded, which silently ends a QA run that looks like it is still set up. Walking the
  // frozen list in order (first entry not already on screen) is what lets a batch longer than the
  // three slots be reached without a redeploy.
  const frozen = frozenPresets();
  if (frozen.length >= FROZEN_TEST_CHIPS_MIN) {
    const next = frozen.find((p) => !exclude.has(p.text));
    return next ?? frozen[0]!;
  }
  const base = samplerPool(options);
  const candidates = base.filter((p) => !exclude.has(p.text));
  const pool = candidates.length > 0 ? candidates : base;
  return pool[Math.floor(Math.random() * pool.length)]!;
}

/** The topic of a question whose words name none and give no sign of the Deck ("Who is Wheatley?"). */
export const NO_TOPIC = "none";

/**
 * After a story question, with a game running: two buttons about playing it, then how well it runs.
 * The row goes on as usual from there. With notes on, the composer puts theirs in the first places.
 */
function gameFollowUp(pool: PresetPrompt[]): PresetPrompt[] {
  // "How do I get steps for a boss?" is about the plugin, not the game.
  const playing = pool.filter((p) => p.category === "strategy" && p.text !== "How do I get steps for a boss?");
  const first = playing.splice(Math.floor(Math.random() * playing.length), 1)[0]!;
  const second = playing[Math.floor(Math.random() * playing.length)]!;
  const runs = pool.find((p) => p.text === "How well does this game run on Deck?")!;
  return [first, second, { ...runs, comesThird: true }];
}

export function getContextualPresets(
  lastCategory: string,
  count: number,
  options?: PresetSamplerOptions & { gameRunning?: boolean },
): PresetPrompt[] {
  /** Prioritize follow-up prompts related to the previous category, then backfill from remaining prompts. */
  const pool = samplerPool(options);
  // "game" is a power word that meant a thing in the game: a question about the game all the same.
  if (options?.gameRunning && count === 3 && (lastCategory === NO_TOPIC || lastCategory === "game")) {
    return applyTempFrozenCarousel(gameFollowUp(pool), count);
  }
  const topic = lastCategory === NO_TOPIC ? "general" : lastCategory;
  const related = FOLLOW_UP_CATEGORIES[topic] ?? Object.keys(FOLLOW_UP_CATEGORIES);
  const picked: PresetPrompt[] = [];
  const used = new Set<string>();

  for (const cat of related) {
    if (picked.length >= count) break;
    const candidates = pool.filter((p) => p.category === cat && !used.has(p.text));
    if (candidates.length === 0) continue;
    const choice = candidates[Math.floor(Math.random() * candidates.length)];
    picked.push(choice);
    used.add(choice.text);
  }

  while (picked.length < count) {
    const remaining = pool.filter((p) => !used.has(p.text));
    if (remaining.length === 0) break;
    const choice = remaining[Math.floor(Math.random() * remaining.length)];
    picked.push(choice);
    used.add(choice.text);
  }

  return count === 3 ? applyTempFrozenCarousel(picked, count) : picked;
}

export function detectPromptCategory(question: string, whenNone = "general"): string {
  /**
   * Detect question category by exact preset match first, then keyword heuristics. A question that
   * names no topic is "general". The after-answer caller passes `whenNone`, which is returned instead
   * when nothing in the words could be about the Deck.
   */
  const lower = question.toLowerCase().replace(/\s+for\s+\S.*$/, "");
  const exact = PRESET_PROMPTS.find((p) => p.text.toLowerCase() === lower);
  if (exact) return exact.category;

  const asked = question.toLowerCase();
  const power = powerCategory(asked);
  // Ollama comes between battery and the other two, as it always has ("Ollama speed" is Ollama's).
  if (power === "battery") return power;
  const known = CATEGORY_KEYWORDS.find(([, keywords]) => keywords.some((kw) => hasKeyword(lower, kw)))?.[0];
  if (known === "ollama") return known;
  if (power && power !== "game") return power;
  const maybeDeck = DECK_NAMED.test(asked) || MAYBE_THE_DECK.test(asked);
  if (known) return known;
  if (power) return power === "game" && whenNone !== "general" && maybeDeck ? "unsure" : power;
  return maybeDeck ? "general" : whenNone;
}

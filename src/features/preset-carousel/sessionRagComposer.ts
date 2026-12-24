/**
 * Title: Deciding which suggestion chips come from the game's own knowledge base
 *
 * Purpose: Given the row of static preset chips and a list of chips pulled
 * from the running game's own knowledge base, decides which of the row's
 * slots actually show a knowledge-base chip instead of the static one —
 * when the row is first built. (Which chip comes next afterwards is
 * nextChipRule's job, shared by all four chip styles.) A chip actually about this game is always tried
 * before a chip about Steam Deck compatibility in general, and if any
 * knowledge-base chip is available at all, this guarantees at least one is
 * visible on screen rather than leaving it possible for none to ever show. Right after an answer, the
 * chips the back end marked as closest to the question take the row's first places.
 *
 * Used for: composePresetSeedsWithSessionRag, and the Main tab's preset
 * carousel seed list.
 *
 * Solves: Some variety in the suggested questions without replacing the
 * whole static row every time the screen redraws, and without the row
 * ever silently having zero knowledge-base chips in it when the game is
 * actually covered by the knowledge base.
 *
 * Does not: Ask the back end for the candidate chips in the first place —
 * see the helper that fetches them for that.
 */
import type { AskModeId } from "../ask/bar/askMode";
import type { PresetPrompt } from "./presets";
import { PRESET_VISIBLE_SLOTS } from "./presetRowLayout";

/** Default per-slot probability of substituting a RAG candidate when available. */
export const SESSION_RAG_CHIP_PROBABILITY = 0.3;

export type SessionRagChipCandidate = {
  text: string;
  category: string;
  preferAskMode?: AskModeId;
  domain?: string;
  /**
   * Set by the fetch on the game's chips the back end named as the closest to the last question
   * (its closest_count, at most four). Only ever set right after an answer.
   */
  closest?: true;
};

export type ComposeSessionPresetsArgs = {
  staticSeeds: PresetPrompt[];
  ragCandidates: SessionRagChipCandidate[];
  ragProbability?: number;
  /** Injectable RNG for tests (returns [0, 1)). */
  random?: () => number;
};

/** A chip drawn from the corpus for the running game, as opposed to a shared Deck tip. */
export function isGameCandidate(candidate: SessionRagChipCandidate): boolean {
  return (candidate.domain || "").toLowerCase() === "strategy";
}

export function toPresetPrompt(candidate: SessionRagChipCandidate): PresetPrompt {
  return {
    text: candidate.text,
    category: candidate.category,
    ...(candidate.preferAskMode ? { preferAskMode: candidate.preferAskMode } : {}),
    // V4: badge game chips only. A shared Proton tip is not evidence this game is covered.
    ...(isGameCandidate(candidate) ? { ragTip: true } : { sharedTip: true }),
  };
}

/**
 * G2: a chip naming something from *this game's* corpus is the one worth guaranteeing, so game
 * candidates are tried before shared compat ones. Order within each group is preserved — the
 * backend already ranks them.
 */
function orderCandidates(candidates: SessionRagChipCandidate[]): SessionRagChipCandidate[] {
  return [...candidates.filter(isGameCandidate), ...candidates.filter((c) => !isGameCandidate(c))];
}

/**
 * For each static seed slot, independently roll for a RAG substitute (~30% default).
 * Dedupes chip texts; never invents RAG when the candidate pool is empty.
 */
export function composeSessionPresets({
  staticSeeds,
  ragCandidates,
  ragProbability = SESSION_RAG_CHIP_PROBABILITY,
  random = Math.random,
}: ComposeSessionPresetsArgs): PresetPrompt[] {
  if (staticSeeds.length === 0) {
    return [];
  }
  if (ragCandidates.length === 0) {
    return [...staticSeeds];
  }
  if (staticSeeds.some((p) => p.comesThird)) {
    return composeAfterStoryQuestion(staticSeeds, orderCandidates(ragCandidates));
  }

  const usedTexts = new Set<string>();
  const ragPool = orderCandidates(ragCandidates);
  const ragTexts = new Set(ragPool.map((c) => c.text));
  let ragIndex = 0;

  const pickRag = (): PresetPrompt | null => {
    for (let i = 0; i < ragPool.length; i++) {
      const idx = (ragIndex + i) % ragPool.length;
      const candidate = ragPool[idx]!;
      if (usedTexts.has(candidate.text)) {
        continue;
      }
      ragIndex = (idx + 1) % ragPool.length;
      usedTexts.add(candidate.text);
      return toPresetPrompt(candidate);
    }
    return null;
  };

  const out: PresetPrompt[] = [];
  for (const seed of staticSeeds) {
    const rollRag = random() < ragProbability;
    if (rollRag) {
      const rag = pickRag();
      if (rag) {
        out.push(rag);
        continue;
      }
    }
    if (!usedTexts.has(seed.text)) {
      usedTexts.add(seed.text);
      out.push(seed);
      continue;
    }
    const fallbackRag = pickRag();
    out.push(fallbackRag ?? seed);
  }

  // V1, the guarantee. Rolling per slot at ~30% means three static chips come up about a third
  // of the time (0.7^3 = 34%), so a player with a covered game could open the plugin and see no
  // sign the corpus exists -- which was seen on the Deck. When candidates
  // exist, at least one slot is a RAG chip.
  //
  // The converted slot is the last one that is actually on screen — not the first, and not the
  // last seed. The first chip is the one a contextual reseed has deliberately chosen for the
  // category the user just used, and overwriting that would trade one kind of relevance for
  // another. And seeds arrive in threes while the row shows PRESET_VISIBLE_SLOTS of them (two):
  // converting the third seed would satisfy the guarantee somewhere nobody can
  // see, which is the same no-sign-of-the-corpus problem again.
  if (!out.some((prompt) => ragTexts.has(prompt.text))) {
    const forced = pickRag();
    if (forced) {
      out[Math.min(out.length, PRESET_VISIBLE_SLOTS) - 1] = forced;
    }
  }

  // The same guarantee, for the game's own chips: a shared Deck tip satisfies the check above, but
  // the chip worth showing is the game's. If neither chip on screen is the game's and one sits later
  // in the opening list, swap it into the last visible slot, so the row opens showing one and the
  // chip it replaces still gets its turn (the next-chip rule deals the opening list in order).
  const gameTexts = new Set(ragPool.filter(isGameCandidate).map((c) => c.text));
  const visibleCount = Math.min(out.length, PRESET_VISIBLE_SLOTS);
  if (gameTexts.size > 0 && !out.slice(0, visibleCount).some((p) => gameTexts.has(p.text))) {
    const later = out.findIndex((p, i) => i >= visibleCount && gameTexts.has(p.text));
    if (later >= 0) {
      const swapped = out[visibleCount - 1]!;
      out[visibleCount - 1] = out[later]!;
      out[later] = swapped;
    }
  }

  return leadWithClosest(out, ragPool);
}

/**
 * The set that follows a story question (see getContextualPresets): nothing is rolled. Up to two of
 * the notes closest to the question take the first places (with none close, one of the game's notes,
 * so the row still shows the game has some), ready game buttons fill what is left of the two, and the
 * run question stays third.
 */
function composeAfterStoryQuestion(seeds: PresetPrompt[], ragPool: SessionRagChipCandidate[]): PresetPrompt[] {
  const games = ragPool.filter(isGameCandidate);
  const closest = games.filter((c) => c.closest === true);
  const notes = (closest.length > 0 ? closest.slice(0, PRESET_VISIBLE_SLOTS) : games.slice(0, 1)).map(toPresetPrompt);
  const ready = seeds.filter((p) => !p.comesThird).slice(0, PRESET_VISIBLE_SLOTS - notes.length);
  return [...notes, ...ready, ...seeds.filter((p) => p.comesThird)];
}

/**
 * After an answer the back end names the game's chips closest to what was asked
 * (see closest on the candidate). They take the first places in the row, in the back end's order, so
 * the chips on screen are the closest ones; whatever the rolls placed is dealt behind them, and none
 * shows twice. Only as many as the row has places for: the rest are dealt by the next-chip rule.
 * With none marked the row is as the rolls left it.
 */
function leadWithClosest(out: PresetPrompt[], ragPool: SessionRagChipCandidate[]): PresetPrompt[] {
  const closest = ragPool.filter((c) => c.closest === true && isGameCandidate(c)).slice(0, out.length);
  if (closest.length === 0) {
    return out;
  }
  const lead = closest.map(toPresetPrompt);
  const leadTexts = new Set(lead.map((p) => p.text));
  return [...lead, ...out.filter((p) => !leadTexts.has(p.text))].slice(0, out.length);
}

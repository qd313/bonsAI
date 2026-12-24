/**
 * Title: With the notes switched off, no button from the notes
 * Purpose: Run the drawn suggestion row with "Use local knowledge base" off and see that nothing
 *          from the notes shows, in either look, with one chip or two, however long it runs.
 * Used for: The row above the question box. Seen on the Deck with Portal 2 running: the first
 *          buttons were general, and from the third change on the game's note buttons came back.
 * Solves: The list of note buttons last fetched stays published after the switch goes off, and the
 *         row drew its later changes from it. So every test here starts with that list still there.
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MainTabPresetAnimatedChips } from "./MainTabPresetAnimatedChips";
import { setSessionRagCarouselCandidates } from "./composePresetSeedsWithSessionRag";
import { toPresetPrompt, type SessionRagChipCandidate } from "./sessionRagComposer";
import { setFrozenTestChips, type PresetPrompt } from "./presets";
import { normalizeThreeSeeds } from "./presetChipShared";
import { nextSlotPreset, startSlotRotation } from "./presetSlotRotation";

const note = (n: string, closest?: true): SessionRagChipCandidate => ({
  text: `What should I know about ${n}?`,
  category: "strategy",
  preferAskMode: "strategy",
  domain: "strategy",
  ...(closest ? { closest } : {}),
});

/** A shared Deck tip comes from the library too, though it carries no green dot. */
const TIP: SessionRagChipCandidate = { text: "Any known Proton issues for this game?", category: "troubleshooting", domain: "compat" };

/** What the back end offered while the switch was still on: the game's notes, two marked closest, and a tip. */
const PUBLISHED = [note("Repulsion Gel", true), note("Excursion Funnel", true), note("Cleansing Gel"), TIP];
const FROM_NOTES = PUBLISHED.map((c) => c.text);

const GENERAL: PresetPrompt = { text: "How do I get past this part?", category: "strategy" };
const RUNS: PresetPrompt = { text: "How well does this game run on Deck?", category: "general", comesThird: true };

const SEED_SETS: [string, PresetPrompt[]][] = [
  ["general seeds", [GENERAL, { text: "I'm stuck, what should I try next?", category: "strategy" }, RUNS]],
  ["seeds still holding a note and a tip", [toPresetPrompt(PUBLISHED[0]!), toPresetPrompt(TIP), GENERAL]],
  ["the set after a story question", [toPresetPrompt(PUBLISHED[0]!), toPresetPrompt(PUBLISHED[1]!), RUNS]],
];

type Look = "static" | "decode";
const SHAPES: [Look, boolean][] = [
  ["static", false],
  ["static", true],
  ["decode", false],
  ["decode", true],
];

/** The row's own seeds array keeps one identity, as the hook's state does between reseeds. */
function row(look: Look, single: boolean, seeds: PresetPrompt[], notesOn: boolean) {
  return (
    <MainTabPresetAnimatedChips
      seeds={seeds}
      setUnifiedInput={vi.fn()}
      animationMode={look}
      useLocalKnowledgeBase={notesOn}
      presetSingleChip={single}
    />
  );
}

/** Every note text found anywhere in the row over `ms` of fake time, checked every quarter second. */
function notesSeen(container: HTMLElement, ms: number): string[] {
  const seen = new Set<string>();
  for (let t = 0; t <= ms; t += 250) {
    const words = container.textContent ?? "";
    for (const text of FROM_NOTES) if (words.includes(text)) seen.add(text);
    act(() => {
      vi.advanceTimersByTime(250);
    });
  }
  return [...seen];
}

beforeEach(() => {
  vi.useFakeTimers({
    toFake: ["setTimeout", "clearTimeout", "setInterval", "clearInterval", "Date", "performance", "requestAnimationFrame", "cancelAnimationFrame"],
  });
  // Every button from the notes that may come, comes: the Developer-tab override.
  setSessionRagCarouselCandidates(PUBLISHED, { ragProbability: 1 });
});

afterEach(() => {
  cleanup();
  setSessionRagCarouselCandidates([]);
  setFrozenTestChips([]);
  vi.useRealTimers();
});

describe.each(SHAPES)("notes switched off, %s look, one chip %s", (look, single) => {
  it.each(SEED_SETS)("no note button at any change, %s", (_name, seeds) => {
    const view = render(row(look, single, seeds, false));
    expect(notesSeen(view.container, 180_000)).toEqual([]);
  });

  it("drops the note button standing there at once, and brings none back", () => {
    const seeds = SEED_SETS[2]![1];
    const view = render(row(look, single, seeds, true));
    act(() => {
      vi.advanceTimersByTime(4_000);
    });
    expect(view.container.textContent).toContain(PUBLISHED[0]!.text);
    view.rerender(row(look, single, seeds, false));
    expect(notesSeen(view.container, 180_000)).toEqual([]);
  });
});

describe("right after an answer, with the closest notes still listed from before", () => {
  it.each([1, 2])("no note button in any place over twelve changes, %i showing", (slots) => {
    const options = { useLocalKnowledgeBase: false };
    const start = startSlotRotation(normalizeThreeSeeds(SEED_SETS[0]![1], options), slots);
    const onScreen = [...start.first];
    const dealt = onScreen.map((p) => p.text);
    let rotation = start.rotation;
    // The list the row starts with still names the closest notes: they must never be drawn from it.
    expect(rotation.closestPending).not.toEqual([]);
    for (let i = 0; i < 12; i += 1) {
      const slot = i % slots;
      const step = nextSlotPreset(onScreen[slot]!, new Set(onScreen.map((p) => p.text)), rotation, options);
      rotation = step.rotation;
      onScreen[slot] = step.next;
      dealt.push(step.next.text);
    }
    expect(dealt.filter((text) => FROM_NOTES.includes(text))).toEqual([]);
  });
});

describe("what stays as it was", () => {
  it("keeps the other seeds in their places and fills only the note's place", () => {
    const view = render(row("static", false, [toPresetPrompt(PUBLISHED[0]!), GENERAL, RUNS], false));
    const shown = Array.from(view.container.querySelectorAll("button")).map((b) => b.textContent ?? "");
    expect(shown).toHaveLength(2);
    expect(shown[1]).toContain(GENERAL.text);
    expect(shown[0]).not.toContain(PUBLISHED[0]!.text);
    expect(shown[0]).not.toContain(GENERAL.text);
    expect(shown[0]).not.toContain(RUNS.text);
  });

  it("with the switch on, the note buttons still come", () => {
    const view = render(row("static", false, SEED_SETS[0]![1], true));
    expect(notesSeen(view.container, 180_000).length).toBeGreaterThan(1);
  });

  it("leaves pinned test chips as the person wrote them", () => {
    const pinned = ["What are the best settings for 60fps?", "How do I fix stuttering?", "What settings should I use?"];
    setFrozenTestChips(pinned);
    const seeds = pinned.map((text) => ({ text, category: "general" }) as PresetPrompt);
    const view = render(row("static", false, seeds, false));
    const shown = Array.from(view.container.querySelectorAll("button")).map((b) => b.textContent ?? "");
    expect(shown[0]).toContain(pinned[0]);
    expect(shown[1]).toContain(pinned[1]);
  });
});

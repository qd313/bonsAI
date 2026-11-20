/**
 * Title: The Search tab's "AI models" result lands on the AI models button (plan 107 lane M2)
 *
 * Purpose: The AI models button moved from the Ollama tab's old fifth section into the first one, "AI & models", and
 *          out of the standard row wrapper the Search tab's jump knew. Pressing the "AI models" result must show the
 *          Ollama tab, open the first section and put Steam's ring on the AI models button itself (not only on the
 *          section's line). The real Ollama tab is drawn with Steam's ring modelled (a node's TakeFocus moves it), the
 *          shell's tab switch closes every section as the real one does, the jump is started from the index's own
 *          entry, and the ring is read once its tries are over. Both states: the AI on this Deck and on a PC.
 *
 * Used for: bonsaiSettingJump.ts with OllamaModelsButton.tsx (its row's node is the "ai-models" holder).
 *
 * Does not: Draw the Search tab (SearchTab.bonsaiJump.test.tsx does).
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled: _x, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
});

import { OllamaTab, type OllamaTabProps } from "./OllamaTab";
import { ollamaProps } from "../../test-harness/ringTestProps";
import { closeAllFoldedSections, isSectionOpen, resetFoldedTabsForTests } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { steamRingHolder } from "../../test-harness/steamRing";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { resetBonsaiSettingJump, startBonsaiSettingJump } from "../search-tab/bonsaiSettingJump";
import { BONSAI_SETTINGS_INDEX } from "../search-tab/bonsaiSettingsIndex";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";

const IDS = OLLAMA_SECTIONS.map((s) => s.id as string);

beforeEach(() => {
  vi.useFakeTimers();
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  resetFakeDeckyRpc();
  resetSearchJump();
  resetBonsaiSettingJump();
  registerSearchTabSwitch(() => closeAllFoldedSections());
});
afterEach(() => {
  resetBonsaiSettingJump();
  cleanup();
  vi.useRealTimers();
});

const STATES: Array<[string, Partial<OllamaTabProps>]> = [
  ["the AI on this Deck", { ollamaLocalOnDeck: true }],
  ["the AI on a PC", { ollamaLocalOnDeck: false, ollamaIp: "192.168.1.20", effectiveOllamaPcIp: "192.168.1.20" }],
];

describe("A on the Search tab's AI models result", () => {
  for (const [label, over] of STATES) {
    it(`with ${label}: the first section opens and Steam's ring lands on the AI models button`, () => {
      const entry = BONSAI_SETTINGS_INDEX.find((e) => e.label === "AI models")!;
      expect(entry.section).toBe("where");
      const view = render(<OllamaTab {...ollamaProps()} {...over} />);
      act(() => void startBonsaiSettingJump(entry, { word: "models", game: null, matchKey: "bonsai:AI models" }));
      act(() => void vi.advanceTimersByTime(1000));
      expect(isSectionOpen(OLLAMA_FOLD_TAB, IDS, "where")).toBe(true);
      const ring = steamRingHolder(view.container.ownerDocument);
      const name = ring?.getAttribute("aria-label") ?? ring?.querySelector("[aria-label]")?.getAttribute("aria-label");
      expect(name).toBe("AI models");
    });
  }
});

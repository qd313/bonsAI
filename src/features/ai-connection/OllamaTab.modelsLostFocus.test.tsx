/**
 * Title: Up onto "AI models" from the Knowledge base line, with the panel's page out of the browser's focus (plan 107 lane M2)
 *
 * Purpose: With the AI on a PC the AI models button is the last stop of the first section ("AI & models"), so Up from
 *          the Knowledge base section's line lands on it. That move crosses into a row of its own, so it must be
 *          Steam's own transfer onto the button's registered node, not a plain focus(): with the page's focus gone
 *          (the state plan 97 caught on the Deck after a box or the menu closed) a plain focus moves the page's focus
 *          and leaves Steam's ring on the line. The real tab is drawn inside a page whose focus the test takes away
 *          (lostFocusPanel.tsx); Up is pressed from the line the way Steam calls it, with Steam's own step going
 *          nowhere, so only the plugin's move can carry the ring.
 *
 * Used for: useOllamaTabFocus.ts (the first section's way in from below) and OllamaModelsButton.tsx (its `take`).
 *
 * Does not: Scroll or measure; OllamaTab.modelsInFirstSection.test.tsx walks the tab with Steam's scroll modelled.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { ollamaProps } from "../../test-harness/ringTestProps";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Focusable = withPanelNav(stubs.Focusable);
  /* Steam's switch row: a stop of its own (Decky stamps tabindex on it), keeping the move handlers it is given. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <Focusable {...rest} focusable tabIndex={0} aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable, ToggleField, Button: withPanelNav(stubs.Button) };
});

import { OllamaTab } from "./OllamaTab";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";

let page: PanelPage;

beforeEach(() => {
  resetNavFocusRegistry();
  resetFoldedTabsForTests();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

function drawOnPc() {
  setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
  render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={false} ollamaIp="192.168.1.20" effectiveOllamaPcIp="192.168.1.20" />, {
    container: page.host,
  });
  page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line").forEach((el) => el.setAttribute("tabindex", "0"));
  const kbLine = page.host.querySelector<HTMLElement>('[data-bonsai-fold-line="kb"]')!;
  return { kbLine };
}

describe("AI on a PC: Up from the Knowledge base line onto AI models", () => {
  for (const focused of [true, false]) {
    it(`with the page's focus ${focused ? "present" : "gone"}: the ring lands on AI models by Steam's transfer, the page's focus with it`, () => {
      const { kbLine } = drawOnPc();
      act(() => page.steamMove(kbLine));
      page.setFocused(focused);
      let said = "";
      act(() => void (said = page.press("onMoveUp", () => null)));
      expect(said).toBe("claimed");
      /* Read by name: the tab draws again as the ring moves, so the button can be a new element by now. */
      const label = (el: Element | null | undefined) => el?.getAttribute("aria-label") ?? "none";
      expect(label(page.ring())).toBe("AI models");
      expect(page.active() === page.ring()).toBe(true);
      expect(page.transfers.map(label)).toContain("AI models");
    });
  }
});

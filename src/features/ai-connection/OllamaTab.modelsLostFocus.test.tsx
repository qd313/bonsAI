/**
 * Title: The PC address row, "AI models" and the Knowledge base line, with the page's focus there and gone
 *
 * Purpose: With the AI on a PC the AI models button is the last stop of the first section ("AI & models"), so Up from
 *          the Knowledge base section's line lands on it. That move crosses into a row of its own, so it must be
 *          Steam's own transfer onto the button's registered node, not a plain focus(): with the page's focus gone
 *          (the state plan 97 caught on the Deck after a box or the menu closed) a plain focus moves the page's focus
 *          and leaves Steam's ring on the line. The real tab is drawn inside a page whose focus the test takes away
 *          (lostFocusPanel.tsx); Up is pressed from the line the way Steam calls it, with Steam's own step going
 *          nowhere, so only the plugin's move can carry the ring.
 *
 *          The walks: on the Deck (workshop:test-evidence/plan114-B7E-AH-HINT.json) Down from Test connection jumped over
 *          AI models to the Knowledge base line and Up jumped back over it, at every text size, though the Up test here
 *          passed. Its stand-in put the ring on inside the transfer; Steam does it a moment later, so the button's own
 *          look straight after the transfer said "no" and the press went on. Every test here now has the late ring.
 *
 * Used for: OllamaWhereAiRunsSection.tsx (the walk's moves), useOllamaTabFocus.ts (the first section's way in from below) and OllamaModelsButton.tsx (its `take`).
 *
 * Does not: Scroll or measure; OllamaTab.modelsInFirstSection.test.tsx walks the tab with Steam's scroll modelled.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { ollamaProps } from "../../test-harness/ringTestProps";

vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Focusable = withPanelNav(stubs.Focusable);
  /* Steam's switch row: a stop of its own (Decky stamps tabindex on it), keeping the move handlers it is given. */
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <Focusable {...rest} focusable tabIndex={0} aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  /* Steam's text field: one stop, the input, with the move handlers and the nav node on it. */
  const Input = React.forwardRef<HTMLInputElement, Record<string, unknown>>(function Input(p, ref) {
    return <input ref={ref} aria-label="PC address" tabIndex={0} value={String(p.value ?? "")} onChange={() => {}} />;
  });
  return { ...stubs, Focusable, ToggleField, TextField: withPanelNav(Input), Button: withPanelNav(stubs.Button) };
});

import { OllamaTab, type OllamaTabProps } from "./OllamaTab";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import {
  captureOllamaTabLocalSnapshot,
  clearOllamaTabLocalSurvival,
  registerOllamaTabLocalGetter,
  unregisterOllamaTabLocalGetter,
} from "./ollamaTabLocalSurvival";

let page: PanelPage;

beforeEach(() => {
  resetNavFocusRegistry();
  resetFoldedTabsForTests();
  clearOllamaTabLocalSurvival();
  page = mountPanelPage();
  page.setRingLate(true);
});
afterEach(() => {
  cleanup();
  clearOllamaTabLocalSurvival();
  page.remove();
  document.body.innerHTML = "";
});

/** Steam's late mark lands. */
const settle = () => act(async () => new Promise<void>((r) => setTimeout(r, 5)));

function drawOnPc(over: Partial<OllamaTabProps> = {}) {
  setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
  render(<OllamaTab {...ollamaProps()} ollamaLocalOnDeck={false} ollamaIp="192.168.1.20" effectiveOllamaPcIp="192.168.1.20" {...over} />, {
    container: page.host,
  });
  page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line").forEach((el) => el.setAttribute("tabindex", "0"));
  const kbLine = page.host.querySelector<HTMLElement>('[data-bonsai-fold-line="kb"]')!;
  return { kbLine };
}

describe("AI on a PC: Up from the Knowledge base line onto AI models", () => {
  for (const focused of [true, false]) {
    it(`with the page's focus ${focused ? "present" : "gone"}: the ring lands on AI models by Steam's transfer, the page's focus with it`, async () => {
      const { kbLine } = drawOnPc();
      act(() => page.steamMove(kbLine));
      page.setFocused(focused);
      let said = "";
      act(() => void (said = page.press("onMoveUp", () => null)));
      await settle();
      expect(said).toBe("claimed");
      /* Read by name: the tab draws again as the ring moves, so the button can be a new element by now. */
      const label = (el: Element | null | undefined) => el?.getAttribute("aria-label") ?? "none";
      expect(label(page.ring())).toBe("AI models");
      expect(page.active() === page.ring()).toBe(true);
      expect(page.transfers.map(label)).toContain("AI models");
    });
  }
});

/** What the tab remembers across a redraw: the last test's result line and the PCs Find LAN found. */
function remember(line: boolean, found: boolean) {
  registerOllamaTabLocalGetter(() => ({
    connectionStatus: line ? { reachable: true, version: "0.40.2", models: ["a:1"] } : null,
    testedAddress: line ? "192.168.1.20" : null,
    mdnsHosts: found
      ? [
          { label: "Desk PC", host: "192.168.1.30", port: 11434, verified: true },
          { label: "Laptop", host: "192.168.1.31", port: 11434 },
        ]
      : [],
    mdnsDiscoveryMessage: "",
    localInstallMenuOpen: false,
  }));
  captureOllamaTabLocalSnapshot();
  unregisterOllamaTabLocalGetter();
}

describe("AI on a PC: from the saved PCs to the Knowledge base line and back, the same stops whatever the page's focus", () => {
  const TEST = "Test connection to Ollama";
  const FIND = "Find Ollama on LAN via mDNS";
  const SAVE = "Save current PC address as quick host";
  const KB = "Knowledge base (offline)";
  const at = () => {
    const ring = page.ring();
    return (ring?.getAttribute("aria-label") ?? ring?.textContent ?? "nothing").split(" section")[0]!;
  };

  const STATES = [true, false].flatMap((focused) =>
    [false, true].flatMap((line) => [false, true].flatMap((saved) => [false, true].map((found) => ({ focused, line, saved, found })))),
  );
  it.each(STATES)("focus $focused, result line $line, saved PCs $saved, found PCs $found", async ({ focused, line, saved, found }) => {
    remember(line, found);
    drawOnPc({ namedOllamaHosts: saved ? [{ label: "Living room", host: "192.168.1.40" }] : [] });
    await settle();
    expect(page.host.textContent!.includes("Connected · Ollama v0.40.2")).toBe(line);
    act(() => page.steamMove(page.host.querySelector<HTMLElement>('input[aria-label="PC address"]')!));
    page.setFocused(focused);
    const press = async (dir: "Up" | "Down" | "Left" | "Right") => {
      /* Steam's own step goes nowhere here: every one of these moves is the plugin's. */
      act(() => void page.press(`onMove${dir}`, () => null));
      await settle();
      expect(page.active() === page.ring(), `after ${dir}, on ${at()}: the page's focus is with the ring`).toBe(true);
      return at();
    };
    const walk = async (dir: "Up" | "Down", stops: string[]) => {
      const met: string[] = [];
      for (let i = 0; i < stops.length; i += 1) met.push(await press(dir));
      expect(met, dir).toEqual(stops);
    };

    const above = saved ? [SAVE, "Living room"] : [SAVE];
    await walk("Up", above);
    await walk("Down", [...above.slice(0, -1).reverse(), "PC address", TEST]);
    expect([await press("Right"), await press("Left")]).toEqual([FIND, TEST]);
    const between = found ? ["Use Desk PC", "Use Laptop"] : [];
    await walk("Down", [...between, "AI models", KB]);
    await walk("Up", ["AI models", ...[...between].reverse(), TEST, "PC address"]);
    /* Down from Find LAN goes the same way as from Test connection. */
    await walk("Down", [TEST]);
    expect(await press("Right")).toBe(FIND);
    await walk("Down", [...between, "AI models", KB]);
  });
});

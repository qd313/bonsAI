/**
 * Title: Up from the floating Close all button while the panel's page has lost the browser's focus (plan 114)
 * Purpose: On the Deck that Up stopped on the last section's line and skipped its rows, on all three tabs
 *          (workshop:test-evidence/plan114-B7G-FLOAT-UP-LOST.json): Steam's transfer reached the line, and the plain hop on
 *          into the section moves nothing without the focus. Up must land where it lands with the focus present: the last
 *          row of an open last section, the line of a closed one. Steam's mark comes a moment late, as on the Deck.
 * Used for: FoldAllButton.tsx, and each tab's node for its last stop (`lastNav`).
 * Does not: Scroll or measure (foldAllUp.walk.test.tsx does, with the focus present).
 */
import type React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelPage } from "../../test-harness/lostFocusPanel";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { developerProps, ollamaProps, settingsProps } from "../../test-harness/ringTestProps";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const Focusable = withPanelNav(stubs.Focusable);
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _c, onChange: _o, description: _d, disabled: _x, ...rest } = p;
    return <Focusable {...rest} focusable tabIndex={0} aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" />;
  };
  return { ...stubs, Focusable, ToggleField, Button: withPanelNav(stubs.Button) };
});

import { OllamaTab } from "../ai-connection/OllamaTab";
import { OLLAMA_SECTIONS } from "../ai-connection/ollamaTabFolds";
import { DeveloperTab } from "../developer/DeveloperTab";
import { DEVELOPER_SECTIONS } from "../developer/developerTabFolds";
import { SettingsTab } from "../settings/SettingsTab";
import { SETTINGS_SECTIONS } from "../settings/settingsTabFolds";
import { resetFoldedTabsForTests, setAllSections } from "./foldedTabsStore";

type Case = { name: string; tab: string; ids: string[]; row: RegExp; from?: RegExp; draw: () => React.ReactElement };
const OLLAMA = { tab: "ollama", ids: OLLAMA_SECTIONS.map((s) => s.id) };
const SETTINGS = { tab: "settings", ids: SETTINGS_SECTIONS.map((s) => s.id), draw: () => <SettingsTab {...settingsProps()} /> };
const DEVELOPER = { tab: "developer", ids: DEVELOPER_SECTIONS.map((s) => s.id) };
const CASES: Case[] = [
  { name: "Ollama, the AI on this Deck", ...OLLAMA, row: /Nothing loaded|AI in memory/, draw: () => <OllamaTab {...ollamaProps()} /> },
  { name: "Ollama, the AI on a PC", ...OLLAMA, row: /knob/, draw: () => <OllamaTab {...ollamaProps()} ollamaLocalOnDeck={false} ollamaIp="192.168.1.20" /> },
  { name: "Settings, Down from Bugs and requests", ...SETTINGS, row: /^Bugs and requests/ },
  { name: "Settings, Down from the QR code", ...SETTINGS, row: /^Bugs and requests/, from: /^Support my/ },
  { name: "Developer", ...DEVELOPER, row: /^Frozen test chips/, draw: () => <DeveloperTab {...developerProps()} /> },
  { name: "Developer, chips pinned", ...DEVELOPER, row: /^Clear frozen/, draw: () => <DeveloperTab {...developerProps()} devFrozenTestChips={["one"]} /> },
];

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

const STOPS = "[tabindex], button, input";
const nameOf = (el: HTMLElement | null): string =>
  !el ? "nothing" : el.closest("[data-bonsai-ollama-keepalive-thumb]") ? "the knob" : (el.getAttribute("aria-label") ?? el.textContent ?? "");
/** One press of the plugin's own moves (Steam's step goes nowhere), then time for Steam's late mark. */
async function press(key: MoveKey): Promise<string> {
  await act(async () => {
    page.press(key, () => null);
    await new Promise<void>((r) => setTimeout(r, 5));
  });
  expect(page.active() === page.ring(), `after ${key}, on ${nameOf(page.ring())}: the page's focus is with the ring`).toBe(true);
  return nameOf(page.ring());
}

describe.each(CASES)("$name", ({ tab, ids, row, from, draw }) => {
  async function toButton(open: boolean, focused: boolean) {
    setAllSections(tab, ids, open);
    render(draw(), { container: page.host });
    const lines = page.host.querySelectorAll<HTMLElement>(".bonsai-fold-line");
    lines.forEach((el) => el.setAttribute("tabindex", "0"));
    page.host.querySelectorAll<HTMLElement>('[data-bonsai-ollama-keepalive-thumb] > *, [data-bonsai-help-label="Frozen test chips"] > *').forEach((el) => el.setAttribute("tabindex", "0"));
    const line = lines[lines.length - 1]!;
    const body = line.closest(".bonsai-fold-section")!.querySelector<HTMLElement>(".bonsai-fold-body");
    const rows = Array.from(body?.querySelectorAll<HTMLElement>(STOPS) ?? []).filter((el) => !el.querySelector(STOPS));
    act(() => page.steamMove(open ? rows.find((el) => (from ?? row).test(nameOf(el)))! : line));
    page.setFocused(focused);
    expect(await press("onMoveDown")).toBe(open ? "Close all sections" : "Open all sections");
    return line;
  }

  it.each([true, false])("the last section open, page focus %s: Up lands on its last row", async (focused) => {
    await toButton(true, focused);
    expect(await press("onMoveUp")).toMatch(row);
  });

  it.each([true, false])("the last section closed, page focus %s: Up lands on its line", async (focused) => {
    const line = await toButton(false, focused);
    await press("onMoveUp");
    expect(page.ring() === line).toBe(true);
  });
});

/* Nobody has seen whether Steam empties a row's node when the row goes: the stand-in leaves it full. */
it("Developer, the pinned chips cleared, page focus gone: Up lands on the Frozen test chips line, not on the button that is gone", async () => {
  setAllSections("developer", DEVELOPER.ids, true);
  const view = render(<DeveloperTab {...developerProps()} devFrozenTestChips={["one"]} />, { container: page.host });
  view.rerender(<DeveloperTab {...developerProps()} />);
  const line = page.host.querySelector<HTMLElement>('[data-bonsai-help-label="Frozen test chips"] > *')!;
  line.setAttribute("tabindex", "0");
  act(() => page.steamMove(line));
  page.setFocused(false);
  expect(await press("onMoveDown")).toBe("Close all sections");
  expect(await press("onMoveUp")).toMatch(/^Frozen test chips/);
});

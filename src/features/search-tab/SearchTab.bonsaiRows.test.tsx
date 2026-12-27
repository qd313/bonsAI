/**
 * Title: Every bonsAI setting row the Search tab names takes the ring (plan 118, package 17)
 * Purpose: "Search lands on the section line, not on the switch": fourteen rows handed Steam no handle, so A on
 *          their result put the ring on the section's line. For every row in the index this draws the real tab it
 *          lives on with every section open and checks that Steam filled the row's holder and that its transfer
 *          lands on the control itself, never on a section's line. A new row in the index with no handle fails
 *          here. The last block walks the whole path for those rows: type the name in the real Search tab, press A,
 *          and the ring is on the control.
 * Used for: bonsaiSettingsIndex.ts, bonsaiSettingRowNav.ts, SettingsTab.tsx, OllamaTab.tsx and their rows.
 * Does not: Know Steam's own scroll or its real ring; the Deck check is the proof of those.
 */
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useCallback, useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("./searchApi", () => api);
vi.mock("@decky/ui", async () => {
  const kit = await (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing({ toggleField: true });
  const { SteamRingTextField } = await import("./searchTabTestKit");
  return { ...kit, TextField: SteamRingTextField };
});

import { closeAllFoldedSections, resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { OllamaTab, type OllamaTabProps } from "../ai-connection/OllamaTab";
import { SettingsTab } from "../settings/SettingsTab";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { ollamaProps, settingsProps } from "../../test-harness/ringTestProps";
import { steamRingHolder, type SteamEl } from "../../test-harness/steamRing";
import { resetBonsaiSettingJump } from "./bonsaiSettingJump";
import { bonsaiSettingRowNav, clearBonsaiSettingRowNavs } from "./bonsaiSettingRowNav";
import { BONSAI_SETTINGS_INDEX, bonsaiSectionIds, bonsaiSettingCrumb, type BonsaiSettingEntry } from "./bonsaiSettingsIndex";
import { SearchTab } from "./SearchTab";
import { registerSearchTabSwitch, resetSearchJump } from "./searchJumpStore";
import { resetSearchSaved } from "./searchTabStore";
import { CHATS, NOTES, pressOn } from "./searchTabTestKit";

/** The rows that name a section's line on purpose (bonsaiSettingsIndex.ts says so for both). */
const LINE_ONLY = new Set(["permissions-line", "about-line"]);
/** Drawn only with the AI on a PC; every other AI tab row is drawn with the AI on this Deck. */
const PC_ONLY = new Set(["find-on-lan"]);
const PC_PROPS = { ollamaLocalOnDeck: false, ollamaIp: "192.168.1.5" };

/** The words of the control under the ring, for the rows that used to land on a section's line. */
const WANT: Record<string, RegExp> = {
  "remember-typed": /^Remember what I typed/,
  "ai-personality": /^Answer as a character/,
  "character-picker": /^Character:/,
  "accent-intensity": /^Accent intensity:/,
  "screenshot-quality": /^Set picture quality/,
  "developer-tab": /^Show Developer tab/,
  "run-on-deck": /^Run the AI on this Deck/,
  autostart: /^Start the AI with the Deck/,
  "install-ollama": /^(Install Ollama|Update AI|Checking the AI)/,
  "test-connection": /^Test(ing)? (Ollama )?connection/,
  "find-on-lan": /^Find Ollama on LAN/,
  "use-kb": /^Use the knowledge base/,
  "custom-timeouts": /^Set my own wait limits/,
  "keep-alive": /Keep the AI ready/,
};

/** The words the ring's control is known by: its accessible name, else a button's words, else its row's help label. */
function ringWords(): string {
  const el = steamRingHolder();
  if (!el) return "";
  const named = el.getAttribute("aria-label") ?? el.querySelector("[aria-label]")?.getAttribute("aria-label");
  if (named) return named;
  /* A button with no name of its own reads its words ("Character: ..."), not its row's title. */
  if (el.tagName === "BUTTON") return el.textContent ?? "";
  return el.closest("[data-bonsai-help-label]")?.getAttribute("data-bonsai-help-label") || el.textContent || "";
}

const ollamaFor = (row: string): OllamaTabProps => ({ ...ollamaProps(), ...(PC_ONLY.has(row) ? PC_PROPS : {}) });

beforeEach(() => {
  resetSearchSaved();
  resetSearchJump();
  resetBonsaiSettingJump();
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  clearBonsaiSettingRowNavs();
  resetFakeDeckyRpc();
  api.listChatSlotQuestions.mockReset().mockResolvedValue(CHATS);
  api.listUserNotes.mockReset().mockResolvedValue(NOTES);
  api.searchRagCorpusNotes.mockReset().mockResolvedValue({ installed: false, notes: [], reason: "" });
});
afterEach(() => {
  cleanup();
  resetBonsaiSettingJump();
});

describe("every row of the index hands Steam a handle", () => {
  const rows = [...new Map(BONSAI_SETTINGS_INDEX.filter((e) => !LINE_ONLY.has(e.row)).map((e) => [e.row, e])).values()];

  it.each(rows.map((e) => [e.row, e] as const))("%s: the transfer lands on the control, not on a section's line", async (row, entry) => {
    setAllSections(entry.tab, bonsaiSectionIds(entry.tab), true);
    render(
      <TabBodyFocusRoot id={entry.tab}>
        {entry.tab === "settings" ? <SettingsTab {...settingsProps()} /> : <OllamaTab {...ollamaFor(row)} />}
      </TabBodyFocusRoot>,
    );
    /* The memory bar and the voice rows are drawn once their first back-end answer is in. */
    await waitFor(() => expect(bonsaiSettingRowNav(row).current, `${entry.label} has no handle`).toBeTruthy());
    act(() => void takeHolderFocus(bonsaiSettingRowNav(row)));
    expect(steamRingHolder(), `${entry.label}: nothing took the ring`).not.toBeNull();
    expect(steamRingHolder()!.closest(".bonsai-fold-line")).toBeNull();
    if (WANT[row]) expect(ringWords()).toMatch(WANT[row]!);
  });
});

/** The shell in miniature, as SearchTab.bonsaiJump.test.tsx has it, with both folded tabs. */
function Shell({ row }: { row: string }): React.ReactElement {
  const [tab, setTab] = useState("search");
  const select = useCallback((id: string) => {
    closeAllFoldedSections();
    setTab(id);
  }, []);
  useEffect(() => registerSearchTabSwitch(select), [select]);
  if (tab === "search") {
    return (
      <TabBodyFocusRoot id="search">
        <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} />
      </TabBodyFocusRoot>
    );
  }
  return (
    <TabBodyFocusRoot id={tab === "settings" ? "settings" : "ollama"}>
      {tab === "settings" ? <SettingsTab {...settingsProps()} /> : <OllamaTab {...ollamaFor(row)} />}
    </TabBodyFocusRoot>
  );
}

describe("search a row's name, press A, the ring is on the control", () => {
  const rows = BONSAI_SETTINGS_INDEX.filter((e) => WANT[e.row]);

  it("covers the fourteen rows that had no handle", () => {
    expect(rows).toHaveLength(14);
  });

  it.each(rows.map((e) => [e.label, e] as [string, BonsaiSettingEntry]))("%s", async (label, entry) => {
    const view = render(<Shell row={entry.row} />);
    await screen.findByLabelText("Hollow Knight");
    fireEvent.change(screen.getByLabelText("Search for a word"), { target: { value: label.toLowerCase() } });
    await waitFor(() => expect(view.container.querySelector("[data-bonsai-search-results]")).not.toBeNull());
    act(() => void pressOn(screen.getByLabelText(`${label}, ${bonsaiSettingCrumb(entry)}`) as SteamEl, "onOKButton"));
    await waitFor(() => expect(ringWords()).toMatch(WANT[entry.row]!), { timeout: 3000 });
    expect(steamRingHolder()!.closest(".bonsai-fold-line")).toBeNull();
  });
});

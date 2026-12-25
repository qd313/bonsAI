/**
 * Title: The folded Developer tab: sections, rows and their words
 * Purpose: Pin plan 91 § 2b / plan 92 lane T2 at the level a screen test reaches: the Developer tab opens as a
 *          column of one-line sections (the knowledge-base one only when a seed install was passed in), every
 *          section closed on a first visit once the test says so; open, each section has one line per setting
 *          with its longer words on the row for the strip (word for word against the density board's data file,
 *          except the two test rows, whose words are the ones picked on mock-up board 13);
 *          the strip's words follow the pick on an option row; the captured errors stay inside Diagnostics; the
 *          buttons that run something still run it; and nothing in the tab scrolls the pane or moves the ring
 *          when it appears (the Deck showed the tab opening scrolled 1,800 px down on 2026-10-12); and every open
 *          section's rows sit inside a PanelSection, which gives them their side gap (plan 96 F25).
 * Used for: DeveloperTab.tsx and the Developer row files.
 * Does not: Walk the D-pad (DeveloperTab.foldedWalk.test.tsx) or see pixels.
 */
import fs from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { repoRoot } from "../../test-harness/repoPaths";
import { developerProps } from "../../test-harness/ringTestProps";
import { DeveloperTab, type DeveloperTabProps } from "./DeveloperTab";
import { resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS, DEVELOPER_ROW_HELP, DEVELOPER_ROW_LABELS } from "./developerTabFolds";
import { HELP_TEXT_ATTR } from "../folded-tabs/useHelpStrip";

const SECTION_IDS: string[] = DEVELOPER_SECTIONS.map((s) => s.id);

function props(overrides: Partial<DeveloperTabProps> = {}): DeveloperTabProps {
  return {
    capturedErrors: [],
    onClearErrors: () => {},
    desktopDebugNoteAutoSave: false,
    setDesktopDebugNoteAutoSave: () => {},
    desktopAskVerboseLogging: false,
    setDesktopAskVerboseLogging: () => {},
    desktopAppLogLevel: "off",
    setDesktopAppLogLevel: () => {},
    filesystemWrite: true,
    showOnscreenDebugHud: false,
    setShowOnscreenDebugHud: () => {},
    devForceSessionRagChips: false,
    setDevForceSessionRagChips: () => {},
    devPreloadAskModel: false,
    setDevPreloadAskModel: () => {},
    devFrozenTestChips: [],
    setDevFrozenTestChips: () => {},
    ragHybridRetrievalEnabled: true,
    setRagHybridRetrievalEnabled: () => {},
    tuning: developerProps().tuning,
    tabResumeMode: "resume",
    setTabResumeMode: () => {},
    onInstallSeedKnowledgeBase: async () => {},
    onSteamInputPhase1Jump: () => {},
    ...overrides,
  };
}

const lines = (c: HTMLElement) => Array.from(c.querySelectorAll<HTMLElement>(".bonsai-fold-line"));
const lineName = (el: HTMLElement) => el.querySelector(".bonsai-fold-line__name")!.textContent;
const lineSummary = (el: HTMLElement) => el.querySelector(".bonsai-fold-line__summary")!.textContent;
const helpOf = (c: HTMLElement, label: string): string | null =>
  Array.from(c.querySelectorAll<HTMLElement>("[data-bonsai-help-label]"))
    .find((el) => el.getAttribute("data-bonsai-help-label") === label)
    ?.getAttribute(HELP_TEXT_ATTR) ?? null;

beforeEach(() => resetFoldedTabsForTests());
afterEach(() => cleanup());

describe("the folded Developer tab on a first visit (plan 105, lane C1)", () => {
  const openNames = (c: HTMLElement) =>
    lines(c)
      .filter((l) => l.getAttribute("data-open") === "true")
      .map(lineName);

  it("opens the Answer tuning section, the first one drawn", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(openNames(container)).toEqual(["Answer tuning"]);
    expect(container.querySelectorAll(".bonsai-fold-body")).toHaveLength(1);
  });
});

describe("the folded Developer tab, every section closed", () => {
  beforeEach(() => setAllSections(DEVELOPER_FOLD_TAB, SECTION_IDS, false));

  it("is five one-line sections, each with its summary, and no row drawn", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(lines(container).map((l) => [lineName(l), lineSummary(l)])).toEqual([
      ["Answer tuning", "Auto"],
      ["Game notes", "Hybrid retrieval (meaning search) on"],
      ["Diagnostics", "On-screen debug HUD off · Warm the Ask model at boot off"],
      ["Navigation", "Tab to open on: B · Resume"],
      ["Logging & exports", "App activity logging to Desktop: Off · 0 of 3 on"],
    ]);
    expect(container.querySelectorAll(".bonsai-fold-body")).toHaveLength(0);
    expect(container.querySelector(".bonsai-dense-row")).toBeNull();
  });

  it("leaves the knowledge-base section out without a seed-install callback", () => {
    const { container } = render(<DeveloperTab {...props({ onInstallSeedKnowledgeBase: undefined })} />);
    expect(lines(container).map(lineName)).toEqual(["Answer tuning", "Diagnostics", "Navigation", "Logging & exports"]);
  });

  it("the summaries follow the settings", () => {
    const { container } = render(
      <DeveloperTab {...props({ showOnscreenDebugHud: true, tabResumeMode: "always_main", desktopAppLogLevel: "verbose", devForceSessionRagChips: true })} />,
    );
    const by = Object.fromEntries(lines(container).map((l) => [lineName(l), lineSummary(l)]));
    expect(by["Diagnostics"]).toBe("On-screen debug HUD on · Warm the Ask model at boot off");
    expect(by["Navigation"]).toBe("Tab to open on: A · Main");
    expect(by["Logging & exports"]).toBe("App activity logging to Desktop: Verbose · 1 of 3 on");
  });

  it("A on a line opens just that section", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(container.querySelector('[data-bonsai-fold-line="navigation"]')).toBeTruthy();
    act(() => toggleSection(DEVELOPER_FOLD_TAB, SECTION_IDS, "navigation"));
    expect(screen.getByText("Tab to open on")).toBeTruthy();
    expect(container.querySelectorAll(".bonsai-fold-body")).toHaveLength(1);
  });
});

describe("the folded Developer tab, every section open: one line per setting, the longer words on the row", () => {
  beforeEach(() => setAllSections(DEVELOPER_FOLD_TAB, SECTION_IDS, true));

  it("every row's words are the board's, word for word, apart from the Force switch's", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    const file = path.join(repoRoot(), "docs", "demos", "mockup-board-2", "src", "42-tabs-data.js");
    const data = new Function(`${fs.readFileSync(file, "utf8")}; return TAB_DATA;`)() as Record<
      string,
      { items: { t: string; label: string; desc?: string; descs?: string[]; sel?: number }[] }
    >;
    const stripTags = (s: string) => s.replace(/<br>/g, " ").replace(/<[^>]+>/g, "");
    /* Board 2 is older than the plain names: these are the only words that moved since. */
    const renamed = (s: string) =>
      s
        .replace("Install seed knowledge base", "Install seed game notes")
        .replace("Use local knowledge base", "Use the game notes")
        .replace("the Ollama tab", "the AI tab")
        .replace("the knowledge base ranks cards", "the game notes rank cards")
        .replace("Off, it uses", "Off, they use");
    let checked = 0;
    /* Board 2 still draws a last section, Animations; it is gone from the tab (plan 105). */
    const drawn = data.Developer!.items;
    const animations = drawn.findIndex((i) => i.t === "sec" && i.label === "Animations");
    for (const item of animations === -1 ? drawn : drawn.slice(0, animations)) {
      const words = item.descs ? item.descs[item.sel ?? 0] : item.desc;
      if (!words) continue;
      /* The board's "Jump to Steam Input" row is a button with the label of its words. */
      const label = renamed(item.label.replace(/ \(D\d+\)/, "")); /* the drawing's decision number is not drawn on screen */
      /* The Force switch's words were replaced by board 13's pick; its own test below types them out. */
      if (label !== DEVELOPER_ROW_LABELS.forceChips) expect(helpOf(container, label), label).toBe(renamed(stripTags(words)));
      checked += 1;
    }
    expect(checked).toBe(10);
  });

  it("every open section's rows sit inside a PanelSection, which is what gives them their side gap", () => {
    // Plan 96 F25: the rows ran flush against both panel edges because the tab lacked the PanelSection the
    // Settings tab wraps its sections in (the stand-in draws it as an element named PanelSection).
    const { container } = render(<DeveloperTab {...props()} />);
    const bodies = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-fold-body"));
    expect(bodies).toHaveLength(SECTION_IDS.length);
    for (const body of bodies) {
      const section = body.querySelector<HTMLElement>('[data-decky-ui="PanelSection"]');
      expect(section, "an open section draws a PanelSection").not.toBeNull();
      expect(section!.querySelector(".bonsai-dense-row"), "its rows are inside it").not.toBeNull();
      expect(body.querySelectorAll(".bonsai-dense-row").length).toBe(section!.querySelectorAll(".bonsai-dense-row").length);
    }
  });

  it("the Force switch keeps its own words; the frozen test chips row carries the board's block", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(helpOf(container, DEVELOPER_ROW_LABELS.forceChips)).toBe(DEVELOPER_ROW_HELP.forceChips);
    expect(helpOf(container, DEVELOPER_ROW_LABELS.frozenChips)).toBe(DEVELOPER_ROW_HELP.frozenNone);
    expect(screen.getByText("None pinned")).toBeTruthy();
  });

  it("the two test rows say what the maintainer picked, in everyday words (board 13, tab 5)", () => {
    const { container, rerender } = render(<DeveloperTab {...props()} />);
    expect(helpOf(container, "Force session RAG chips")).toBe(
      "Every suggestion chip comes from the game's notes. Normally about 3 in 10 do. The chips change at once. Needs Use the game notes on, and a running game that has notes.",
    );
    expect(helpOf(container, "Frozen test chips")).toBe(
      "No list is pinned, so the chips are picked as usual. A pinned list shows its own questions, in order, and they stay put. The list is set from a PC, for testing.",
    );
    rerender(<DeveloperTab {...props({ devFrozenTestChips: ["q one", "q two", "q three", "q four"] })} />);
    expect(helpOf(container, "Frozen test chips")).toBe(
      "4 pinned. The chips show these questions, in order, and stay put. No chips come from the game's notes until you clear the list.",
    );
  });

  it("no row prints its longer words any more: they are only on the row for the strip", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(container.textContent).not.toContain("Public HF/GitHub download");
    expect(container.textContent).not.toContain("Loads the default Ask model");
    expect(container.textContent).not.toContain("Takes effect the next time");
  });

  it("an option row's strip words change with the pick: Tab to open on, App activity logging", () => {
    const { container, rerender } = render(<DeveloperTab {...props()} />);
    const tab = "Tab to open on";
    expect(helpOf(container, tab)).toBe("Reopen lands on the tab you left. Shipped default. Takes effect the next time you close and reopen the plugin.");
    rerender(<DeveloperTab {...props({ tabResumeMode: "resume_recent" })} />);
    expect(helpOf(container, tab)).toBe("Reopen resumes the tab within 5 minutes, then falls back to Main. Takes effect the next time you close and reopen the plugin.");
    rerender(<DeveloperTab {...props({ desktopAppLogLevel: "verbose" })} />);
    expect(helpOf(container, DEVELOPER_ROW_LABELS.appLog)).toBe(
      "Default events plus RPC details, setup log lines, and frontend errors. Writes bonsai-app-YYYY-MM-DD.log under Desktop/bonsAI_logs/.",
    );
  });

  it("with Save files to Desktop off, the logging row says so and Open Permissions jumps to it", () => {
    const onJump = vi.fn();
    const { container } = render(<DeveloperTab {...props({ filesystemWrite: false, onJumpToPermission: onJump })} />);
    expect(helpOf(container, DEVELOPER_ROW_LABELS.appLog)).toMatch(/Enable Save files to Desktop in Settings, under Permissions, to save logs\.$/);
    fireEvent.click(screen.getByText("Open Permissions"));
    expect(onJump).toHaveBeenCalledWith("filesystem_write");
  });

  it("Open Permissions is not drawn while Save files to Desktop is on", () => {
    render(<DeveloperTab {...props({ filesystemWrite: true, onJumpToPermission: () => {} })} />);
    expect(screen.queryByText("Open Permissions")).toBeNull();
  });

  it("the captured errors stay inside Diagnostics, each its own stop, with Clear above them", () => {
    const onClear = vi.fn();
    const { container } = render(<DeveloperTab {...props({ capturedErrors: ["first boom", "second boom"], onClearErrors: onClear })} />);
    const diagnostics = container.querySelector<HTMLElement>('[data-bonsai-fold-section="diagnostics"] .bonsai-fold-body')!;
    expect(within(diagnostics).getByText("first boom")).toBeTruthy();
    expect(within(diagnostics).getByText("second boom")).toBeTruthy();
    expect(screen.queryByText("No errors captured.")).toBeNull();
    fireEvent.click(within(diagnostics).getByText("Clear (2)"));
    expect(onClear).toHaveBeenCalledTimes(1);
    /* The line's own summary does not list them. */
    expect(lineSummary(container.querySelector<HTMLElement>('[data-bonsai-fold-line="diagnostics"]')!)).toBe(
      "On-screen debug HUD off · Warm the Ask model at boot off",
    );
  });

  it("with no errors the section says so and draws no Clear button", () => {
    render(<DeveloperTab {...props()} />);
    expect(screen.getByText("No errors captured.")).toBeTruthy();
    expect(screen.queryByText(/^Clear \(/)).toBeNull();
  });

  it("the buttons that run something still run it", async () => {
    const install = vi.fn(async () => {});
    const jump = vi.fn();
    render(<DeveloperTab {...props({ onInstallSeedKnowledgeBase: install, onSteamInputPhase1Jump: jump })} />);
    fireEvent.click(screen.getByText("Install seed game notes"));
    expect(install).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText("Jump to Steam Input (running game)"));
    expect(jump).toHaveBeenCalledTimes(1);
  });

  it("a list of one says 1 of 3 on the row and why on the strip; three say 3 pinned", () => {
    const { container, rerender } = render(<DeveloperTab {...props({ devFrozenTestChips: ["q one"] })} />);
    expect(screen.getByText("1 of 3 pinned")).toBeTruthy();
    expect(helpOf(container, DEVELOPER_ROW_LABELS.frozenChips)).toBe(
      "A list works from 3 questions on, and this one has 1. Until then the chips are picked as usual. Add more from a PC.",
    );
    rerender(<DeveloperTab {...props({ devFrozenTestChips: ["q one", "q two", "q three"] })} />);
    expect(screen.getByText("3 pinned")).toBeTruthy();
    expect(screen.queryByText("3 of 3 pinned")).toBeNull();
  });

  it("pinned test chips: the row counts them, the list shows, Clear empties them", () => {
    const set = vi.fn();
    const { container } = render(<DeveloperTab {...props({ devFrozenTestChips: ["q one", "q two"], setDevFrozenTestChips: set })} />);
    expect(screen.getByText("2 of 3 pinned")).toBeTruthy();
    expect(helpOf(container, DEVELOPER_ROW_LABELS.frozenChips)).toBe(DEVELOPER_ROW_HELP.frozenPinned(2));
    expect(screen.getByText("q one")).toBeTruthy();
    fireEvent.click(screen.getByText("Clear frozen test chips"));
    expect(set).toHaveBeenCalledWith([]);
  });
});

describe("the Developer tab appearing", () => {
  it("scrolls nothing and moves the ring nowhere: no scroll call, no focus change, no ring marker", () => {
    setAllSections(DEVELOPER_FOLD_TAB, SECTION_IDS, true);
    const scrollIntoView = vi.fn();
    const scrollTo = vi.fn();
    const proto = Element.prototype as unknown as Record<string, unknown>;
    const old = { scrollIntoView: proto.scrollIntoView, scrollTo: proto.scrollTo };
    proto.scrollIntoView = scrollIntoView;
    proto.scrollTo = scrollTo;
    const before = document.activeElement;
    try {
      const { container } = render(<DeveloperTab {...props({ capturedErrors: ["boom"] })} />);
      expect(scrollIntoView).not.toHaveBeenCalled();
      expect(scrollTo).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(before);
      expect(container.querySelector(".gpfocus")).toBeNull();
    } finally {
      proto.scrollIntoView = old.scrollIntoView;
      proto.scrollTo = old.scrollTo;
    }
  });
});
